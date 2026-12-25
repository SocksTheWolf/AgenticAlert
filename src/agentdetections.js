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

//// HELPERS
const regexSafeArray = (arr) => {
  return arr.map((itm) => itm.replace(/(\*|\.|\-)/g, "\\$1"));
}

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
]);

// These are overrides in case we need to flag a repo for a very specific reason.
// This can be fixing false positives temporarily or overriding behavior when we cannot fully tell
// of genAI usage.
const aiResultsOverrides = new Map([
  [1493894943, {level: aaStatus.DANGER, text: "Has signs of Claude usage", issue: "57"}],
  [1407698447, {level: aaStatus.DANGER, text: "Made with Gemini", issue: "58"}],
  // ShadowRecomp and its XboxRecomp1 module
  [1396546956, {level: aaStatus.WARN, text: "Allows for/has used genAI tools while reverse engineering & debugging",
    link: "https://github.com/FoxWorkshop/ShadowRecomp/blob/master/CONTRIBUTING.MD"}],
  [1400492269, {source: 1396546956}]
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

// words that can be matched anywhere
const matchAnywhereAIRule = [
  "freebuff",
  "mcp",
  "llms-full.txt",
  "AI_(?:USAGE|GUIDE).md$",
  "LLAMA_CPP_VERSION",
];

// Claude config rules (good lord)
const claudeDenyConfigDirectives = ["Read","Edit","Write","MultiEdit","NotebookEdit","NotebookRead","Bash",
  "BashOutput","KillBash","Glob","Grep","WebFetch","WebSearch","Task","SlashCommand"];

// NOTE: Everything below here is statically precompiled from the data directory
const aiRecompModules=String.raw`psxrecomp|recomp\-ui|ps3recomp|ps2xrecomp|ps2recomp|ps2xruntime|segagenesisrecomp|smsggrecomp|ndsrecomp|gba?recomp|s?nesrecomp|xboxllr|xboxlle|cdirecomp|gb\-?recompiled|xboxrecomp|nwiirecomp|vbrecomp|apple2recomp|vic20recomp|model[2|3]recomp|zxrecomp|macrecomp|gmrecomp|moderngekko|switch2?recomp|gamerecomp|linuxrecomp|systemes3recomp|lindberghrecomp|ps[p|2]\-web\-recomp|wiicompiled|snowboardkids2?\-decomp|smstrikers\-decomp|mscharged\-decomp|hm64\-decomp`;
const aiBranchPrefixNames="agents?|claude|cursor|codex|copilot|pullfrog|ai";
const aiFileMarkers=["^agent_docs","^.(?:code|work)buddy","^.tabnine","^.sweep","^.replit","^.mentat","^.amazonq","^.plandex","^.cortex","^.superpowers","^.omb-scratch","^docs/superpowers","^.hermes","^.adal","^.zcode","^.kode","^.iflow","^.goose","^.agents?","^.cline","^.continue","^.kiro","^.openhands","^.warp","^.copilot","^.antigravity","^.ona","^.junie","^.rp1","^.fx","^.aieditoragent","^.deepagents","^.qwen","^.chatgpt","^.devin","^.serena","^.?opencode","^.windsurf","^.agavrc","^.strix","^.ori$","^.metabob","^.macroscope","^.?openclaw","^openclaw.mjs","^.kata(?:.local)?.toml","^.?kimi(?:-code)?","^.?kilo(?:code)?","^.fleet","^.senpi","^.superset","^.?openai","^.?skills?","^.langgraph_api","^.om[cop]","^.pi/?*?*?$","^.promptflow","^.abstra","^.?paperclip","^.conductor","^.?crushrc","^.?mimocode","^.traycer","^.herenow","^.poolside","^.roomote","^.commandcode","^.zencoder","^.zenflow","^.neovate","^.opencodereview","^.codebase-memory","^.ai-context","^.evlog","^evlog.config.m?t?j?s$","^.worktreeinclude","^.herdr","^.pochi","^.?graphify","^.orca","^repomix-output","^repomix.config.(?:c?m?ts|jsonc?5?|c?m?js)","^.repomixignore","^bito-cra(?:.properties)?","^trae_config.(?:ya?ml|json)","^.?(agenthistory|langgraph|greptile|junie).jsonc?5?","^.?(lore|agents(?:.local|.override)|warp|hermes|iflow|soul|skills?|adal|codex|agav|cursor|qwen|sweep).md","^.?(install_for_agents|copilot-instructions).md","^.?(autosde|orca|bito|kodus-config|cubic|coderabbit|braxis|aider.conf|agent).ya?ml","^.?(void|kody-|cline|cursor)rules?$","^.(codebuff|roo|crush|cbm)ignore$","^.?(grok|gemini|claude|qoder)(?:-plugin)?","^.(trae|augment|cursor|orchids|codex)(?:-plugin)?"];
const tightAIFileMarkers="factory|double|melty|relay|tabby|void|lemon|sketch|context|vibe|forge|air|bolt|mux|crush|sprite|roo|dsh";
const ignoreAIFileMarkers="fx";
const negatePrefixes="zero|0|w/o|without|with out|no|none|didn'?t|didnot|did not|have not|haven'?t|never|nada|never|not";
const phraseLLMEngines="ChatGPT|Copilot|Muse|Gwen|Antigravity|Claude|Gemini|Cursor|Codex";
const defAIPhrases=String.raw`Claude[\s|\W](?:Opus|Fable|Sonnet|Haiku)|Codex[\s|\W]CLI[\s|\W|\-]?\d\.?\d?|Claude[\s|\W]Code[\s|\W|\-]?\d\.\d|GPT[\s|\W|\-]?\d\.?\d?|Anthropic(?:'s)?[\s|\W](?:AI|Claude|Fable|Sonnet)|OpenAI(?:'s)?[\s|\W](?:chat)?GPT|Gemini[\s|\W|\-]?\d|Claude[\s|\W]Code[\s|\W]session|Muse[\s|\W|\-](?:spark|code)|MiniMax[\s|\W|\-]h?m?\d|MiniMax[\s|\W|\-](?:Music|Speech)[\s|\W|\-]\d|hermes[\s|\W]agent|\bHy4\b|nemotron|Qwen[\s|\W|\-]?\d|gemma4|mcp[\s|\W](?:server|tool)|ollama|ComfyUI|(?:AI|LLM)[\s|\W](?:wave[\s|\W]agents?|agents?[\s|\W]wave)|Model[\s|\W]Context[\s|\W]Protocol|R\.A\.I\.D\.[\s|\W]community|was[\s|\W](?:developed|generated)[\s|\W](?:with|using)[\s|\W]AI[\s|\W]assist|(?:heavily|had|heavy|entirely|entire|fully?)[\s|\W]AI[\s|\W|\-]assist|(?<!(?:zero|0|w/o|without|with[\s|\W]out|no|none|didn'?t|didnot|did[\s|\W]not|have[\s|\W]not|haven'?t|never|nada|never|not)[\s|\W])AI[\s|\W|\-]+(?:ChatGPT|Copilot|Muse|Gwen|Antigravity|Claude|Gemini|Cursor|Codex)|(?<!(?:zero|0|w/o|without|with[\s|\W]out|no|none|didn'?t|didnot|did[\s|\W]not|have[\s|\W]not|haven'?t|never|nada|never|not)[\s|\W])(?:generated?|made|develop|developed|built|build)?[\s|\W|\-]?(?:by|use|used|usage|using|with)[\s|\W|\-]?(?:ChatGPT|Copilot|Muse|Gwen|Antigravity|Claude|Gemini|Cursor|Codex)`;
const susAIPhrases=String.raw`(?<!(?:zero|0|w/o|without|with[\s|\W]out|no|none|didn'?t|didnot|did[\s|\W]not|have[\s|\W]not|haven'?t|never|nada|never|not)[\s|\W])(?:LLM|AI)[\s|\W|\-]?(?:code|helped|driven|coding|assist|power|provide|architect|generated)|(?<!(?:zero|0|w/o|without|with[\s|\W]out|no|none|didn'?t|didnot|did[\s|\W]not|have[\s|\W]not|haven'?t|never|nada|never|not)[\s|\W])(?:your|AI)[\s|\W|\-]?(?:coding|code)?[\s|\W|\-]?agent|natural[\s|\W]language[\s|\W]prompt|direct(?:ed)?[\s|\W]the[\s|\W]work|human[\s|\W]maintainer|AI[\s|\W]is[\s|\W]a[\s|\W]tool`;
const unsafeRecompModuleStr="enhanced-cosmo|cosmo|pcrecomp|netrecomp|recompcore";
const unsafeRecompModuleValStr="gititdoneboi/enhanced-cosmo|notnout/enhanced-cosmo|digows/cosmo|sp00nznet/pcrecomp|sp00nznet/netrecomp|tomoeko/recompcore|aharonahdoot/recompcore|expansionpak/recompcore|specialk/recompcore";
const aiAgentIntegrations = new Map([[1210556,206951365],[1236702,209825114],[811515,158243242],[946600,175728472],[1143301,198982749],[1693627,223556219],[956858,176961590],[347564,136622811],[1082092,191113872],[1549082,219766164],[211522643,311835222],[4262291,301996811],[2652220,254786068],[1915919,230910855],[867647,165735046],[358017,138933559],[64358,65095814],[842251,161369871],[416801,149573631],[413177,148906541],[980774,179624822],[2193792,240665456],[353721,138030887],[818760,159125892],[484649,151058649],[1068000,189517486],[4931833,328778573],[1916892,230936708],[268977,119856028],[3381200,276134852],[48477,58596630],[2780473,258877100],[1734312,224887109],[3601981,281769369],[1140780,198680274],[1093193,192355599],[1768019,226033991],[3535277,280122609],[3306130,274271284],[1658531,222613912],[20150,44709815],[242248,114527992],[646884,151821869],[2724203,257055122],[293841,125450591],[1220912,208079219],[324583,131922026],[57168,62050782],[25603,47775046],[292659,125169248],[2008959,234243425],[1061978,188872107],[307814,128439645],[364074,140088366],[933528,174234987],[308252,128539517],[2278701,243557089],[2567586,252268055],[1815759,227682567],[987401,180357370],[158384,96075541],[1105950,194235850],[1144995,199175422],[900172,170038800],[3978882,291245097],[4489546,313167257],[837875,160964065],[1203049,206114724],[413034,148880201],]);
const aiAgentIds="199161495|206951365|81847|209825114|158243242|175728472|198982749|223556219|267193182|207944715|200291788|176961590|136622811|191113872|312387581|289058786|219766164|271391591|311835222|301996811|133978099|254786068|230910855|165735046|138933559|175740463|311266734|232216315|159090032|65095814|248236658|161369871|43742164|149573631|265127642|148906541|179624822|240665456|138030887|159125892|151058649|189517486|328778573|244629292|230936708|119856028|276134852|58596630|248968518|220387035|258877100|224887109|230265268|281769369|198680274|197835787|238992291|192355599|226033991|280122609|274271284|280513762|309084314|222613912|44709815|114527992|151821869|257055122|125450591|208079219|131922026|281726552|62050782|47775046|125169248|234243425|157525551|188872107|128439645|140088366|267743959|174234987|157669933|108416695|128539517|260729474|243858445|243557089|217976483|247260674|298867840|254434275|221195757|252268055|227682567|180357370|96075541|300245827|285672167|194235850|199175422|317908118|170038800|291245097|313167257|220660587|160964065|206114724|253579861|230265278|220374863|218710178|148880201|192945411";
const integrationIDList="1210556|1236702|811515|946600|1143301|1693627|956858|347564|1082092|1549082|211522643|4262291|2652220|1915919|867647|358017|64358|842251|416801|413177|980774|2193792|353721|818760|484649|1068000|4931833|1916892|268977|3381200|48477|2780473|1734312|3601981|1140780|1093193|1768019|3535277|3306130|1658531|20150|242248|646884|2724203|293841|1220912|324583|57168|25603|292659|2008959|1061978|307814|364074|933528|308252|2278701|2567586|1815759|987401|158384|1105950|1144995|900172|3978882|4489546|837875|1203049|413034";

//// DETECTION REGEX
const aiFileNameRegex = new RegExp(`(^[^#\\s]*(?:${
  regexSafeArray([...aiFileMarkers, ...matchAnywhereAIRule])
.join("|")}|^\\.(?:${tightAIFileMarkers})(?:\\/.*)?$|${aiRecompModules}).*)`, "igm");

const combinedAIPhraseRegex = new RegExp(
  `(?<strong>${defAIPhrases})|\\b(?<module>${aiRecompModules}|${unsafeRecompModuleValStr})\\b|(?<weak>${susAIPhrases})`, "igm");