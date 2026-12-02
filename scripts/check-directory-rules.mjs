#!/usr/bin/env node
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const plugin = join(repo, "plugins", "picnic");
const MCP_URL = "https://app.agentpicnic.com/mcp";
const MAX_TEXT_BYTES = 256 * 1024;
const MAX_FILES = 512;
const MIN_README_WORDS = 40;
const SYSTEM_FILES = new Set([".ds_store", "thumbs.db", "desktop.ini", "__macosx"]);
const IMAGES = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp"]);
const FONTS = new Set([".woff", ".woff2", ".ttf", ".otf"]);
const FENCED_BLOCK = /^[ \t]*(\x60{3,}|~{3,})[\s\S]*?^[ \t]*\1[^\n]*$/gm;
const CODE_SPAN = /\x60[^\x60\n]+\x60/g;

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (dir === repo && (entry.name === ".git" || entry.name === "node_modules")) return [];
    return entry.isDirectory() ? [path, ...walk(path)] : [path];
  });
const rel = (path) => relative(repo, path);
const read = (path) => {
  try {
    return readFileSync(path);
  } catch {
    return null;
  }
};
const json = (path) => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
};
const startsWith = (bytes, ...signature) => signature.every((byte, i) => bytes[i] === byte);
const ascii = (bytes, start, end) => bytes.subarray(start, end).toString("latin1");

const isCompleteImage = (ext, bytes) => {
  if (ext === ".png")
    return (
      startsWith(bytes, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a) &&
      ascii(bytes, bytes.length - 8, bytes.length - 4) === "IEND"
    );
  if (ext === ".jpg" || ext === ".jpeg") return startsWith(bytes, 0xff, 0xd8, 0xff) && bytes.at(-2) === 0xff && bytes.at(-1) === 0xd9;
  if (ext === ".gif") return /^GIF8[79]a$/.test(ascii(bytes, 0, 6)) && bytes.at(-1) === 0x3b;
  return (
    bytes.length >= 12 &&
    ascii(bytes, 0, 4) === "RIFF" &&
    ascii(bytes, 8, 12) === "WEBP" &&
    bytes.readUInt32LE(4) + 8 === bytes.length
  );
};
const isFont = (ext, bytes) => {
  const tag = ascii(bytes, 0, 4);
  if (ext === ".woff") return tag === "wOFF";
  if (ext === ".woff2") return tag === "wOF2";
  return tag === "OTTO" || tag === "true" || tag === "ttcf" || startsWith(bytes, 0x00, 0x01, 0x00, 0x00);
};
const isText = (bytes) => {
  if (bytes.includes(0)) return false;
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return true;
  } catch {
    return false;
  }
};

const repoEntries = walk(repo);
const pluginEntries = repoEntries.filter((path) => path.startsWith(join(plugin, "/")));
const pluginFiles = pluginEntries.filter((path) => lstatSync(path).isFile());
const media = pluginFiles.filter((path) => {
  const ext = extname(path).toLowerCase();
  return IMAGES.has(ext) || FONTS.has(ext);
});

const checks = [];
const check = (rule, problems) => checks.push({ rule, problems: problems.filter(Boolean) });

const readme = read(join(plugin, "README.md"))?.toString("utf8");
const words = readme?.replace(FENCED_BLOCK, " ").match(/\S+/g)?.length ?? 0;
check("Plugin README has at least " + MIN_README_WORDS + " words outside code blocks", [
  readme === undefined ? "plugins/picnic/README.md is missing" : words < MIN_README_WORDS && "found " + words + " words",
]);

check("Plugin has a license", [
  !read(join(plugin, "LICENSE"))?.toString("utf8").trim() && "plugins/picnic/LICENSE is missing or empty",
]);

check(
  "No .DS_Store, Thumbs.db, desktop.ini or __MACOSX",
  repoEntries.filter((path) => SYSTEM_FILES.has(basename(path).toLowerCase())).map(rel),
);

check(
  "No symbolic links, submodules or .gitattributes",
  repoEntries
    .filter((path) => lstatSync(path).isSymbolicLink() || [".gitmodules", ".gitattributes"].includes(basename(path)))
    .map(rel),
);

check(
  "Every plugin file that is not an image or font is under 256 KiB",
  pluginFiles
    .filter((path) => !media.includes(path) && lstatSync(path).size >= MAX_TEXT_BYTES)
    .map((path) => rel(path) + " is " + lstatSync(path).size + " bytes"),
);

check(
  "Plugin holds only text, PNG, JPEG, GIF, WebP, SVG and font files",
  pluginFiles.map((path) => {
    const ext = extname(path).toLowerCase();
    const bytes = read(path);
    if (IMAGES.has(ext)) return !isCompleteImage(ext, bytes) && rel(path) + " is not a complete " + ext.slice(1).toUpperCase() + " image";
    if (FONTS.has(ext)) return !isFont(ext, bytes) && rel(path) + " is not a font file";
    return !isText(bytes) && rel(path) + " is not a text file";
  }),
);

check("Plugin has at most " + MAX_FILES + " files", [pluginFiles.length > MAX_FILES && "found " + pluginFiles.length + " files"]);

check("Plugin has no top-level bin/ directory", [pluginEntries.includes(join(plugin, "bin")) && "plugins/picnic/bin exists"]);

const servers = json(join(plugin, ".mcp.json"))?.mcpServers;
const manifest = json(join(plugin, ".claude-plugin", "plugin.json"));
check(".mcp.json names exactly " + MCP_URL, [
  (Object.keys(servers ?? {}).length !== 1 ||
    Object.keys(servers.picnic ?? {}).length !== 2 ||
    servers.picnic.type !== "http" ||
    servers.picnic.url !== MCP_URL) &&
    'plugins/picnic/.mcp.json must hold one server, "picnic", with only "type": "http" and "url": "' + MCP_URL + '"',
  manifest && "mcpServers" in manifest && "plugin.json must not declare mcpServers",
]);

check('Manifest name is "picnic"', [manifest?.name !== "picnic" && "plugin.json name is " + JSON.stringify(manifest?.name)]);

check(
  "No bundled image or font path in backticks or a code block",
  pluginFiles
    .filter((path) => extname(path).toLowerCase() === ".md")
    .flatMap((path) => {
      const text = read(path).toString("utf8");
      const code = [...(text.match(FENCED_BLOCK) ?? []), ...(text.match(CODE_SPAN) ?? [])].join("\n");
      return media.filter((file) => code.includes(basename(file))).map((file) => rel(path) + " names " + basename(file) + " in code");
    }),
);

for (const { rule, problems } of checks) {
  console.log((problems.length ? "✘ " : "✔ ") + rule);
  for (const problem of problems) console.log("    " + problem);
}
const failed = checks.filter(({ problems }) => problems.length).length;
console.log(failed ? "\n" + failed + " of " + checks.length + " directory rules failed" : "\nAll " + checks.length + " directory rules passed");
process.exit(failed ? 1 : 0);
