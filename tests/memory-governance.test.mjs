import test from "node:test";
import assert from "node:assert/strict";
import { inspectMemoryContent, hashMemoryContent, validateMemoryGovernance } from "../ai/memory-governance.mjs";

test("memory policy blocks common credential patterns without echoing secret values",()=>{
 const result=inspectMemoryContent("deploy with api_key=sk_test_1234567890abcdef");
 assert.equal(result.allowed,false);
 assert.deepEqual(result.reasons,["api_key_assignment"]);
 assert.equal(JSON.stringify(result).includes("sk_test"),false);
});

test("memory policy permits ordinary preferences and facts",()=>{
 assert.equal(inspectMemoryContent("The user prefers concise technical reports.").allowed,true);
});

test("content hashes normalize case and whitespace for same-owner duplicate checks",()=>{
 assert.equal(hashMemoryContent("  Hello   WORLD "),hashMemoryContent("hello world"));
 assert.notEqual(hashMemoryContent("hello"),hashMemoryContent("hello!"));
});

test("governance scores are bounded and expiry must be parseable",()=>{
 assert.equal(validateMemoryGovernance({importance:1,confidence:0,expiresAt:"2030-01-01T00:00:00Z"}),null);
 assert.match(validateMemoryGovernance({importance:1.1}),/importance/);
 assert.match(validateMemoryGovernance({confidence:-0.1}),/confidence/);
 assert.match(validateMemoryGovernance({expiresAt:"tomorrow-ish"}),/expiresAt/);
});
