import { readFile, writeFile } from "node:fs/promises";

const manifestLocation = "manifest.json";
const versionLocation = "src/version.txt";

// this is such a hack, I don't really care tho
async function updateExtensionManifest() {
  const scriptVersion = await readFile(versionLocation, {encoding: "utf-8"});
  const isInject = process.argv.includes("-start");

  const extManifest = await readFile(manifestLocation, {encoding: "utf-8"});
  const manifestData = JSON.parse(extManifest);
  manifestData.version = (isInject) ? scriptVersion : "";
  await writeFile(manifestLocation, JSON.stringify(manifestData, null, 2));
}

updateExtensionManifest();