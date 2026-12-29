/**
 * Gera preview/index.html a partir de src/ sem node_modules.
 * Não altera os arquivos originais do jogo.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "src", "game", "scenesData.ts"), "utf8");
const artSrc = readFileSync(join(root, "src", "game", "SceneArt.tsx"), "utf8");
const css = readFileSync(join(root, "src", "index.css"), "utf8").replace(/^@tailwind[^\n]*\n/gm, "");
const client = readFileSync(join(root, "preview", "client.js"), "utf8");

function stripSceneTypes(code) {
  return code
    .replace(/^export type .*;\s*$/gm, "")
    .replace(/^export interface \w+ \{[\s\S]*?\n\}\s*$/gm, "")
    .replace(/^export /gm, "")
    .replace(/:\s*SceneData\[\]/g, "");
}

const data = new Function(`${stripSceneTypes(src)}\nreturn { SCENES, GOOGLE_FORMS_URL };`)();
if (!Array.isArray(data.SCENES) || data.SCENES.length !== 8) {
  throw new Error(`Esperava 8 cenas, veio ${data.SCENES?.length}`);
}

function prepareArt(code) {
  return code
    .replace(/^import .*;\s*$/gm, "")
    .replace(/:\s*\{[^{}]*\}/g, "")
    .replace(/^export /gm, "");
}

function transpileJsx(code) {
  let i = 0;
  const s = code;

  const isIdent = (c) => /[A-Za-z0-9_:-]/.test(c);
  const isJsx = (at) => s[at] === "<" && (/[A-Za-z]/.test(s[at + 1]) || s[at + 1] === ">");

  function skipWs() {
    while (s[i] === " " || s[i] === "\t" || s[i] === "\n" || s[i] === "\r") i++;
  }

  function readQuoted() {
    const q = s[i++];
    let out = q;
    while (i < s.length) {
      out += s[i];
      if (s[i] === "\\" ) {
        i++;
        out += s[i] ?? "";
        i++;
        continue;
      }
      if (s[i++] === q) break;
    }
    return out;
  }

  function readTemplate() {
    let out = s[i++];
    while (i < s.length) {
      if (s[i] === "\\") {
        out += s[i++];
        out += s[i++] ?? "";
        continue;
      }
      if (s[i] === "`") {
        out += s[i++];
        return out;
      }
      if (s[i] === "$" && s[i + 1] === "{") {
        out += "${";
        i += 2;
        let depth = 1;
        while (i < s.length && depth > 0) {
          if (s[i] === "'" || s[i] === '"') {
            out += readQuoted();
            continue;
          }
          if (s[i] === "`") {
            out += readTemplate();
            continue;
          }
          if (s[i] === "{") depth++;
          if (s[i] === "}") depth--;
          out += s[i++];
        }
        continue;
      }
      out += s[i++];
    }
    return out;
  }

  function readName() {
    const start = i;
    while (i < s.length && isIdent(s[i])) i++;
    if (start === i) throw new Error(`nome JSX esperado na posicao ${i}`);
    return s.slice(start, i);
  }

  function readAttrString() {
    const q = s[i++];
    let out = "";
    while (i < s.length) {
      if (s[i] === "\\") {
        i++;
        out += s[i++] ?? "";
        continue;
      }
      if (s[i] === q) {
        i++;
        return out;
      }
      out += s[i++];
    }
    throw new Error("string de atributo sem fim");
  }

  function readExpr() {
    i++;
    let j = i;
    while (s[j] === " " || s[j] === "\n" || s[j] === "\t" || s[j] === "\r") j++;
    if (s[j] === "/" && s[j + 1] === "*") {
      j += 2;
      while (!(s[j] === "*" && s[j + 1] === "/")) j++;
      j += 2;
      while (s[j] === " " || s[j] === "\n" || s[j] === "\t" || s[j] === "\r") j++;
      if (s[j] === "}") {
        i = j + 1;
        return null;
      }
    }
    let buf = "";
    let depth = 1;
    while (i < s.length) {
      if (s[i] === "'" || s[i] === '"') {
        buf += readQuoted();
        continue;
      }
      if (s[i] === "`") {
        buf += readTemplate();
        continue;
      }
      if (s[i] === "/" && s[i + 1] === "/") {
        while (i < s.length && s[i] !== "\n") i++;
        continue;
      }
      if (s[i] === "/" && s[i + 1] === "*") {
        i += 2;
        while (!(s[i] === "*" && s[i + 1] === "/")) i++;
        i += 2;
        continue;
      }
      if (isJsx(i)) {
        buf += parseElement();
        continue;
      }
      if (s[i] === "{") {
        depth++;
        buf += s[i++];
        continue;
      }
      if (s[i] === "}") {
        depth--;
        if (depth === 0) {
          i++;
          return buf;
        }
        buf += s[i++];
        continue;
      }
      buf += s[i++];
    }
    throw new Error("expressao JSX sem fechar");
  }

  function emit(name, props, parts) {
    const tag = /^[a-z]/.test(name) ? JSON.stringify(name) : name;
    const obj = props.length
      ? `{ ${props.map(([n, v]) => `${JSON.stringify(n)}: ${v}`).join(", ")} }`
      : "null";
    if (parts == null) return `h(${tag}, ${obj})`;
    return `h(${tag}, ${obj}${parts.length ? `, ${parts.join(", ")}` : ""})`;
  }

  function parseElement() {
    i++;
    if (s[i] === ">") {
      i++;
      return emit("fragment", [], parseChildren(""));
    }
    const name = readName();
    const props = [];
    while (true) {
      skipWs();
      if (s[i] === "/" && s[i + 1] === ">") {
        i += 2;
        return emit(name, props, null);
      }
      if (s[i] === ">") {
        i++;
        return emit(name, props, parseChildren(name));
      }
      const pname = readName();
      skipWs();
      if (s[i] === "=") {
        i++;
        skipWs();
        let val;
        if (s[i] === '"' || s[i] === "'") val = JSON.stringify(readAttrString());
        else if (s[i] === "{") val = readExpr();
        else throw new Error(`valor de atributo invalido em ${pname} @${i}`);
        if (val == null) val = "null";
        props.push([pname, val]);
      } else {
        props.push([pname, "true"]);
      }
    }
  }

  function parseChildren(closeName) {
    const parts = [];
    while (i < s.length) {
      if (s[i] === "<" && s[i + 1] === "/") {
        i += 2;
        if (closeName === "") {
          if (s[i] !== ">") throw new Error("fragmento mal fechado");
          i++;
          return parts;
        }
        const name = readName();
        skipWs();
        if (name !== closeName) throw new Error(`fechou ${name}, esperava ${closeName}`);
        if (s[i] !== ">") throw new Error(`> esperado apos /${name}`);
        i++;
        return parts;
      }
      if (isJsx(i)) {
        parts.push(parseElement());
        continue;
      }
      if (s[i] === "{") {
        const expr = readExpr();
        if (expr != null && expr.trim()) parts.push(expr);
        continue;
      }
      let text = "";
      while (i < s.length && s[i] !== "<" && s[i] !== "{") text += s[i++];
      const trimmed = text.replace(/\s+/g, " ").trim();
      if (trimmed) parts.push(JSON.stringify(trimmed));
    }
    throw new Error(`filhos sem fechar <${closeName}>`);
  }

  let out = "";
  while (i < s.length) {
    if (s[i] === "'" || s[i] === '"') {
      out += readQuoted();
      continue;
    }
    if (s[i] === "`") {
      out += readTemplate();
      continue;
    }
    if (s[i] === "/" && s[i + 1] === "/") {
      while (i < s.length && s[i] !== "\n") out += s[i++];
      continue;
    }
    if (s[i] === "/" && s[i + 1] === "*") {
      out += "/*";
      i += 2;
      while (!(s[i] === "*" && s[i + 1] === "/")) out += s[i++];
      out += "*/";
      i += 2;
      continue;
    }
    if (isJsx(i)) {
      out += parseElement();
      continue;
    }
    out += s[i++];
  }
  return out;
}

