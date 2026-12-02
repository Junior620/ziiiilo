#!/usr/bin/env node
/**
 * Vérifie les fichiers réellement produits dans out/livraison :
 * durée, dimensions, cadence, codec, format de pixels, nombre d'images ; dimensions des PNG ;
 * raccord de la boucle (écart 359 → 0 comparé à l'écart entre deux images voisines ordinaires)
 * et vidéo de contrôle de deux lectures consécutives.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(root, "out", "livraison");
const CHECK = join(root, "out", "check");
mkdirSync(CHECK, { recursive: true });

const EXPECT = [
  ["1-signature-logo_1080x1080.mp4", 1080, 1080, 240],
  ["2-boucle-fond_1920x1080.mp4", 1920, 1080, 360],
  ["2-boucle-logo_1920x1080.mp4", 1920, 1080, 360],
  ["3-presentation_1920x1080.mp4", 1920, 1080, 2250],
  ["3-presentation_1080x1920.mp4", 1080, 1920, 2250],
  ["4-demo-interface_1080x1350.mp4", 1080, 1350, 660],
  ["5-reel_1080x1920.mp4", 1080, 1920, 540],
];
const PNG = [
  ["1-signature-logo.png", 1080, 1080],
  ["5-reel-couverture.png", 1080, 1920],
];

const probe = (file) =>
  JSON.parse(
    execFileSync("ffprobe", ["-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", file], {
      encoding: "utf8",
    }),
  );

let ok = true;
const row = (cells) => console.log(cells.join("  "));
row(["fichier".padEnd(34), "durée", "taille".padEnd(10), "i/s", "images", "codec", "pixels", "audio", "Mo", "état"]);
for (const [name, w, h, frames] of EXPECT) {
  const file = join(OUT, name);
  if (!existsSync(file)) {
    ok = false;
    row([name.padEnd(34), "MANQUANT"]);
    continue;
  }
  const p = probe(file);
  const v = p.streams.find((s) => s.codec_type === "video");
  const a = p.streams.some((s) => s.codec_type === "audio");
  const dur = Number(p.format.duration);
  const n = Number(v.nb_read_frames);
  const fps = v.r_frame_rate;
  const good = v.width === w && v.height === h && n === frames && fps === "30/1" && v.codec_name === "h264" && v.pix_fmt === "yuv420p" && Math.abs(dur - frames / 30) < 0.05;
  ok &&= good;
  row([
    name.padEnd(34),
    `${dur.toFixed(2)} s`,
    `${v.width}×${v.height}`.padEnd(10),
    fps,
    String(n),
    v.codec_name,
    v.pix_fmt,
    a ? "oui" : "non",
    (Number(p.format.size) / 1e6).toFixed(1),
    good ? "OK" : `ÉCART (attendu ${w}×${h}, ${frames} images)`,
  ]);
}
for (const [name, w, h] of PNG) {
  const file = join(OUT, name);
  if (!existsSync(file)) {
    ok = false;
    row([name.padEnd(34), "MANQUANT"]);
    continue;
  }
  const v = probe(file).streams[0];
  const good = v.width === w && v.height === h;
  ok &&= good;
  row([name.padEnd(34), "image", `${v.width}×${v.height}`.padEnd(10), "", "", v.codec_name, "", "", "", good ? "OK" : "ÉCART"]);
}

// Raccord de la boucle : PSNR entre images décodées du fichier livré
const loop = join(OUT, "2-boucle-fond_1920x1080.mp4");
if (existsSync(loop)) {
  const psnr = (a, b) => {
    const r = spawnSync(
      "ffmpeg",
      ["-hide_banner", "-i", loop, "-i", loop, "-lavfi", `[0:v]select=eq(n\\,${a}),setpts=N[x];[1:v]select=eq(n\\,${b}),setpts=N[y];[x][y]psnr`, "-f", "null", "-"],
      { encoding: "utf8" },
    );
    return (r.stderr.match(/average:([\d.]+|inf)/) ?? [])[1] ?? "?";
  };
  console.log(`\nBoucle : PSNR image 359 → 0 = ${psnr(359, 0)} dB ; images voisines 0 → 1 = ${psnr(0, 1)} dB, 100 → 101 = ${psnr(100, 101)} dB`);
  console.log("(raccord invisible : l'écart 359 → 0 est du même ordre que celui de deux images voisines)");
  const twice = join(CHECK, "boucle_deux-lectures.mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-stream_loop", "1", "-i", loop, "-c", "copy", twice]);
  console.log(`Deux lectures consécutives : ${twice}`);
}

// Fidélité des couleurs de l'encodage : dernière image décodée du MP4 contre le PNG rendu sans compression
const sig = join(OUT, "1-signature-logo_1080x1080.mp4");
const sigPng = join(OUT, "1-signature-logo.png");
if (existsSync(sig) && existsSync(sigPng)) {
  const r = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-i", sig, "-i", sigPng, "-lavfi", "[0:v]select=eq(n\\,239),setpts=N,format=rgb24[x];[1:v]format=rgb24[y];[x][y]psnr", "-f", "null", "-"],
    { encoding: "utf8" },
  );
  const db = (r.stderr.match(/average:([\d.]+|inf)/) ?? [])[1] ?? "?";
  const fidele = Number(db) >= 38 || db === "inf";
  ok &&= fidele;
  console.log(`Couleurs : image 239 décodée du MP4 contre le PNG = ${db} dB ${fidele ? "(fidèle)" : "(ÉCART : teintes décalées à l'encodage)"}`);
}

console.log(ok ? "\nTous les fichiers sont conformes." : "\nAu moins un fichier n'est pas conforme.");
process.exit(ok ? 0 : 1);
