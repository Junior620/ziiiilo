import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Rapports générés par Playwright
    "playwright-report/**",
    // Copies de travail des sessions parallèles
    ".claude/**",
    "test-results/**",
    // Projet vidéo Remotion, isolé du site (video/package.json)
    "video/**",
  ]),
]);

export default eslintConfig;
