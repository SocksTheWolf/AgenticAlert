import { readFile, writeFile } from "node:fs/promises";
const webExt = await import("web-ext");

const extensionConfig = {
  sourceDir: process.cwd(),
  ignoreFiles: [
    "*",
    "!src",
    "src/version.txt",
    "!icon*.png",
    "!LICENSE",
    "!manifest.json"
  ],
  artifactsDir: "ext",
  overwriteDest: true,
  filename: "extension.zip",
  startUrl: "https://github.com/SocksTheWolf/AgenticAlert/wiki/Testing",
};

// this is such a hack, I don't really care tho
export async function updateExtensionManifest(shouldAdd) {
  console.log(` --- ${shouldAdd?"Updating":"Removing"} Manifest ---`);
  const manifestLocation = "manifest.json";
  const scriptVersion = await readFile("src/version.txt", {encoding: "utf-8"});

  const extManifest = await readFile(manifestLocation, {encoding: "utf-8"});
  const manifestData = JSON.parse(extManifest);
  manifestData.version = (shouldAdd) ? scriptVersion : "";
  await writeFile(manifestLocation, JSON.stringify(manifestData, null, 2));
}

export async function runWebExtension() {
  await updateExtensionManifest(true);
  console.log(` --- Running Ext ---`);
  await webExt.cmd.run(extensionConfig).then(async (_nothing) => {
    await updateExtensionManifest(false);
  });
}
export async function buildWebExtension() {
  await updateExtensionManifest(true);
  console.log(` --- Building Ext ---`);
  await webExt.cmd.build(extensionConfig, {shouldExitProgram: false}).then(async (_nothing) => {
    await updateExtensionManifest(false);
  });
}

export async function lintWebExtension() {
  await updateExtensionManifest(true);
  console.log(` --- Linting Ext ---`);
  await webExt.cmd.lint(extensionConfig, {shouldExitProgram: false}).then(async (_nothing) => {
    await updateExtensionManifest(false);
  });
}