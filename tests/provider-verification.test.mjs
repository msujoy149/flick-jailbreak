import test from "node:test";
import assert from "node:assert/strict";
import { createOpenAIAdapter } from "../ai/openai-adapter.mjs";
import { createGeminiAdapter } from "../ai/gemini-adapter.mjs";
import { createAnthropicAdapter } from "../ai/anthropic-adapter.mjs";
import { createAiGateway } from "../ai/gateway.mjs";
import { createRequestSignal, readJsonResponse } from "../ai/shared.mjs";

const messages=[{role:"system",content:"Be concise."},{role:"user",content:"Hello provider."}];
const jsonResponse=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json"}});

test("OpenAI adapter maps chat completion request, auth and usage metadata",async()=>{
 let captured;
 const adapter=createOpenAIAdapter({apiKey:"openai-test-secret",fetchImpl:async(url,init)=>{captured={url,init};return jsonResponse({id:"resp-oai",model:"gpt-test",choices:[{message:{content:"Hello from OpenAI"},finish_reason:"stop"}],usage:{prompt_tokens:8,completion_tokens:3}});}});
 const result=await adapter.complete({model:"gpt-test",messages,maxOutputTokens:64});
 assert.equal(captured.url,"https://api.openai.com/v1/chat/completions");
 assert.equal(captured.init.headers.authorization,"Bearer openai-test-secret");
 assert.deepEqual(JSON.parse(captured.init.body),{model:"gpt-test",messages,stream:false,max_completion_tokens:64});
 assert.deepEqual({text:result.text,usage:result.usage,finishReason:result.finishReason},{text:"Hello from OpenAI",usage:{inputTokens:8,outputTokens:3},finishReason:"stop"});
});

test("Gemini adapter maps system instruction, roles and usage metadata",async()=>{
 let captured;
 const adapter=createGeminiAdapter({apiKey:"gemini-test-secret",fetchImpl:async(url,init)=>{captured={url,init};return jsonResponse({modelVersion:"gemini-test",candidates:[{content:{parts:[{text:"Hello "},{text:"from Gemini"}]},finishReason:"STOP"}],usageMetadata:{promptTokenCount:9,candidatesTokenCount:4}});}});
 const result=await adapter.complete({model:"gemini-test",messages,maxOutputTokens:80});
 assert.match(captured.url,/models\/gemini-test:generateContent$/);
 assert.equal(captured.init.headers["x-goog-api-key"],"gemini-test-secret");
 const body=JSON.parse(captured.init.body);
 assert.deepEqual(body.systemInstruction,{parts:[{text:"Be concise."}]});
 assert.deepEqual(body.contents,[{role:"user",parts:[{text:"Hello provider."}]}]);
 assert.deepEqual(result.usage,{inputTokens:9,outputTokens:4});
 assert.equal(result.text,"Hello from Gemini");
});

test("Anthropic adapter maps system prompt, message roles, version and token usage",async()=>{
 let captured;
 const adapter=createAnthropicAdapter({apiKey:"anthropic-test-secret",fetchImpl:async(url,init)=>{captured={url,init};return jsonResponse({id:"msg-test",model:"claude-test",content:[{type:"text",text:"Hello from Claude"}],stop_reason:"end_turn",usage:{input_tokens:10,output_tokens:5}});}});
 const result=await adapter.complete({model:"claude-test",messages,maxOutputTokens:90});
 assert.equal(captured.url,"https://api.anthropic.com/v1/messages");
 assert.equal(captured.init.headers["x-api-key"],"anthropic-test-secret");
 assert.equal(captured.init.headers["anthropic-version"],"2023-06-01");
 const body=JSON.parse(captured.init.body);
 assert.equal(body.system,"Be concise.");
 assert.deepEqual(body.messages,[{role:"user",content:"Hello provider."}]);
 assert.equal(body.max_tokens,90);
 assert.deepEqual(result.usage,{inputTokens:10,outputTokens:5});
 assert.equal(result.text,"Hello from Claude");
});

test("provider errors classify authentication and throttling without exposing upstream messages",async()=>{
 for(const [status,code,retryable] of [[401,"PROVIDER_AUTH_FAILED",false],[403,"PROVIDER_AUTH_FAILED",false],[429,"PROVIDER_RATE_LIMITED",true],[503,"PROVIDER_REQUEST_FAILED",true]]){
  await assert.rejects(()=>readJsonResponse(jsonResponse({error:{message:"secret internal diagnostic do-not-leak"}},status),"openai"),error=>{
   assert.equal(error.code,code);assert.equal(error.retryable,retryable);
   assert.equal(error.message.includes("secret internal diagnostic"),false);
   return true;
  });
 }
});

test("request timeout remains active when caller supplies an AbortSignal",()=>{
 const controller=new AbortController();
 const combined=createRequestSignal(controller.signal,1000);
 assert.notEqual(combined,controller.signal);
 assert.equal(combined.aborted,false);
 controller.abort();
 assert.equal(combined.aborted,true);
});

test("gateway only falls back when explicitly allowed and an error is retryable",async()=>{
 const primary={kind:"chat",complete:async()=>{throw Object.assign(new Error("temporary"),{retryable:true});},stream:async function*(){}};
 const secondary={kind:"chat",complete:async()=>({text:"fallback"}),stream:async function*(){}};
 const gateway=createAiGateway({providers:{openai:primary,gemini:secondary},fallbackOrder:["gemini"]});
 await assert.rejects(()=>gateway.complete({provider:"openai",messages}));
 const result=await gateway.complete({provider:"openai",messages,allowFallback:true});
 assert.equal(result.provider,"gemini");assert.equal(result.fallbackUsed,true);assert.equal(result.text,"fallback");
});
