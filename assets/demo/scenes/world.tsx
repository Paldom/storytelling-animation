import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useVideoConfig } from "remotion";
import { evolvePath, getLength, getPointAtLength, getTangentAtLength } from "@remotion/paths";
import type { Tokens } from "../tokens";

// One persistent world across beats 1-4, every value a pure function of the absolute
// frame `f`. Designed on a 1080x1350 canvas and scaled uniformly into any target.
export const CW = 1080;
export const CH = 1350;
const INK = "#F5F7FF";
const ACCENT = "#4F8CFF";
const BG = "#0B1020";

// Absolute beat starts from the example storyboard (validator summary).
const HOOK = 0;
const COST = 105;
const SHIFT = 213;
const OUT = 318;
const CTA = 441;

const expoOut = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.45, 0, 0.55, 1);
const quint = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);

const ramp = (f: number, start: number, dur: number, easing: (t: number) => number = expoOut) =>
  interpolate(f, [start, start + dur], [0, 1], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const land = (f: number, start: number, fps: number) =>
  spring({ frame: f - start, fps, config: { damping: 18, stiffness: 180 }, durationInFrames: 15 });
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} L ${x + w - r} ${y} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h - r} ` +
  `A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} L ${x + r} ${y + h} A ${r} ${r} 0 0 1 ${x} ${y + h - r} ` +
  `L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;
const circle = (cx: number, cy: number, r: number) =>
  `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;

type Win = { x: number; y: number; w: number; h: number };
const A0: Win = { x: 76, y: 392, w: 454, h: 283 };
const B0: Win = { x: 551, y: 864, w: 454, h: 283 };
const ROW_PITCH = 38;
const rowY = (win: Win, i: number) => win.y + 88 + ROW_PITCH * i;

const Row: React.FC<{ x: number; y: number; opacity: number; rotate?: number; accent?: boolean }> = ({ x, y, opacity, rotate = 0, accent = false }) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rotate.toFixed(2)})`} opacity={opacity} fill={accent ? ACCENT : INK}>
    <circle cx={28} cy={0} r={9} />
    <rect x={48} y={-6} width={250} height={12} rx={6} />
    <rect x={310} y={-6} width={90} height={12} rx={6} />
  </g>
);

const Window: React.FC<{ win: Win; draw: number; ink: number; fill: number; divider: number; scale?: number }> = ({ win, draw, ink, fill, divider, scale = 1 }) => {
  const path = rrect(win.x, win.y, win.w, win.h, 20);
  const outline = evolvePath(draw, path);
  const cx = win.x + win.w / 2;
  const cy = win.y + win.h / 2;
  const div = evolvePath(divider, `M ${win.x} ${win.y + 56} L ${win.x + win.w} ${win.y + 56}`);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`}>
      <path d={path} fill={INK} opacity={0.05 * fill} />
      <path d={path} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={ink} strokeDasharray={outline.strokeDasharray} strokeDashoffset={outline.strokeDashoffset} />
      <path d={`M ${win.x} ${win.y + 56} L ${win.x + win.w} ${win.y + 56}`} stroke={INK} strokeWidth={2} opacity={0.35 * ink} strokeDasharray={div.strokeDasharray} strokeDashoffset={div.strokeDashoffset} />
      <rect x={win.x + 24} y={win.y + 22} width={120} height={12} rx={6} fill={INK} opacity={0.35 * ink * divider} />
    </g>
  );
};

const Cursor: React.FC<{ x: number; y: number; opacity: number; press: number }> = ({ x, y, opacity, press }) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(1 - 0.08 * press).toFixed(3)})`} opacity={opacity}>
    <path d="M 0 0 L 0 30 L 8 23 L 14 36 L 20 33 L 14 21 L 24 20 Z" fill={BG} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
  </g>
);

