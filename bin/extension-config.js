export const extensionConfig = {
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
};