// Собирает strokes.js — данные о чертах (Hanzi Writer) только для нужных иероглифов,
// и проверяет radicals.js: все 214 ключей ровно по одному разу, размеры уровней сходятся.
// Запуск: node tools/build-strokes.mjs <папка с JSON из пакета hanzi-writer-data>
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = process.argv[2];
if (!dataDir) {
  console.error("Укажи папку с данными hanzi-writer-data");
  process.exit(1);
}

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "radicals.js"), "utf8"), sandbox);
const { RADICALS, LEVELS } = sandbox.window;

const errors = [];
const nums = RADICALS.map(r => r.n);
for (let i = 1; i <= 214; i++) {
  const count = nums.filter(n => n === i).length;
  if (count !== 1) errors.push(`ключ №${i} встречается ${count} раз`);
}
const total = LEVELS.reduce((s, l) => s + l.size, 0);
if (total !== RADICALS.length) errors.push(`уровни дают ${total}, а ключей ${RADICALS.length}`);
for (const r of RADICALS) {
  if (!r.x.length) errors.push(`у ${r.c} нет примеров`);
  for (const ex of r.x) if (!ex.p || !ex.m) errors.push(`битый пример у ${r.c}: ${ex.w}`);
}

const chars = new Set();
const han = /\p{Script=Han}/u;
for (const r of RADICALS) {
  for (const ch of [r.c, r.k, ...Array.from(r.v)]) if (ch && han.test(ch)) chars.add(ch);
  for (const ex of r.x) for (const ch of Array.from(ex.w)) chars.add(ch);
}

const strokes = {};
const missing = [];
for (const ch of chars) {
  const file = path.join(dataDir, `${ch}.json`);
  if (!fs.existsSync(file)) { missing.push(ch); continue; }
  const d = JSON.parse(fs.readFileSync(file, "utf8"));
  strokes[ch] = { strokes: d.strokes, medians: d.medians, radStrokes: d.radStrokes };
}

const out = "window.STROKES=" + JSON.stringify(strokes) + ";\n";
fs.writeFileSync(path.join(root, "strokes.js"), out);

console.log(`ключей: ${RADICALS.length}, уровней: ${LEVELS.length}`);
console.log(`иероглифов с чертами: ${Object.keys(strokes).length}, нет данных: ${missing.join(" ") || "—"}`);
console.log(`strokes.js: ${(out.length / 1024).toFixed(0)} КБ`);
if (errors.length) { console.error("ОШИБКИ:\n" + errors.join("\n")); process.exit(1); }
