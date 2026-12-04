import { createPostgresPool, runPostgresMigrations, closePostgresPool } from "../database/runtime.mjs";
import { createPostgresMemoryStore } from "../backend/postgres-store.mjs";
import { createConfiguredEmbeddingService } from "../ai/embeddings.mjs";

function arg(name,fallback) {
  const prefix="--"+name+"=";
  const value=process.argv.find(item=>item.startsWith(prefix));
  return value?Number(value.slice(prefix.length)):fallback;
}
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));

export async function runMemoryEmbeddingBackfill({pool,embeddingService,batchSize=25,maxAttempts=5,pauseMs=250,maxRecords=Infinity,dryRun=false,onProgress=()=>{}}={}) {
  if(!pool||!embeddingService||typeof embeddingService.embed!=="function") throw new TypeError("A database pool and embedding service are required.");
  const store=createPostgresMemoryStore(pool);
  const stats={processed:0,embedded:0,failed:0,skipped:0};
  while(stats.processed<maxRecords) {
    const batch=await store.listEmbeddingBackfillBatch({limit:Math.min(batchSize,maxRecords-stats.processed),maxAttempts});
    if(!batch.length) break;
    if(dryRun) {
      stats.skipped+=batch.length;
      stats.processed+=batch.length;
      onProgress({...stats,preview:batch.map(({id,userId,key})=>({id,userId,key}))});
      break;
    }
    for(const memory of batch) {
      stats.processed++;
      try {
        const vector=await embeddingService.embed(memory.key+"\n"+memory.content);
        const saved=await store.upsertEmbedding({userId:memory.userId,id:memory.id,embedding:vector});
        if(saved) stats.embedded++; else stats.skipped++;
      } catch(error) {
        await store.markEmbeddingFailed({userId:memory.userId,id:memory.id,error:error?.message??"Embedding failed"});
        stats.failed++;
      }
      onProgress({...stats,currentId:memory.id});
      if(pauseMs>0) await sleep(pauseMs);
      if(stats.processed>=maxRecords) break;
    }
  }
  return {...stats,embeddingStats:await store.getEmbeddingStats()};
}

async function main() {
  const env={...process.env};
  const embeddingService=createConfiguredEmbeddingService({env});
  if(!embeddingService) throw new Error("OPENAI_API_KEY is required to run memory embedding backfill.");
  const pool=await createPostgresPool({env});
  try {
    await pool.query("SELECT 1");
    await runPostgresMigrations(pool);
    const result=await runMemoryEmbeddingBackfill({
      pool,embeddingService,
      batchSize:Math.max(1,Math.min(100,arg("batch-size",25))),
      maxAttempts:Math.max(1,Math.min(20,arg("max-attempts",5))),
      pauseMs:Math.max(0,Math.min(10000,arg("pause-ms",250))),
      maxRecords:Math.max(1,arg("max-records",Number.MAX_SAFE_INTEGER)),
      dryRun:process.argv.includes("--dry-run"),
      onProgress:progress=>process.stdout.write(JSON.stringify(progress)+"\n")
    });
    process.stdout.write(JSON.stringify({complete:true,...result})+"\n");
  } finally {
    await closePostgresPool(pool);
  }
}

if(import.meta.url===new URL(process.argv[1],"file:").href) {
  main().catch(error=>{process.stderr.write((error?.stack??String(error))+"\n");process.exitCode=1;});
}
