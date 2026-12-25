import { argv } from "node:process";
import { buildDefinitions } from "./bin/compiler.js";
import { buildWebExtension, lintWebExtension, runWebExtension } from "./bin/extension.js";
import { buildSite } from "./bin/site.js";

async function runBuild() {
  // this is ugly bad but w/e
  for (const command of argv) {
    switch (command) {
      case "-defs":
        await buildDefinitions();
      break;
      case "-site":
        await buildDefinitions();
        await buildSite();
      break;
      case "-runext":
        await buildDefinitions();
        await runWebExtension();
      break;
      case "-buildext":
        await buildDefinitions();
        await buildWebExtension();
      break;
      case "-lintext":
        await buildDefinitions();
        await lintWebExtension();
      break;
    }
  }
}

runBuild();