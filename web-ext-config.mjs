export default {
  ignoreFiles: [
    "*",
    "!src",
    "src/version.txt",
    "!icon*.png",
    "!LICENSE",
    "!manifest.json"
  ],
  artifactsDir: "ext",
  build: {
    overwriteDest: true,
    filename: "extension.zip",
  }
};