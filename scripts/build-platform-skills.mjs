import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registry = JSON.parse(await readFile(path.join(root, "skills/registry.json"), "utf8"));
const targets = [
 { id:"codex", root:".agents/skills", format:"agents-skills-v1" },
 { id:"claude-code", root:".claude/skills", format:"claude-agent-skills-v1" },
 { id:"muse-code", root:".agents/skills", format:"agents-skills-v1" },
 { id:"gemini-cli", root:".gemini/skills", format:"gemini-cli-agent-skills-v1" },
 { id:"antigravity", root:".agents/skills", format:"antigravity-agent-skills-v1" }
];
const safeName = value => value.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const quote = value => JSON.stringify(value);
const built=[];
const antigravityRules=await readFile(path.join(root,"platforms/antigravity/AGENTS.md"),"utf8");
for (const target of targets) {
 const outRoot=path.join(root,"dist","platforms",target.id,target.root);
 if(target.id==="antigravity") {
  await mkdir(path.join(root,"dist","platforms",target.id),{recursive:true});
  await writeFile(path.join(root,"dist","platforms",target.id,"AGENTS.md"),antigravityRules);
 }
 for (const skill of registry.skills) {
  const source=await readFile(path.join(root,"skills",skill.entrypoint),"utf8");
  const body=source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/,"").trimStart();
  const slug=safeName(skill.id+"-"+skill.name);
  const description="Use for "+skill.scope.toLowerCase()+". Activate when the user requests work in this specialist area.";
  const frontmatter=["---","name: "+slug,"description: "+quote(description),"---",""].join("\n");
  const folder=path.join(outRoot,slug);
  await mkdir(folder,{recursive:true});
  await writeFile(path.join(folder,"SKILL.md"),frontmatter+body+"\n");
  built.push({platform:target.id,skill:skill.id});
 }
 await mkdir(path.join(root,"dist","platforms",target.id),{recursive:true});
 await writeFile(path.join(root,"dist","platforms",target.id,"INSTALL.md"),[
  "# "+target.id+" skill bundle","","Format: "+target.format,"",
  "Copy the generated "+target.root+" directory into the target repository root. Review skills before enabling them.","",
  "These are instruction bundles. Tool permissions, approvals, host policies and user authorization remain controlled by the target platform."
 ].join("\n")+"\n");
}
const manifest={schemaVersion:1,canonicalRegistry:"skills/registry.json",generatedAtBuild:true,targets:targets.map(t=>({id:t.id,format:t.format,output:"dist/platforms/"+t.id+"/"+t.root,support:"package-generated",liveVerified:false}))};
await mkdir(path.join(root,"dist","platforms"),{recursive:true});
await writeFile(path.join(root,"dist","platforms","manifest.json"),JSON.stringify(manifest,null,2)+"\n");
console.log("Generated "+built.length+" platform skill files across "+targets.length+" targets.");
