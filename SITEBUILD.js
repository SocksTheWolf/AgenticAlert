import { createHash } from "node:crypto";
import { accessSync, constants, readFileSync, statSync, writeFileSync } from "node:fs";
import { copyFile, glob, readFile, writeFile } from "node:fs/promises";

const lockFile = "page-lock";
const IN_DEV = process.env["IS_DEV"] === 'true' || process.argv.includes("-dev");
const SITE_URL = "https://agenticalert.download";

function checkPageLock() {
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

class AAFileModule {
  constructor(location, key) {
    this.key = key;
    this.contents = readFileSync(location, {encoding: "utf-8"});
    this.rawSize = (this.contents.length / 1024);
    this.size = `${this.rawSize.toFixed(2)}KB`;
    this.hash = createHash('sha256').update(this.contents).digest('hex');
  }
  apply(fileData) {
    return fileData.replace(this.key, IN_DEV ? this.contents : "");
  }
}

// The absolute most garbage SSG system ever lmao
// A lot of code from adapted from my other project SkyScheduler
// which has a much better custom built SSG lol
async function buildSite() {
  // check for lock file modifications
  if (checkPageLock()) {
    console.warn("build skipped");
    return;
  }

  // configs for building pages
  const skipBuildPages = [];
  const skipSitemapPages = ["**/404.html", "**/sent.html"];

  let scriptHash = "", scriptSize = "";
  const scriptVersion = await readFile("src/version.txt", {encoding: "utf-8"});

  const currentDate = new Date();
  // touch the file, we'll check mod times later
  // use the sync so we don't have to worry about flushing as much
  writeFileSync(lockFile, currentDate.toISOString());

  // Final locations for scripts
  const scriptFinalLocation = "site/agenticalert.user.js";
  const defFinalLocation = "site/agentdetections.js";
  const utilsFinalLocation = "site/agentutils.js";

  // copying file rules
  const copyFileInstructions = [
    {source: "src/agenticalert.js", dest: scriptFinalLocation},
    {source: "src/agentdetections.js", dest: defFinalLocation},
    {source: "src/agentutils.js", dest: utilsFinalLocation},
    {source: "src/version.txt", dest: "site/version"},
    {source: "icon128.png", dest: "site/icon.png"},
  ];

  // move all files to final locations, we'll write them there.
  for (const fileCopy of copyFileInstructions) {
    let destFile = fileCopy.dest;
    if (!destFile.includes("/")) {
      destFile += `/${fileCopy.source}`;
    }
    await copyFile(fileCopy.source, destFile);
  }

  const defFile = new AAFileModule(defFinalLocation, "// {-DEFINITIONS-}");
  const utilFile = new AAFileModule(utilsFinalLocation, "// {-UTILS-}");

  // modify the userscript once moved to change the resource file and add the SRI hash
  {
    let userScriptFile = await readFile(scriptFinalLocation, {encoding: "utf-8"});

    const getDeclare = (scriptName, hash) => {
      return `// @require      ${SITE_URL}/${scriptVersion}/${scriptName}.js#sha256=${hash}`;
    }

    const headerBlock = `// ==UserScript==
// @name         AgenticAlert
// @namespace    https://github.com/socksthewolf/AgenticAlert
// @author       SocksTheWolf
// @copyright    SocksTheWolf
// @homepage     ${SITE_URL}/
// @run-at       document-end
// @version      ${scriptVersion}
// @description  Detects if genAI was used in a GitHub project repository
// @tag          utilities
// @grant        none
${IN_DEV ? "" : getDeclare("agentutils", utilFile.hash)}
${IN_DEV ? "" : getDeclare("agentdetections", defFile.hash)}
// @icon         ${SITE_URL}/icon.png
// @iconURL      ${SITE_URL}/icon.png
// @icon64URL    ${SITE_URL}/icon.png
// @include      https://github.com/*/*
// @include      https://www.github.com/*/*
// @downloadURL  ${SITE_URL}/agenticalert.user.js
// @updateURL    ${SITE_URL}/agenticalert.user.js
// @supportURL   https://github.com/SocksTheWolf/AgenticAlert/issues/new/choose
// @noframes
// ==/UserScript==
`;

    userScriptFile = utilFile.apply(defFile.apply(userScriptFile)).replace("// {-USERSCRIPT-}", headerBlock);
    await writeFile(scriptFinalLocation, userScriptFile);
    scriptHash = createHash('sha256').update(userScriptFile).digest('hex');
    scriptSize = `${(userScriptFile.length / 1024).toFixed(2)}KB`;
  }

  // things that can be replaced in the section code
  const sectionFiller = new Map([
    ["{HASH}", scriptHash],
    ["{SIZE}", scriptSize],
    ["{VERSION}", scriptVersion],
    ["{UTILSIZE}", utilFile.size],
    ["{UTILHASH}", utilFile.hash],
    ["{DEFSIZE}", defFile.size],
    ["{DEFHASH}", defFile.hash],
    ["{DATE}", currentDate.getFullYear()]
  ]);

  const sections = new Map();
  // build out the HTML replacement code from each section file
  // keys are the filenames all uppercased
  for await (const sectionFile of glob("site/sections/*")) {
    const fileKey = sectionFile.replace(/(site\\sections\\|site\/sections\/|index|\.html)/g, "").toUpperCase();
    let fileContents = await readFile(sectionFile, {encoding: "utf-8"});
    sectionFiller.forEach((value, key) => {
      fileContents = fileContents.replace(key, value);
    });
    sections.set(fileKey, fileContents);
  }

  const skipSitemapRegex = new RegExp(`(${skipSitemapPages.map((itm) => itm.replace(/(\.|\/)/g, "\\$1").replace(/(\*\*)/, ".*")).join("|")})`, "i");

  // match swap with dynamic content
  const sectionInjection = (_match, p1) => {
    if (!sections.has(p1)) {
      console.error(`SITE BUILD - Missing section key ${p1}`);
      return "";
    }
    return sections.get(p1);
  };

  const sitemap_pages = [];
  // build each page in the pages dir
  for await (const pageFile of glob("site/pages/*", {exclude: skipBuildPages})) {
    if (skipSitemapRegex.test(pageFile) === false) {
      sitemap_pages.push({
        url: pageFile.replace(/(site\\pages\\|site\/pages\/|index|\.html)/g, ""),
        lastMod: statSync(pageFile).mtime.toISOString()
      });
    }
    // god this is so awful
    const outputPageFile = pageFile.replace(/(\\pages|\/pages)/g, "");
    let pageContents = await readFile(pageFile, {encoding: "utf-8"});
    // content injection is fun
    pageContents = pageContents.replace(/\{(.*)\}/g, sectionInjection);
    // dump out to file
    await writeFile(outputPageFile, pageContents);
  }

  // Build the sitemap from all the files
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${sitemap_pages.map((page) => `\t<url>\n\t\t<loc>${SITE_URL}/${page.url}</loc>\n\t\t<lastmod>${page.lastMod}</lastmod>\n\t</url>`).join('\n')}
  </urlset>`;

  await writeFile("site/sitemap.xml", sitemap);
  console.info("build complete");
}

buildSite();