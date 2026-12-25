import { accessSync, constants, statSync, writeFileSync } from "node:fs";

const lockFile = "page-lock";

export function checkPageLock() {
  try {
    accessSync(lockFile, constants.R_OK | constants.W_OK);
  } catch(_err) {
    return false;
  }

  const currentTime = new Date();
  // if modification is within a 3s window, drop the change
  let modTime = statSync(lockFile).mtime;
  modTime.setSeconds(modTime.getSeconds() + 3);
  return modTime > currentTime;
}

export function writePageLock() {
  const currentDate = new Date();
  // touch the file, we'll check mod times later
  // use the sync so we don't have to worry about flushing as much
  writeFileSync(lockFile, currentDate.toISOString());
}