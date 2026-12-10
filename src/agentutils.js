// AgenticAlert - a notifier for slop/vibe/gpt repositories
// Copyright (C) 2026-present SocksTheWolf
//
// Licensed under GPL: https://agenticalert.download/LICENSE.txt

const aiRegexSafeArray = (arr) => {
  return arr.map((itm) => itm.replace(/(\*|\.|\-)/g, "\\$1"));
}
const aiSanitizeAllRegex = (arr) => {
  return arr.map((itm) => itm.replace(/(\*|\.|\-|\+|\[|\])/g, "\\$1"));
}
const aiRegexReplaceSpace = (arr) => {
  return arr.map((itm) => itm.replace(/\s/g, "[\\s|\\W]"));
}

// pluralizes words
const pluralize = (items, word, multiple="s", noNumber=false) => {
  const number = items.length ?? items;
  return `${!noNumber ? number: ""} ${word}${number>1?multiple:""}`;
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

const isCopilot = (num) => {
  return num === 175728472 || num === 198982749 || num === 223556219;
}

const githubURIRegex = /https:\/\/(?:www\.)?github\.com\/([a-z0-9_\-]{1,39})\/([\w\.\-]+)/i;
const optSpace = "[\\s|\\W]?";