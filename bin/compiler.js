import { createContext, Script } from 'node:vm';
import { readFile, writeFile } from 'node:fs/promises';

export async function buildDefinitions() {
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
  const precompiledOutput = `// NOTE: Statically precompiled variables from data directory
${output.outputData.join("\n")}`;

  // replace the data in the definitions file and write it to our detections
  // nuke out the section and append to the bottom to prevent replacement string bs
  const replacedFile = defs.replace(/(\/\/ STATIC<<<.*>>>STATIC)/ms, "");
  await writeFile("src/agentdetections.js", replacedFile + precompiledOutput);
}