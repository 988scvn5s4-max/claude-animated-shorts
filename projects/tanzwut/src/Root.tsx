import React from "react";
import { Composition } from "remotion";
import { TanzShort, TANZ_FRAMES } from "./videos/tanz/Tanz";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="TanzShort" component={TanzShort} durationInFrames={TANZ_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
