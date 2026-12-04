import test from "node:test";
import assert from "node:assert/strict";
import {allSkills,baselineSkills,additionalSkills,filterSkills,classifyTask} from "../src/catalog.js";
test("19 immutable baseline skill IDs are present",()=>{assert.equal(baselineSkills.length,19);baselineSkills.forEach((s,i)=>assert.equal(s.id,"FSK-"+String(i+1).padStart(3,"0")));});
test("60 additional planned skills have IDs FSK-020 through FSK-079",()=>{assert.equal(additionalSkills.length,60);additionalSkills.forEach((s,i)=>assert.equal(s.id,"FSK-"+String(i+20).padStart(3,"0")));});
test("all 79 skill IDs are unique",()=>assert.equal(new Set(allSkills.map(s=>s.id)).size,79));
test("catalogue search matches name, ID, scope and category",()=>{assert.equal(filterSkills(allSkills,"reverse engineering").length>=1,true);assert.equal(filterSkills(allSkills,"FSK-001").length,1);assert.equal(filterSkills(allSkills,"MCP").length>=1,true);});
test("tier filters preserve baseline and additional counts",()=>{assert.equal(filterSkills(allSkills,"","baseline").length,19);assert.equal(filterSkills(allSkills,"","additional").length,60);});
test("natural language classifier identifies common task categories",()=>{assert.equal(classifyTask("Audit this app for vulnerabilities"),"Security review");assert.equal(classifyTask("Design a responsive website"),"Web engineering");assert.equal(classifyTask("Document this API endpoint"),"API engineering");assert.equal(classifyTask("Create a regression test plan"),"Testing & quality");assert.equal(classifyTask("Research database options"),"Research & documentation");assert.equal(classifyTask("Help me plan my project"),"General engineering");});
