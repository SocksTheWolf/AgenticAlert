import { createContext, Script } from 'node:vm';
import { readFile, writeFile } from 'node:fs/promises';

async function runDMC() {
  console.log(` --- Compiling definitions ---`);
  // read both files in the data directory
  const defs = await readFile("data/definitions.js", {encoding: "utf-8"});
  const wrapper = await readFile("data/wrapper.js", {encoding: "utf-8"});
  // create a context (we'll use this to get the output of the data)
  const output = createContext({
    outputData: [],
    print: console.log,
  });
  // combine both scripts into a script object
  const combinedScript = new Script(`${wrapper};${defs}`);
  // execute the script in a context
  combinedScript.runInNewContext(output);
  // join the output data together
  const precompiledOutput = `// NOTE: Everything below here is statically precompiled from the data directory
${output.outputData.join("\n")}`;

  // replace the data in the definitions file and write it to our detections
  const replacedFile = defs.replace(/(\/\/ STATIC<<<.*>>>STATIC)/ms, precompiledOutput);
  await writeFile("src/agentdetections.js", replacedFile);
  console.log(` --- COMPLETE ---`);
}

runDMC();