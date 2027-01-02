// AgenticAlert - a notifier for slop/vibe/gpt repositories
// Copyright (C) 2026-present SocksTheWolf
//
// Licensed under GPL: https://agenticalert.download/LICENSE.txt

//// ENUMS
const aaStatus = Object.freeze({
  NONE: "none",
  DANGER: "danger",
  WARN: "warning",
  SAFE: "safe",
  INFO: "info",
  ERROR: "error"
});

//// DEFINITIONS

// GitHub account ids -> {integration id/agent names}
const aiAgents = new Map([
  [199161495, {name: "cursor"}],
  [206951365, {i: 1210556, name: "cursor pr"}],
  [81847,     {name: "claude"}],
  [209825114, {i: 1236702, name: "claude pr"}],
  [158243242, {i: 811515, name: "devin ai"}],
  [175728472, {i: 946600, name: "copilot PR"}],
  [198982749, {i: 1143301, name: "copilot swe"}],
  [223556219, {i: 1693627, name: "copilot cli"}],
  [267193182, {name: "codex"}],
  [207944715, {name: "replit agent"}],
  [200291788, {name: "gemini code"}],
  [176961590, {i: 956858, name: "gemini"}],
  [136622811, {i: 347564, name: "coderabbit pr"}],
  [191113872, {i: 1082092, name: "cubicdev pr"}],
  [312387581, {name: "breken ai"}],
  [289058786, {name: "ampagent"}],
  [219766164, {i: 1549082, name: "opencode agent"}],
  [271391591, {name: "paperclip"}],
  [311835222, {i: 211522643, name: "roomote cloud ai"}],
  [301996811, {i: 4262291, name: "roomote ai"}],
  [133978099, {name: "autogpt"}],
  [254786068, {i: 2652220, name: "firecrawl ai"}],
  [230910855, {i: 1915919, name: "capy ai"}],
  [165735046, {i: 867647, name: "greptile pr"}],
  [138933559, {i: 358017, name: "factory droid"}],
  [175740463, {name: "openhands ai"}],
  [311266734, {name: "ouroboros agent"}],
  [232216315, {name: "leeroo coder"}],
  [159090032, {name: "ellipsis agent"}],
  [65095814,  {i: 64358, name: "ellipsisdev"}],
  [248236658, {name: "compozybot"}],
  [161369871, {i: 842251, name: "google jules"}],
  [43742164,  {name: "rtBot"}],
  [149573631, {i: 416801, name: "entelligence ai pr"}],
  [265127642, {name: "commandcode bot"}],
  [148906541, {i: 413177, name: "codeflash ai"}],
  [179624822, {i: 980774, name: "devsy pr ai"}],
  [240665456, {i: 2193792, name: "kilocode"}],
  [138030887, {i: 353721, name: "builderio ai"}],
  [159125892, {i: 818760, name: "lovable ai"}],
  [151058649, {i: 484649, name: "qodo ai pr"}],
  [189517486, {i: 1068000, name: "qodo oss pr"}],
  [328778573, {i: 4931833, name: "lia ai"}],
  [244629292, {name: "kiro agent"}],
  [230936708, {i: 1916892, name: "continue ai"}],
  [119856028, {i: 268977, name: "aikido pr"}],
  [276134852, {i: 3381200, name: "cline cloud"}],
  [58596630,  {i: 48477, name: "sourcery pr"}],
  [248968518, {name: "adal cli"}],
  [220387035, {name: "trae agent"}],
  [258877100, {i: 2780473, name: "aether pr"}],
  [224887109, {i: 1734312, name: "freebuff ai"}],
  [230265268, {name: "tambobot"}],
  [281769369, {i: 3601981, name: "tambobot cloud"}],
  [198680274, {i: 1140780, name: "charliecreates pr"}],
  [197835787, {name: "charliehelps"}],
  [238992291, {name: "sisyphus ai"}],
  [192355599, {i: 1093193, name: "askmanu"}],
  [226033991, {i: 1768019, name: "pullfrog pr"}],
  [280122609, {i: 3535277, name: "openclaw cloud"}],
  [274271284, {i: 3306130, name: "clawsweeper ai"}],
  [280513762, {name: "clawsweeper"}],
  [309084314, {name: "roboclaw"}],
  [222613912, {i: 1658531, name: "linear code pr"}],
  [44709815,  {i: 20150, name: "linear code"}],
  [114527992, {i: 242248, name: "what the diff pr"}],
  [151821869, {i: 646884, name: "codeant pr"}],
  [257055122, {i: 2724203, name: "ecctools"}],
  [125450591, {i: 293841, name: "fineai pr"}],
  [208079219, {i: 1220912, name: "amazon q"}],
  [131922026, {i: 324583, name: "dosubot pr"}],
  [281726552, {name: "dosubot"}],
  [62050782,  {i: 57168, name: "deepsource pr"}],
  [47775046,  {i: 25603, name: "codefactor pr"}],
  [125169248, {i: 292659, name: "crgpt"}],
  [234243425, {i: 2008959, name: "zippy"}],
  [157525551, {name: "bito agent"}],
  [188872107, {i: 1061978, name: "bito pr"}],
  [128439645, {i: 307814, name: "sweep ai"}],
  [140088366, {i: 364074, name: "ctonew"}],
  [267743959, {name: "codesmith-bot"}],
  [174234987, {i: 933528, name: "baz pr"}],
  [157669933, {name: "devloai"}],
  [108416695, {name: "speakeasybot"}],
  [128539517, {i: 308252, name: "speakeasy ai"}],
  [260729474, {name: "ozagent"}],
  [243858445, {name: "warp agent"}],
  [243557089, {i: 2278701, name: "warp factories pr"}],
  [217976483, {name: "aider chat"}],
  [247260674, {name: "junie agent"}],
  [298867840, {name: "augmentbot"}],
  [254434275, {name: "rp1bot"}],
  [221195757, {name: "charmcrush"}],
  [252268055, {i: 2567586, name: "supersetbot"}],
  [227682567, {i: 1815759, name: "sazabi pr"}],
  [180357370, {i: 987401, name: "detail ai bot"}],
  [96075541,  {i: 158384, name: "graphite pr"}],
  // these only seem to contribute within the herdr ecosystem
  [300245827, {name: "herdr akbash"}],
  [285672167, {name: "herdr kangal"}],
  [194235850, {i: 1105950, name: "smithery"}],
  [199175422, {i: 1144995, name: "codex connector pr"}],
  // same behavior as herdr
  [317908118, {name: "kimi agent"}],
  [170038800, {i: 900172, name: "macroscope pr"}],
  [291245097, {i: 3978882, name: "codaban pr"}],
  [313167257, {i: 4489546, name: "evlogai"}],
  [220660587, {name: "ironclaw work bot"}],
  [160964065, {i: 837875, name: "mentatbot pr"}],
  [206114724, {i: 1203049, name: "posthog ai"}],
  [253579861, {name: "shelly ai"}],
  [230265278, {name: "codebuff ai"}],
  [220374863, {name: "mistral ai"}],
  [218710178, {name: "pochi agent"}],
  [148880201, {i: 413034, name: "kody ai"}],
  [192945411, {name: "minimaxai"}],
  [224605497, {name: "qwencoder"}]
]);