/** Quadratic arc between two points with a "wrist" lift; t in 0..1. */
const arc = (ax: number, ay: number, bx: number, by: number, lift: number, t: number) => {
  const cx = (ax + bx) / 2;
  const cy = Math.min(ay, by) - lift;
  const u = 1 - t;
  return { x: u * u * ax + 2 * u * t * cx + t * t * bx, y: u * u * ay + 2 * u * t * cy + t * t * by };
};

type Drag = { from: Win; to: Win; rows: number[]; slots: number[]; start: number; travel: number; tilt: number[]; dx: number[] };
const DRAG1: Drag = { from: A0, to: B0, rows: [2, 3, 4], slots: [2, 3, 4], start: 42, travel: 20, tilt: [1.5, -1, 0.5], dx: [12, -6, 4] };
const DRAG2: Drag = { from: B0, to: A0, rows: [0, 1], slots: [2, 3], start: 78, travel: 18, tilt: [-1.2, 0.8], dx: [-8, 5] };

const draggedRow = (d: Drag, k: number, f: number, fps: number) => {
  const lag = 2 * k;
  const t = ramp(f - lag, d.start, d.travel, inOut);
  const fromX = d.from.x + 16;
  const fromY = rowY(d.from, d.rows[k]);
  const toX = d.to.x + 16 + d.dx[k];
  const toY = rowY(d.to, d.slots[k]);
  const p = arc(fromX, fromY, toX, toY, 90, t);
  const settled = f - lag >= d.start + d.travel ? land(f - lag, d.start + d.travel, fps) : 0;
  const fan = (k - 1) * 3 * (t > 0 && t < 1 ? 1 : 0);
  return { x: p.x + fan, y: p.y, rotate: d.tilt[k] * settled, lifted: t > 0 && t < 1 };
};

