#!/usr/bin/env node
/**
 * Recopie les tokens du site (../src/styles/tokens.css) en constantes TypeScript pour les films.
 * Source de vérité unique : tokens.css. Ne jamais modifier tokens.generated.ts à la main.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "../../src/styles/tokens.css"), "utf8")
  // ignore les media queries (valeurs responsive du site)
  .split("@media")[0];

const raw = {};
for (const m of css.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)) {
  if (m[2].trim() === "initial") continue;
  raw[m[1]] = m[2].replace(/\/\*.*?\*\//g, "").replace(/\s+/g, " ").trim();
}
const resolve = (v, depth = 0) =>
  depth > 8 ? v : v.replace(/var\(--([a-z0-9-]+)\)/g, (_, k) => (raw[k] ? resolve(raw[k], depth + 1) : _));
const out = {};
for (const [k, v] of Object.entries(raw)) out[k] = resolve(v);

const body = JSON.stringify(out, null, 2);
writeFileSync(
  join(here, "../src/brand/tokens.generated.ts"),
  `// Généré par scripts/sync-tokens.mjs depuis src/styles/tokens.css. Ne pas modifier.\n` +
    `export const TOKENS = ${body} as const;\nexport type TokenName = keyof typeof TOKENS;\n`,
);
console.log(`tokens : ${Object.keys(out).length} variables recopiées depuis src/styles/tokens.css`);
