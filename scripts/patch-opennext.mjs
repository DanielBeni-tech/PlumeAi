// Correctif local pour @opennextjs/cloudflare 1.20.12.
// Avec Next 16.5 (Turbopack), les fichiers *_client-reference-manifest.js
// utilisent des variables locales (e, l, s...). L'adaptateur les extrait hors
// de leur portée, ce qui provoque « ReferenceError: e is not defined » dans le Worker.
// On désactive donc cette extraction (factorisation) avant le build OpenNext.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const target = "node_modules/@opennextjs/cloudflare/dist/cli/build/patches/plugins/load-manifest.js";
const marker = "/* freebuff: factoring disabled */";

if (!existsSync(target)) {
  process.exit(0);
}

let source = readFileSync(target, "utf8");
if (source.includes(marker)) {
  process.exit(0);
}

const before = source;
source = source.replace("if (value.length > 30) {", "if (false) {");
source = source.replace("if (chunksText.length <= 30)", "if (true)");

if (source === before) {
  console.warn("[patch-opennext] motif non trouvé : correctif non appliqué");
  process.exit(0);
}

writeFileSync(target, `${marker}\n${source}`);
console.log("[patch-opennext] extraction des manifestes désactivée");
