const regexReplaceSpace = (arr) => {
  return arr.map((itm) => itm.replace(/\s/g, "[\\s|\\W]"));
}
const regexSafeArray = (arr) => {
  return arr.map((itm) => itm.replace(/(\*|\.|\-)/g, "\\$1"));
}

const remapModules = (moduleMap) => {
  let out = [];
  for (const [key, value] of moduleMap.entries()) {
    out = out.concat(value.map(itm => `${itm}/${key}`));
  }
  return out;
}

const compileNum = (num, name) => {
  outputData.push(`const ${name}=${num};`);
}
const compileStr = (line, name, makeRaw=false, skipOutput=false) => {
  globalThis[name] = line;
  if (!skipOutput) {
    const newStr = (makeRaw) ?
      `const ${name}=String.raw\`${line}\`;` :
      `const ${name}="${line}";`;
    outputData.push(newStr);
  }
}
const compileArray = (line, name, skipOutput=false) => {
  globalThis[name] = line;
  if (!skipOutput) {
    const newStr = `const ${name}=${JSON.stringify(line)};`;
    outputData.push(newStr);
  }
}
const compileMap = (map, name) => {
  globalThis[name] = map;
  // stringify
  let mapStr = `const ${name} = new Map([`;
  map.forEach((value, key) => {
    mapStr += String.raw`[${key},${value}],`
  });
  mapStr+= `]);`;
  outputData.push(mapStr);
}
const compileRegex = (regexStr, flags, name) => {
  globalThis[name] = new RegExp(regexStr, flags);
  outputData.push(`const ${name}=new RegExp(String.raw\`${regexStr}\`, "${flags}");`);
}