export const World: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  // --- windows: draw on (hook), recede (cost), return + squeeze (shift), collapse (cta)
  const recede = ramp(f, COST, 12) * (1 - ramp(f, SHIFT, 14));
  const squeeze = ramp(f, SHIFT, 14);
  const collapse = ramp(f, CTA - 12, 12);
  const A: Win = { ...A0, x: A0.x + 22 * squeeze - 20 * recede, y: A0.y - 20 * recede };
  const B: Win = { ...B0, x: B0.x - 22 * squeeze + 20 * recede, y: B0.y + 20 * recede };
  const ink = mix(0.72, 0.3, recede) * (1 - collapse);
  const winScale = mix(1, 0.96, recede) * mix(1, 0.9, collapse);
  const drawA = ramp(f, HOOK, 14);
  const drawB = ramp(f, HOOK + 6, 14);
  const fillA = ramp(f, HOOK + 6, 8) * (1 - collapse);
  const fillB = ramp(f, HOOK + 12, 8) * (1 - collapse);
  const rowsAlive = 1 - collapse;

  // --- rows in A (0..4) and B (0..1) plus what the drags leave behind
  const aRows = [0, 1, 2, 3, 4].map((i) => ({ i, o: ramp(f, HOOK + 10 + 2 * i, 8) * rowsAlive }));
  const bRows = [0, 1].map((i) => ({ i, o: ramp(f, HOOK + 16 + 2 * i, 8) * rowsAlive }));
  const snap = f >= OUT + 36 ? land(f, OUT + 36, fps) : 0; // first packet arrival straightens the pile
  const ghostsGone = ramp(f, OUT + 36, 10);

  // --- cursor
  const cur1In = ramp(f, HOOK + 20, 10);
  const c1 = draggedRow(DRAG1, 0, f, fps);
  const c2 = draggedRow(DRAG2, 0, f, fps);
  const cursorHome = { x: A.x + 40, y: rowY(A, 2) + 6 };
  const inDrag1 = f >= DRAG1.start && f < DRAG1.start + DRAG1.travel + 4;
  const inDrag2 = f >= DRAG2.start && f < DRAG2.start + DRAG2.travel + 4;
  const back = ramp(f, DRAG1.start + DRAG1.travel + 4, 14, inOut);
  const cursorHook = inDrag1
    ? { x: c1.x + 40, y: c1.y + 6 }
    : inDrag2
      ? { x: c2.x + 40, y: c2.y + 6 }
      : f < DRAG1.start
        ? { x: cursorHome.x - 40 * (1 - cur1In), y: cursorHome.y }
        : { x: mix(B.x + 56 + DRAG1.dx[0], B.x + 40, back), y: mix(rowY(B, 2) + 6, rowY(B, 0) + 6, back) };
  const cursorHookO = cur1In * (1 - ramp(f, DRAG2.start + DRAG2.travel + 2, 8)) * (f < COST ? 1 : 0);
  const press = (f >= DRAG1.start - 4 && f < DRAG1.start + DRAG1.travel ? 1 : 0) || (f >= DRAG2.start - 4 && f < DRAG2.start + DRAG2.travel ? 1 : 0);

  // --- clock and calendar (cost)
  const clockIn = ramp(f, COST + 2, 14) * (1 - ramp(f, SHIFT + 3, 9));
  const clockC = { x: 777, y: 533, r: 108 };
  const sweep = ramp(f, COST + 22, 82, inOut);
  const hour = 300 + 45 * sweep;
  const filled = Math.floor((540 * sweep) / 540 * 35);
  const ring = evolvePath(ramp(f, COST + 2, 14), circle(clockC.x, clockC.y, clockC.r));
  const calX0 = 126;
  const calY0 = 882;

  // --- connector (shift) and packets, checks (outcome)
  const portA = { x: A.x + A.w / 2, y: A.y + A.h };
  const portB = { x: B.x + B.w / 2, y: B.y };
  const connector = `M ${portA.x} ${portA.y} C ${portA.x} ${portA.y + 135}, ${portB.x} ${portB.y - 134}, ${portB.x} ${portB.y}`;
  const connLen = getLength(connector);
  const drawConn = ramp(f, SHIFT + 32, 28);
  const conn = evolvePath(drawConn, connector);
  const portsIn = land(f, SHIFT + 12, fps) * (f >= SHIFT + 12 ? 1 : 0);
  const portsAccent = ramp(f, SHIFT + 58, 6);
  const cursorShiftIn = ramp(f, SHIFT + 16, 12, inOut);
  const cursorShiftO = ramp(f, SHIFT + 14, 4) * (1 - ramp(f, SHIFT + 44, 9));
  const clickPulse = f >= SHIFT + 30 && f < SHIFT + 34 ? 1 : 0;
  const rippleA = ramp(f, SHIFT + 30, 14, expoOut);
  const rippleB = ramp(f, SHIFT + 60, 14, expoOut);
  const dotRide = ramp(f, SHIFT + 72, 30, quint);
  const dotVisible = f >= SHIFT + 72 && f < SHIFT + 104 ? 1 : 0;
  const packets = [0, 1, 2, 3, 4].map((i) => {
    const start = OUT + 6 + 9 * i;
    const t = ramp(f, start, 30, quint);
    const on = f >= start && f < start + 30 ? 1 : 0;
    const fade = Math.min(ramp(f, start, 4, Easing.linear), 1 - ramp(f, start + 26, 4, Easing.linear));
    return { t, on: on * fade, arrived: ramp(f, start + 30, 8) };
  });
  const haloSpike = packets.reduce((m, p, i) => Math.max(m, (1 - ramp(f, OUT + 6 + 9 * i, 12, Easing.linear)) * (f >= OUT + 6 + 9 * i ? 1 : 0)), 0);
  const halo = 0.15 + 0.2 * haloSpike;
  const checkA = f >= OUT + 84 ? land(f, OUT + 84, fps) : 0;
  const checkB = f >= OUT + 92 ? land(f, OUT + 92, fps) : 0;
  const tickA = evolvePath(ramp(f, OUT + 92, 10), "M -11 1 L -3 9 L 12 -8");
  const tickB = evolvePath(ramp(f, OUT + 100, 10), "M -11 1 L -3 9 L 12 -8");
  const outFade = 1 - collapse;

  // --- logo lock-up (cta)
  const logoIn = ramp(f, CTA, 15);
  const logoLink = evolvePath(ramp(f, CTA + 6, 12), "M 508 594 C 508 630, 572 558, 572 594");
  const camera = 1 + 0.03 * ramp(f, SHIFT + 32, 16) * (1 - ramp(f, CTA - 12, 24, inOut));

  return (
    <g transform={`translate(540 700) scale(${camera.toFixed(4)}) translate(-540 -700)`}>
      {/* windows */}
      <g opacity={outFade}>
        <Window win={A} draw={drawA} ink={ink} fill={fillA} divider={ramp(f, HOOK + 8, 6)} scale={winScale} />
        <Window win={B} draw={drawB} ink={ink} fill={fillB} divider={ramp(f, HOOK + 14, 6)} scale={winScale} />
        {/* A rows: 0,1 stay; 2,3,4 leave with drag 1 (ghosts remain) */}
        {aRows.map(({ i, o }) => {
          const leaves = DRAG1.rows.includes(i) && f >= DRAG1.start + 2 * DRAG1.rows.indexOf(i);
          const opacity = leaves ? 0.14 * (1 - ghostsGone) : 0.28;
          return <Row key={`a${i}`} x={A.x + 16 - 16 * (1 - o)} y={rowY(A, i)} opacity={o * opacity * ink} />;
        })}
        {bRows.map(({ i, o }) => {
          const leaves = DRAG2.rows.includes(i) && f >= DRAG2.start + 2 * DRAG2.rows.indexOf(i);
          return <Row key={`b${i}`} x={B.x + 16 - 16 * (1 - o)} y={rowY(B, i)} opacity={o * (leaves ? 0.14 * (1 - ghostsGone) : 0.28) * ink} />;
        })}
        {/* dragged rows, drag 1 (A -> B) */}
        {DRAG1.rows.map((_, k) => {
          const r = draggedRow(DRAG1, k, f, fps);
          if (f < DRAG1.start + 2 * k) return null;
          const straight = snap; // outcome: snap to aligned
          const x = mix(r.x, B.x + 16, straight);
          const rot = r.rotate * (1 - straight);
          return <Row key={`d1${k}`} x={x} y={r.y} rotate={rot} opacity={(r.lifted ? 0.85 : 0.28) * ink} />;
        })}
        {DRAG2.rows.map((_, k) => {
          const r = draggedRow(DRAG2, k, f, fps);
          if (f < DRAG2.start + 2 * k) return null;
          const x = mix(r.x, A.x + 16, snap);
          return <Row key={`d2${k}`} x={x} y={r.y} rotate={r.rotate * (1 - snap)} opacity={(r.lifted ? 0.85 : 0.28) * ink} />;
        })}
        {/* packets 0-1 land as fresh accent rows in B's emptied slots; 2-4 confirm the straightened pile */}
        {packets.slice(0, 2).map((p, i) => (
          <Row key={`p${i}`} x={B.x + 16 - 12 * (1 - p.arrived)} y={rowY(B, i)} opacity={p.arrived * 0.6 * ink} accent />
        ))}
        {packets.slice(2).map((p, i) => (
          <Row key={`q${i}`} x={B.x + 16} y={rowY(B, 2 + i)} opacity={p.arrived * (1 - ramp(f, OUT + 36 + 9 * (i + 2) + 8, 12, Easing.linear)) * 0.8 * ink} accent />
        ))}
        {/* cursor in the hook */}
        <Cursor x={cursorHook.x} y={cursorHook.y} opacity={cursorHookO} press={press ? 1 : 0} />
      </g>

      {/* clock */}
      <g opacity={clockIn} transform={`translate(${clockC.x} ${clockC.y}) scale(${mix(0.96, 1, clockIn).toFixed(3)}) translate(${-clockC.x} ${-clockC.y})`}>
        <path d={circle(clockC.x, clockC.y, clockC.r)} fill="none" stroke={INK} strokeWidth={3} opacity={0.72} strokeDasharray={ring.strokeDasharray} strokeDashoffset={ring.strokeDashoffset} />
        {[0, 90, 180, 270].map((deg, k) => (
          <rect key={`t${deg}`} x={clockC.x - 1.5} y={clockC.y - clockC.r + 4} width={3} height={14} fill={INK} opacity={0.72} transform={`rotate(${deg} ${clockC.x} ${clockC.y}) translate(0 ${14 * (1 - ramp(f, COST + 10 + 2 * k, 6))})`} />
        ))}
        {[30, 60, 120, 150, 210, 240, 300, 330].map((deg, k) => (
          <rect key={`m${deg}`} x={clockC.x - 1} y={clockC.y - clockC.r + 4} width={2} height={6} fill={INK} opacity={0.35 * ramp(f, COST + 12 + k, 4)} transform={`rotate(${deg} ${clockC.x} ${clockC.y})`} />
        ))}
        {[3, 2, 1, 0].map((back) => {
          const t = ramp(f - back, COST + 22, 82, inOut);
          const ang = -20 * (1 - ramp(f - back, COST + 14, 8)) + 540 * t;
          return (
            <line key={`h${back}`} x1={clockC.x} y1={clockC.y} x2={clockC.x} y2={clockC.y - 92} stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={(back === 0 ? 0.9 : 0.3 - 0.1 * (back - 1)) * ramp(f, COST + 14, 8)} transform={`rotate(${ang.toFixed(3)} ${clockC.x} ${clockC.y})`} />
          );
        })}
        <line x1={clockC.x} y1={clockC.y} x2={clockC.x} y2={clockC.y - 60} stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.9 * ramp(f, COST + 14, 8)} transform={`rotate(${hour.toFixed(3)} ${clockC.x} ${clockC.y})`} />
        <circle cx={clockC.x} cy={clockC.y} r={6} fill={INK} opacity={0.9 * ramp(f, COST + 14, 8)} />
      </g>

      {/* calendar 7 x 5 */}
      <g opacity={clockIn}>
        {Array.from({ length: 35 }, (_, n) => {
          const row = Math.floor(n / 7);
          const col = n % 7;
          const arrive = ramp(f, COST + 6 + row * 3 + col, 8);
          const isFilled = n < filled;
          const fillT = isFilled ? ramp(f, COST + 22 + Math.round((n / 35) * 82), 6) : 0;
          const flash = isFilled ? 0.45 * (1 - ramp(f, COST + 22 + Math.round((n / 35) * 82), 8, Easing.linear)) : 0;
          const x = calX0 + col * 52;
          const y = calY0 + row * 52;
          return (
            <g key={`c${n}`} transform={`translate(${x + 20} ${y + 20}) scale(${mix(0.6, 1, arrive).toFixed(3)}) translate(${-(x + 20)} ${-(y + 20)})`} opacity={arrive}>
              <rect x={x} y={y} width={40} height={40} rx={4} fill={INK} opacity={0.22 * fillT} />
              <rect x={x} y={y} width={40} height={40} rx={4} fill="none" stroke={INK} strokeWidth={2} opacity={0.35 + flash} />
            </g>
          );
        })}
      </g>

      {/* connector, ports, ripple, cursor (shift) */}
      <g opacity={outFade}>
        <path d={connector} fill="none" stroke={ACCENT} strokeWidth={14} strokeLinecap="round" opacity={halo * drawConn} strokeDasharray={conn.strokeDasharray} strokeDashoffset={conn.strokeDashoffset} />
        <path d={connector} fill="none" stroke={ACCENT} strokeWidth={4} strokeLinecap="round" strokeDasharray={conn.strokeDasharray} strokeDashoffset={conn.strokeDashoffset} />
        {[portA, portB].map((p, k) => (
          <g key={`port${k}`} transform={`translate(${p.x} ${p.y}) scale(${portsIn.toFixed(3)})`}>
            <circle r={8} fill={BG} stroke={INK} strokeWidth={3} opacity={0.72 * (1 - portsAccent)} />
            <circle r={8} fill={ACCENT} opacity={portsAccent} />
          </g>
        ))}
        <circle cx={portA.x} cy={portA.y} r={8 + 56 * rippleA} fill="none" stroke={INK} strokeWidth={2} opacity={(1 - rippleA) * 0.8 * (f >= SHIFT + 30 ? 1 : 0)} />
        <circle cx={portB.x} cy={portB.y} r={8 + 56 * rippleB} fill="none" stroke={ACCENT} strokeWidth={2} opacity={(1 - rippleB) * 0.8 * (f >= SHIFT + 60 ? 1 : 0)} />
        {dotVisible ? (() => { const p = getPointAtLength(connector, dotRide * connLen) ?? { x: 0, y: 0 }; return <circle cx={p.x} cy={p.y} r={5} fill={ACCENT} />; })() : null}
        <Cursor x={mix(portA.x + 120, portA.x + 4, cursorShiftIn)} y={mix(portA.y + 90, portA.y + 6, cursorShiftIn)} opacity={cursorShiftO} press={clickPulse} />
        {/* packets */}
        {packets.map((p, i) => {
          if (!p.on) return null;
          const pt = getPointAtLength(connector, p.t * connLen) ?? { x: 0, y: 0 };
          const tg = getTangentAtLength(connector, p.t * connLen) ?? { x: 1, y: 0 };
          const ang = (Math.atan2(tg.y, tg.x) * 180) / Math.PI;
          return <rect key={`pk${i}`} x={-28} y={-6} width={56} height={12} rx={6} fill={ACCENT} opacity={0.95 * p.on} transform={`translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)}) rotate(${ang.toFixed(2)})`} />;
        })}
        {/* checks */}
        {[{ w: A, s: checkA, tick: tickA }, { w: B, s: checkB, tick: tickB }].map(({ w, s, tick }, k) => (
          <g key={`chk${k}`} transform={`translate(${w.x + w.w - 34} ${w.y + 34}) scale(${s.toFixed(3)})`}>
            <circle r={26} fill={ACCENT} />
            <path d="M -11 1 L -3 9 L 12 -8" fill="none" stroke={BG} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={tick.strokeDasharray} strokeDashoffset={tick.strokeDashoffset} />
          </g>
        ))}
      </g>

      {/* logo lock-up (cta) */}
      <g opacity={logoIn} transform={`translate(540 594) scale(${mix(0.9, 1, logoIn).toFixed(3)}) translate(-540 -594)`}>
        <rect x={444} y={562} width={64} height={64} rx={14} fill={INK} />
        <rect x={572} y={562} width={64} height={64} rx={14} fill={INK} />
        <path d="M 508 594 C 508 630, 572 558, 572 594" fill="none" stroke={ACCENT} strokeWidth={6} strokeLinecap="round" strokeDasharray={logoLink.strokeDasharray} strokeDashoffset={logoLink.strokeDashoffset} />
      </g>
    </g>
  );
};

/** Uniformly fits the 1080x1350 world into the current target. */
export const Stage: React.FC<{ tokens: Tokens; children: React.ReactNode }> = ({ tokens, children }) => {
  const s = Math.min(tokens.width / CW, tokens.height / CH);
  const ox = (tokens.width - CW * s) / 2;
  const oy = (tokens.height - CH * s) / 2;
  return (
    <AbsoluteFill>
      <svg width={tokens.width} height={tokens.height} viewBox={`0 0 ${tokens.width} ${tokens.height}`}>
        <g transform={`translate(${ox.toFixed(2)} ${oy.toFixed(2)}) scale(${s.toFixed(4)})`}>{children}</g>
      </svg>
    </AbsoluteFill>
  );
};