// These are overrides in case we need to flag a repo for a very specific reason.
// This can be fixing false positives temporarily or overriding behavior when we cannot fully tell
// of genAI usage.
const aiResultsOverrides = new Map([
  // mscharged-decomp, copied the source of vibe code project
  [1342224645, {level: aaStatus.DANGER, text: "Uses Claude", issue: "26"}],
  // vibri
  [1430356563, {level: aaStatus.DANGER, text: "genAI port", issue: "71"}],
  // sonic advance
  [1493894943, {level: aaStatus.DANGER, text: "Uses LLMs in development", issue: "57"}],
  [1407698447, {level: aaStatus.DANGER, text: "Made with Gemini", issue: "58"}],
  // ShadowRecomp and its XboxRecomp1 module
  [1396546956, {level: aaStatus.WARN, text: "Allows for/has used genAI tools while reverse engineering & debugging",
    link: "https://github.com/FoxWorkshop/ShadowRecomp/blob/master/CONTRIBUTING.MD"}],
  [1400492269, {source: 1396546956}],
  // duckstation
  [207245092, {level: aaStatus.WARN, text: "Has used AI coding tools", issue: "74"}]
]);

// aiRecompModules and the below are submodule names of known submodules that were made with genAI,
// prevents owners from claiming their repo doesn't use genAI, when it's completely based in it.
// pretty much anything from the "R.A.I.D. community" can be thrown in here
//
// This is a list of recomp modules that should they exist in a .gitmodules
// we can check who is the owner of said module, to prevent false positives.
// all of these must be lowercase, and should not be frequently updated.
//
// These will also check against files + readme contents if the user matches
// the source module
const safeRecompModuleNames = new Map([
  //["xboxrecomp", ["foxworkshop"]]
]);
const unsafeRecompModuleNames = new Map([
  ["enhanced-cosmo", ["gititdoneboi", "notnout"]],
  ["cosmo", ["digows"]],
  ["pcrecomp", ["sp00nznet"]],
  ["netrecomp", ["sp00nznet"]],
  ["recompcore", ["tomoeko", "aharonahdoot", "expansionpak", "specialk"]],
]);

