#!/usr/bin/env node
/**
 * Génère les sous-titres SRT et le texte de narration du film de présentation
 * depuis src/films/presentation/narration.ts (Node ≥ 22.18 lit le TypeScript sans compilation).
 * Vérifie : chevauchements, lignes ≤ 42 caractères, 2 lignes au plus, vitesse de lecture ≤ 20 car./s.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { NARRATION } = await import(pathToFileURL(join(root, "src/films/presentation/narration.ts")).href);
const OUT = join(root, "out", "livraison");
mkdirSync(OUT, { recursive: true });

const ts = (sec) => {
  const ms = Math.round(sec * 1000);
  const h = String(Math.floor(ms / 3600000)).padStart(2, "0");
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, "0");
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
  return `${h}:${m}:${s},${String(ms % 1000).padStart(3, "0")}`;
};

const cues = NARRATION.flatMap((p) => p.cues);
const problems = [];
cues.forEach((c, i) => {
  const lines = c.text.split("\n");
  if (lines.length > 2) problems.push(`#${i + 1} : plus de 2 lignes`);
  lines.forEach((l) => l.length > 42 && problems.push(`#${i + 1} : ligne de ${l.length} caractères « ${l} »`));
  const cps = c.text.replace(/\n/g, " ").length / (c.end - c.start);
  if (cps > 20) problems.push(`#${i + 1} : ${cps.toFixed(1)} car./s`);
  if (i && c.start < cues[i - 1].end) problems.push(`#${i + 1} : chevauche le précédent`);
  if (/[—]/.test(c.text)) problems.push(`#${i + 1} : tiret cadratin`);
});
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const srt = cues.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${c.text}\n`).join("\n");
writeFileSync(join(OUT, "3-presentation_sous-titres_fr.srt"), "﻿" + srt.replace(/\n/g, "\r\n"));

const md = [
  "# Film de présentation ZIIIILO : texte de narration",
  "",
  "Voix off française, 75 s, ton posé et direct. Le film se comprend aussi sans le son (titres et changements d’état à l’écran).",
  "Prononciation du nom ZIIIILO : à faire valider par ZIIIILO avant l’enregistrement. Débit visé : environ 15 caractères par seconde, un peu plus soutenu sur le tableau de bord.",
  "",
  ...NARRATION.flatMap((p) => [`## ${p.scene} (${p.from}–${p.to} s)`, "", p.voix, ""]),
].join("\n");
writeFileSync(join(OUT, "3-presentation_narration.md"), md);

console.log(`SRT : ${cues.length} sous-titres → out/livraison/3-presentation_sous-titres_fr.srt`);
console.log("Narration → out/livraison/3-presentation_narration.md");
