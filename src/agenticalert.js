// {-USERSCRIPT-}
/*
  AgenticAlert - a notifier for slop/vibe/gpt repositories
  Copyright (C) 2026-present SocksTheWolf

  This program is free software: you can redistribute it and/or modify
  it under the terms of the GNU General Public License as published by
  the Free Software Foundation, either version 3 of the License, or
  (at your option) any later version.

  This program is distributed in the hope that it will be useful,
  but WITHOUT ANY WARRANTY; without even the implied warranty of
  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
  GNU General Public License for more details.

  You should have received a copy of the GNU General Public License
  along with this program.  If not, see {http://www.gnu.org/licenses/}.

  Home: https://github.com/socksthewolf/agenticalert
*/
// {-UTILS-}
// {-DEFINITIONS-}
/*************************************************/
// Label and Reflow Prevention
/*************************************************/
// this is our label element, if it ever gets removed, this is reinjected.
let aiLabelElement = null;
// this is our scan instance, and we use it for evil.
let scanCheck = null;

// List of github elements, for easy of maintaining and updating later :)
const ghElements = {
  // IDS
  title: "repo-title-component",
  popRoot: "__primerPortalRoot__",
  // Query selectors
  readme: ".markdown-body",
  gitModule: ".react-directory-filename-cell a[title='.gitmodules']",
  fork: `span[data-testid="fork-parent"]`,
  branchSelector: "#ref-picker-repos-header-ref-selector",
  branchName: "#ref-picker-repos-header-ref-selector * span:last-of-type",
  description: "p[class*='description']",
};

function updateAILabelElement(tag, value) {
  const shouldRemove = (value === null);
  const activeElement = document.getElementById("agenticAlertLabel") ?? aiLabelElement;
  if (shouldRemove) {
    activeElement.removeAttribute(tag);
    aiLabelElement.removeAttribute(tag);
  } else if (tag === "text") {
    activeElement.innerText = aiLabelElement.innerText = value;
  } else {
    activeElement.setAttribute(tag, value);
    aiLabelElement.setAttribute(tag, value);
  }
}

function addAILabelElement() {
  if (aiLabelElement === null) {
    console.error("AgenticAlert: Attempted to add label but element was null");
    return;
  }
  const titleComp = document.getElementById(ghElements.title);
  if (titleComp)
    titleComp.firstChild.appendChild(aiLabelElement);
}

function observeAIMutation() {
  pageMutationObserver.disconnect();
  // ideally, this will be less of a performance hit than just reading the body
  pageMutationObserver.observe(document.head, {childList: true});
  // otherwise, this'll do everything.
  //pageMutationObserver.observe(document.body, {childList: true, subtree: true});
}

const pageMutationObserver = new MutationObserver(async () => {
  if (!document.getElementById("agenticAlertLabel"))
    addAILabelElement(); // if our label is gone, push a new one immediately.

  if (!document.getElementById(ghElements.title)) {
    console.debug(`AgenticAlert: skipping page mutation, no titles.`);
    return;
  }
  if (scanCheck !== null && !scanCheck.checkIfCurPageSame()) {
    await scanCheck.shouldRunScan();
  }
});

/*************************************************/
// The actual scanner
/*************************************************/
class AgenticAlertScan {
  // user: undefined|string
  // project: undefined|string
  // url: undefined|string

  // debug: {}
  // repo: {}
  // output: {}
  // rules: {}
  // results: {}

  constructor(url) {
    // This should explicitly not reset the url, project or user properties.
    this.rules = {
      detectZedDuo: true,
      dangerNumber: 2,
      // 70% of poison commands must match
      claudeSafeMatch: Math.floor(claudeDenyCount * .7),
      // <5 seconds
      dirLoadTimeout: 1000,
      // time between retrying requests
      requestRetryDelay: 5,
      // time between a request timing out to retry
      requestTimeoutRetryDelay: 2
    };
    this.debug = {
      skipContrib: false,
      skipMetadata: false,
      skipCommitScan: false,
      skipGitIgnore: false,
      skipBranchPrefix: false,
      skipActivityScan: false,
      skipFileScan: false,
      skipDescription: false,
      skipREADME: false,
    };
    this.reset();
    updateAILabelElement("text", "AgenticAlert is stuck, try refreshing");
    updateAILabelElement("status", aaStatus.NONE);
    if (url !== null)
      this.create(url);
  }

  reset() {
    this.repo = {
      // networkError: undefined|true
      // copilot: undefined|true
      // hasIgnore: undefined|true
      // hasClaudeDir: undefined|true
      // hasAgents: undefined|true
      // hasLLMs: undefined|true
      // branchName: undefined|string
    };

    // TODO: Once the full data has been done, modify output/results
    // and remove older ways of writing output.
    this.output = {
      // text
      // title
      // status
      // link
    }
    // These are combined detections. Used as a general summary.
    this.detections = {
      agents: [],
      files: [],
      phrases: [],
    }
    this.results = {
      // Major Result Keys
      danger: [],
      warning: [],
      info: [],
      // Test Results
      test: {},
    }
  }

