// AgenticAlert - a notifier for slop/vibe/gpt repositories
// Copyright (C) 2026-present SocksTheWolf
//
// Licensed under GPL: https://agenticalert.download/LICENSE.txt

//// LEVELS

// because I keep making mistakes here
const aaStatus = Object.freeze({
  NONE: "none",
  DANGER: "danger",
  WARN: "warning",
  SAFE: "safe",
  INFO: "info",
  ERROR: "error"
})

//// Helpers
const aiRegexSafeArray = (arr) => {
  return arr.map((itm) => itm.replace(/(\*|\.|\-)/g, "\\$1"));
}
const aiRegexReplaceSpace = (arr) => {
  return arr.map((itm) => itm.replace(/\s/g, "[\\s|\\W]"));
}

// pluralizes words
const pluralize = (items, word, multiple="s", noNumber=false) => {
  const number = items.length ?? items;
  return `${!noNumber ? number + " ": ""}${word}${number>1?multiple:""}`;
}

const dedupeArray = (arr, considerFunc=null) => {
  const uniqueValues = [];
  if (arr.length == 0) {
    return uniqueValues;
  }
  arr.forEach(itm => {
    if (itm === undefined || itm === null)
      return;

    // the stupidest callable
    if (considerFunc !== null) {
      // if the consideration function returns false, do not process
      if (!considerFunc(itm))
        return;
    }
    if (!uniqueValues.includes(itm)) {
      uniqueValues.push(itm);
    }
  });
  return uniqueValues;
};

//// MODULES
const AIModuleType = Object.freeze({
  NONE: 0,
  SAFE: 1,
  UNSAFE: 2
});

const remapModules = (moduleMap) => {
  let out = [];
  for (const [key, value] of moduleMap.entries()) {
    out = out.concat(value.map(itm => `${itm}/${key}`));
  }
  return out;
}

const checkModuleCollision = (user, module) => {
  if (user === undefined) {
    return AIModuleType.NONE;
  }
  const lowerUser = user.toLowerCase(), moduleLower = module.toLowerCase();
  if (unsafeRecompModuleNames.has(moduleLower)) {
    // from an unsafe source
    if (unsafeRecompModuleNames.get(moduleLower).includes(lowerUser)) {
      return AIModuleType.UNSAFE;
    }
    return AIModuleType.SAFE;
  }
  if (safeRecompModuleNames.has(moduleLower) && safeRecompModuleNames.get(moduleLower).includes(lowerUser)) {
    return AIModuleType.SAFE;
  }
  return AIModuleType.NONE;
}

const isModuleSafeListed = (user, module) => {
  if (user === undefined || safeRecompModuleNames.size == 0) {
    return false;
  }
  const lowerUser = user.toLowerCase(), moduleLower = module.toLowerCase();
  return (safeRecompModuleNames.has(moduleLower) && safeRecompModuleNames.get(moduleLower).includes(lowerUser));
}

//// MISC REGEX
const githubURIRegex = /https:\/\/(?:www\.)?github\.com\/([a-z0-9_\-]{1,39})\/([\w\.\-]+)/i;
const spaceReg = "[\\s|\\W|\-]", optSpace = spaceReg + "?";