// STATIC<<<
// This will be compiled out
const spaceReg = "[\\s|\\W|\-]", optSpace = spaceReg + "?";

// Recomp modules, very broad. More specific recomp module names should be placed in the
// above safeRecompModuleNames and unsafeRecompModuleNames
const aiRecompModules = regexSafeArray([
  // base modules, mostly system bases
  "psxrecomp",
  "recomp-ui",
  "ps3recomp",
  "ps2xrecomp",
  "ps2recomp",
  "ps2xruntime",
  "segagenesisrecomp",
  "smsggrecomp",
  "ndsrecomp",
  "gba?recomp",
  "s?nesrecomp",
  "xboxllr",
  "xboxlle",
  "cdirecomp",
  "gb-?recompiled",
  "xboxrecomp",
  "nwiirecomp",
  "vbrecomp",
  "apple2recomp",
  "vic20recomp",
  "model[2|3]recomp",
  "zxrecomp",
  "macrecomp",
  "gmrecomp",
  "moderngekko",
  "switch2?recomp",
  "gamerecomp", // heaven-hm/GameReComp - I am so tempted to keep this here, this module is a scourge.
  "linuxrecomp", // BenderFendor/linuxrecomp
  "systemes3recomp",
  "lindberghrecomp",
  "ps[p|2]-web-recomp",
  "wiicompiled",
  // decomp game modules that use genai
  "snowboardkids2?-decomp",
  "smstrikers-decomp", // used claude hard
  "mscharged-decomp", // see issue, was built from smstrikers
  "hm64-decomp", // has claude files
]).join("|");

const unsafeRecompModuleStr = Array.from(unsafeRecompModuleNames.keys()).join("|");
const unsafeRecompModuleValStr = remapModules(unsafeRecompModuleNames).join("|");

// List of AI branch prefix names that are used
// as of this time, cloud agents cannot turn this off
// https://conventionalbranch.org/#branch-naming-prefixes
compileStr([
  "agents?",
  "claude",
  "cursor",
  "codex",
  "copilot",
  "pullfrog",
  "ai",
].join("|"), "aiBranchPrefixNames");

