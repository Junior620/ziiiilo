#!/usr/bin/env node
/**
 * Rendus ZIIIILO (Remotion).
 *
 *   node scripts/render.mjs <id>            exporte un film (MP4 H.264) dans out/livraison
 *   node scripts/render.mjs all             exporte tous les films et les PNG
 *   node scripts/render.mjs stills          exporte la signature PNG et la couverture du Reel
 *   node scripts/render.mjs contact <id> [--every 15] [--from 0] [--to N] [--width 480]
 *                            [--frames 10,200] [--cols 2]  planche contact (images fixes) dans out/check
 *
 * Identifiants : Signature, Boucle, Boucle-Logo, Presentation-16x9, Presentation-9x16, Demo, Reel.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(root, "out", "livraison");
const CHECK = join(root, "out", "check");

export const FILMS = {
  Signature: "1-signature-logo_1080x1080.mp4",
  Boucle: "2-boucle-fond_1920x1080.mp4",
  "Boucle-Logo": "2-boucle-logo_1920x1080.mp4",
  "Presentation-16x9": "3-presentation_1920x1080.mp4",
  "Presentation-9x16": "3-presentation_1080x1920.mp4",
  Demo: "4-demo-interface_1080x1350.mp4",
  Reel: "5-reel_1080x1920.mp4",
};

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const cmd = args[0];
if (!cmd) {
  console.error("Usage : node scripts/render.mjs <id|all|stills|contact> …");
  process.exit(1);
}

execFileSync(process.execPath, [join(root, "scripts", "sync-tokens.mjs")], { stdio: "inherit" });

const serveUrl = await bundle({ entryPoint: join(root, "src", "index.ts") });
const browser = await openBrowser("chrome");
mkdirSync(OUT, { recursive: true });
mkdirSync(CHECK, { recursive: true });

const comp = (id, inputProps = {}) => selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser });

async function renderFilm(id) {
  const composition = await comp(id);
  const file = join(OUT, FILMS[id]);
  const t0 = Date.now();
  let last = -1;
  await renderMedia({
    serveUrl,
    composition,
    codec: "h264",
    crf: 16,
    pixelFormat: "yuv420p",
    // plage vidéo limitée et balises BT.709 (sans cela : yuvj420p plage complète, mal lu par certains lecteurs)
    colorSpace: "bt709",
    imageFormat: "jpeg",
    jpegQuality: 95,
    outputLocation: file,
    puppeteerInstance: browser,
    concurrency: 4,
    muted: true,
    onProgress: ({ progress }) => {
      const pc = Math.floor(progress * 10);
      if (pc !== last) {
        last = pc;
        process.stdout.write(`${id} ${pc * 10} %  `);
      }
    },
  });
  console.log(`\n${id} → ${file} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}

async function renderStills() {
  const sig = await comp("Signature");
  await renderStill({ serveUrl, composition: sig, frame: sig.durationInFrames - 1, output: join(OUT, "1-signature-logo.png"), puppeteerInstance: browser });
  const cover = await comp("Reel-Couverture");
  await renderStill({ serveUrl, composition: cover, frame: 0, output: join(OUT, "5-reel-couverture.png"), puppeteerInstance: browser });
  console.log("PNG → 1-signature-logo.png, 5-reel-couverture.png");
}

async function contact(id) {
  const composition = await comp(id);
  const every = opt("every", 15);
  const from = opt("from", 0);
  const to = opt("to", composition.durationInFrames - 1);
  const width = opt("width", 480);
  const dir = join(CHECK, `${id}_frames`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const fi = args.indexOf("--frames");
  const frames = fi >= 0 ? args[fi + 1].split(",").map(Number) : [];
  if (!frames.length) for (let f = from; f <= to; f += every) frames.push(f);
  let i = 0;
  const pool = Array.from({ length: 4 }, async () => {
    while (i < frames.length) {
      const k = i++;
      await renderStill({
        serveUrl,
        composition,
        frame: frames[k],
        output: join(dir, `${String(k).padStart(4, "0")}.png`),
        puppeteerInstance: browser,
        scale: width / composition.width,
      });
    }
  });
  await Promise.all(pool);
  const cols = opt("cols", composition.width > composition.height ? 4 : 6);
  const rows = Math.ceil(frames.length / cols);
  const sheet = join(CHECK, `${id}_contact_${from}-${to}.png`);
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-framerate", "1", "-i", join(dir, "%04d.png"),
    "-vf", `tile=${cols}x${rows}:padding=6:color=0x222222`,
    "-frames:v", "1", sheet,
  ]);
  console.log(`planche : ${sheet}  (images ${frames.join(", ")})`);
}

try {
  if (cmd === "all") {
    for (const id of Object.keys(FILMS)) await renderFilm(id);
    await renderStills();
  } else if (cmd === "stills") {
    await renderStills();
  } else if (cmd === "contact") {
    await contact(args[1]);
  } else if (FILMS[cmd]) {
    await renderFilm(cmd);
  } else {
    throw new Error(`Identifiant inconnu : ${cmd}`);
  }
} finally {
  await browser.close({ silent: true });
}
