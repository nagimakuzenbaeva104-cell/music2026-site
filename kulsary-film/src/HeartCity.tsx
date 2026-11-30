import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import data from "./heart.json";

/* =========================================================
   "Құлсары — кішкентай қала, бірақ жүрегі үлкен!"
   2.5D film: real CSS-3D layers + moving camera (parallax / dolly)
   ========================================================= */

type Who = "n" | "b" | "a" | "g" | "f" | "m";
type Line = { who: Who; text: string; file: string; dur: number };
const LINES = data as Line[];
const FPS = 30;
const GAP = 15;
const PRE: Record<number, number> = { 0: 130, 3: 45, 5: 45, 8: 45, 10: 45, 11: 70 };
const POST: Record<number, number> = { 7: 70, 9: 60, 10: 60 };
const OUTRO = 200;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);

type Timed = Line & { from: number; frames: number; idx: number };
const TIMED: Timed[] = (() => {
  let t = 0;
  return LINES.map((l, i) => {
    t += PRE[i] ?? 0;
    const frames = Math.ceil(l.dur * FPS);
    const it = { ...l, from: t, frames, idx: i };
    t += frames + GAP + (POST[i] ?? 0);
    return it;
  });
})();
const TOTAL = TIMED[11].from + TIMED[11].frames + OUTRO;

type SceneName = "fly" | "street" | "vahta" | "snow" | "feast" | "heart";
const SCENE_START: [SceneName, number][] = [
  ["fly", 0],
  ["street", TIMED[3].from - 40],
  ["vahta", TIMED[5].from - 40],
  ["snow", TIMED[8].from - 40],
  ["feast", TIMED[10].from - 40],
  ["heart", TIMED[11].from - 60],
];
const SCENES = SCENE_START.map(([name, from], i) => ({ name, from, to: i < SCENE_START.length - 1 ? SCENE_START[i + 1][1] : TOTAL }));
const XF = 24;

export const HeartCityComposition = () => (
  <>
    <Composition id="KulsaryHeart" component={HeartCity} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} defaultProps={{ vertical: false }} />
    <Composition id="KulsaryHeartShorts" component={HeartCity} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{ vertical: true }} />
  </>
);

/* ---------------- speaking ---------------- */
const speakingAt = (f: number) => TIMED.find((l) => f >= l.from && f < l.from + l.frames);
const mouth = (f: number, who: Who) => {
  const l = speakingAt(f);
  if (!l || l.who !== who) return 0;
  const k = f - l.from;
  return (Math.abs(Math.sin(k * 0.8)) * 0.7 + Math.abs(Math.sin(k * 0.33 + 1)) * 0.3) * Math.max(0, Math.min(1, k / 4, (l.frames - k) / 4));
};