// File markers and names that should be detected
// AGENTS.md ITSELF SHOULD NEVER BE IN THIS LIST.
const aiFileMarkers = [
  "agent_docs",
  ".(?:code|work)buddy",
  ".tabnine",
  ".sweep",
  ".replit",
  ".mentat",
  ".amazonq",
  ".plandex",
  ".cortex",
  ".superpowers",
  ".omb-scratch",
  "docs\/superpowers",
  ".hermes",
  ".adal",
  ".zcode",
  ".kode",
  ".iflow",
  ".goose",
  ".agents?",
  ".cline",
  ".continue",
  ".kiro",
  ".openhands",
  ".warp",
  ".copilot",
  ".antigravity",
  ".ona",
  ".junie",
  ".rp1",
  ".fx",
  ".aieditoragent",
  ".deepagents",
  ".qwen",
  ".chatgpt",
  ".devin",
  ".serena",
  ".?opencode",
  ".windsurf",
  ".agavrc",
  ".strix",
  ".ori$",
  ".metabob",
  ".macroscope",
  ".?openclaw",
  "openclaw.mjs",
  ".kata(?:.local)?.toml",
  ".?kimi(?:-code)?",
  ".?kilo(?:code)?",
  ".fleet",
  ".senpi",
  ".superset",
  ".?openai",
  ".?skills?",
  ".langgraph_api",
  ".om[cop]", // there are too many "oh my" agents
  ".pi\/?\*?\*?$",
  ".promptflow",
  ".abstra",
  ".?paperclip",
  ".conductor",
  ".?crushrc",
  ".?mimocode",
  ".traycer",
  ".herenow",
  ".poolside",
  ".roomote",
  ".commandcode",
  ".zencoder",
  ".zenflow",
  ".neovate",
  ".opencodereview",
  ".codebase-memory",
  ".ai-context",
  ".evlog",
  "evlog.config.m?t?j?s$",
  // this is not an official git file, and is used by claude et. al for worktree spawns
  // very low chance of false positive
  ".worktreeinclude",
  ".herdr",
  ".pochi",
  ".?graphify",
  ".orca",
  "repomix-output",
  "repomix.config.(?:c?m?ts|jsonc?5?|c?m?js)",
  ".repomixignore",
  "bito-cra(?:.properties)?",
  "trae_config.(?:ya?ml|json)",
  // json files
  ".?(agenthistory|langgraph|greptile|junie).jsonc?5?",
  // md files
  ".?(lore|agents(?:.local|.override)|warp|hermes|iflow|soul|skills?|adal|codex|agav|cursor|qwen|sweep).md",
  ".?(install_for_agents|copilot-instructions).md",
  // yaml files
  ".?(autosde|orca|bito|kodus-config|cubic|coderabbit|braxis|aider.conf|agent).ya?ml",
  // rules
  ".?(void|kody-|cline|cursor)rules?$",
  // ignores
  ".(codebuff|roo|crush|cbm)ignore$",
  // fairly loose rules, these guys are sure-fires
  ".?(grok|gemini|claude|qoder)(?:-plugin)?",
  // like the above rules but requires a . start to prevent false positives
  ".(trae|augment|cursor|orchids|codex)(?:-plugin)?",
].map((itm) => `^${itm}`);

// filenames that can be matched anywhere
const fileMatchAnywhereRule = [
  "freebuff",
  "mcp",
  "llms-full.txt",
  "AI_(?:USAGE|GUIDE).md$",
  "LLAMA_CPP_VERSION",
];

// Combined AI file filter markers
const aiFileMarkersStr = regexSafeArray([...aiFileMarkers, ...fileMatchAnywhereRule]).join("|");

// file markers that need to be even tighter, but still capture tricksters
// each one of these gets a free \. added to the start of them
const tightAIFileMarkers = [
  "factory", "double", "melty", "relay", "tabby", "void", "lemon",
  "sketch", "context", "vibe", "forge", "air", "bolt", "mux",
  "crush", "sprite", "roo", "dsh"
].join("|");

// file markers from above in here will be explicitly ignored during .gitignore scans
// all of these are automatically have a \*+\. prefixed
const ignoreAIFileMarkers = [
  "fx"
].join("|");

// prefixes that negate AI phrases
const negatePrefixes = ["zero", "0",
  "w/o", "without", "with out",
  "no", "none",
  "ban (?:on|of|using)",
  // did/does/do not and variants
  `d(?:o|id|oes|ose)?${optSpace}n[o|']?t`,
  `do(?:es|se)?${optSpace}n[o|']?t${optSpace}(?:contain|have|use|include)${optSpace}(?:any)?`,
  "have not", "haven'?t",
  "neither", "nor",
  "never", "nada", "not"].join("|");
const negatePhraseRule = `(?<!(?:${negatePrefixes})[\\s|\\W])`;

// Strong cases for genAI usage (why would you be talking about/admit this)
// Like talking directly about certain software models
const claudeVersionNames = [
  "Opus", "Fable", "Sonnet", "Haiku"
];
const phraseLLMEngines = [
  "ChatGPT", "Copilot",
  "Muse", "Gwen",
  "Antigravity",
  "Claude",
  "Gemini",
  "Cursor",
  "Codex",
  ...claudeVersionNames,
].join("|");
const claudeStrMatch = claudeVersionNames.join("|");
const LLMAIInject = `(?:LLM|AI)s?`;

