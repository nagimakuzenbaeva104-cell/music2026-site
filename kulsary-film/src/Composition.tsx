import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import linesData from "./lines.json";

type Line = { who: "a" | "g"; text: string; file: string; dur: number };
const LINES = linesData as Line[];

const FPS = 30;
const INTRO = 4 * FPS;
const GAP = 12; // frames of silence between lines
const OUTRO = 4 * FPS;

// Which background scene each line belongs to
const SCENE_OF_LINE = ["home", "home", "river", "river", "oil", "oil", "street", "street", "sunset", "sunset", "sunset"] as const;
type SceneName = (typeof SCENE_OF_LINE)[number];

type Timed = Line & { from: number; frames: number; scene: SceneName };
const TIMED: Timed[] = (() => {
  let t = INTRO;
  return LINES.map((l, i) => {
    const frames = Math.ceil(l.dur * FPS);
    const item = { ...l, from: t, frames, scene: SCENE_OF_LINE[i] };
    t += frames + GAP;
    return item;
  });
})();
const LAST = TIMED[TIMED.length - 1];
const TOTAL = LAST.from + LAST.frames + GAP + OUTRO;

// Scene ranges built from lines
const SCENES: { name: SceneName; from: number; to: number }[] = [];
TIMED.forEach((l, i) => {
  const prev = SCENES[SCENES.length - 1];
  const start = i === 0 ? 0 : l.from;
  if (!prev || prev.name !== l.scene) SCENES.push({ name: l.scene, from: start, to: l.from + l.frames + GAP });
  else prev.to = l.from + l.frames + GAP;
});
SCENES[SCENES.length - 1].to = TOTAL;

const SCENE_CAPTION: Record<SceneName, string> = {
  home: "Атырау облысы · Жылыой ауданы",
  river: "Жем өзені",
  oil: "Мұнайлы өлке · Теңіз",
  street: "Құлсары көшелері",
  sunset: "Болашақ — бізбен!",
};

