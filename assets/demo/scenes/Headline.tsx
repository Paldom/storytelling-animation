import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../fonts";
import { presence } from "../motion";
import type { Beat } from "../timeline";
import type { Tokens } from "../tokens";

// The beat's text card: pixel-still while readable, rises in over 0.4 s, fades out over
// 0.3 s unless an overlapping transition does the handoff. `place` puts it above the
// action stage or, for the CTA, under the logo mark.
export const Headline: React.FC<{ beat: Beat; tokens: Tokens; place: "top" | "cta" }> = ({ beat, tokens, place }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // The world is continuous across transitions, so the cards must not overlap: enter
  // after the incoming overlap, exit before the outgoing one.
  const p = presence(frame, fps, beat.durationInFrames - beat.overlapOutFrames, { delay: Math.ceil(beat.overlapInFrames / 2) });
  const rise = 24 * (1 - p);
  const top = place === "top" ? tokens.safe.top + Math.round(0.02 * tokens.height) : Math.round(0.5 * tokens.height);
  return (
    <AbsoluteFill style={{ fontFamily, color: "#F5F7FF" }}>
      <div
        style={{
          position: "absolute",
          top,
          left: tokens.safe.left,
          width: tokens.safeWidth,
          textAlign: "center",
          fontSize: tokens.type.headline,
          fontWeight: tokens.minWeight.headline,
          lineHeight: tokens.lineHeight,
          letterSpacing: "-0.02em",
          opacity: p,
          transform: `translateY(${rise.toFixed(2)}px)`,
          textWrap: "balance",
        }}
      >
        {beat.text}
      </div>
    </AbsoluteFill>
  );
};
