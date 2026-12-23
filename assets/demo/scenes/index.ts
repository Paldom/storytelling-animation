import type React from "react";
import type { SceneProps } from "./Scene";
import { Scene as Hook } from "./hook";
import { Scene as Cost } from "./cost";
import { Scene as Shift } from "./shift";
import { Scene as Outcome } from "./outcome";
import { Scene as Cta } from "./cta";

export const scenes: Record<string, React.FC<SceneProps>> = {
  hook: Hook,
  cost: Cost,
  shift: Shift,
  outcome: Outcome,
  cta: Cta,
};
