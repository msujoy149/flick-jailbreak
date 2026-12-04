import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const registry=JSON.parse(await readFile(path.join(root,"skills/registry.json"),"utf8"));
test("platform builder generates Codex, Claude Code and Muse Code bundles",async()=>{
 execFileSync(process.execPath,["scripts/build-platform-skills.mjs"],{cwd:root});
 await access(path.join(root,"dist/platforms/codex/.agents/skills"));
 await access(path.join(root,"dist/platforms/muse-code/.agents/skills"));
 await access(path.join(root,"dist/platforms/claude-code/.claude/skills"));
 await access(path.join(root,"dist/platforms/gemini-cli/.gemini/skills"));
 await access(path.join(root,"dist/platforms/chatgpt/skills"));
 await access(path.join(root,"dist/platforms/gemini-app/skills"));
 await access(path.join(root,"dist/platforms/google-ai-studio/SYSTEM-INSTRUCTIONS.md"));
 await access(path.join(root,"dist/platforms/google-ai-studio/skills"));
});
test("generated skill metadata follows host requirements and preserves instructions",async()=>{
 const sample=registry.skills[0];
 const slug=(sample.id+"-"+sample.name).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
 for(const [platform,rootDir] of [["codex",".agents/skills"],["muse-code",".agents/skills"],["claude-code",".claude/skills"],["gemini-cli",".gemini/skills"],["chatgpt","skills"],["gemini-app","skills"]]){
  const file=await readFile(path.join(root,"dist/platforms",platform,rootDir,slug,"SKILL.md"),"utf8");
  assert.match(file,/^---\nname: [a-z0-9-]+\ndescription: ".+"\n---\n/);
  assert.match(file,/## Operating instructions/);
  assert.match(file,/## Required workflow/);
 }
});
test("platform manifest does not claim live verification",async()=>{
 const manifest=JSON.parse(await readFile(path.join(root,"dist/platforms/manifest.json"),"utf8"));
 assert.deepEqual(manifest.targets.map(t=>t.id),["codex","claude-code","muse-code","gemini-cli","chatgpt","gemini-app"]);
 assert.ok(manifest.targets.every(t=>t.liveVerified===false));
 const aiStudio=await readFile(path.join(root,"dist/platforms/google-ai-studio/SYSTEM-INSTRUCTIONS.md"),"utf8");
 assert.match(aiStudio,/Required workflow/);
});