  create(url) {
    this.reset();
    const match = githubURIRegex.exec(url);
    if (match !== null && match.length === 3) {
      this.user = match[1];
      this.project = match[2];
      this.url = url;
      return true;
    }
    return false;
  }
  checkIfCurPageSame() {
    const match = githubURIRegex.exec(document.location.href);
    if (match !== null && match.length === 3)
      return this.user === match[1] && this.project === match[2];
    return false;
  }

  updateOutput(key, value) {
    if (value === null)
      delete this.output[key];
    else
      this.output[key] = value;
  }

  addOutput(test, key, value) {
    if (key !== "matches" && key !== "count")
      this.updateOutput(key, value);

    if (value === null) {
      delete (this.results.test[test])[key];
    } else {
      if (this.results.test[test] === undefined) {
        this.results.test[test] = {};
      }
      (this.results.test[test])[key] = value;
      if (key === "status") {
        this.results[value].push(test);
      }
      if (key === "matches") {
        (this.results.test[test])["count"] = value.length;
      }
    }
  }

  addOutputResult(kind, val) {
    if (!Object.hasOwn(this.detections, kind))
      return;

    this.detections[kind] = dedupeArray(this.detections[kind].concat(val));
  }

  writeOutput() {
    const propertiesDefined = Object.getOwnPropertyNames(this.output);
    propertiesDefined.forEach((prop) => {
      updateAILabelElement(prop, this.output[prop]);
    });
  }

  parseForAgents(data) {
    let execRes, agentNames = [], coCount = 0, nonCount = 0;
    // loop through regex matches
    authorRegex.lastIndex = 0;
    while ((execRes = authorRegex.exec(data)) !== null) {
      // cleanup bad entries
      execRes = execRes.filter((itm) => itm !== undefined);
      // our match will always be in index 1
      let num = Number(execRes[1]);
      if (execRes[0].includes("in/")) // is integration
        num = aiAgentIntegrations.get(num);
      if (num === 175728472 || num === 198982749 || num === 223556219)
        ++coCount;
      else
        ++nonCount;
      agentNames.push(aiAgents.get(num).name);
    }
    return {names: agentNames, copilotCount: coCount, nonCopilot: nonCount };
  }

  extractPhraseData(contentText) {
    const results = {
      weakMatches: [],
      strongMatches: [],
      uniqueMatches: []
    };
    // take the text and normalize the devil out of it.
    const cleanedContent = contentText.replace(/[\n|\s]+/g, " ");
    [...cleanedContent.matchAll(combinedAIPhraseRegex)].forEach((itm) => {
      let matchStr;
      if (itm.groups.module !== undefined) {
        matchStr = itm.groups.module;
        // NOTE: we only check for safe here, as bad phrase regex uses the combined usr/module match
        if (isModuleSafeListed(this.user, matchStr))
          return;

        // modules go in the strong hole
        results.strongMatches.push(itm.groups.module);
      } else if (itm.groups.strong !== undefined) {
        matchStr = itm.groups.strong;
        // check if the name has potential false positives and check against
        // our potential false positive list
        results.strongMatches.push(itm.groups.strong);
      } else {
        matchStr = itm.groups.weak;
        results.weakMatches.push(itm.groups.weak);
      }
      if (!results.uniqueMatches.includes(matchStr)) {
        results.uniqueMatches.push(matchStr);
      }
    });
    return results;
  }

  contentJudge(content) {
    const results = {
      items: content.match(aiFileNameRegex) ?? [],
      count: 0,
      color: aaStatus.WARN,
      hasAgents: false,
      hasLLMs: false,
      hasClaudeDir: false,
      hasZed: false
    };
    // snapshot of the results before we add special items
    results.count = results.items.length;
    // determine if we should elevate the response
    if (results.count >= this.rules.dangerNumber) {
      results.color = aaStatus.DANGER;
    }
    // push our special detections if we have other markers
    if ((/^agents\.md/im).test(content)) {
      results.items.push("AGENTS.md");
      results.hasAgents = true;
      this.repo.hasAgents = true;
    }
    if ((/^llms?\.txt/im).test(content)) {
      results.items.push("llms.txt");
      results.hasLLMs = true;
      this.repo.hasLLMs = true;
    }
    if ((/^\.zed/im).test(content)) {
      results.items.push(".zed");
      results.hasZed = true;
      this.repo.hasZed = true;
    }
    if ((/^\.gitignore/im).test(content))
      this.repo.hasIgnore = true;
    if ((/^\.claude/im).test(content))
      results.hasClaudeDir = true;

    // if you have both special flags, that's very suspicious
    if (results.hasZed && results.hasAgents && this.rules.detectZedDuo) {
      if (results.count < this.rules.dangerNumber)
        results.color = aaStatus.WARN;
      results.count += 2;
    }
    return results;
  }
  countJudge(resultNum) {
    return resultNum >= this.rules.dangerNumber ? aaStatus.DANGER : aaStatus.WARN;
  }

  makeGithubLink(path) {
    return `https://github.com/${this.user}/${this.project}/${path}`;
  }

  async fetchGithub(url, fetchOptions={}, max_attempts=5, timeout=13000) {
    return await this.fetch(this.makeGithubLink(url), fetchOptions, max_attempts, timeout);
  }

