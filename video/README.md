# Films de motion design ZIIIILO

Projet Remotion (React, TypeScript, SVG), isolé du site : son propre `package.json`, sa propre racine pnpm (`pnpm-workspace.yaml`), exclu du `tsconfig`, d'ESLint et de Prettier du site. `pnpm build`, `pnpm lint` et `pnpm check:tokens` du site ne le voient pas.

Tout est construit en code avec les assets de marque du dépôt, sans image générée ni banque vidéo :

- logo officiel : `../public/brand/ziiiilo-logo-blanc.svg` (monochrome blanc, validé pour les fonds sombres, §11), importé tel quel, jamais redessiné, recoloré ni étiré ;
- polices : `../src/assets/og-fonts/` (Sora SemiBold, Inter Medium et SemiBold, JetBrains Mono Medium) ;
- couleurs, ombres, dégradés et courbes de mouvement : `../src/styles/tokens.css`, recopiés automatiquement dans `src/brand/tokens.generated.ts` par `pnpm tokens` (lancé avant chaque prévisualisation et chaque rendu) ;
- composants d'interface (`src/components/ui.tsx`) reconstruits d'après `src/components/ui` du site (champ 52 px, bouton pilule, statuts icône + libellé) : les originaux dépendent de Next.js et ne s'importent pas dans Remotion.

Chaque image est une fonction pure du numéro d'image (30 i/s, aucune horloge, aucun aléa) : deux exports donnent exactement le même film. Lecture sans son : aucune piste audio.

## Installation (une fois)

```powershell
cd video
pnpm install
```

Le premier rendu télécharge le Chrome headless de Remotion (environ 130 Mo) dans `node_modules/.remotion`.

## Prévisualiser

```powershell
cd video
pnpm studio
```

Ouvre Remotion Studio sur http://localhost:3100 (le port 3000 reste au site). Une composition par film :

| Composition | Film | Format | Durée |
| --- | --- | --- | --- |
| `Signature` | 1. Signature animée du logo | 1080 × 1080 | 8 s |
| `Boucle` | 2. Boucle technologique, version de fond | 1920 × 1080 | 12 s (360 images) |
| `Boucle-Logo` | 2. Boucle, logo fixe en coin | 1920 × 1080 | 12 s |
| `Presentation-16x9` | 3. Film de présentation, paysage | 1920 × 1080 | 75 s |
| `Presentation-9x16` | 3. Film de présentation, vertical | 1080 × 1920 | 75 s |
| `Demo` | 4. Démo d'interface | 1080 × 1350 | 22 s |
| `Reel` | 5. Reel Facebook et statut WhatsApp | 1080 × 1920 | 18 s |
| `Reel-Couverture` | 5. Couverture du Reel (image fixe) | 1080 × 1920 | — |

## Modifier un texte ou une durée

| Film | Fichier | Où |
| --- | --- | --- |
| Signature | `src/films/Signature.tsx` | `SIGNATURE.timing` (secondes), `SIGNATURE.logoWidth` |
| Boucle | `src/films/Boucle.tsx` | `BOUCLE` (hauteur, ralenti, traîne, caméra) ; le cycle reste 360 images |
| Présentation | `src/films/presentation/contenu.ts` | `SCENES` (début et fin de chaque plan, en secondes), `TEXTES` (titres, dossier DV-014, libellés, signature) |
| Narration et sous-titres | `src/films/presentation/narration.ts` | texte de voix off et repères des sous-titres |
| Démo | `src/films/Demo.tsx` | `DEMO.textes`, `DEMO.timing` |
| Reel | `src/films/Reel.tsx` | `REEL.textes`, `REEL.timing` |

Le Studio recharge à chaque enregistrement. Les gestes internes d'une scène de la présentation (clics, frappe) sont dans `L` de `src/films/presentation/scenes.tsx`, en images relatives au début de la scène.

## Exporter

Un seul film (MP4 H.264, yuv420p, 30 i/s, sans audio) :

```powershell
pnpm render Reel
```

Identifiants : `Signature`, `Boucle`, `Boucle-Logo`, `Presentation-16x9`, `Presentation-9x16`, `Demo`, `Reel`.

Les deux PNG (signature fixe = dernière image du film 1, couverture du Reel) :

```powershell
pnpm render stills
```

Sous-titres SRT et texte de narration (avec contrôle des longueurs de ligne et de la vitesse de lecture) :

```powershell
pnpm srt
```

Tout d'un coup :

```powershell
pnpm render:all
pnpm srt
```

Vérifier les fichiers produits (durée, dimensions, cadence, codec, nombre d'images, raccord de la boucle) :

```powershell
pnpm check
```

Équivalent sans pnpm, depuis `video/` : `npx remotion render src/index.ts Reel out/livraison/5-reel_1080x1920.mp4` et `npx remotion still src/index.ts Signature out/livraison/1-signature-logo.png --frame=239`.

Planche contact pour relire un film image par image (dans `out/check/`) :

```powershell
node scripts/render.mjs contact Demo --every 15 --width 360
```

## Livrables

Dans `out/livraison/` (ignoré par git, régénérable) :

- `1-signature-logo_1080x1080.mp4`, `1-signature-logo.png`
- `2-boucle-fond_1920x1080.mp4`, `2-boucle-logo_1920x1080.mp4`
- `3-presentation_1920x1080.mp4`, `3-presentation_1080x1920.mp4`, `3-presentation_sous-titres_fr.srt`, `3-presentation_narration.md`
- `4-demo-interface_1080x1350.mp4`
- `5-reel_1080x1920.mp4`, `5-reel-couverture.png`

## Règles suivies

- Aucune personne, main, doigt, avatar ni silhouette : les acteurs sont des fiches, champs, curseurs (flèche), tracés, fenêtres et écrans. Un contact tactile est un anneau bref.
- Les données sont fictives et signalées : « Démonstration illustrative » (démo), « Scénario et données d'illustration » (présentation).
- Cyan pour guider l'œil vers l'action, violet pour la profondeur (fonds, IA), sur les fonds bleu nuit de la charte.
- Une donnée qui passe d'un écran à l'autre garde un repère visible : la référence DV-014 (ou DEMO-014) est un seul élément qui traverse les scènes.
