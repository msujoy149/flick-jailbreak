import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { deflateRawSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const crc32 = buffer => {
 let crc=0xffffffff;
 for(const byte of buffer){
  crc^=byte;
  for(let bit=0;bit<8;bit++) crc=(crc>>>1)^((crc&1)?0xedb88320:0);
 }
 return (crc^0xffffffff)>>>0;
};
const makeZip = entries => {
 const local=[],central=[];
 let offset=0;
 for(const [name,content] of entries){
  const nameBytes=Buffer.from(name);
  const raw=Buffer.from(content);
  const compressed=deflateRawSync(raw);
  const crc=crc32(raw);
  const lh=Buffer.alloc(30);
  lh.writeUInt32LE(0x04034b50,0); lh.writeUInt16LE(20,4); lh.writeUInt16LE(0x0800,6);
  lh.writeUInt16LE(8,8); lh.writeUInt32LE(crc,14); lh.writeUInt32LE(compressed.length,18);
  lh.writeUInt32LE(raw.length,22); lh.writeUInt16LE(nameBytes.length,26);
  local.push(lh,nameBytes,compressed);
  const ch=Buffer.alloc(46);
  ch.writeUInt32LE(0x02014b50,0); ch.writeUInt16LE(20,4); ch.writeUInt16LE(20,6);
  ch.writeUInt16LE(0x0800,8); ch.writeUInt16LE(8,10); ch.writeUInt32LE(crc,16);
  ch.writeUInt32LE(compressed.length,20); ch.writeUInt32LE(raw.length,24);
  ch.writeUInt16LE(nameBytes.length,28); ch.writeUInt32LE(offset,42);
  central.push(ch,nameBytes);
  offset+=lh.length+nameBytes.length+compressed.length;
 }
 const centralSize=central.reduce((n,b)=>n+b.length,0);
 const end=Buffer.alloc(22);
 end.writeUInt32LE(0x06054b50,0); end.writeUInt16LE(entries.length,8); end.writeUInt16LE(entries.length,10);
 end.writeUInt32LE(centralSize,12); end.writeUInt32LE(offset,16);
 return Buffer.concat([...local,...central,end]);
};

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

const claudeAppRoot=path.join(root,"dist","platforms","claude-app");
const claudeZipRoot=path.join(claudeAppRoot,"zips");
await mkdir(claudeZipRoot,{recursive:true});
const claudeReadme=[
 "# Claude Skills upload package",
 "",
 "Each ZIP in zips/ is one independently uploadable Claude custom skill. Upload from Claude > Customize > Skills > Create skill > Upload a skill. Enable code execution and file creation where required by your plan or organization.",
 "",
 "Each archive contains exactly one root skill folder with a lowercase skill.md and required YAML name/description metadata. Review and enable skills individually; upload availability and organization policy are controlled by Anthropic.",
 "",
 "This export is packaging-verified only. It does not prove upload or runtime invocation."
].join("\\n")+"\\n";
for(const skill of registry.skills){
 const source=await readFile(path.join(root,"skills",skill.entrypoint),"utf8");
 const body=source.replace(/^---\\r?\\n[\\s\\S]*?\\r?\\n---\\r?\\n?/,"").trimStart();
 const slug=safeName(skill.id+"-"+skill.name);
 const description=("Use for "+skill.scope.toLowerCase()+". Activate when the user requests work in this specialist area.").slice(0,200);
 const skillText=["---","name: "+slug,"description: "+quote(description),"---","",body.trimEnd(),""].join("\\n");
 const zip=makeZip([[slug+"/skill.md",skillText]]);
 await writeFile(path.join(claudeZipRoot,slug+".zip"),zip);
}
await writeFile(path.join(claudeAppRoot,"README.md"),claudeReadme);


const chatgptRoot=path.join(root,"dist","platforms","chatgpt","zips");
await mkdir(chatgptRoot,{recursive:true});
for(const skill of registry.skills){
 const source=await readFile(path.join(root,"skills",skill.entrypoint),"utf8");
 const body=source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/,"").trimStart();
 const slug=safeName(skill.id+"-"+skill.name);
 const description=("Use for "+skill.scope.toLowerCase()+". Activate when the user requests work in this specialist area.").slice(0,200);
 const skillText=["---","name: "+slug,"description: "+quote(description),"---","",body.trimEnd(),""].join("\n");
 const zip=makeZip([[slug+"/SKILL.md",skillText]]);
 await writeFile(path.join(chatgptRoot,slug+".zip"),zip);
}
await writeFile(path.join(root,"dist","platforms","chatgpt","README.md"),[
 "# ChatGPT Skills upload package",
 "",
 "This folder contains one ZIP per canonical Flick skill. In an eligible ChatGPT workspace, open Plugins → Skills → Add → Upload from your computer and upload each ZIP as-is.",
 "",
 "Skills availability and uploading depend on ChatGPT plan, workspace configuration and administrator permissions. The generated archives are format-packaged; this build does not upload them to an account or verify runtime activation.",
 "",
 "Review each skill before uploading. ChatGPT scans uploaded skills and may mark some as Needs Review or Blocked."
].join("\n")+"\n");

const manifest={schemaVersion:1,canonicalRegistry:"skills/registry.json",generatedAtBuild:true,targets:[...targets.map(t=>({id:t.id,format:t.format,output:"dist/platforms/"+t.id+"/"+t.root,support:"package-generated",liveVerified:false})),{id:"claude-app",format:"anthropic-custom-skill-zip",output:"dist/platforms/claude-app/zips",support:"package-generated",liveVerified:false},{id:"chatgpt",format:"openai-agent-skill-zip",output:"dist/platforms/chatgpt/zips",support:"package-generated",liveVerified:false}]};
await mkdir(path.join(root,"dist","platforms"),{recursive:true});
await writeFile(path.join(root,"dist","platforms","manifest.json"),JSON.stringify(manifest,null,2)+"\n");
console.log("Generated "+built.length+" platform skill files across "+targets.length+" targets and "+registry.skills.length+" Claude plus "+registry.skills.length+" ChatGPT upload ZIPs.");
