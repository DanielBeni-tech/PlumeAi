// Correctifs locaux pour @opennextjs/cloudflare 1.20.12 avec Next 16.5 (Turbopack).
// 1. Les fichiers *_client-reference-manifest.js utilisent des variables locales
//    (e, l, s...). L'adaptateur les extrait hors de leur portée, d'où
//    « ReferenceError: e is not defined » dans le Worker.
// 2. getMiddlewareConfig() fait un require dynamique de
//    functions-config-manifest.json, refusé par workerd. L'application n'a pas
//    de middleware : on renvoie undefined.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const marker = "/* freebuff: factoring disabled */";
const serverMarker = "/* freebuff: middleware config disabled */";

// 1. Désactive l'extraction des manifestes.
const loadManifestTarget = "node_modules/@opennextjs/cloudflare/dist/cli/build/patches/plugins/load-manifest.js";
if (existsSync(loadManifestTarget)) {
  let source = readFileSync(loadManifestTarget, "utf8");
  if (!source.includes(marker)) {
    const before = source;
    source = source.replace("if (value.length > 30) {", "if (false) {");
    source = source.replace("if (chunksText.length <= 30)", "if (true)");
    if (source === before) {
      console.warn("[patch-opennext] motif manifeste non trouvé : correctif non appliqué");
    } else {
      writeFileSync(loadManifestTarget, `${marker}\n${source}`);
      console.log("[patch-opennext] extraction des manifestes désactivée");
    }
  }
}

// 2. Remplace getMiddlewareConfig() par un retour undefined.
const nextServerTarget = "node_modules/@opennextjs/cloudflare/dist/cli/build/patches/plugins/next-server.js";
if (existsSync(nextServerTarget)) {
  let source = readFileSync(nextServerTarget, "utf8");
  if (!source.includes(serverMarker)) {
    const anchor = "contents = patchCode(contents, disableNodeMiddlewareRule);";
    const before = source;
    if (source.includes(anchor)) {
      source = source.replace(
        anchor,
        `${anchor}\n                contents = patchCode(contents, disableMiddlewareConfigRule);`,
      );
      source = `${serverMarker}\n${source}\nexport const disableMiddlewareConfigRule = \`
rule:
  pattern:
    selector: method_definition
    context: "class { getMiddlewareConfig($$$PARAMS) { $$$_ } }"
fix: |-
  getMiddlewareConfig($$$PARAMS) {
    return undefined;
  }
\`;
`;
      writeFileSync(nextServerTarget, source);
      console.log("[patch-opennext] getMiddlewareConfig désactivé");
    } else if (source === before) {
      console.warn("[patch-opennext] motif getMiddlewareConfig non trouvé");
    }
  }
}
