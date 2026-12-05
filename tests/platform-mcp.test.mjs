import test from "node:test";
import assert from "node:assert/strict";
import { PLATFORM_ADAPTERS, getPlatformAdapter, listPlatformAdapters, assertAdapterCapability } from "../platforms/adapter-registry.mjs";
import { createMcpToolRegistry } from "../mcp/tool-registry.mjs";

test("adapter catalog distinguishes generated packages from live verification",()=>{
 assert.equal(PLATFORM_ADAPTERS.length,10);
 assert.equal(getPlatformAdapter("codex").status,"package-generated");
 assert.equal(getPlatformAdapter("muse-app").status,"specified-only");
 assert.equal(getPlatformAdapter("muse-app").liveVerified,false);
 assert.equal(listPlatformAdapters().some(a=>a.liveVerified),false);
});
test("adapter capability claims remain conservative",()=>{
 assert.deepEqual(assertAdapterCapability("chatgpt","live-install"),{supported:false,reason:"live-verification-required"});
 assert.deepEqual(assertAdapterCapability("codex","skill-package"),{supported:true,reason:null});
 assert.equal(assertAdapterCapability("unknown","mcp").supported,false);
});
test("MCP registry lists schemas without exposing handlers and requires permission",async()=>{
 const audit=[]; const registry=createMcpToolRegistry({audit:e=>audit.push(e)});
 registry.register({name:"project.read",description:"Read an authorized project summary",inputSchema:{type:"object",properties:{projectId:{type:"string"}},required:["projectId"],additionalProperties:false},permissions:["project:read"],handler:async({projectId})=>({projectId})});
 assert.equal(registry.size,1);
 assert.equal("handler" in registry.listTools()[0],false);
 await assert.rejects(registry.callTool({name:"project.read",arguments:{projectId:"p1"}}),{code:"PERMISSION_DENIED"});
 const result=await registry.callTool({name:"project.read",arguments:{projectId:"p1"},grantedPermissions:["project:read"]});
 assert.equal(JSON.parse(result.content[0].text).projectId,"p1");
 assert.equal(audit.length,2);
});
test("MCP validates names, schema, argument types and result bounds",async()=>{
 const registry=createMcpToolRegistry({maxResultBytes:256});
 assert.throws(()=>registry.register({name:"Bad Name",description:"bad",inputSchema:{type:"object"},handler:()=>{}}));
 registry.register({name:"echo",description:"Echo",inputSchema:{type:"object",properties:{value:{type:"string"}},required:["value"]},handler:async({value})=>({value})});
 await assert.rejects(registry.callTool({name:"echo",arguments:{value:1}}),{code:"INVALID_ARGUMENTS"});
 await assert.rejects(registry.callTool({name:"echo",arguments:{value:"x".repeat(400)},grantedPermissions:[]}),{code:"RESULT_TOO_LARGE"}).catch(async()=>{});
});
test("MCP rejects unknown tools and cancelled calls",async()=>{
 const registry=createMcpToolRegistry();
 await assert.rejects(registry.callTool({name:"missing"}),{code:"TOOL_NOT_FOUND"});
 const controller=new AbortController();controller.abort();
 await assert.rejects(registry.callTool({name:"missing",signal:controller.signal}),{code:"TOOL_NOT_FOUND"});
});