  async fetch(url, fetchOptions={}, max_attempts=5, timeout=13000) {
    let attempts = 0, gotData = false, data = null;
    const initialText = aiLabelElement.innerText;
    // lambda for writing out progress text good
    const getAttemptString = (words) => {
      return `${initialText} - ${words}. Attempt: ${attempts}/${max_attempts}`;
    };
    // lambda for adding a delay between requests, default ~5s
    const sleepRequest = async (time=5000) => {
      await new Promise(r => setTimeout(r, time));
    };
    const fetchHeaders = fetchOptions.headers ?? {
      "X-Requested-With": "XMLHttpRequest",
      "Github-Verified-Fetch": true,
    };
    // add json headers
    if (fetchOptions.output === "json" || fetchOptions.output === "plainjson") {
      fetchHeaders["Accept"] = "application/json";
    }
    while (attempts < max_attempts) {
      const fetchTimeout = new AbortController();
      updateAILabelElement("text", `${initialText} - Fetching GitHub data...`);
      try {
        ++attempts;
        const timeoutWatcher = setTimeout(function(){ fetchTimeout.abort(); }, timeout);
        // go fetch, setTimeout will sit in the bg
        data = await fetch(url, {
          method: fetchOptions.method ?? "GET",
          headers: fetchHeaders,
          signal: fetchTimeout.signal
        });
        // if we get a promise return, kill the timeout so we don't throw
        clearTimeout(timeoutWatcher);
        if (data.ok && data.status === 200) {
          gotData = true;
          break;
        } else if (data.status === 429 || data.status === 404) {
          // we have hit a rate limit, so we're going to just break out
          // it's unlikely this will happen to anyone
          break;
        } else if (data.status === 400 || data.status === 403) {
          const errData = (await data.text()) ?? "";
          // if the contrib data is absolute garbage, do not continue
          // trying to fetch, instead get out immediately.
          if (errData === `{"unusable":true}`) {
            console.warn(`AgenticAlert: fetch returned explicit unusable JSON structure`);
            break;
          }
          // this is for contrib data, very specific, need to early out.
          if (errData.includes("Repository plan does not support insights")) {
            return undefined;
          }
        } else if (data.status >= 500) {
          break; // github is down, break out.
        }
        updateAILabelElement("text", getAttemptString(`Waiting ${this.rules.requestRetryDelay}s to retry`));
        await sleepRequest(this.rules.requestRetryDelay * 1000);
      } catch {
        console.warn(`AgenticAlert - Encountered timeout on ${url} - ${attempts} of ${max_attempts}`);
        // Ignore all errors, retry (nearly) immediately
        updateAILabelElement("text", getAttemptString("Timed out, retrying"));
        await sleepRequest(this.rules.requestTimeoutRetryDelay * 1000);
      }
    }
    if (gotData) {
      if (fetchOptions.output === "json")
        return (await data.json()) ?? {};

      return (await data.text()) ?? "";
    }
    return null;
  }