export const MyComposition = () => {
  return (
    <Composition
      id="Kulsary"
      component={KulsaryFilm}
      durationInFrames={TOTAL}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};

/* ---------------- helpers ---------------- */

const speakingAt = (frame: number): Timed | undefined =>
  TIMED.find((l) => frame >= l.from && frame < l.from + l.frames);

const mouthOpen = (frame: number, who: "a" | "g") => {
  const l = speakingAt(frame);
  if (!l || l.who !== who) return 0;
  const local = frame - l.from;
  const v = Math.abs(Math.sin(local * 0.85)) * 0.7 + Math.abs(Math.sin(local * 0.37 + 1)) * 0.3;
  const edge = Math.min(1, local / 4, (l.frames - local) / 4);
  return Math.max(0, v * edge);
};

const blink = (frame: number, offset: number) => ((frame + offset) % 110 < 4 ? 0.1 : 1);

/* ---------------- characters ---------------- */

const Grandpa: React.FC<{ frame: number; x: number; y: number; scale?: number }> = ({ frame, x, y, scale = 1 }) => {
  const m = mouthOpen(frame, "a");
  const bob = Math.sin(frame / 18) * 4 + (m > 0 ? Math.sin(frame / 5) * 2 : 0);
  const b = blink(frame, 0);
  const arm = m > 0 ? Math.sin(frame / 9) * 10 : 0;
  return (
    <svg width={420 * scale} height={620 * scale} viewBox="0 0 420 620" style={{ position: "absolute", left: x, top: y }}>
      <g transform={`translate(0 ${bob})`}>
        {/* legs/boots */}
        <rect x="150" y="520" width="45" height="80" rx="10" fill="#3b2a1e" />
        <rect x="225" y="520" width="45" height="80" rx="10" fill="#3b2a1e" />
        {/* chapan */}
        <path d="M110 300 Q210 250 310 300 L340 540 Q210 570 80 540 Z" fill="#5b2a86" />
        <path d="M210 290 L210 545" stroke="#e0b44a" strokeWidth="8" />
        <path d="M110 300 L80 540" stroke="#e0b44a" strokeWidth="10" />
        <path d="M310 300 L340 540" stroke="#e0b44a" strokeWidth="10" />
        <rect x="120" y="420" width="180" height="16" fill="#e0b44a" />
        {/* arms */}
        <g transform={`rotate(${-arm} 120 320)`}>
          <path d="M120 310 Q70 400 95 470" stroke="#5b2a86" strokeWidth="44" fill="none" strokeLinecap="round" />
          <circle cx="95" cy="478" r="20" fill="#e8b48a" />
        </g>
        <path d="M300 310 Q350 400 330 470" stroke="#5b2a86" strokeWidth="44" fill="none" strokeLinecap="round" />
        <circle cx="330" cy="478" r="20" fill="#e8b48a" />
        {/* walking stick */}
        <line x1="345" y1="440" x2="370" y2="610" stroke="#7a4b24" strokeWidth="10" strokeLinecap="round" />
        {/* head */}
        <ellipse cx="210" cy="190" rx="85" ry="95" fill="#e8b48a" />
        <ellipse cx="125" cy="195" rx="14" ry="22" fill="#d9a179" />
        <ellipse cx="295" cy="195" rx="14" ry="22" fill="#d9a179" />
        {/* beard */}
        <path d="M130 215 Q140 340 210 345 Q280 340 290 215 Q250 265 210 262 Q170 265 130 215 Z" fill="#f4f4f4" />
        {/* moustache */}
        <path d="M160 238 Q210 215 260 238 Q230 248 210 240 Q190 248 160 238 Z" fill="#ffffff" />
        {/* mouth */}
        <ellipse cx="210" cy={252 + m * 6} rx={16} ry={2 + m * 14} fill="#6b1f1f" />
        {/* eyes */}
        <ellipse cx="178" cy="180" rx="10" ry={10 * b} fill="#2b1a10" />
        <ellipse cx="242" cy="180" rx="10" ry={10 * b} fill="#2b1a10" />
        <path d="M160 155 Q178 145 196 155" stroke="#ddd" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M224 155 Q242 145 260 155" stroke="#ddd" strokeWidth="8" fill="none" strokeLinecap="round" />
        <ellipse cx="210" cy="210" rx="12" ry="16" fill="#d9a179" />
        {/* kalpak hat */}
        <path d="M120 125 Q210 -10 300 125 Z" fill="#fafafa" />
        <path d="M110 125 Q210 100 310 125 L305 140 Q210 118 115 140 Z" fill="#1b1b1b" />
        <path d="M150 100 Q210 40 270 100" stroke="#1b1b1b" strokeWidth="5" fill="none" />
      </g>
    </svg>
  );
};

const Girl: React.FC<{ frame: number; x: number; y: number; scale?: number }> = ({ frame, x, y, scale = 1 }) => {
  const m = mouthOpen(frame, "g");
  const bounce = Math.abs(Math.sin(frame / 14)) * 6 + (m > 0 ? Math.abs(Math.sin(frame / 4)) * 3 : 0);
  const b = blink(frame, 50);
  const wave = m > 0 ? Math.sin(frame / 6) * 18 : 0;
  return (
    <svg width={320 * scale} height={480 * scale} viewBox="0 0 320 480" style={{ position: "absolute", left: x, top: y }}>
      <g transform={`translate(0 ${-bounce})`}>
        <rect x="115" y="390" width="30" height="80" rx="8" fill="#f2d2b6" />
        <rect x="175" y="390" width="30" height="80" rx="8" fill="#f2d2b6" />
        <ellipse cx="130" cy="470" rx="24" ry="10" fill="#c0392b" />
        <ellipse cx="190" cy="470" rx="24" ry="10" fill="#c0392b" />
        {/* dress */}
        <path d="M100 230 Q160 205 220 230 L265 410 Q160 430 55 410 Z" fill="#e74c3c" />
        <path d="M70 380 Q160 400 250 380" stroke="#f1c40f" strokeWidth="10" fill="none" />
        <path d="M120 232 L160 290 L200 232" stroke="#f1c40f" strokeWidth="8" fill="none" />
        {/* arms */}
        <path d="M105 245 Q65 300 80 345" stroke="#e74c3c" strokeWidth="30" fill="none" strokeLinecap="round" />
        <circle cx="80" cy="350" r="15" fill="#f2d2b6" />
        <g transform={`rotate(${-wave} 215 245)`}>
          <path d="M215 245 Q260 280 255 335" stroke="#e74c3c" strokeWidth="30" fill="none" strokeLinecap="round" />
          <circle cx="255" cy="340" r="15" fill="#f2d2b6" />
        </g>
        {/* braids */}
        <path d="M95 140 Q70 240 90 300" stroke="#1d1209" strokeWidth="22" fill="none" strokeLinecap="round" />
        <path d="M225 140 Q250 240 230 300" stroke="#1d1209" strokeWidth="22" fill="none" strokeLinecap="round" />
        <circle cx="90" cy="305" r="12" fill="#f1c40f" />
        <circle cx="230" cy="305" r="12" fill="#f1c40f" />
        {/* head */}
        <ellipse cx="160" cy="140" rx="72" ry="78" fill="#f2d2b6" />
        <path d="M88 130 Q100 55 160 55 Q220 55 232 130 Q200 95 160 100 Q120 95 88 130 Z" fill="#1d1209" />
        {/* takiya */}
        <path d="M105 80 Q160 20 215 80 Q160 66 105 80 Z" fill="#c0392b" />
        <circle cx="160" cy="38" r="9" fill="#f1c40f" />
        <path d="M210 60 Q250 40 265 70" stroke="#fff" strokeWidth="5" fill="none" />
        {/* face */}
        <ellipse cx="133" cy="140" rx="9" ry={11 * b} fill="#20140c" />
        <ellipse cx="187" cy="140" rx="9" ry={11 * b} fill="#20140c" />
        <circle cx="136" cy="136" r="3" fill="#fff" />
        <circle cx="190" cy="136" r="3" fill="#fff" />
        <ellipse cx="115" cy="170" rx="13" ry="8" fill="#f5a3a3" opacity="0.7" />
        <ellipse cx="205" cy="170" rx="13" ry="8" fill="#f5a3a3" opacity="0.7" />
        {m > 0.05 ? (
          <ellipse cx="160" cy={180 + m * 4} rx="13" ry={2 + m * 11} fill="#8e2323" />
        ) : (
          <path d="M145 178 Q160 190 175 178" stroke="#8e2323" strokeWidth="4" fill="none" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
};

/* ---------------- backgrounds ---------------- */

const Sky: React.FC<{ top: string; bottom: string }> = ({ top, bottom }) => (
  <AbsoluteFill style={{ background: `linear-gradient(${top}, ${bottom})` }} />
);

const Sun: React.FC<{ frame: number; cx: number; cy: number; color?: string; r?: number }> = ({ frame, cx, cy, color = "#ffd54a", r = 90 }) => (
  <svg width="1920" height="1080" style={{ position: "absolute" }}>
    <circle cx={cx} cy={cy} r={r + Math.sin(frame / 10) * 6} fill={color} opacity="0.35" />
    <circle cx={cx} cy={cy} r={r} fill={color} />
  </svg>
);

const Clouds: React.FC<{ frame: number; color?: string }> = ({ frame, color = "#ffffff" }) => (
  <svg width="1920" height="1080" style={{ position: "absolute" }}>
    {[0, 1, 2].map((i) => {
      const x = ((frame * (0.6 + i * 0.3) + i * 700) % 2400) - 300;
      const y = 120 + i * 70;
      return (
        <g key={i} fill={color} opacity="0.9">
          <ellipse cx={x} cy={y} rx="110" ry="40" />
          <ellipse cx={x + 70} cy={y - 25} rx="70" ry="40" />
          <ellipse cx={x - 60} cy={y - 10} rx="60" ry="30" />
        </g>
      );
    })}
  </svg>
);

const Ground: React.FC<{ color: string; y?: number }> = ({ color, y = 820 }) => (
  <svg width="1920" height="1080" style={{ position: "absolute" }}>
    <path d={`M0 ${y} Q480 ${y - 40} 960 ${y} T1920 ${y} L1920 1080 L0 1080 Z`} fill={color} />
  </svg>
);

const Yurt: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg width={360 * s} height={260 * s} viewBox="0 0 360 260" style={{ position: "absolute", left: x, top: y }}>
    <path d="M30 120 Q180 0 330 120 Z" fill="#f5efe0" />
    <rect x="30" y="118" width="300" height="130" fill="#f5efe0" />
    <path d="M30 150 L330 150" stroke="#b03a2e" strokeWidth="10" />
    <path d="M60 120 Q180 30 300 120" stroke="#b03a2e" strokeWidth="6" fill="none" />
    <rect x="150" y="160" width="60" height="88" fill="#b03a2e" />
    <path d="M150 160 L180 190 L210 160" stroke="#f1c40f" strokeWidth="4" fill="none" />
  </svg>
);

const HomeScene: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill>
    <Sky top="#7ec8f2" bottom="#d9f1ff" />
    <Sun frame={frame} cx={1650} cy={170} />
    <Clouds frame={frame} />
    <Ground color="#d8c27a" y={760} />
    <Yurt x={1220} y={560} />
    {/* small houses = town in the distance */}
    <svg width="1920" height="1080" style={{ position: "absolute" }}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x={80 + i * 140} y={650 - (i % 3) * 30} width="110" height={110 + (i % 3) * 30} fill={["#e9d8a6", "#ee9b00", "#94d2bd"][i % 3]} />
          <path d={`M${75 + i * 140} ${652 - (i % 3) * 30} L${135 + i * 140} ${610 - (i % 3) * 30} L${195 + i * 140} ${652 - (i % 3) * 30} Z`} fill="#9b2226" />
          <rect x={110 + i * 140} y={690 - (i % 3) * 30} width="40" height="35" fill="#cfe8ff" />
        </g>
      ))}
    </svg>
    <Ground color="#c9a95a" y={900} />
  </AbsoluteFill>
);

