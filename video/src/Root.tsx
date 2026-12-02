/**
 * Une composition par film (30 i/s). Identifiants = noms utilisés par `pnpm render <id>`.
 */
import { useState, type ComponentType } from "react";
import { Composition, Still } from "remotion";
import { loadFonts } from "./brand/brand";
import { FPS } from "./lib/motion";
import { Boucle, BOUCLE } from "./films/Boucle";
import { Demo, DEMO } from "./films/Demo";
import { Presentation, PRESENTATION } from "./films/presentation/Presentation";
import { Reel, REEL } from "./films/Reel";
import { Signature, SIGNATURE } from "./films/Signature";

/** Charge les polices du site avant la première image. */
function withFonts<P extends object>(C: ComponentType<P>) {
  const Wrapped = (props: P) => {
    useState(() => loadFonts());
    return <C {...props} />;
  };
  return Wrapped;
}

const SignatureF = withFonts(Signature);
const BoucleF = withFonts(Boucle);
const PresentationF = withFonts(Presentation);
const DemoF = withFonts(Demo);
const ReelF = withFonts(Reel);

export const RemotionRoot = () => (
  <>
    <Composition id="Signature" component={SignatureF} durationInFrames={SIGNATURE.durationInFrames} fps={FPS} width={1080} height={1080} />
    <Composition id="Boucle" component={BoucleF} durationInFrames={BOUCLE.cycle} fps={FPS} width={1920} height={1080} defaultProps={{ logo: false }} />
    <Composition id="Boucle-Logo" component={BoucleF} durationInFrames={BOUCLE.cycle} fps={FPS} width={1920} height={1080} defaultProps={{ logo: true }} />
    <Composition id="Presentation-16x9" component={PresentationF} durationInFrames={PRESENTATION.durationInFrames} fps={FPS} width={1920} height={1080} />
    <Composition id="Presentation-9x16" component={PresentationF} durationInFrames={PRESENTATION.durationInFrames} fps={FPS} width={1080} height={1920} />
    <Composition id="Demo" component={DemoF} durationInFrames={DEMO.durationInFrames} fps={FPS} width={1080} height={1350} />
    <Composition id="Reel" component={ReelF} durationInFrames={REEL.durationInFrames} fps={FPS} width={1080} height={1920} defaultProps={{ cover: false }} />
    <Still id="Reel-Couverture" component={ReelF} width={1080} height={1920} defaultProps={{ cover: true }} />
  </>
);
