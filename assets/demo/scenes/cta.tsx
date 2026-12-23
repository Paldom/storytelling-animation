import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneProps } from "./Scene";
import { Headline } from "./Headline";
import { Stage, World } from "./world";

// CTA: the world has collapsed into the logo mark; the card sits under it and holds still.
export const Scene: React.FC<SceneProps> = ({ beat, tokens }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Stage tokens={tokens}>
        <World f={beat.startFrame + frame} />
      </Stage>
      <Headline beat={beat} tokens={tokens} place="cta" />
    </AbsoluteFill>
  );
};