const Camel: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => {
  const step = Math.sin(frame / 6) * 8;
  return (
    <svg width="260" height="220" viewBox="0 0 260 220" style={{ position: "absolute", left: x, top: y }}>
      <g fill="#c08a4a">
        <ellipse cx="120" cy="110" rx="80" ry="40" />
        <ellipse cx="95" cy="75" rx="30" ry="30" />
        <ellipse cx="150" cy="75" rx="30" ry="30" />
        <path d="M190 105 Q225 60 220 30 L240 25 Q250 70 205 125 Z" />
        <ellipse cx="235" cy="28" rx="20" ry="12" />
        <rect x={60 + step} y="135" width="14" height="75" rx="6" />
        <rect x={90 - step} y="135" width="14" height="75" rx="6" />
        <rect x={150 + step} y="135" width="14" height="75" rx="6" />
        <rect x={175 - step} y="135" width="14" height="75" rx="6" />
      </g>
      <circle cx="240" cy="24" r="3" fill="#222" />
    </svg>
  );
};

const RiverScene: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill>
    <Sky top="#8fd3fe" bottom="#fdf6e3" />
    <Sun frame={frame} cx={300} cy={180} />
    <Clouds frame={frame} />
    <Ground color="#dcc68a" y={600} />
    <svg width="1920" height="1080" style={{ position: "absolute" }}>
      <path d="M0 720 Q500 640 960 700 T1920 680 L1920 820 Q1400 860 960 800 T0 850 Z" fill="#3a86c8" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const x = ((frame * 3 + i * 260) % 2100) - 100;
        return <path key={i} d={`M${x} ${750 + (i % 3) * 25} q30 -12 60 0`} stroke="#bfe3ff" strokeWidth="5" fill="none" />;
      })}
      {/* reeds */}
      {Array.from({ length: 18 }).map((_, i) => {
        const sway = Math.sin(frame / 15 + i) * 6;
        const x = 40 + i * 105;
        return <path key={i} d={`M${x} 830 Q${x + sway} 760 ${x + sway * 2} 700`} stroke="#6a8f3a" strokeWidth="6" fill="none" />;
      })}
    </svg>
    <Camel x={((frame * 1.5) % 2300) - 300} y={430} frame={frame} />
    <Camel x={((frame * 1.5 + 260) % 2300) - 300} y={440} frame={frame + 10} />
    <Ground color="#cbb26a" y={920} />
  </AbsoluteFill>
);

