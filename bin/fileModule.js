import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { isInDev } from "./utils.js";

export class AAFileModule {
  constructor(location, key) {
    this.key = key;
    this.contents = readFileSync(location, {encoding: "utf-8"});
    this.rawSize = (this.contents.length / 1024);
    this.size = `${this.rawSize.toFixed(2)}KB`;
    this.hash = createHash('sha256').update(this.contents).digest('hex');
  }
  apply(fileData) {
    return fileData.replace(this.key, isInDev() ? this.contents : "");
  }
}