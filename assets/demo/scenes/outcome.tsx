import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneProps } from "./Scene";
import { Headline } from "./Headline";
import { Stage, World } from "./world";

// Beat "outcome": the persistent world at the absolute frame, plus this beat's text card.
export const Scene: React.FC<SceneProps> = ({ beat, tokens }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Stage tokens={tokens}>
        <World f={beat.startFrame + frame} />
      </Stage>
      <Headline beat={beat} tokens={tokens} place="top" />
    </AbsoluteFill>
  );
};