const defAIPhrases = regexSafeArray(regexReplaceSpace([
  // AI models
  `Claude (?:${claudeStrMatch})`,
  `(?:${claudeStrMatch}) \\d\.\\d?`,
  `Codex CLI${optSpace}\\d\.?\\d?`,
  `Claude Code${optSpace}\\d\.\\d`,
  `GPT${optSpace}\\d\.?\\d?`,
  `Anthropic(?:'s)? (?:AI|Claude|${claudeStrMatch})`,
  "OpenAI(?:'s)? (?:chat)?GPT",
  `Gemini${optSpace}\\d`,
  "Claude Code session",
  `Muse${spaceReg}(?:spark|code)`,
  `MiniMax${spaceReg}h?m?\\d`,
  `MiniMax${spaceReg}(?:Music|Speech)${spaceReg}\\d`,
  "hermes agent",
  "\\bHy4\\b", // match whole
  "nemotron",
  `Qwen${optSpace}\\d`,
  `gemma4`,
  // ai applications/programs/chains
  "mcp (?:server|tool)",
  "ollama",
  "ComfyUI",
  // this one is kinda just bs
  `${LLMAIInject} (?:wave agents?|agents? wave)`,
  // phrases that no one who is making legit stuff would say
  "Model Context Protocol",
  "R.A.I.D. community",
  // definitive claims/admissions
  `was (?:developed|generated) (?:with|using) AI assist`,
  `(?:heavily|had|heavy|entirely|entire|fully?) ${LLMAIInject+spaceReg}assist`,
  `${negatePhraseRule} ${LLMAIInject} (?:are|were) (?:used|using)`,
  `${negatePhraseRule}${LLMAIInject+spaceReg}+(?:${phraseLLMEngines})`,
  `${negatePhraseRule}(?:generated?|made|develop|developed|built|build)?${
    optSpace}\\b(?:by|use|used|usage|using|with)\\b${optSpace}(?:${phraseLLMEngines})`,
])).join("|");

// Cases that are more widespread and could have false positives.
const susAIPhrases = regexSafeArray(regexReplaceSpace([
  `${negatePhraseRule}${LLMAIInject+optSpace}(?:code|helped|driven|coding|assist|power|provide|architect|generated)`,
  `${negatePhraseRule}(?:your|AI)${optSpace}(?:coding|code)?${optSpace}agent`,
  "natural language prompt",
  "direct(?:ed)? the work",
  "human maintainer",
  "AI is a tool",
])).join("|");

// simple lookup map of integrations -> account ids
const aiAgentIntegrations = new Map();
aiAgents.forEach(((value, key) => {
  if (value.i !== undefined)
    aiAgentIntegrations.set(value.i, key);
}));
compileMap(aiAgentIntegrations, "aiAgentIntegrations");
const aiAgentIds = Array.from(aiAgents.keys()).join("|");
const integrationIDList = Array.from(aiAgentIntegrations.keys()).join("|");

// parseForAgents regex
compileRegex(String.raw`u\/(${aiAgentIds})|in\/(${integrationIDList})\?`, "ig", "authorRegex");
// contrib regex
compileRegex(`"id":(${aiAgentIds}),`, "gm", "aiAgentsContribRegex");

// Claude config rules (good lord)
const claudeConfDeny = ["Read","Edit","Write",
  "MultiEdit","NotebookEdit","NotebookRead",
  "Bash","BashOutput","KillBash","Glob","Grep",
  "WebFetch","WebSearch","Task","SlashCommand"];

compileRegex(`(${claudeConfDeny.join("|")})`, "ig", "claudeDenialCompRegex");
compileNum(claudeConfDeny.length, "claudeDenyCount");

compileRegex(String.raw`(^[^#\s]*(?:${aiFileMarkersStr}|^\.(?:${tightAIFileMarkers})(?:\/.*)?$|${aiRecompModules}).*)`, "igm", "aiFileNameRegex");
compileRegex(String.raw`(?<strong>${defAIPhrases})|\b(?<module>${aiRecompModules}|${unsafeRecompModuleValStr})\b|(?<weak>${susAIPhrases})`, "igm", "combinedAIPhraseRegex");
// Note to put two $ here because $` will trigger special replacement and break everything
compileRegex(String.raw`^\s+?url\s+?=\s+?.*\/(?<user>[a-z\-0-9]{1,39})\/(?<module>${aiRecompModules}|${unsafeRecompModuleStr})(?:\.git)?$$`, "igm", "gitmodulesRegex");
compileRegex(String.raw`^(?:\*+\.(?:${ignoreAIFileMarkers})|[\/|\*]+)`, "igm", "ignoreFileRegex");
// >>>STATIC