const PumpJack: React.FC<{ x: number; y: number; frame: number; phase: number; s?: number }> = ({ x, y, frame, phase, s = 1 }) => {
  const a = Math.sin(frame / 12 + phase) * 14;
  return (
    <svg width={340 * s} height={280 * s} viewBox="0 0 340 280" style={{ position: "absolute", left: x, top: y }}>
      <path d="M150 270 L170 110 L190 270 Z" fill="#555" />
      <g transform={`rotate(${a} 170 110)`}>
        <rect x="30" y="98" width="260" height="22" rx="6" fill="#f39c12" />
        <path d="M290 90 Q330 110 290 135 Z" fill="#f39c12" />
        <line x1="40" y1="120" x2="40" y2="200" stroke="#333" strokeWidth="6" />
      </g>
      <rect x="10" y="260" width="320" height="16" fill="#333" />
    </svg>
  );
};

const OilScene: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill>
    <Sky top="#f6b26b" bottom="#ffe8c2" />
    <Sun frame={frame} cx={1500} cy={220} color="#ffb347" r={110} />
    <Clouds frame={frame} color="#fff3e0" />
    <Ground color="#d9b26f" y={680} />
    {/* refinery silhouette */}
    <svg width="1920" height="1080" style={{ position: "absolute" }}>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={1050 + i * 90} y={480 - i * 40} width="40" height={220 + i * 40} fill="#8d6e63" />
      ))}
      <rect x="1350" y="560" width="220" height="130" rx="10" fill="#a1887f" />
      <circle cx="1460" cy="560" r="80" fill="#bcaaa4" />
      {/* flare */}
      <rect x="1700" y="380" width="18" height="320" fill="#6d4c41" />
      <path
        d={`M1709 ${380 - 10 - Math.sin(frame / 3) * 12} Q${1690 + Math.sin(frame / 2) * 8} 360 1700 385 L1718 385 Q${1730 + Math.sin(frame / 2) * 8} 360 1709 ${370 - Math.sin(frame / 3) * 12}`}
        fill="#ff7b00"
      />
      <rect x="1080" y="400" width="240" height="70" rx="10" fill="#1e3a5f" />
      <text x="1200" y="448" textAnchor="middle" fontSize="40" fontWeight="800" fill="#fff" fontFamily="Arial">ТЕҢІЗ</text>
    </svg>
    <PumpJack x={80} y={480} frame={frame} phase={0} />
    <PumpJack x={480} y={520} frame={frame} phase={1.5} s={0.8} />
    <PumpJack x={780} y={490} frame={frame} phase={3} s={0.9} />
    <Ground color="#c49a55" y={920} />
  </AbsoluteFill>
);

