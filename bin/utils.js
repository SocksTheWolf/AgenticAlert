
export function isInDev() {
  return process.env["IS_DEV"] === 'true' || process.argv.includes("-dev");
}