const KEBAB = {
  className: "class",
  strokeWidth: "stroke-width",
  strokeLinecap: "stroke-linecap",
  strokeLinejoin: "stroke-linejoin",
  fillOpacity: "fill-opacity",
  stopColor: "stop-color",
  stopOpacity: "stop-opacity",
  textAnchor: "text-anchor",
  fontSize: "font-size",
  fontFamily: "font-family",
  fontWeight: "font-weight",
  fontStyle: "font-style",
};

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function flatten(nodes) {
  const out = [];
  for (const node of nodes) {
    if (node == null || node === false || node === true) continue;
    if (Array.isArray(node)) out.push(...flatten(node));
    else out.push(String(node));
  }
  return out;
}

function h(tag, props, ...children) {
  if (tag === "fragment") return flatten(children).join("");
  if (typeof tag === "function") return tag({ ...(props || {}) });
  const attrs = [];
  for (const [key, value] of Object.entries(props || {})) {
    if (value == null || value === false || key === "key") continue;
    const name = KEBAB[key] || key;
    if (value === true) attrs.push(name);
    else attrs.push(`${name}="${esc(value)}"`);
  }
  const inner = flatten(children).join("");
  const attr = attrs.length ? ` ${attrs.join(" ")}` : "";
  return `<${tag}${attr}>${inner}</${tag}>`;
}

const transformed = transpileJsx(prepareArt(artSrc));
let artApi;
try {
  artApi = new Function("h", `${transformed}\nreturn { SceneArt };`)(h);
} catch (error) {
  writeFileSync(join(root, "preview", "_transformed.js"), transformed);
  throw error;
}

const art = {};
for (const scene of data.SCENES) {
  const html = artApi.SceneArt({ id: scene.id });
  if (!html.includes("<svg")) throw new Error(`Cena ${scene.id} sem SVG`);
  art[scene.id] = html;
}

const payload = JSON.stringify({
  scenes: data.SCENES,
  forms: data.GOOGLE_FORMS_URL,
  art,
}).replace(/</g, "\\u003c");

const page = `<!doctype html>
<html lang="pt-BR" style="background:#050403">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CyberEscape — Escape Room contra Golpes Virtuais</title>
  <style>
${css}
  </style>
</head>
<body style="background:#050403; margin:0">
  <div id="root"></div>
  <script>window.CYBER = ${payload};</script>
  <script>
${client}
  </script>
</body>
</html>
`;

writeFileSync(join(root, "preview", "index.html"), page);
console.log(`preview/index.html ok — ${data.SCENES.length} cenas, ${page.length} bytes`);
console.log(data.SCENES.map((scene) => `${scene.id}. ${scene.title}`).join("\n"));
