import test from "node:test";
import assert from "node:assert/strict";
import { createOpenAIEmbeddingService, createConfiguredEmbeddingService } from "../ai/embeddings.mjs";

test("embedding service sends a bounded backend-only request and validates dimensions",async()=>{
 let captured;
 const vector=Array(1536).fill(0.125);
 const service=createOpenAIEmbeddingService({apiKey:"server-secret",fetchImpl:async(url,init)=>{
  captured={url,init};
  return {ok:true,json:async()=>({data:[{embedding:vector}]})};
 }});
 const result=await service.embed("remember the preferred language");
 assert.equal(result.length,1536);
 assert.equal(captured.url,"https://api.openai.com/v1/embeddings");
 assert.equal(captured.init.headers.authorization,"Bearer server-secret");
 assert.deepEqual(JSON.parse(captured.init.body),{model:"text-embedding-3-small",input:"remember the preferred language",dimensions:1536,encoding_format:"float"});
});

test("embedding service rejects malformed vectors and oversized inputs",async()=>{
 const service=createOpenAIEmbeddingService({apiKey:"secret",fetchImpl:async()=>({ok:true,json:async()=>({data:[{embedding:[1,2]}]})})});
 await assert.rejects(service.embed("hello"),/invalid vector/i);
 await assert.rejects(service.embed("x".repeat(12001)),/1-12000/);
});

test("configured embedding service remains disabled without a backend key",()=>{
 assert.equal(createConfiguredEmbeddingService({env:{}}),null);
});