const StreetScene: React.FC<{ frame: number }> = ({ frame }) => {
  const busX = 2000 - ((frame * 9) % 2900);
  return (
    <AbsoluteFill>
      <Sky top="#74b9ff" bottom="#dff3ff" />
      <Sun frame={frame} cx={250} cy={150} />
      <Clouds frame={frame} />
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const h = 260 + ((i * 97) % 180);
          const x = 20 + i * 275;
          return (
            <g key={i}>
              <rect x={x} y={700 - h} width="240" height={h} fill={["#f4a261", "#e9c46a", "#2a9d8f", "#e76f51", "#8ab17d", "#f6bd60", "#84a59d"][i]} />
              {Array.from({ length: Math.floor(h / 70) }).map((_, r) =>
                [0, 1, 2].map((c) => <rect key={`${r}-${c}`} x={x + 25 + c * 72} y={720 - h + r * 70} width="45" height="40" fill="#e3f2fd" />),
              )}
            </g>
          );
        })}
        <text x="960" y="250" textAnchor="middle" fontSize="70" fontWeight="900" fill="#1e3a5f" fontFamily="Arial" opacity="0.9">ҚҰЛСАРЫ</text>
        <rect x="0" y="700" width="1920" height="140" fill="#555" />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={i * 170 + 20} y="765" width="90" height="10" fill="#fff" />
        ))}
        {/* bus */}
        <g transform={`translate(${busX} 600)`}>
          <rect x="0" y="0" width="520" height="190" rx="25" fill="#ffffff" />
          <rect x="0" y="120" width="520" height="22" fill="#1e88e5" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={20 + i * 95} y="25" width="80" height="70" rx="8" fill="#90caf9" />
          ))}
          <text x="260" y="175" textAnchor="middle" fontSize="32" fontWeight="800" fill="#1e3a5f" fontFamily="Arial">ВАХТА</text>
          {[90, 420].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="195" r="38" fill="#222" />
              <circle cx={cx} cy="195" r="15" fill="#aaa" />
            </g>
          ))}
        </g>
      </svg>
      <AbsoluteFill style={{ top: 840, background: "#b9a46a" }} />
    </AbsoluteFill>
  );
};

const SunsetScene: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill>
    <Sky top="#2d1b4e" bottom="#ff8c5a" />
    <Sun frame={frame} cx={960} cy={720 - Math.min(frame, 400) * 0.15} color="#ffcf6b" r={140} />
    <svg width="1920" height="1080" style={{ position: "absolute" }}>
      {Array.from({ length: 40 }).map((_, i) => (
        <circle key={i} cx={(i * 211) % 1920} cy={(i * 97) % 380} r={2 + (i % 3)} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(frame / 20 + i))} />
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        const h = 120 + ((i * 53) % 160);
        return <rect key={i} x={i * 220} y={760 - h} width="180" height={h} fill="#3b2348" />;
      })}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <rect key={`w${i}`} x={i * 220 + 30} y={700} width="30" height="24" fill="#ffd166" opacity={0.6 + 0.4 * Math.sin(frame / 15 + i)} />
      ))}
    </svg>
    <Ground color="#4a2c52" y={820} />
  </AbsoluteFill>
);