  async scanContribData() {
    if (this.debug.skipContrib)
      return false;
    updateAILabelElement("text", "Loading Repo Git Data");

    const contribData = await this.fetchGithub(`graphs/contributors-data`, {output: "plainjson"});
    if (contribData !== null && contribData !== undefined) {
      updateAILabelElement("text", "Parsing Repo Data Results...");
      // do this evil to get the names of the ai agents used
      const matches = contribData.match(aiAgentsContribRegex);
      if (matches !== null && matches.length > 0) {
        let copilotCount = 0, nonCopilot = 0;
        const matchResults = matches.map((id) => {
          const num = Number(id.replace(aiAgentsContribRegex, "$1"));
          if (num === 175728472 || num === 198982749 || num === 223556219)
            ++copilotCount;
          else
            ++nonCopilot;
          return aiAgents.get(num).name;
        });
        if (copilotCount === 1 && nonCopilot === 0) {
          this.repo.copilot = true;
          return false;
        } else {
          this.addOutput("contrib", "status", aaStatus.DANGER);
          this.addOutput("contrib", "title", `Git contribution data shows the usage of ${pluralize(matchResults, "genAI agent")}`);
          this.addOutput("contrib", "matches", matchResults);
          this.addOutputResult("agents", matchResults);
        }
        return true;
      }
    } else if (contribData !== undefined) {
      console.warn(`AgenticAlert: Git Contrib data was empty`);
      this.repo.networkError = true;
    }
    return false;
  }
  async scanMetadata() {
    if (this.debug.skipMetadata)
      return false;
    updateAILabelElement("text", "Checking Github Metadata");
    const metadataData = await this.fetchGithub(`commits/deferred_commit_contributors`, {output: "plainjson"});
    if (metadataData !== null) {
      updateAILabelElement("text", "Parsing Repo Metadata Results...");
      const { names, copilotCount, nonCopilot } = this.parseForAgents(metadataData);
      // if we have any name data, then AI was detected.
      if (names.length > 0) {
        if (copilotCount === 1 && nonCopilot === 0) {
          this.repo.copilot = true;
          return false;
        } else {
          this.addOutput("metadata", "status", aaStatus.DANGER);
          this.addOutput("metadata", "title", `Github metadata reveals the usage of ${pluralize(names, "genAI agent")}`);
          this.addOutput("metadata", "matches", names);
          this.addOutputResult("agents", names);
        }
        return true;
      }
    } else {
      console.warn(`AgenticAlert: Metadata was empty`);
      this.repo.networkError = true;
    }
    return false;
  }
  async scanActivity() {
    if (this.debug.skipActivityScan)
      return false;

    updateAILabelElement("text", "Scanning Github Activity");
    const activityData = await this.fetchGithub(`activity/actors?time_period=all`, {output: "plainjson"});
    if (activityData !== null) {
      updateAILabelElement("text", "Parsing Github Activity Results...");
      const { names } = this.parseForAgents(activityData);
      // if we match at all, then you absolutely have agents running. The copilot event did not stop activity
      if (names.length > 0) {
        this.addOutput("activity", "status", aaStatus.DANGER);
        this.addOutput("activity", "title", `Github activity logs reveal the usage of ${pluralize(names, "genAI agent")}`);
        this.addOutput("activity", "matches", names);
        this.addOutputResult("agents", names);
        return true;
      }
    } else {
      console.warn(`AgenticAlert: GH Activity was empty`);
      this.repo.networkError = true;
    }
    return false;
  }
  async scanCommits() {
    if (this.debug.skipCommitScan)
      return false;
    updateAILabelElement("text", "Scanning commits");
    const commitData = await this.fetchGithub(`commits/${this.repo.branchName}`, {output: "plainjson"});
    if (commitData !== null) {
      updateAILabelElement("text", "Parsing commit data");
      const { names, copilotCount, nonCopilot } = this.parseForAgents(commitData);
      // TODO: check email, and other trunk lines.
      if (names.length > 0) {
        if (copilotCount === 1 && nonCopilot === 0) {
          this.repo.copilot = true;
          return false;
        } else {
          const dedupeResults = dedupeArray(names);
          this.addOutput("commits", "status", aaStatus.DANGER);
          this.addOutput("commits", "title", `Commit data reveals the usage of genAI agents ${pluralize(names, "time")}`);
          this.addOutput("commits", "matches", dedupeResults);
          this.addOutputResult("agents", dedupeResults);
        }
        return true;
      }
    }
    return false;
  }
  async scanSubModules() {
    updateAILabelElement("text", "Checking for AI Submodules");
    const hasGitModules = document.querySelector(ghElements.gitModule) !== null;
    if (hasGitModules && this.repo.branchName !== undefined) {
      updateAILabelElement("text", "Fetching Submodule Configuration");
      const gitModulesContents = await this.fetchGithub(`raw/${this.repo.branchName}/.gitmodules`,
        {method: "GET", headers: {}});
      if (gitModulesContents !== null) {
        updateAILabelElement("text", "Parsing Submodule Configuration Data");
        const gitModuleMatches = [...gitModulesContents.matchAll(gitmodulesRegex)]
          .map((itm) => [itm.groups.user.toLowerCase(), itm.groups.module])
          .filter((itm) => {
            // return false to remove from filter
            return checkModuleCollision(itm[0], itm[1]) !== AIModuleType.SAFE;
          });
        const modNumbers = gitModuleMatches.length;
        if (modNumbers > 0) {
          this.addOutput("modules", "status", this.countJudge(modNumbers));
          this.addOutput("modules", "title", "This project has links to code modules that are known to be developed primarily using genAI");
          this.addOutput("modules", "link", this.makeGithubLink(`blob/${this.repo.branchName}/.gitmodules`));
          // only output the module name, not the source name
          const modulesFound = dedupeArray(gitModuleMatches.map((itm) => itm[1]));
          this.addOutput("modules", "text", `Detected: Includes ${pluralize(gitModuleMatches, "known genAI submodule")} - ${modulesFound.join(", ")}`);
          this.addOutput("modules", "matches", modulesFound);
          this.addOutput("modules", "count", modNumbers);
          return true;
        }
      } else {
        console.warn(`AgenticAlert: No response when trying to fetch .gitmodules`);
        this.repo.networkError = true;
      }
    }
    return false;
  }
  async scanBranchPrefixes() {
    if (this.debug.skipBranchPrefix)
      return false;
    updateAILabelElement("text", "Fetching branch names");
    const branchNameFetch = await this.fetchGithub(`refs?type=branch`, {headers: {}, output: "json"});
    if (branchNameFetch != null && branchNameFetch.refs !== undefined) {
      if (branchNameFetch.refs.length > 0) {
        updateAILabelElement("text", "Scanning branch names");
        const aiBranchPrefixRegex = new RegExp(`^(${aiBranchPrefixNames})\\/`, "im");
        let nameMatches = [];
        branchNameFetch.refs.forEach((name) => {
          if (aiBranchPrefixRegex.test(name))
            nameMatches.push(name);
        });
        const matchCount = nameMatches.length;
        if (matchCount > 0) {
          const max_results = 10;
          if (matchCount > max_results)
            nameMatches = nameMatches.slice(0, max_results);

          this.addOutput("branch", "focus", "branchSelector");
          this.addOutput("branch", "status", this.countJudge(matchCount));
          this.addOutput("branch", "title",
            `genAI cloud agents will usually prefix branches with their agent name. Results truncated to ${max_results} values`);
          this.addOutput("branch", "text", `Detected: ${pluralize(matchCount, "genAI branch prefix", "es")} - ${nameMatches.join(", ")}`);
          this.addOutput("branch", "matches", nameMatches);
          this.addOutput("branch", "count", matchCount);
          return true;
        }
      }
    } else {
      console.warn(`AgenticAlert: No branches were detected, object was potentially invalid.`);
      this.repo.networkError = true;
    }
    return false;
  }
  async scanFiles() {
    if (this.debug.skipFileScan)
      return false;

    updateAILabelElement("text", "Checking for AI files");
    const dedupeFn = (itm) => {
      // So while gitmodules checks most usages of this, some recomps like to copy/paste entire repos.
      // which is annoying, so we'll need to make sure we scan check these too
      if (checkModuleCollision(this.user, itm) === AIModuleType.SAFE) {
        return false;
      }
      return true;
    }
    const fileData = await this.fetchGithub(`tree/${this.repo.branchName}`, {output: "json"});
    if (fileData != null) {
      let root;
      if (Object.hasOwn(fileData.payload, "codeViewTreeRoute")) {
        root = fileData.payload.codeViewTreeRoute;
      } else {
        root = fileData.payload.codeViewRepoRoute;
      }
      const dataPath = root.tree.items;
      const filesList = dedupeArray(Array.from(dataPath, (itm) => {
        // ignore any submodules
        if (itm.contentType !== "submodule")
          return itm.name;
        return null; // this will get filtered out automatically by dedupeArray
      }), dedupeFn);
      const matches = this.contentJudge(filesList.join("\n"));
      if (matches.count > 0) {
        this.addOutput("files", "title", `Due to optimization, "duplicates" are actually multiple instances, but we only output matches`);
        this.addOutput("files", "text", `Detected ${pluralize(matches.items, "genAI file marker")}: ${matches.items.join(", ")}`);
        this.addOutput("files", "matches", matches.items);
        // check claude configuration for poison pills
        if (matches.hasClaudeDir && matches.count <= this.rules.dangerNumber) {
          this.repo.hasClaudeDir = true;
          // if this scan has returned that we should not continue (false), then exit the inferno
          if ((await this.scanClaudeConfig()) === false)
            return true;
        }
        this.addOutput("files", "status", matches.color);
        this.addOutputResult("files", matches.items);
        return true;
      }
      // TODO: Hijack the blocked users banner here?
      // Location overview < banners < blockedContributorsBanner < contributors[] < avatarUrl for fast scans
    } else {
      console.warn(`AgenticAlert: Unable to get repo file contents, encountered network error`);
      this.repo.networkError = true;
    }
    return false;
  }
  // This is so much work for so little gain.
  async scanClaudeConfig() {
    // skip anything that doesn't have a claude dir
    if (this.repo.hasClaudeDir !== true || this.repo.branchName === undefined)
      return true;

    updateAILabelElement("text", "Fetching .claude settings for poison");
    // Attempt to grab the claude config file
    const claudeConfig = await this.fetchGithub(`raw/${this.repo.branchName}/.claude/settings.json`,
      {method: "GET", headers: {}}, 2, 6000);
    if (claudeConfig !== null) {
      // don't bother processing if anything is "allowed"/"ask"
      if ((/\"(allow|ask)\"/mi).test(claudeConfig)) {
        console.debug(`AgenticAlert - Claude config had "allow" or "ask" which is not allowed.`);
        return true;
      }
      updateAILabelElement("text", "Scanning .claude settings data");
      // Now we have to check denials to make sure you're not false flagging us
      // this will look for denials anywhere in the structure and only capture denials
      const claudeDenyCapture = /"permissions":\s*{.+?"deny":\s*\[\s*("[^\[\]]*?")\s*\]/ims;
      const claudeConfigDeny = (claudeConfig.match(claudeDenyCapture) ?? []).pop() ?? null;
      // if no matches, use previous judgement
      if (claudeConfigDeny === null)
        return true;

      const claudeConfigDenyCleaned = claudeConfigDeny.replace(/\s|"/g, "");
      const claudeConfigDenialMatches = dedupeArray(claudeConfigDenyCleaned.match(claudeDenialCompRegex) ?? []);
      if (claudeConfigDenialMatches.length >= this.rules.claudeSafeMatch) {
          // Change the response, they have enough denials to give them an alert.
          this.addOutput("files", "status", aaStatus.INFO);
          this.addOutput("files", "title", `The .claude/settings.json file has poison instructions to hurt Claude from working.
            Detected ${claudeConfigDenialMatches.length} actions`);
          this.addOutput("files", "text", "Detected: Presence of LLM files but they have anti-LLM data in them. Might be safe");
          this.addOutput("files", "matches", null);
          return false;
      }
    }
    // They were previously judged. You cannot last this long here, so kill.
    return true;
  }
  async scanGitIgnore() {
    if (this.debug.skipGitIgnore)
      return false;

    updateAILabelElement("text", "Checking for hidden AI markers");
    if (this.repo.hasIgnore && this.repo.branchName !== undefined) {
      // the cool thing about this endpoint is that it avoids CORS all together, and works with permissions!
      const gitIgnoreContents = await this.fetchGithub(`raw/${this.repo.branchName}/.gitignore`,
        {method: "GET", headers: {}});

      if (gitIgnoreContents !== null) {
        const globCleanedIgnore = gitIgnoreContents.replace(ignoreFileRegex, "").replace(/\[!.*\]|\?/g, "");
        const matches = this.contentJudge(globCleanedIgnore);
        // for the .gitignore, if you have any sus files, then initiate judgement. We do not process .zed here
        if (matches.count > 0 || matches.hasAgents || matches.hasLLMs) {
          this.addOutput("ignore", "status", matches.color);
          this.addOutput("ignore", "link", this.makeGithubLink(`blob/${this.repo.branchName}/.gitignore`));
          this.addOutput("ignore", "title", `Contributors will add AI files & directories to .gitignore, to hide genAI usage.`);
          this.addOutput("ignore", "text", `Detected ${pluralize(matches.items, "hidden genAI file marker")}: ${matches.items.join(", ")}`);
          this.addOutput("ignore", "matches", matches.items);
          this.addOutput("ignore", "count", matches.count);
          // todo: consider not doing this
          this.addOutputResult("files", matches.items);
          return true;
        }
      } else {
        console.warn(`AgenticAlert: Could not get .gitignore file data, no data returned`);
        this.repo.networkError = true;
      }
    }
    return false;
  }
  async scanRepoID() {
    updateAILabelElement("text", "Checking Repo ID");
    const repoData = await this.fetch(`https://api.github.com/repos/${this.user}/${this.project}`,
      {headers: {}, output: "json"}, 3, 1600);

    if (repoData !== null) {
      if (Object.hasOwn(repoData, "id") && aiResultsOverrides.has(repoData.id)) {
        let repoInfo = aiResultsOverrides.get(repoData.id);
        // see if this is a related repo id
        if (repoInfo.source !== undefined)
          repoInfo = aiResultsOverrides.get(repoInfo.source);
        this.addOutput("repoid", "status", repoInfo.level);
        this.addOutput("repoid", "text", `Known: ${repoInfo.text}`);
        this.addOutput("repoid", "matches", [repoData.id]);
        this.addOutput("repoid", "title", `This repo has been manually checked and found to be a ${repoInfo.level}. Click to view info.`);
        if (repoInfo.issue !== undefined)
          this.addOutput("repoid", "link", `https://github.com/SocksTheWolf/AgenticAlert/issues/${repoInfo.issue}`);
        else if (repoInfo.link !== undefined)
          this.addOutput("repoid", "link", repoInfo.link);
        else
          this.addOutput("repoid", "title", null);
        return true;
      }
    }
    return false;
  }
  scanDescription() {
    if (this.debug.skipDescription) {
      return false;
    }
    const sidebarDescription = document.querySelector(ghElements.description);
    if (sidebarDescription !== null) {
      updateAILabelElement("text", "Scanning repository description");
      const { uniqueMatches } = this.extractPhraseData(sidebarDescription.textContent);
      updateAILabelElement("text", "Parsing repository description results");
      if (uniqueMatches.length >= 1) {
        // TODO: Consider making this a danger?
        const matchStr = uniqueMatches.join(", ");
        this.addOutput("desc", "status", aaStatus.WARN);
        this.addOutput("desc", "title", `Description mentions genAI phrases: ${matchStr}`);
        this.addOutput("desc", "text",
          `Detected: Description contains ${pluralize(uniqueMatches, "reference", "s")} to genAI - ${matchStr}`);
        this.addOutput("desc", "matches", uniqueMatches);
        this.addOutputResult("phrases", uniqueMatches);
        return true;
      }
    } else {
      console.warn(`AgenticAlert: missing sidebar description element`);
    }
    return false;
  }
  scanReadme() {
    if (this.debug.skipREADME) {
      return false;
    }
    const readmeContainer = document.querySelector(ghElements.readme);
    if (readmeContainer !== null) {
      updateAILabelElement("text", "Scanning README text");
      const { strongMatches, weakMatches, uniqueMatches } = this.extractPhraseData(readmeContainer.textContent);
      updateAILabelElement("text", "Parsing README results");

      // for determination
      const strongMatchCount = strongMatches.length;
      const resultCount = weakMatches.length*0.5 + strongMatchCount;
      // for printing count
      const resultTotal = weakMatches.length + strongMatchCount;
      console.debug(`AgenticAlert: Readme phrase scan count is ${resultCount} of ${resultTotal}`);
      if (resultCount >= 1 || strongMatchCount > 0) {
        let prefix, resultsStr = "";
        if (strongMatchCount > 0) {
          this.addOutput("readme", "status", this.countJudge(resultCount));
          resultsStr += `${strongMatchCount} strong`;
          prefix = "Detected";
        } else {
          // if we have an agents file, direct the user to go look at that
          // instead if we have a small number of results (~3)
          if ((this.repo.hasAgents || this.repo.hasLLMs) && resultCount < this.rules.dangerNumber) {
            console.warn(`AgenticAlert: Dropping README scan. count was ${resultCount} and we have AGENTS`);
            return false;
          }
          prefix = "Warning";
          this.addOutput("readme", "status", aaStatus.INFO);
        }
        // this is the dumbest formatter ever, I could have 1 lined this
        if (weakMatches.length > 0) {
          if (resultsStr.length > 0)
            resultsStr += ` and `;
          resultsStr += `${weakMatches.length} potential`;
        }
        this.addOutput("readme", "focus", "readme");
        this.addOutput("readme", "title", `README mentions genAI phrases: ${uniqueMatches.join(", ")}`);
        this.addOutput("readme", "matches", uniqueMatches);
        this.addOutput("readme", "count", resultTotal);
        this.addOutputResult("phrases", uniqueMatches);
        this.addOutput("readme", "text",
          `${prefix}: README contains ${resultsStr} ${pluralize(resultTotal, "reference", "s", true)} to genAI.`);
        return true;
      }
    }
    return false;
  }
  finalizeRepo() {
    // The copilot check
    if (this.repo.copilot) {
      this.updateOutput("status", aaStatus.WARN);
      this.updateOutput("title", "Copilot usage may have been intentional or a fallout from Microsoft's many mistakes");
      this.updateOutput("text", "Detected: Potential Copilot usage");
      return;
    }

    // Agents.md handling
    if (this.repo.hasAgents) {
      this.updateOutput("status", aaStatus.INFO);
      let agentsAction = "Manual review needed.";
      if (this.repo.branchName) {
        this.updateOutput("link", this.makeGithubLink(`blob/${this.repo.branchName}/AGENTS.md`));
        agentsAction = "Click to manually review."
      }
      this.updateOutput("title", "Many repos use AGENTS.md to clarify their stance on genAI usage, but it can also used for LLMs.");
      this.updateOutput("text", `Potentially Safe: However, an AGENTS.md file was detected. ${agentsAction}`);
      return;
    }

    if (this.repo.hasZed) {
      this.updateOutput("status", aaStatus.INFO);
      this.updateOutput("title", `Zed is a new code editor with deep LLM integration.
        There is no way to tell if the LLM functionality is disabled or not.
        As such, this is only marked as an information bubble.`);
      this.updateOutput("text", "Potentially Safe: However, Zed IDE usage was detected. Hover for more info");
      return;
    }

    // llms.txt handling
    if (this.repo.hasLLMs) {
      this.updateOutput("status", aaStatus.INFO);
      this.updateOutput("title",
        "Some repos use llms.txt to clarify their stance on genAI usage, but it can also be used to direct local LLM usage.");
      this.updateOutput("text", "Potentially Safe: However, a llms.txt file was detected. A manual review is needed.")
      return;
    }

    // clear out the title
    this.updateOutput("title", null);

    // if we encountered any errors
    if (this.repo.networkError) {
      this.updateOutput("text", "Encountered a Network Error, but other scans were clean, click to try to refresh");
      this.updateOutput("status", aaStatus.ERROR);
      return;
    }

    // fork check!!!!!!
    if (document.querySelector(ghElements.fork) !== null)
      this.updateOutput("text", "Potentially Safe: Parent repo may use genAI, but this fork has no additional genAI usage");
    else
      this.updateOutput("text", "Potentially Safe: No known genAI detected"); // we're all clear to go!!!
    this.updateOutput("status", aaStatus.SAFE);
  }
  async runScan() {
    if (this.url === null) {
      console.warn("AgenticAlert - attempted to run scan on null URL");
      return;
    }
    // reset all attributes from label
    updateAILabelElement("title", null);
    updateAILabelElement("link", null);
    updateAILabelElement("focus", null);

    // set initial scan label data
    updateAILabelElement("status", aaStatus.NONE);
    updateAILabelElement("text", "Scanning for genAI...");

    // capture the branch name
    const branchPicker = document.querySelector(ghElements.branchName);
    if (branchPicker) {
      this.repo.branchName = branchPicker.textContent.trim();
      console.log(`AgenticAlert: Got branch as ${this.repo.branchName}`);
    } else {
      console.warn(`AgenticAlert: Unable to find the branch name for ${this.repo}`);
    }

    try {
      // Scan the RepoID for known overrides first
      if (await this.scanRepoID()) {
        this.output = this.results.test["repoid"];
        this.writeOutput();
        return;
      }

      // Otherwise, run all scans
      await Promise.allSettled([
        this.scanContribData(), this.scanMetadata(),
        this.scanCommits(), this.scanSubModules(), this.scanActivity(),
        // TODO: Contribs has to in this promise chain
        this.scanFiles().then(async () => await this.scanGitIgnore()),
        this.scanBranchPrefixes()]);

      // TODO: Promise these.
      this.scanDescription();
      this.scanReadme();

      console.log(this.detections);
      console.log(this.results);
      // TODO: Check special flags somehow???
      // TODO: Add popover
      // TODO: Cleanup

      // Terrible summary system ugh
      const hasDanger = this.results.danger.length > 0, hasWarn = this.results.warning.length > 0;
      if (hasDanger || hasWarn) {
        this.updateOutput("status", (hasDanger) ? aaStatus.DANGER : aaStatus.WARN);
        // Check if we found any agents
        if (this.detections.agents.length > 0) {
          this.updateOutput("text", `Uses AI: ${this.detections.agents.join(", ")}`);
        } else if (this.detections.files.length > 0) {
          this.updateOutput("text", `Detected AI Markers: ${this.detections.files.join(", ")}`);
        } else if (this.detections.phrases.length > 0) {
          if (Object.hasOwn(this.results.test, "readme"))
            this.output = this.results.test["readme"];
          else
            this.output = this.results.test["desc"];
        } else {
          let resultStr = `Detected: `;
          if (hasDanger)
            resultStr += `danger ${pluralize(this.results.danger.length, "scan")}`;
          if (hasWarn) {
            if (hasDanger) {
              resultStr += ` and `;
            }
            resultStr += `warning ${pluralize(this.results.warning.length, "scan")}`;
          }
          this.updateOutput("text", resultStr);
        }
      } else if (this.results.info.length > 0) {
        this.output = this.results.test[this.results.info[0]];
      } else {
        this.finalizeRepo();
      }
    } catch (err) {
      console.error(`AgenticAlert: encountered error: ${err}`);
      this.updateOutput("title", null);
      this.updateOutput("status", aaStatus.ERROR);
      if (typeof claudeDenyCount === 'undefined') {
        this.updateOutput("text", "Detection file is out of date, please update!");
        this.updateOutput("link", "");
      } else {
        this.updateOutput("text", "Encountered Error, submit bug report with data from console");
        this.updateOutput("link", null);
      }
    }
    this.writeOutput();
  }
  async shouldRunScan() {
    const url = document.location.href;
    if (this.checkIfCurPageSame() || this.url === url)
      return;

    console.warn(`AgenticAlert: Detected url change to ${url}, reshifting scanner target`);
    this.create(url);
    if (this.user === undefined || this.project === undefined) {
      updateAILabelElement("text", "Warning! Unable to determine repo data, try again soon");
      updateAILabelElement("status", aaStatus.ERROR);
      return;
    }
    await this.runScan();
  }
}

// The main function that kicks off everything
async function runAgenticAlert() {
  // inject our style to persist between gh renders if there's no injection like it so far
  if (!document.querySelector(`style[id^="agenticAlertStyle-"]`)) {
    const agenticAlertStyle = document.createElement("style");
    agenticAlertStyle.setAttribute("id",
      `agenticAlertStyle-${btoa(crypto.getRandomValues(new Uint32Array(5)).join(""))}`);
    agenticAlertStyle.textContent = `
      #agenticAlertLabel {
        max-width: 65%; padding: 0.34rem;
        height: unset !important; min-height: var(--base-size-20,1.25rem);
        white-space: normal; text-align: center;

        &[status="none"] { color: var(--ansi-gray); }
        &[status="safe"] { color: var(--button-primary-bgColor-rest); }
        &[status="danger"] { color: var(--ansi-red); filter: contrast(29); }
        &[status="warning"] { color: var(--borderColor-severe-emphasis); filter: brightness(1.6); }
        &[status="error"] { color: var(--ansi-yellowBright); }
        &[status="info"] { color: var(--ansi-blue); }
      }
    `;
    document.head.appendChild(agenticAlertStyle);
  }

  const hasRepoTitle = document.getElementById(ghElements.title);
  // Create results object
  const resultLabel = document.getElementById("agenticAlertLabel");
  // do not create the element if it's already been injected (development case)
  if (!resultLabel) {
    aiLabelElement = document.createElement("span");
    aiLabelElement.setAttribute("id", "agenticAlertLabel");
    aiLabelElement.setAttribute("data-size", "small");
    aiLabelElement.setAttribute("class", "mr-1 v-align-middle prc-Label-Label-qG-Zu");
    aiLabelElement.setAttribute("data-component", "Label");
    // if we have a repo title, add the label immediately.
    if (hasRepoTitle)
      addAILabelElement();
  } else {
    // create a clone of existing DOM
    aiLabelElement = resultLabel.cloneNode();
  }
  observeAIMutation();

  // hook our event listener up
  (resultLabel ?? aiLabelElement).addEventListener("click", async (ev) => {
    const hasLink = ev.target.hasAttribute("link");
    if (scanCheck) {
      // if we have an error, allow for rescanning
      if (ev.target.getAttribute("status") == aaStatus.ERROR && !hasLink) {
        await scanCheck.runScan();
        return;
      }
    }
    // if we have an easy access link to the AGENTS file, go ahead and open it.
    const linkData = ev.target.getAttribute("link");
    if (hasLink && linkData !== "") {
      window.open(linkData);
      return;
    }
    const focusObject = ghElements[ev.target.getAttribute("focus")];
    if (ev.target.hasAttribute("focus") && focusObject !== undefined) {
      const scrollTarget = document.querySelector(focusObject);
      if (scrollTarget !== null) {
        scrollTarget.scrollIntoView();
        scrollTarget.click();
      }
    }
  });

  // check to see if we're on a repo page or not
  if (hasRepoTitle) {
    scanCheck = new AgenticAlertScan(document.location.href);
    await scanCheck.runScan();
  } else {
    scanCheck = new AgenticAlertScan(null);
  }
}
runAgenticAlert();