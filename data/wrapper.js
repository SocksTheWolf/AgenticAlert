const regexReplaceSpace = (arr) => {
  return arr.map((itm) => itm.replace(/\s/g, "[\\s|\\W]"));
}
const remapModules = (moduleMap) => {
  let out = [];
  for (const [key, value] of moduleMap.entries()) {
    out = out.concat(value.map(itm => `${itm}/${key}`));
  }
  return out;
}
const compileStr = (line, name, makeRaw=false) => {
  globalThis[name] = line;
  const newStr = (makeRaw) ? `const ${name}=String.raw\`${line}\`;` : `const ${name}="${line}";`;
  outputData.push(newStr);
};
const compileArray = (line, name) => {
  globalThis[name] = line;
  const newStr = `const ${name}=${JSON.stringify(line)};`;
  outputData.push(newStr);
};
const compileMap = (map, name) => {
  let mapStr = `const ${name} = new Map([`;
  map.forEach((value, key) => {
    mapStr += String.raw`[${key},${value}],`
  });
  mapStr+= `]);`;
  globalThis[name] = map;
  outputData.push(mapStr);
}