const SCENE_COMPONENTS: Record<SceneName, React.FC<{ frame: number }>> = {
  home: HomeScene,
  river: RiverScene,
  oil: OilScene,
  street: StreetScene,
  sunset: SunsetScene,
};

/* ---------------- overlays ---------------- */

const Subtitle: React.FC<{ frame: number }> = ({ frame }) => {
  const l = speakingAt(frame);
  if (!l) return null;
  const local = frame - l.from;
  const op = interpolate(local, [0, 6, l.frames - 4, l.frames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const isA = l.who === "a";
  return (
    <div
      style={{
        position: "absolute",
        bottom: 40,
        left: 590,
        right: 560,
        opacity: op,
        background: "rgba(10,15,30,0.78)",
        borderRadius: 24,
        padding: "22px 36px",
        fontFamily: "Arial, sans-serif",
        color: "#fff",
        fontSize: 40,
        lineHeight: 1.25,
        textAlign: "center",
        borderLeft: `12px solid ${isA ? "#a66bd8" : "#ff6b5b"}`,
      }}
    >
      <span style={{ color: isA ? "#d4b0ff" : "#ffb3a8", fontWeight: 800 }}>{isA ? "Ата: " : "Айгерім: "}</span>
      {l.text}
    </div>
  );
};

const SceneCaption: React.FC<{ name: SceneName; local: number }> = ({ name, local }) => {
  const op = interpolate(local, [10, 25, 100, 120], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: 50,
        left: 60,
        opacity: op,
        background: "rgba(255,255,255,0.85)",
        padding: "14px 30px",
        borderRadius: 50,
        fontFamily: "Arial, sans-serif",
        fontWeight: 800,
        fontSize: 40,
        color: "#1e3a5f",
      }}
    >
      📍 {SCENE_CAPTION[name]}
    </div>
  );
};

const Title: React.FC<{ text: string; sub?: string; frame: number; dur: number }> = ({ text, sub, frame, dur }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 12 } });
  const op = interpolate(frame, [dur - 15, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: op, background: "rgba(10,20,40,0.45)" }}>
      <div style={{ transform: `scale(${s})`, textAlign: "center", fontFamily: "Arial, sans-serif" }}>
        <div style={{ fontSize: 140, fontWeight: 900, color: "#ffd54a", textShadow: "0 8px 0 #9b2226, 0 14px 30px rgba(0,0,0,0.5)" }}>{text}</div>
        {sub ? <div style={{ fontSize: 54, color: "#fff", marginTop: 20, fontWeight: 700 }}>{sub}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- main ---------------- */

export const KulsaryFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const outroFrom = TOTAL - OUTRO;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SCENES.map((sc) => {
        const Comp = SCENE_COMPONENTS[sc.name];
        return (
          <Sequence key={sc.name} from={sc.from} durationInFrames={sc.to - sc.from + 14}>
            <SceneWrap from={sc.from} to={sc.to}>
              <Comp frame={frame - sc.from} />
              {sc.from > 0 || frame > INTRO ? <SceneCaption name={sc.name} local={Math.max(0, frame - Math.max(sc.from, INTRO))} /> : null}
            </SceneWrap>
          </Sequence>
        );
      })}

      {/* characters stay in the foreground */}
      <Grandpa frame={frame} x={170} y={420} scale={0.95} />
      <Girl frame={frame} x={1400} y={570} scale={0.95} />

      <Subtitle frame={frame} />

      <Sequence durationInFrames={INTRO}>
        <Title text="ҚҰЛСАРЫ" sub="Мұнайлы өлкенің жүрегі" frame={frame} dur={INTRO} />
      </Sequence>
      <Sequence from={outroFrom} durationInFrames={OUTRO}>
        <Title text="ҚҰЛСАРЫ" sub="біздің мақтанышымыз!" frame={frame - outroFrom} dur={OUTRO + 30} />
      </Sequence>

      <Audio src={staticFile("music.wav")} volume={(f) => (speakingAt(f) ? 0.12 : 0.3)} />
      {TIMED.map((l) => (
        <Sequence key={l.file} from={l.from} durationInFrames={l.frames + 2}>
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const SceneWrap: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame() + from;
  const op = interpolate(frame, [from, from + 12, to - 12, to], [from === 0 ? 1 : 0, 1, 1, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity: op }}>{children}</AbsoluteFill>;
};
