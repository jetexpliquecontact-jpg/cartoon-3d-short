import React from "react";
import { Composition } from "remotion";
import { EuromillionsShort, EUROMILLIONS_FRAMES } from "./videos/euromillions/Euromillions";
import { Crayon3DSheet, Presenter3DSheet } from "./videos/stylelab/Crayon3D";

// Une composition par vidéo (copier src/videos/euromillions/ vers src/videos/<nom>/ et l'ajouter ici),
// plus les planches du casting et du présentateur pour régler les personnages.
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="EuromillionsShort" component={EuromillionsShort} durationInFrames={EUROMILLIONS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CastSheet" component={Crayon3DSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="PresenterBody" component={Presenter3DSheet} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ mode: "body" as const }} />
    <Composition id="PresenterBust" component={Presenter3DSheet} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ mode: "bust" as const }} />
  </>
);
