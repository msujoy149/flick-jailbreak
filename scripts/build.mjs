import {cp,mkdir,rm} from "node:fs/promises";
await rm("dist",{recursive:true,force:true});
await mkdir("dist/src",{recursive:true});
await cp("index.html","dist/index.html");
await cp("src/main.js","dist/src/main.js");
await cp("src/api-client.js","dist/src/api-client.js");
await cp("src/catalog.js","dist/src/catalog.js");
await cp("src/styles.css","dist/src/styles.css");
console.log("Static frontend build created in dist/.");
