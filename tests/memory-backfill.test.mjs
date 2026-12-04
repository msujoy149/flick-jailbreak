import test from "node:test";
import assert from "node:assert/strict";
import { runMemoryEmbeddingBackfill } from "../scripts/backfill-memory-embeddings.mjs";

function poolFor(rows) {
 const calls=[];
 return {
  calls,
  async query(sql,params=[]) {
   calls.push({sql,params});
   if(sql.includes("SELECT id,user_id,project_id,memory_key,content,embedding_attempts")) return {rows:rows.splice(0,params[1]),rowCount:1};
   if(sql.includes("UPDATE project_memory SET embedding=$3::vector")) return {rows:[{id:params[1]}],rowCount:1};
   if(sql.includes("UPDATE project_memory SET embedding_status='failed'")) return {rows:[{id:params[1]}],rowCount:1};
   if(sql.includes("COUNT(*)")) return {rows:[{total:2,ready:1,pending:0,failed:1,exhausted:0}],rowCount:1};
   throw new Error("Unexpected SQL: "+sql);
  }
 };
}

test("backfill embeds historical records in bounded batches and records status",async()=>{
 const pool=poolFor([{id:"m1",user_id:"u1",project_id:null,memory_key:"language",content:"Bangla",embedding_attempts:0}]);
 const calls=[];
 const result=await runMemoryEmbeddingBackfill({pool,embeddingService:{embed:async input=>{calls.push(input);return Array(1536).fill(0.1);}},batchSize:5,pauseMs:0});
 assert.deepEqual(calls,["language\nBangla"]);
 assert.equal(result.embedded,1);
 assert.equal(result.failed,0);
 assert.equal(result.embeddingStats.ready,1);
 assert.ok(pool.calls.some(call=>call.sql.includes("embedding=$3::vector")));
});

test("backfill marks provider failures for bounded retry",async()=>{
 const pool=poolFor([{id:"m2",user_id:"u2",project_id:null,memory_key:"topic",content:"Context",embedding_attempts:0}]);
 const result=await runMemoryEmbeddingBackfill({pool,embeddingService:{embed:async()=>{throw new Error("provider timeout");}},batchSize:1,pauseMs:0});
 assert.equal(result.failed,1);
 const failed=pool.calls.find(call=>call.sql.includes("embedding_status='failed'"));
 assert.equal(failed.params[0],"u2");
 assert.equal(failed.params[1],"m2");
});

test("dry run previews records without calling embedding provider",async()=>{
 const pool=poolFor([{id:"m3",user_id:"u3",project_id:null,memory_key:"k",content:"v",embedding_attempts:0}]);
 let called=false;
 const result=await runMemoryEmbeddingBackfill({pool,embeddingService:{embed:async()=>{called=true;return Array(1536).fill(0);}},dryRun:true,pauseMs:0});
 assert.equal(called,false);
 assert.equal(result.skipped,1);
});
