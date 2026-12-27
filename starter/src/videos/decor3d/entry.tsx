// Its own Remotion entry: npx remotion still src/videos/decor3d/entry.tsx DecorDemo out/decor.png --frame=0 --gl=angle   (0 day, 1 golden, 2 evening, 3 inside)
import React from "react";
import { Composition, registerRoot } from "remotion";
import { DecorDemo } from "./Demo";
registerRoot(() => <Composition id="DecorDemo" component={DecorDemo} durationInFrames={4} fps={30} width={1080} height={1920} />);