/* ---------------- 3D stage ---------------- */
type Cam = { x: number; y: number; z: number; yaw?: number; roll?: number };
const PERSP = 1000;
// 2D-projected parallax (no CSS 3D): headless Chromium mis-captures large preserve-3d layers.
const CamCtx = React.createContext<Cam>({ x: 0, y: 0, z: 0 });
const Stage: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `rotate(${cam.roll ?? 0}deg)` }}>
      <CamCtx.Provider value={cam}>{children}</CamCtx.Provider>
    </AbsoluteFill>
  </AbsoluteFill>
);
// depth z > 0 = farther away, z < 0 = closer. Layer looks "designed size" at cam.z = 0.
const Layer: React.FC<{ z: number; blur?: number; children: React.ReactNode; w?: number }> = ({ z, blur, children, w = 1920 }) => {
  const cam = React.useContext(CamCtx);
  const k = PERSP / (PERSP + z - cam.z);
  const s = ((PERSP + z) / PERSP) * k;
  // small yaw approximated as extra horizontal parallax
  const yawShift = (cam.yaw ?? 0) * 12 * (z / 1000);
  return (
    <div
      style={{
        position: "absolute",
        left: (1920 - w) / 2,
        top: 0,
        width: w,
        height: 1080,
        transformOrigin: "50% 50%",
        transform: `translate(${-k * cam.x + yawShift}px, ${-k * cam.y}px) scale(${s})`,
        filter: blur ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};
const Svg: React.FC<{ w?: number; children: React.ReactNode }> = ({ w = 1920, children }) => (
  <svg width={w} height={1080} viewBox={`0 0 ${w} 1080`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {children}
  </svg>
);

/* ---------------- generic person ---------------- */
type PersonProps = {
  f: number;
  x: number;
  y: number; // feet
  s?: number;
  who?: Who;
  skin?: string;
  top?: string;
  pants?: string;
  hair?: "short" | "long" | "bun" | "braids" | "none";
  hairColor?: string;
  head?: "helmet" | "kimeshek" | "takiya" | "cap" | "none";
  pose?: "stand" | "wave" | "carry" | "push" | "hug" | "cheer";
  walk?: boolean;
  dir?: 1 | -1;
  old?: boolean;
  beard?: boolean;
  phase?: number;
};
const Person: React.FC<PersonProps> = ({
  f,
  x,
  y,
  s = 1,
  who,
  skin = "#f0c9a6",
  top = "#2a9d8f",
  pants = "#264653",
  hair = "short",
  hairColor = "#1b120c",
  head = "none",
  pose = "stand",
  walk = false,
  dir = 1,
  old = false,
  beard = false,
  phase = 0,
}) => {
  const m = who ? mouth(f, who) : 0;
  const ph = f + phase * 37;
  const blink = ph % 110 < 4 ? 0.1 : 1;
  const step = walk ? Math.sin(ph / 4.5) : 0;
  const bob = walk ? Math.abs(Math.sin(ph / 4.5)) * 6 : Math.sin(ph / 20) * 2;
  const talk = m > 0 ? Math.sin(ph / 7) * 10 : 0;
  // arm angles (deg) for left (back) and right (front) arms; 0 = hanging down
  let aL = 10 + step * 22;
  let aR = -10 - step * 22;
  if (pose === "wave") aR = -150 + Math.sin(ph / 4) * 22;
  if (pose === "cheer") {
    aL = 155 + Math.sin(ph / 5) * 10;
    aR = -155 - Math.sin(ph / 5) * 10;
  }
  if (pose === "carry") aR = -25;
  if (pose === "push") {
    aL = -80 + Math.sin(ph / 6) * 6;
    aR = -80 - Math.sin(ph / 6) * 6;
  }
  if (pose === "hug") {
    aL = -70;
    aR = -100;
  }
  if (pose === "stand") aR += talk;
  const lean = pose === "push" ? 18 : old ? 6 : 0;
  const arm = (ang: number, sx: number) => (
    <g transform={`rotate(${ang} ${sx} 285)`}>
      <path d={`M${sx} 285 L${sx} 400`} stroke={top} strokeWidth="34" strokeLinecap="round" />
      <circle cx={sx} cy={412} r={16} fill={skin} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s}) translate(-180 -600)`}>
      <ellipse cx="180" cy="600" rx="90" ry="14" fill="rgba(0,0,0,0.25)" />
      <g transform={`translate(0 ${-bob}) rotate(${lean} 180 560)`}>
        {arm(aL, 130)}
        {/* legs */}
        <g transform={`rotate(${step * 18} 158 470)`}>
          <rect x="140" y="465" width="36" height="125" rx="12" fill={pants} />
          <ellipse cx="165" cy="592" rx="28" ry="10" fill="#1d1d1d" />
        </g>
        <g transform={`rotate(${-step * 18} 202 470)`}>
          <rect x="184" y="465" width="36" height="125" rx="12" fill={pants} />
          <ellipse cx="209" cy="592" rx="28" ry="10" fill="#1d1d1d" />
        </g>
        {/* body */}
        <path d={hair === "braids" || hair === "long" || head === "kimeshek" ? "M120 270 Q180 245 240 270 L270 490 Q180 505 90 490 Z" : "M122 270 Q180 245 238 270 L248 480 L112 480 Z"} fill={top} />
        {head === "helmet" ? <path d="M122 330 L238 330 M122 380 L238 380" stroke="#e9ecef" strokeWidth="10" /> : null}
        {/* head */}
        <ellipse cx="180" cy="175" rx="70" ry="78" fill={skin} />
        {hair === "short" ? <path d="M110 165 Q106 92 180 90 Q254 92 250 165 Q236 122 180 125 Q124 122 110 165 Z" fill={hairColor} /> : null}
        {hair === "bun" ? (
          <>
            <path d="M110 170 Q106 92 180 90 Q254 92 250 170 Q236 125 180 128 Q124 125 110 170 Z" fill={hairColor} />
            <circle cx="180" cy="92" r="30" fill={hairColor} />
          </>
        ) : null}
        {hair === "long" || hair === "braids" ? (
          <>
            <path d="M110 170 Q106 92 180 90 Q254 92 250 170 Q236 125 180 128 Q124 125 110 170 Z" fill={hairColor} />
            <path d="M112 165 Q95 250 115 300 M248 165 Q265 250 245 300" stroke={hairColor} strokeWidth="24" fill="none" strokeLinecap="round" />
          </>
        ) : null}
        {head === "kimeshek" ? (
          <>
            <path d="M100 185 Q100 80 180 78 Q260 80 260 185 L268 300 Q180 330 92 300 Z" fill="#fdfdfd" />
            <ellipse cx="180" cy="180" rx="62" ry="68" fill={skin} />
            <path d="M118 120 Q180 95 242 120" stroke="#c9184a" strokeWidth="8" fill="none" />
          </>
        ) : null}
        {head === "helmet" ? (
          <>
            <path d="M104 150 Q110 70 180 68 Q250 70 256 150 Z" fill="#ff8800" />
            <rect x="94" y="142" width="172" height="16" rx="8" fill="#e76f00" />
          </>
        ) : null}
        {head === "takiya" ? (
          <>
            <path d="M125 108 Q180 50 235 108 Q180 95 125 108 Z" fill="#c1121f" />
            <circle cx="180" cy="62" r="8" fill="#ffd166" />
          </>
        ) : null}
        {head === "cap" ? (
          <>
            <path d="M110 140 Q115 80 180 80 Q245 80 250 140 Z" fill="#1d3557" />
            <path d="M240 135 L300 145 L245 150 Z" fill="#1d3557" />
          </>
        ) : null}
        <ellipse cx="155" cy="178" rx="8" ry={10 * blink} fill="#20140c" />
        <ellipse cx="205" cy="178" rx="8" ry={10 * blink} fill="#20140c" />
        {old ? (
          <g stroke="#c49a7c" strokeWidth="3" fill="none">
            <path d="M135 200 Q140 205 147 202 M213 202 Q220 205 225 200 M160 140 Q180 135 200 140" />
          </g>
        ) : null}
        <ellipse cx="133" cy="205" rx="11" ry="7" fill="#f4a3a3" opacity="0.6" />
        <ellipse cx="227" cy="205" rx="11" ry="7" fill="#f4a3a3" opacity="0.6" />
        {beard ? <path d="M125 210 Q130 280 180 285 Q230 280 235 210 Q205 240 180 238 Q155 240 125 210 Z" fill="#3a2a1e" /> : null}
        {m > 0.05 ? (
          <ellipse cx="180" cy={222 + m * 4} rx="13" ry={2 + m * 11} fill="#7a2626" />
        ) : (
          <path d="M163 218 Q180 232 197 218" stroke="#7a2626" strokeWidth="5" fill="none" strokeLinecap="round" />
        )}
        {arm(aR, 230)}
        {pose === "carry" ? (
          <g transform={`rotate(${aR} 230 285)`}>
            <rect x="200" y="410" width="60" height="70" rx="10" fill="#bc6c25" />
            <path d="M212 412 Q230 385 248 412" stroke="#7f4f24" strokeWidth="6" fill="none" />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/* ---------------- props / buildings ---------------- */
const House: React.FC<{ x: number; y: number; w: number; h: number; c: string; roof?: string; lit?: number; floors?: number }> = ({ x, y, w, h, c, roof = "#9b2226", lit = 0, floors }) => {
  const fl = floors ?? Math.max(1, Math.floor(h / 90));
  const cols = Math.max(1, Math.floor(w / 70));
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={c} />
      <rect x={x - 6} y={y - h - 14} width={w + 12} height="16" fill={roof} />
      {Array.from({ length: fl }).map((_, r) =>
        Array.from({ length: cols }).map((__, k) => (
          <rect
            key={`${r}-${k}`}
            x={x + 18 + k * ((w - 36) / cols)}
            y={y - h + 25 + r * ((h - 40) / fl)}
            width={Math.min(36, (w - 36) / cols - 14)}
            height={Math.min(44, (h - 40) / fl - 22)}
            fill={lit > 0 && (r * 7 + k * 3) % 4 !== 0 ? `rgba(255,214,102,${lit})` : "#cfe8f3"}
          />
        )),
      )}
    </g>
  );
};

const Bus: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="0" y="-230" width="620" height="200" rx="26" fill="#f8f9fa" />
    <rect x="0" y="-100" width="620" height="24" fill="#1e88e5" />
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={30 + i * 115} y="-205" width="95" height="80" rx="10" fill="#9ad1f5" />
    ))}
    <text x="310" y="-50" textAnchor="middle" fontSize="36" fontWeight="900" fill="#1d3557" fontFamily="Arial">
      ВАХТА
    </text>
    {[110, 510].map((cx) => (
      <g key={cx} transform={`translate(${cx} -28) rotate(${f * 12})`}>
        <circle r="44" fill="#222" />
        <circle r="18" fill="#adb5bd" />
        <rect x="-4" y="-18" width="8" height="36" fill="#6c757d" />
      </g>
    ))}
  </g>
);

const Car: React.FC<{ x: number; y: number; f: number; spin: number; color?: string }> = ({ x, y, f, spin, color = "#d62828" }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-230 -50 L-230 -120 Q-220 -140 -180 -145 L-110 -150 L-60 -215 Q-40 -230 0 -230 L90 -230 Q130 -228 150 -200 L195 -148 Q235 -140 240 -110 L240 -50 Z" fill={color} />
    <path d="M-45 -205 L-5 -215 L80 -215 L80 -152 L-95 -152 Z" fill="#bde0fe" />
    <path d="M95 -215 Q125 -212 140 -190 L170 -152 L95 -152 Z" fill="#bde0fe" />
    <circle cx="232" cy="-112" r="10" fill="#ffd166" />
    {[-130, 140].map((cx) => (
      <g key={cx} transform={`translate(${cx} -45) rotate(${f * spin})`}>
        <circle r="46" fill="#1d1d1d" />
        <circle r="20" fill="#adb5bd" />
        <rect x="-4" y="-20" width="8" height="40" fill="#6c757d" />
      </g>
    ))}
  </g>
);

const Lamp: React.FC<{ x: number; y: number; on?: number }> = ({ x, y, on = 0 }) => (
  <g>
    <rect x={x - 7} y={y - 380} width="14" height="380" fill="#343a40" />
    <path d={`M${x} ${y - 380} Q${x + 60} ${y - 400} ${x + 80} ${y - 360}`} stroke="#343a40" strokeWidth="10" fill="none" />
    <ellipse cx={x + 80} cy={y - 352} rx="22" ry="12" fill={on ? "#fff3b0" : "#adb5bd"} />
    {on ? <circle cx={x + 80} cy={y - 340} r="70" fill="#fff3b0" opacity={0.25 * on} /> : null}
  </g>
);

const Tree: React.FC<{ x: number; y: number; s?: number; c?: string; snow?: boolean }> = ({ x, y, s = 1, c = "#52796f", snow }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-12" y="-160" width="24" height="160" fill="#5c3d2e" />
    <circle cx="0" cy="-210" r="85" fill={snow ? "#e9ecef" : c} />
    <circle cx="-55" cy="-160" r="55" fill={snow ? "#dee2e6" : c} opacity="0.9" />
    <circle cx="55" cy="-165" r="58" fill={snow ? "#f8f9fa" : c} opacity="0.9" />
  </g>
);

/* screen-space effects */
const Dust: React.FC<{ f: number; color?: string; n?: number }> = ({ f, color = "#fff8dc", n = 40 }) => (
  <svg width="1920" height="1080" style={{ position: "absolute", pointerEvents: "none" }}>
    {Array.from({ length: n }).map((_, i) => {
      const x = (i * 271 + f * (0.6 + (i % 4) * 0.25)) % 1920;
      const y = (i * 149 + Math.sin(f / 30 + i) * 40 + 1080) % 1080;
      return <circle key={i} cx={x} cy={y} r={1.5 + (i % 3)} fill={color} opacity={0.15 + 0.35 * Math.abs(Math.sin(f / 25 + i))} />;
    })}
  </svg>
);
const SunRays: React.FC<{ f: number; x: string; y: string; color: string; op: number }> = ({ f, x, y, color, op }) => (
  <AbsoluteFill
    style={{
      background: `repeating-conic-gradient(from ${f * 0.15}deg at ${x} ${y}, ${color} 0deg 5deg, transparent 5deg 14deg)`,
      opacity: op,
      mixBlendMode: "screen",
      WebkitMaskImage: `radial-gradient(circle at ${x} ${y}, black 0%, transparent 70%)`,
      maskImage: `radial-gradient(circle at ${x} ${y}, black 0%, transparent 70%)`,
      pointerEvents: "none",
    }}
  />
);
const Snow: React.FC<{ f: number; n?: number; wind?: number }> = ({ f, n = 140, wind = 6 }) => (
  <svg width="1920" height="1080" style={{ position: "absolute", pointerEvents: "none" }}>
    {Array.from({ length: n }).map((_, i) => {
      const sp = 3 + (i % 5);
      const x = (((i * 97 + f * wind * (0.6 + (i % 3) * 0.3)) % 2200) + 2200) % 2200 - 140;
      const y = ((i * 211 + f * sp) % 1180) - 50;
      return <circle key={i} cx={x} cy={y} r={1.5 + (i % 4)} fill="#fff" opacity={0.5 + (i % 3) * 0.2} />;
    })}
  </svg>
);


/* ---------------- shared camera paths (also used by vertical reframe) ---------------- */
const pOf = (t: number, d: number) => interpolate(t, [0, d], [0, 1], { ...clamp, easing: ease });
const camFly = (t: number, d: number): Cam => {
  const p = pOf(t, d);
  return { x: interpolate(p, [0, 1], [-120, 60]), y: interpolate(p, [0, 1], [-60, 40]), z: interpolate(p, [0, 1], [0, 420]), yaw: interpolate(p, [0, 1], [3, -2]) };
};
const camStreet = (t: number, d: number): Cam => {
  const p = pOf(t, d);
  return { x: interpolate(p, [0, 1], [-160, 120]), y: 0, z: interpolate(p, [0, 1], [40, 220]), yaw: interpolate(p, [0, 1], [-4, 3]) };
};
const camVahta = (t: number, d: number): Cam => {
  const p = pOf(t, d);
  return { x: interpolate(p, [0, 1], [80, -60]), y: 10, z: interpolate(p, [0, 1], [0, 260]), yaw: interpolate(p, [0, 1], [3, -3]) };
};
const camSnow = (t: number, d: number): Cam => {
  const p = pOf(t, d);
  return { x: interpolate(p, [0, 1], [-100, 160]), y: 0, z: interpolate(p, [0, 1], [60, 240]), yaw: interpolate(p, [0, 1], [-3, 2]) };
};
const camFeast = (t: number, d: number): Cam => {
  const p = pOf(t, d);
  return { x: interpolate(p, [0, 1], [0, 40]), y: interpolate(p, [0, 1], [-40, 20]), z: interpolate(p, [0, 1], [0, 300]), yaw: interpolate(p, [0, 1], [-2, 2]) };
};
const streetMotion = (t: number, d: number) => {
  const l3 = TIMED[3].from - SCENES[1].from;
  const l4end = TIMED[4].from + TIMED[4].frames - SCENES[1].from;
  return { l3, l4end, boyX: interpolate(t, [0, l3 + 10], [1650, 1120], clamp), together: interpolate(t, [l4end - 20, d + 30], [0, 260], clamp) };
};
const snowPush = (t: number, d: number) => {
  const l9 = TIMED[9].from - SCENES[3].from;
  return interpolate(t, [l9 + 70, d + 10], [0, 520], { ...clamp, easing: Easing.in(Easing.quad) });
};

/* ---------------- scenes ---------------- */
const FlyScene: React.FC<{ t: number; f: number; d: number }> = ({ t, f, d }) => {
  const dawn = interpolate(t, [0, d * 0.8], [0, 1], clamp);
  const cam = camFly(t, d);
  const sky = `linear-gradient(rgb(${15 + dawn * 60},${20 + dawn * 70},${60 + dawn * 100}), rgb(${60 + dawn * 195},${40 + dawn * 120},${90 + dawn * 40}) 70%, rgb(${120 + dawn * 135},${80 + dawn * 130},${80 + dawn * 30}))`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: sky }} />
      <Stage cam={cam}>
        <Layer z={2600} w={4200}>
          <Svg w={4200}>
            {Array.from({ length: 120 }).map((_, i) => (
              <circle key={i} cx={(i * 337) % 4200} cy={(i * 71) % 600} r={1 + (i % 3)} fill="#fff" opacity={(1 - dawn) * (0.4 + 0.5 * Math.abs(Math.sin(f / 20 + i)))} />
            ))}
            <circle cx={2700} cy={interpolate(dawn, [0, 1], [760, 520])} r="110" fill="#ffd8a8" opacity={dawn} />
          </Svg>
        </Layer>
        <Layer z={1500} w={3600} blur={3}>
          <Svg w={3600}>
            <path d="M0 640 Q300 560 700 620 T1500 600 T2300 610 T3600 590 L3600 1080 L0 1080 Z" fill={`rgb(${70 + dawn * 80},${60 + dawn * 70},${110 + dawn * 20})`} />
          </Svg>
        </Layer>
        <Layer z={900} w={3000} blur={1.5}>
          <Svg w={3000}>
            <path d="M0 700 Q500 650 1000 690 T2000 680 T3000 690 L3000 1080 L0 1080 Z" fill={`rgb(${110 + dawn * 90},${90 + dawn * 70},${80 + dawn * 10})`} />
            {/* Жем river */}
            <path d="M0 760 Q600 700 1200 745 T2300 735 T3000 750 L3000 790 Q2300 780 1200 790 T0 805 Z" fill={`rgb(${60 + dawn * 90},${110 + dawn * 80},${170 + dawn * 50})`} />
            {/* distant city lights */}
            {Array.from({ length: 60 }).map((_, i) => (
              <rect key={i} x={1250 + (i % 20) * 26} y={672 - Math.floor(i / 20) * 18 - ((i * 7) % 3) * 6} width="14" height={14 + (i % 4) * 6} fill={`rgba(255,${200 + (i % 3) * 18},120,${0.6 + 0.4 * Math.sin(f / 10 + i)})`} />
            ))}
          </Svg>
        </Layer>
        <Layer z={300} w={2600}>
          <Svg w={2600}>
            <path d="M0 860 Q650 800 1300 850 T2600 840 L2600 1080 L0 1080 Z" fill={`rgb(${150 + dawn * 70},${120 + dawn * 70},${70 + dawn * 20})`} />
            {Array.from({ length: 40 }).map((_, i) => (
              <path key={i} d={`M${i * 66} 900 q${8 + Math.sin(f / 15 + i) * 6} -40 ${4} -70`} stroke="#7c6a3e" strokeWidth="5" fill="none" />
            ))}
          </Svg>
        </Layer>
        <Layer z={-250} w={2200} blur={5}>
          <Svg w={2200}>
            <path d="M0 1000 Q500 960 1100 990 T2200 980 L2200 1080 L0 1080 Z" fill="#4a3f2a" />
          </Svg>
        </Layer>
      </Stage>
      <SunRays f={f} x="72%" y="55%" color="rgba(255,220,160,0.5)" op={dawn * 0.5} />
      <Dust f={f} />
    </AbsoluteFill>
  );
};

const StreetScene: React.FC<{ t: number; f: number; d: number }> = ({ t, f, d }) => {
  const cam = camStreet(t, d);
  const { l3, l4end, boyX, together } = streetMotion(t, d);
  const walkingBoy = t < l3 + 10 || t > l4end - 20;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#8ecae6, #e0f4ff 65%, #fff3d6)" }} />
      <Stage cam={cam}>
        <Layer z={1800} w={3800}>
          <Svg w={3800}>
            <circle cx="2700" cy="230" r="95" fill="#ffd166" />
            {[0, 1, 2].map((i) => (
              <g key={i} fill="#fff" opacity="0.9" transform={`translate(${((f * (0.5 + i * 0.2) + i * 1200) % 4200) - 300} ${150 + i * 60})`}>
                <ellipse rx="140" ry="45" />
                <ellipse cx="80" cy="-30" rx="90" ry="45" />
              </g>
            ))}
          </Svg>
        </Layer>
        <Layer z={900} w={3000} blur={2}>
          <Svg w={3000}>
            {Array.from({ length: 12 }).map((_, i) => (
              <House key={i} x={i * 250 + 30} y={760} w={210} h={260 + ((i * 83) % 200)} c={["#f4d6a0", "#e9c46a", "#a8dadc", "#f1faee"][i % 4]} roof={["#9b2226", "#457b9d", "#2a9d8f"][i % 3]} />
            ))}
          </Svg>
        </Layer>
        <Layer z={350} w={2500}>
          <Svg w={2500}>
            {Array.from({ length: 7 }).map((_, i) => (
              <House key={i} x={i * 360 + 20} y={800} w={300} h={300 + ((i * 61) % 140)} c={["#e76f51", "#f4a261", "#2a9d8f", "#e9c46a"][i % 4]} roof="#6a040f" />
            ))}
            {[200, 900, 1600, 2300].map((x) => (
              <Tree key={x} x={x} y={820} s={1.1} />
            ))}
          </Svg>
        </Layer>
        <Layer z={0}>
          <Svg>
            <rect x="-600" y="800" width="3200" height="300" fill="#c9b18a" />
            <rect x="-600" y="800" width="3200" height="14" fill="#a68a64" />
            <Person f={f} x={850 - together} y={915} s={0.78} who="a" top="#6d597a" pants="#4a4e69" hair="none" head="kimeshek" old pose="stand" dir={1} walk={t > l4end - 20} phase={1} />
            <Person f={f} x={boyX - together} y={920} s={0.6} who="b" top="#457b9d" pants="#1d3557" hair="short" head="cap" pose={t > l3 - 5 ? "carry" : "stand"} walk={walkingBoy} dir={-1} phase={2} />
            {t < l3 ? (
              <g>
                <rect x={750} y={850} width="60" height="70" rx="10" fill="#bc6c25" />
                <rect x={680} y={860} width="55" height="60" rx="10" fill="#dda15e" />
              </g>
            ) : (
              <rect x={680 - together} y={860} width="55" height="60" rx="10" fill="#dda15e" />
            )}
          </Svg>
        </Layer>
        <Layer z={-300} w={2400} blur={6}>
          <Svg w={2400}>
            <Lamp x={250} y={1150} />
            <Tree x={2050} y={1180} s={1.4} />
          </Svg>
        </Layer>
      </Stage>
      <SunRays f={f} x="85%" y="12%" color="rgba(255,240,200,0.6)" op={0.35} />
      <Dust f={f} n={25} />
    </AbsoluteFill>
  );
};

const VahtaScene: React.FC<{ t: number; f: number; d: number }> = ({ t, f, d }) => {
  const cam = camVahta(t, d);
  const base = SCENES[2].from;
  const l7end = TIMED[7].from + TIMED[7].frames - base;
  const dadX = interpolate(t, [l7end + 5, l7end + 45], [860, 1250], clamp);
  const dadOp = interpolate(t, [l7end + 35, l7end + 50], [1, 0], clamp);
  const busX = interpolate(t, [l7end + 50, d + 20], [1100, 2600], { ...clamp, easing: Easing.in(Easing.quad) });
  const hugging = t < TIMED[7].from - base + 10;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#3d348b, #f18701 70%, #f7b801)" }} />
      <Stage cam={cam}>
        <Layer z={1700} w={3600}>
          <Svg w={3600}>
            <circle cx="1350" cy="760" r="170" fill="#ffd60a" opacity="0.95" />
            <path d="M0 760 L3600 760 L3600 1080 L0 1080 Z" fill="#7a4419" />
          </Svg>
        </Layer>
        <Layer z={800} w={2900} blur={2}>
          <Svg w={2900}>
            {/* industrial silhouettes */}
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i} transform={`translate(${300 + i * 520} 780)`}>
                <path d="M-10 0 L10 -120 L30 0 Z" fill="#2b2d42" />
                <g transform={`rotate(${Math.sin(f / 12 + i) * 13} 10 -120)`}>
                  <rect x="-120" y="-130" width="260" height="18" rx="6" fill="#2b2d42" />
                  <path d="M140 -138 Q175 -120 140 -100 Z" fill="#2b2d42" />
                </g>
              </g>
            ))}
          </Svg>
        </Layer>
        <Layer z={250} w={2400}>
          <Svg w={2400}>
            <rect x="-200" y="820" width="2800" height="300" fill="#8d6e63" />
            <rect x="200" y="560" width="300" height="20" fill="#495057" />
            <rect x="220" y="580" width="14" height="240" fill="#495057" />
            <rect x="466" y="580" width="14" height="240" fill="#495057" />
            <rect x="260" y="600" width="180" height="60" rx="8" fill="#1d3557" />
            <text x="350" y="642" textAnchor="middle" fontSize="30" fontWeight="800" fill="#fff" fontFamily="Arial">
              АЯЛДАМА
            </text>
          </Svg>
        </Layer>
        <Layer z={60}>
          <Svg>
            <Bus x={busX} y={950} f={busX > 1100 ? f : 0} />
          </Svg>
        </Layer>
        <Layer z={0}>
          <Svg>
            <rect x="-400" y="990" width="2800" height="200" fill="#6c584c" />
            <g opacity={dadOp}>
              <Person f={f} x={dadX} y={950} s={0.8} who="f" top="#f77f00" pants="#003049" head="helmet" beard pose={hugging ? "hug" : t > l7end ? "stand" : "wave"} walk={t > l7end + 5} dir={t > l7end + 5 ? 1 : 1} phase={3} />
            </g>
            <Person f={f} x={hugging ? 1000 : 960} y={955} s={0.55} who="g" top="#e63946" pants="#f1faee" hair="braids" head="takiya" pose={hugging ? "hug" : "wave"} dir={-1} phase={4} />
            <Person f={f} x={600} y={950} s={0.74} top="#bc4749" pants="#3a0ca3" hair="bun" pose="wave" dir={1} phase={5} />
          </Svg>
        </Layer>
      </Stage>
      <SunRays f={f} x="50%" y="70%" color="rgba(255,200,80,0.6)" op={0.45} />
      <Dust f={f} color="#ffe8a3" />
    </AbsoluteFill>
  );
};

const SnowScene: React.FC<{ t: number; f: number; d: number }> = ({ t, f, d }) => {
  const base = SCENES[3].from;
  const l9 = TIMED[9].from - base;
  const push = snowPush(t, d);
  const stuck = t < l9 + 70;
  const shake = stuck && t > l9 ? Math.sin(f * 1.7) * 3 : 0;
  const cs = camSnow(t, d);
  const cam: Cam = { ...cs, x: cs.x + shake, roll: shake * 0.15 };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#2b2d42, #5c677d 60%, #8d99ae)" }} />
      <Stage cam={cam}>
        <Layer z={1400} w={3400} blur={3}>
          <Svg w={3400}>
            {Array.from({ length: 14 }).map((_, i) => (
              <House key={i} x={i * 250} y={800} w={210} h={200 + ((i * 53) % 170)} c="#4a4e69" roof="#22223b" lit={0.9} />
            ))}
          </Svg>
        </Layer>
        <Layer z={400} w={2600} blur={1}>
          <Svg w={2600}>
            <rect x="-200" y="800" width="3000" height="300" fill="#e9ecef" />
            {[150, 800, 1500, 2200].map((x) => (
              <Tree key={x} x={x} y={820} snow />
            ))}
            {[450, 1150, 1850].map((x) => (
              <Lamp key={x} x={x} y={830} on={1} />
            ))}
          </Svg>
        </Layer>
        <Layer z={0}>
          <Svg>
            <rect x="-500" y="930" width="3000" height="200" fill="#f8f9fa" />
            <ellipse cx={1040 + push} cy="940" rx="320" ry="40" fill="#dee2e6" />
            <g transform={`translate(${push} ${stuck ? Math.sin(f * 2.3) * 2 : 0})`}>
              <Car x={1060} y={950} f={f} spin={stuck ? 30 : 14} />
              {stuck ? (
                <g>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <circle key={i} cx={1180 + Math.sin(f + i) * 30} cy={990 - ((f * 6 + i * 20) % 80)} r={10 + i * 2} fill="#fff" opacity={0.6} />
                  ))}
                </g>
              ) : null}
            </g>
            <Person f={f} x={730 + push} y={950} s={0.72} who="m" top="#3a5a40" pants="#1b263b" head="cap" pose="push" dir={1} phase={6} />
            <Person f={f} x={600 + push} y={952} s={0.72} top="#7b2cbf" pants="#1b263b" hair="short" pose="push" dir={1} phase={7} />
            <Person f={f} x={470 + push} y={948} s={0.72} top="#bc6c25" pants="#283618" head="helmet" beard pose="push" dir={1} phase={8} />
          </Svg>
        </Layer>
        <Layer z={-280} w={2300} blur={7}>
          <Svg w={2300}>
            <Tree x={150} y={1250} s={1.6} snow />
          </Svg>
        </Layer>
      </Stage>
      <Snow f={f} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, rgba(255,230,180,0.12), rgba(0,0,0,0.35))" }} />
    </AbsoluteFill>
  );
};

const FeastScene: React.FC<{ t: number; f: number; d: number }> = ({ t, f, d }) => {
  const cam = camFeast(t, d);
  const guests: Partial<PersonProps>[] = [
    { top: "#e63946", hair: "bun" },
    { top: "#2a9d8f", head: "takiya", hair: "short", beard: true },
    { top: "#6d597a", head: "kimeshek", hair: "none", old: true },
    { top: "#f4a261", hair: "long" },
    { top: "#1d3557", hair: "short", head: "cap" },
    { top: "#9b5de5", hair: "braids" },
    { top: "#ff8800", head: "helmet", beard: true },
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#10002b, #3c096c 55%, #7b2cbf)" }} />
      <Stage cam={cam}>
        <Layer z={1500} w={3600}>
          <Svg w={3600}>
            {Array.from({ length: 90 }).map((_, i) => (
              <circle key={i} cx={(i * 397) % 3600} cy={(i * 83) % 600} r={1 + (i % 3)} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(f / 18 + i))} />
            ))}
            <circle cx="2600" cy="220" r="70" fill="#fff3d6" />
          </Svg>
        </Layer>
        <Layer z={700} w={2900} blur={2}>
          <Svg w={2900}>
            {Array.from({ length: 11 }).map((_, i) => (
              <House key={i} x={i * 265} y={800} w={220} h={240 + ((i * 71) % 180)} c="#3c2f5c" roof="#240046" lit={0.95} />
            ))}
          </Svg>
        </Layer>
        <Layer z={200} w={2300}>
          <Svg w={2300}>
            <rect x="-200" y="780" width="2700" height="400" fill="#4a2c52" />
            {/* string lights */}
            <path d="M0 260 Q575 420 1150 280 T2300 270" stroke="#222" strokeWidth="3" fill="none" />
            {Array.from({ length: 34 }).map((_, i) => {
              const x = (i / 33) * 2300;
              const tt = (x % 1150) / 1150;
              const y = 270 + Math.sin(tt * Math.PI) * 130 * (x < 1150 ? 1 : -0.1) + (x >= 1150 ? Math.sin(tt * Math.PI) * 120 : 0);
              const on = 0.6 + 0.4 * Math.sin(f / 6 + i);
              const c = ["#ffd166", "#ff4d6d", "#4cc9f0", "#80ffdb"][i % 4];
              return (
                <g key={i}>
                  <circle cx={x} cy={y + 14} r="22" fill={c} opacity={0.25 * on} />
                  <circle cx={x} cy={y + 14} r="9" fill={c} opacity={on} />
                </g>
              );
            })}
          </Svg>
        </Layer>
        <Layer z={0}>
          <Svg>
            {guests.map((g, i) => (
              <Person key={i} f={f} x={330 + i * 210} y={900} s={0.5} pose={i % 3 === 0 ? "cheer" : "stand"} pants="#2b2d42" phase={i + 10} dir={i < 3 ? 1 : -1} {...g} />
            ))}
            {/* dastarkhan table */}
            <rect x="220" y="830" width="1480" height="40" rx="10" fill="#9d0208" />
            <rect x="220" y="870" width="1480" height="130" fill="#d00000" />
            <path d="M220 900 L1700 900" stroke="#ffd166" strokeWidth="8" />
            {[380, 620, 860, 1100, 1340, 1560].map((x, i) => (
              <g key={x}>
                <ellipse cx={x} cy="826" rx="70" ry="16" fill="#f8f9fa" />
                <ellipse cx={x} cy="815" rx={i % 2 ? 45 : 55} ry={i % 2 ? 18 : 12} fill={["#bc6c25", "#e9c46a", "#e76f51"][i % 3]} />
                <path d={`M${x - 10} 790 q-10 -30 0 -50 M${x + 12} 792 q12 -30 0 -55`} stroke="#fff" strokeWidth="3" fill="none" opacity={0.4 + 0.3 * Math.sin(f / 8 + i)} />
              </g>
            ))}
            {[500, 980, 1460].map((x) => (
              <g key={x}>
                <rect x={x - 22} y="780" width="44" height="40" rx="8" fill="#fefae0" />
                <circle cx={x} cy="776" r="14" fill="#ffd166" opacity={0.7 + 0.3 * Math.sin(f / 3)} />
              </g>
            ))}
          </Svg>
        </Layer>
        <Layer z={-260} w={2300} blur={6}>
          <Svg w={2300}>
            {Array.from({ length: 8 }).map((_, i) => (
              <circle key={i} cx={i * 330 + 50} cy={980 + (i % 2) * 40} r={45 + (i % 3) * 15} fill={["#ffd166", "#ff4d6d", "#4cc9f0"][i % 3]} opacity="0.35" />
            ))}
          </Svg>
        </Layer>
      </Stage>
      <Dust f={f} color="#ffd6a5" n={50} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 75%, rgba(255,180,80,0.18), rgba(0,0,0,0.3) 80%)" }} />
    </AbsoluteFill>
  );
};

// heart curve points
const HEART = Array.from({ length: 70 }).map((_, i) => {
  const a = (i / 70) * Math.PI * 2;
  const x = 16 * Math.pow(Math.sin(a), 3);
  const y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
  return [x, y];
});

const HeartScene: React.FC<{ t: number; f: number; d: number }> = ({ t, f, d }) => {
  const pull = interpolate(t, [0, 160], [380, -150], { ...clamp, easing: ease });
  const cam: Cam = { x: 0, y: interpolate(t, [0, 160], [80, 0], clamp), z: pull, yaw: Math.sin(t / 60) * 2 };
  const lit = interpolate(t, [30, 150], [0, 70], clamp);
  const beat = 1 + Math.max(0, Math.sin(f / 7)) * 0.06 * interpolate(t, [150, 180], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #3a0d3f, #10002b 70%)" }} />
      <Stage cam={cam}>
        <Layer z={1600} w={3800}>
          <Svg w={3800}>
            {Array.from({ length: 140 }).map((_, i) => (
              <circle key={i} cx={(i * 397) % 3800} cy={(i * 131) % 1080} r={1 + (i % 3)} fill="#fff" opacity={0.25 + 0.6 * Math.abs(Math.sin(f / 16 + i))} />
            ))}
          </Svg>
        </Layer>
        <Layer z={500} w={2800}>
          <Svg w={2800}>
            {/* city grid of lights */}
            {Array.from({ length: 220 }).map((_, i) => (
              <circle key={i} cx={300 + ((i * 89) % 2200)} cy={620 + ((i * 53) % 300)} r={2 + (i % 3)} fill="#ffb703" opacity={0.25 + 0.3 * Math.abs(Math.sin(f / 12 + i))} />
            ))}
            <path d="M200 820 Q1400 700 2600 820" stroke="#4361ee" strokeWidth="18" fill="none" opacity="0.5" />
          </Svg>
        </Layer>
        <Layer z={150}>
          <Svg>
            <g transform={`translate(960 470) scale(${17 * beat})`}>
              <path
                d={"M" + HEART.map(([x, y]) => `${x} ${y}`).join(" L") + " Z"}
                fill="rgba(255,45,85,0.12)"
                stroke="rgba(255,77,109,0.35)"
                strokeWidth={0.4}
                opacity={interpolate(lit, [50, 70], [0, 1], clamp)}
              />
              {HEART.map(([x, y], i) =>
                i < lit ? (
                  <g key={i}>
                    <circle cx={x} cy={y} r={1.1} fill="#ff4d6d" opacity={0.35} />
                    <circle cx={x} cy={y} r={0.42} fill="#ffe5ec" />
                  </g>
                ) : null,
              )}
            </g>
          </Svg>
        </Layer>
      </Stage>
      <Dust f={f} color="#ffb3c1" n={60} />
    </AbsoluteFill>
  );
};

const SCENE_COMP: Record<SceneName, React.FC<{ t: number; f: number; d: number }>> = {
  fly: FlyScene,
  street: StreetScene,
  vahta: VahtaScene,
  snow: SnowScene,
  feast: FeastScene,
  heart: HeartScene,
};

/* ---------------- vertical reframe ---------------- */
const VS = 1.45;
const V_BOTTOM = 1750;
const proj = (x: number, cam: Cam) => 960 + (x - 960 - cam.x) * (PERSP / (PERSP - cam.z));
const rawFocus = (g: number): { x: number; s: number } => {
  const sc = [...SCENES].reverse().find((x) => g >= x.from) ?? SCENES[0];
  const t = g - sc.from;
  const d = sc.to - sc.from + XF;
  switch (sc.name) {
    case "street": {
      const m = streetMotion(t, d);
      return { x: proj((850 + m.boyX) / 2 - m.together, camStreet(t, d)), s: VS };
    }
    case "vahta":
      return { x: proj(860, camVahta(t, d)), s: VS };
    case "snow":
      return { x: proj(800 + snowPush(t, d), camSnow(t, d)), s: 1.15 };
    case "feast":
      return { x: proj(960, camFeast(t, d)), s: 1.2 };
    default:
      return { x: 960, s: VS };
  }
};
const vcam = (f: number) => {
  let x = 0;
  let s = 0;
  const N = 16;
  for (let i = 0; i < N; i++) {
    const r = rawFocus(Math.max(0, f - i));
    x += r.x;
    s += r.s;
  }
  s /= N;
  const half = 540 / s;
  return { x: Math.max(half, Math.min(1920 - half, x / N)), s };
};

/* ---------------- overlays ---------------- */
const NAME: Record<Who, string> = { n: "", b: "Бала", a: "Апа", g: "Қызы", f: "Әкесі", m: "Жігіт" };
const Subtitle: React.FC<{ f: number; vertical?: boolean }> = ({ f, vertical }) => {
  const l = speakingAt(f);
  if (!l || l.idx === 11) return null;
  const k = f - l.from;
  const op = interpolate(k, [0, 6, l.frames - 4, l.frames], [0, 1, 1, 0], clamp);
  const narr = l.who === "n";
  return (
    <div
      style={{
        position: "absolute",
        bottom: vertical ? 200 : 80,
        left: vertical ? 30 : 220,
        right: vertical ? 30 : 220,
        opacity: op,
        textAlign: "center",
        fontFamily: "Georgia, 'Times New Roman', serif",
        fontSize: vertical ? 50 : 46,
        color: "#fff",
        fontStyle: narr ? "italic" : "normal",
        textShadow: "0 3px 12px rgba(0,0,0,0.9), 0 0 2px #000",
        background: "linear-gradient(90deg, transparent, rgba(0,0,0,0.45) 15%, rgba(0,0,0,0.45) 85%, transparent)",
        padding: "10px 40px",
        lineHeight: 1.3,
      }}
    >
      {narr ? null : <span style={{ color: "#ffd166", fontWeight: 700, fontStyle: "normal", fontFamily: "Arial" }}>{NAME[l.who]}: </span>}
      {l.text}
    </div>
  );
};

const Letterbox = () => (
  <>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 60, background: "#000" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 60, background: "#000" }} />
  </>
);

export const HeartCity: React.FC<{ vertical?: boolean }> = ({ vertical = false }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleIn = spring({ frame: f - 20, fps, config: { damping: 20 } });
  const titleOp = interpolate(f, [20, 40, 120, 145], [0, 1, 1, 0], clamp);
  const heartFrom = SCENES[5].from;
  const finalFrom = TIMED[11].from;
  const finS = spring({ frame: f - finalFrom, fps, config: { damping: 14 } });
  const nameFrom = TIMED[1].from;
  const vc = vertical ? vcam(f) : { x: 960, s: 1 };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div
        style={
          vertical
            ? {
                position: "absolute",
                left: 0,
                top: V_BOTTOM - 1080 * vc.s,
                width: 1920,
                height: 1080,
                overflow: "hidden",
                transformOrigin: "0 0",
                transform: `translateX(${540 - vc.x * vc.s}px) scale(${vc.s})`,
              }
            : { position: "absolute", inset: 0 }
        }
      >
      {SCENES.map((sc) => {
        const C = SCENE_COMP[sc.name];
        const t = f - sc.from;
        const d = sc.to - sc.from + XF;
        const op = sc.from === 0 ? 1 : interpolate(t, [0, XF], [0, 1], clamp);
        return (
          <Sequence key={sc.name} from={sc.from} durationInFrames={d}>
            <AbsoluteFill style={{ opacity: op }}>
              <C t={t} f={f} d={d} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      </div>
      {vertical ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: V_BOTTOM - 1080 * vc.s + 2, background: "linear-gradient(#05000f, #1a0b2e)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: V_BOTTOM - 2, bottom: 0, background: "linear-gradient(#1a0b2e, #05000f)" }} />
          <div style={{ position: "absolute", top: 60, left: 0, right: 0, textAlign: "center", fontFamily: "Georgia, serif", color: "#ffd166", fontSize: 44, letterSpacing: 8, opacity: interpolate(f, [150, 180], [0, 1], clamp) }}>
            ҮЛКЕН ЖҮРЕК
          </div>
        </>
      ) : null}

      {/* opening title */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: titleOp }}>
        <div style={{ transform: `translateZ(0) scale(${0.85 + 0.15 * titleIn})`, textAlign: "center", fontFamily: "Georgia, serif", color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.7)" }}>
          <div style={{ fontSize: 40, letterSpacing: 14, opacity: 0.85 }}>АНИМАЦИЯЛЫҚ ФИЛЬМ</div>
          <div style={{ fontSize: vertical ? 104 : 120, fontWeight: 700, letterSpacing: 6, marginTop: 10 }}>ҮЛКЕН ЖҮРЕК</div>
        </div>
      </AbsoluteFill>

      {/* city name reveal on "Оның аты — Құлсары" */}
      <Sequence from={nameFrom} durationInFrames={TIMED[2].from + TIMED[2].frames - nameFrom}>
        <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: vertical ? 420 : 170 }}>
          <div
            style={{
              fontFamily: "Arial",
              fontWeight: 900,
              fontSize: vertical ? 120 : 150,
              letterSpacing: interpolate(f - nameFrom, [0, 60], [40, 12], clamp),
              color: "#ffd166",
              opacity: interpolate(f - nameFrom, [0, 15, TIMED[2].from + TIMED[2].frames - nameFrom - 15, TIMED[2].from + TIMED[2].frames - nameFrom], [0, 1, 1, 0], clamp),
              textShadow: "0 0 40px rgba(255,209,102,0.6), 0 8px 0 #9d0208",
            }}
          >
            ҚҰЛСАРЫ
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* finale text */}
      {f >= finalFrom ? (
        <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: vertical ? 170 : 120, paddingLeft: 30, paddingRight: 30 }}>
          <div style={{ textAlign: "center", fontFamily: "Georgia, serif", transform: `scale(${0.9 + 0.1 * finS})`, opacity: finS }}>
            <div style={{ fontSize: 62, color: "#fff", textShadow: "0 4px 20px rgba(0,0,0,0.8)" }}>Құлсары — кішкентай қала,</div>
            <div style={{ fontSize: 86, fontWeight: 700, color: "#ff8fa3", textShadow: "0 0 30px rgba(255,77,109,0.8)" }}>бірақ жүрегі үлкен! ❤️</div>
          </div>
        </AbsoluteFill>
      ) : null}

      <Subtitle f={f} vertical={vertical} />
      {vertical ? null : <Letterbox />}
      {/* film grain-ish vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.45))", pointerEvents: "none" }} />
      {/* fade in / out */}
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 25, TOTAL - 40, TOTAL], [1, 0, 0, 1], clamp), pointerEvents: "none" }} />

      <Audio src={staticFile("heart/music.wav")} volume={(fr) => (speakingAt(fr) ? 0.22 : fr > heartFrom ? 0.6 : 0.45)} />
      {TIMED.map((l) => (
        <Sequence key={l.file} from={l.from} durationInFrames={l.frames + 2}>
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
