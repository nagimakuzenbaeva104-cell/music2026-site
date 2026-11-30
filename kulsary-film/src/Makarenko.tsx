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
import data from "./mak.json";

type Who = "n" | "b" | "t" | "m" | "o";
type Line = { who: Who; text: string; file: string; dur: number };
const LINES = data as Line[];

const FPS = 30;
const INTRO = 5 * FPS;
const GAP = 15;
const OUTRO = 7 * FPS;
const XF = 18; // crossfade frames

type SceneName = "gate" | "class" | "study" | "years" | "return";
const SCENE_OF_LINE: SceneName[] = ["gate", "gate", "gate", "class", "class", "study", "years", "return", "return", "return", "return", "return"];

type Timed = Line & { from: number; frames: number; scene: SceneName; idx: number };
const TIMED: Timed[] = (() => {
  let t = INTRO;
  return LINES.map((l, i) => {
    const frames = Math.ceil(l.dur * FPS);
    // give silent "breathing" room before the reunion and in the montage
    if (i === 7) t += 20;
    const item = { ...l, from: t, frames, scene: SCENE_OF_LINE[i], idx: i };
    t += frames + GAP + (i === 5 || i === 6 ? 20 : 0);
    return item;
  });
})();
const LAST = TIMED[TIMED.length - 1];
const TOTAL = LAST.from + LAST.frames + GAP + OUTRO;

const SCENES: { name: SceneName; from: number; to: number }[] = [];
TIMED.forEach((l, i) => {
  const prev = SCENES[SCENES.length - 1];
  const start = i === 0 ? 0 : l.from - 10;
  if (!prev || prev.name !== l.scene) {
    if (prev) prev.to = start;
    SCENES.push({ name: l.scene, from: start, to: TOTAL });
  }
});

const NAME: Record<Who, string> = { n: "Автор", b: "Нұрлан", t: "Сәуле апай", m: "Нұрлан", o: "Сәуле апай" };
const COLOR: Record<Who, string> = { n: "#ffd166", b: "#7ec8ff", t: "#ff9fb8", m: "#7ec8ff", o: "#ff9fb8" };

export const MakarenkoComposition = () => (
  <>
    <Composition id="MakarenkoSchool" component={MakarenkoFilm} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} defaultProps={{ vertical: false }} />
    <Composition id="MakarenkoShorts" component={MakarenkoFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{ vertical: true }} />
  </>
);

/* ---------- helpers ---------- */
const speakingAt = (f: number) => TIMED.find((l) => f >= l.from && f < l.from + l.frames);
const mouth = (f: number, who: Who) => {
  const l = speakingAt(f);
  if (!l || l.who !== who) return 0;
  const k = f - l.from;
  const v = Math.abs(Math.sin(k * 0.8)) * 0.7 + Math.abs(Math.sin(k * 0.33 + 1)) * 0.3;
  return v * Math.max(0, Math.min(1, k / 4, (l.frames - k) / 4));
};
const blink = (f: number, o: number) => ((f + o) % 120 < 4 ? 0.1 : 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ---------- characters ---------- */
const Teacher: React.FC<{ f: number; x: number; y: number; old?: boolean; who: Who; armUp?: number }> = ({ f, x, y, old, who, armUp = 0 }) => {
  const m = mouth(f, who);
  const breathe = Math.sin(f / 22) * 3;
  const b = blink(f, 30);
  const hair = old ? "#d9d9d9" : "#2a1a12";
  const dress = old ? "#6d597a" : "#2f6690";
  const gest = m > 0 ? Math.sin(f / 10) * 8 : 0;
  return (
    <svg width={360} height={640} viewBox="0 0 360 640" style={{ position: "absolute", left: x, top: y }}>
      <g transform={`translate(0 ${breathe}) ${old ? "rotate(2 180 600)" : ""}`}>
        <rect x="135" y="540" width="34" height="80" rx="8" fill="#e9c2a0" />
        <rect x="190" y="540" width="34" height="80" rx="8" fill="#e9c2a0" />
        <ellipse cx="150" cy="622" rx="26" ry="10" fill="#222" />
        <ellipse cx="208" cy="622" rx="26" ry="10" fill="#222" />
        <path d="M110 270 Q180 240 250 270 L290 550 Q180 570 70 550 Z" fill={dress} />
        {old ? <path d="M95 280 Q180 330 265 280 L270 330 Q180 380 90 330 Z" fill="#b56576" /> : <path d="M150 262 L180 320 L210 262" fill="#fff" />}
        <g transform={`rotate(${-gest - armUp} 115 285)`}>
          <path d="M115 285 Q75 360 95 430" stroke={dress} strokeWidth="38" fill="none" strokeLinecap="round" />
          <circle cx="95" cy="438" r="17" fill="#e9c2a0" />
        </g>
        <path d="M245 285 Q285 360 265 430" stroke={dress} strokeWidth="38" fill="none" strokeLinecap="round" />
        <circle cx="265" cy="438" r="17" fill="#e9c2a0" />
        {/* head */}
        <ellipse cx="180" cy="170" rx="72" ry="82" fill="#f0c9a6" />
        <path d="M105 165 Q105 80 180 80 Q255 80 255 165 Q240 115 180 112 Q120 115 105 165 Z" fill={hair} />
        <circle cx="180" cy="78" r="34" fill={hair} />
        <ellipse cx="152" cy="168" rx="8" ry={10 * b} fill="#2b1a10" />
        <ellipse cx="208" cy="168" rx="8" ry={10 * b} fill="#2b1a10" />
        {old ? (
          <g stroke="#555" strokeWidth="4" fill="none">
            <circle cx="152" cy="168" r="20" />
            <circle cx="208" cy="168" r="20" />
            <path d="M172 168 L188 168" />
            <path d="M135 200 Q140 205 148 202 M212 202 Q220 205 225 200" stroke="#c9a083" />
          </g>
        ) : null}
        <path d="M138 146 Q152 138 166 146 M194 146 Q208 138 222 146" stroke={hair === "#d9d9d9" ? "#aaa" : "#2a1a12"} strokeWidth="5" fill="none" />
        <ellipse cx="135" cy="200" rx="12" ry="7" fill="#f4a3a3" opacity="0.6" />
        <ellipse cx="225" cy="200" rx="12" ry="7" fill="#f4a3a3" opacity="0.6" />
        {m > 0.05 ? (
          <ellipse cx="180" cy={215 + m * 4} rx="14" ry={2 + m * 11} fill="#8e2b2b" />
        ) : (
          <path d="M162 212 Q180 226 198 212" stroke="#8e2b2b" strokeWidth="5" fill="none" strokeLinecap="round" />
        )}
        {old ? null : <circle cx="250" cy="200" r="6" fill="#ffd166" />}
      </g>
    </svg>
  );
};

const Boy: React.FC<{ f: number; x: number; y: number; scared?: boolean }> = ({ f, x, y, scared }) => {
  const m = mouth(f, "b");
  const b = blink(f, 70);
  const shake = scared ? Math.sin(f / 2.5) * 1.5 : 0;
  const bounce = Math.abs(Math.sin(f / 16)) * 4;
  return (
    <svg width={280} height={460} viewBox="0 0 280 460" style={{ position: "absolute", left: x + shake, top: y }}>
      <g transform={`translate(0 ${-bounce})`}>
        <rect x="100" y="360" width="30" height="85" rx="8" fill="#1f2a44" />
        <rect x="150" y="360" width="30" height="85" rx="8" fill="#1f2a44" />
        <ellipse cx="112" cy="448" rx="22" ry="9" fill="#111" />
        <ellipse cx="168" cy="448" rx="22" ry="9" fill="#111" />
        {/* backpack */}
        <rect x="185" y="215" width="70" height="120" rx="18" fill="#e76f51" />
        <path d="M85 220 Q140 195 195 220 L205 370 Q140 380 75 370 Z" fill="#1f2a44" />
        <path d="M125 210 L140 260 L155 210 Z" fill="#fff" />
        <path d="M132 222 L140 270 L148 222 Z" fill="#c1121f" />
        <path d="M90 232 Q60 290 78 335" stroke="#1f2a44" strokeWidth="28" fill="none" strokeLinecap="round" />
        <circle cx="78" cy="340" r="13" fill="#f0c9a6" />
        <path d="M190 232 Q215 290 200 335" stroke="#1f2a44" strokeWidth="28" fill="none" strokeLinecap="round" />
        <circle cx="200" cy="340" r="13" fill="#f0c9a6" />
        <ellipse cx="140" cy="125" rx="66" ry="72" fill="#f0c9a6" />
        <path d="M74 120 Q70 50 140 50 Q210 50 206 120 Q190 80 160 85 Q150 70 120 85 Q95 85 74 120 Z" fill="#2a1a12" />
        <ellipse cx="116" cy="125" rx="8" ry={11 * b} fill="#20140c" />
        <ellipse cx="164" cy="125" rx="8" ry={11 * b} fill="#20140c" />
        <circle cx="119" cy="121" r="3" fill="#fff" />
        <circle cx="167" cy="121" r="3" fill="#fff" />
        <path d={scared ? "M102 102 L128 108 M178 102 L152 108" : "M104 104 Q116 96 128 104 M152 104 Q164 96 176 104"} stroke="#2a1a12" strokeWidth="5" fill="none" />
        {m > 0.05 ? (
          <ellipse cx="140" cy={165 + m * 3} rx="11" ry={2 + m * 10} fill="#8e2b2b" />
        ) : (
          <path d={scared ? "M126 168 Q140 160 154 168" : "M126 162 Q140 174 154 162"} stroke="#8e2b2b" strokeWidth="4" fill="none" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
};

const Man: React.FC<{ f: number; x: number; y: number; offer: number }> = ({ f, x, y, offer }) => {
  const m = mouth(f, "m");
  const b = blink(f, 10);
  const walk = Math.sin(f / 5);
  return (
    <svg width={360} height={660} viewBox="0 0 360 660" style={{ position: "absolute", left: x, top: y }}>
      <g>
        <rect x={135 + walk * 6} y="430" width="38" height="200" rx="10" fill="#22223b" />
        <rect x={190 - walk * 6} y="430" width="38" height="200" rx="10" fill="#22223b" />
        <path d="M100 250 Q180 220 260 250 L270 450 L90 450 Z" fill="#22223b" />
        <path d="M155 245 L180 330 L205 245 Z" fill="#fff" />
        <path d="M172 255 L180 330 L188 255 Z" fill="#1e6091" />
        {/* arm with flowers */}
        <g transform={`rotate(${-30 - offer * 40} 110 265)`}>
          <path d="M110 265 Q70 340 85 410" stroke="#22223b" strokeWidth="40" fill="none" strokeLinecap="round" />
          <circle cx="85" cy="418" r="18" fill="#e3b591" />
          <g transform="translate(85 418)">
            <path d="M-6 0 L-30 -90 M0 0 L0 -100 M6 0 L30 -90" stroke="#3a7d44" strokeWidth="6" />
            {[[-30, -95, "#ff4d6d"], [0, -108, "#ff8fab"], [30, -95, "#ff4d6d"], [-15, -120, "#ffb3c6"], [16, -122, "#ff758f"]].map(([cx, cy, c], i) => (
              <circle key={i} cx={cx as number} cy={cy as number} r="18" fill={c as string} />
            ))}
            <path d="M-20 -20 L20 -20 L8 10 L-8 10 Z" fill="#fff3b0" />
          </g>
        </g>
        <path d="M250 265 Q290 340 270 410" stroke="#22223b" strokeWidth="40" fill="none" strokeLinecap="round" />
        <circle cx="270" cy="418" r="18" fill="#e3b591" />
        <ellipse cx="180" cy="150" rx="72" ry="84" fill="#e3b591" />
        <path d="M108 140 Q105 62 180 60 Q255 62 252 140 Q240 95 180 98 Q125 95 108 140 Z" fill="#1b120c" />
        <ellipse cx="152" cy="150" rx="8" ry={10 * b} fill="#20140c" />
        <ellipse cx="208" cy="150" rx="8" ry={10 * b} fill="#20140c" />
        <path d="M138 126 Q152 118 166 126 M194 126 Q208 118 222 126" stroke="#1b120c" strokeWidth="6" fill="none" />
        {m > 0.05 ? (
          <ellipse cx="180" cy={198 + m * 4} rx="14" ry={2 + m * 11} fill="#7a2626" />
        ) : (
          <path d="M160 195 Q180 210 200 195" stroke="#7a2626" strokeWidth="5" fill="none" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
};

/* ---------- scene pieces ---------- */
const School: React.FC<{ f: number; tint?: string; lights?: boolean }> = ({ f, tint, lights }) => {
  const bell = Math.sin(f / 4) * 18 * Math.max(0, 1 - f / 150);
  return (
    <svg width="1920" height="1080" style={{ position: "absolute" }}>
      <rect x="430" y="300" width="1060" height="520" fill="#f2e3c6" />
      <rect x="430" y="300" width="1060" height="40" fill="#b23a48" />
      <rect x="790" y="220" width="340" height="120" fill="#f2e3c6" />
      <path d="M770 225 L960 150 L1150 225 Z" fill="#b23a48" />
      <rect x="805" y="245" width="310" height="70" rx="8" fill="#1d3557" />
      <text x="960" y="295" textAnchor="middle" fontSize="40" fontWeight="900" fill="#fff" fontFamily="Arial">№9 МЕКТЕП</text>
      {Array.from({ length: 3 }).map((_, r) =>
        Array.from({ length: 8 }).map((__, c) =>
          c === 3 || c === 4 ? null : (
            <rect key={`${r}${c}`} x={470 + c * 128} y={370 + r * 140} width="80" height="95" rx="6" fill={lights ? `rgba(255,214,102,${0.6 + 0.4 * Math.sin(f / 20 + r + c)})` : "#a8dadc"} stroke="#fff" strokeWidth="6" />
          ),
        ),
      )}
      <rect x="880" y="620" width="160" height="200" fill="#6b4226" />
      <path d="M880 620 Q960 560 1040 620" fill="#6b4226" />
      <g transform={`rotate(${bell} 960 370)`}>
        <path d="M935 375 Q935 425 925 440 L995 440 Q985 425 985 375 Q960 355 935 375 Z" fill="#e9c46a" />
        <circle cx="960" cy="446" r="8" fill="#b08900" />
      </g>
      <rect x="380" y="810" width="1160" height="22" fill="#9a8c98" />
      {tint ? <rect x="0" y="0" width="1920" height="1080" fill={tint} /> : null}
    </svg>
  );
};

const Leaves: React.FC<{ f: number; color?: string[]; n?: number }> = ({ f, color = ["#f4a261", "#e76f51", "#e9c46a"], n = 22 }) => (
  <svg width="1920" height="1080" style={{ position: "absolute" }}>
    {Array.from({ length: n }).map((_, i) => {
      const x = ((i * 337 + f * (1 + (i % 3) * 0.4)) % 2100) - 100 + Math.sin(f / 20 + i) * 30;
      const y = ((i * 191 + f * (2 + (i % 4) * 0.5)) % 1200) - 60;
      return <ellipse key={i} cx={x} cy={y} rx="12" ry="6" fill={color[i % color.length]} transform={`rotate(${f * 3 + i * 40} ${x} ${y})`} />;
    })}
  </svg>
);

const Trees: React.FC<{ colors?: string[] }> = ({ colors = ["#e9a03b", "#d1495b"] }) => (
  <svg width="1920" height="1080" style={{ position: "absolute" }}>
    {[120, 1660, 1790].map((x, i) => (
      <g key={x}>
        <rect x={x - 14} y="560" width="28" height="270" fill="#5c3d2e" />
        <circle cx={x} cy="520" r="110" fill={colors[i % colors.length]} />
        <circle cx={x - 60} cy="580" r="70" fill={colors[(i + 1) % colors.length]} />
      </g>
    ))}
  </svg>
);

const GateScene: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(#9ad1f5, #fdf0d5)" }} />
    <svg width="1920" height="1080" style={{ position: "absolute" }}>
      <circle cx="1700" cy="150" r="80" fill="#ffd166" />
      <path d="M0 830 L1920 830 L1920 1080 L0 1080 Z" fill="#c2a878" />
    </svg>
    <School f={f} />
    <Trees />
    {/* balloons */}
    <svg width="1920" height="1080" style={{ position: "absolute" }}>
      {[480, 560, 1380, 1450].map((x, i) => (
        <g key={x}>
          <line x1={x} y1={820} x2={x + Math.sin(f / 15 + i) * 10} y2={640} stroke="#555" strokeWidth="2" />
          <ellipse cx={x + Math.sin(f / 15 + i) * 10} cy={610} rx="28" ry="36" fill={["#e63946", "#ffffff", "#457b9d", "#ffb703"][i]} />
        </g>
      ))}
    </svg>
    <Leaves f={f} />
  </AbsoluteFill>
);

const QUOTE = "«Адамға барынша көп талап қой, сонымен бірге оны барынша көп құрметте»";
const ClassScene: React.FC<{ f: number; quoteStart: number; vertical?: boolean }> = ({ f, quoteStart, vertical }) => {
  const shown = Math.floor(interpolate(f, [quoteStart, quoteStart + 150], [0, QUOTE.length], clamp));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#f6e7cb" }} />
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        <rect x="0" y="830" width="1920" height="250" fill="#a47148" />
        <rect x="380" y="120" width="1160" height="520" rx="10" fill="#6b4226" />
        <rect x="400" y="140" width="1120" height="480" fill="#2d4a3e" />
        <rect x="1580" y="160" width="250" height="330" fill="#a8dadc" stroke="#fff" strokeWidth="10" />
        <line x1="1705" y1="160" x2="1705" y2="490" stroke="#fff" strokeWidth="8" />
        <rect x="90" y="170" width="260" height="140" fill="#fff" stroke="#6b4226" strokeWidth="8" />
        <text x="220" y="255" textAnchor="middle" fontSize="34" fill="#1d3557" fontWeight="800" fontFamily="Arial">ҚАЗАҚСТАН</text>
      </svg>
      <div style={{ position: "absolute", left: vertical ? 620 : 450, top: vertical ? 165 : 180, width: vertical ? 680 : 1020, color: "#f1faee", fontFamily: "'Comic Sans MS', 'Segoe Print', cursive", fontSize: vertical ? 46 : 58, lineHeight: 1.3, textAlign: "center" }}>
        {QUOTE.slice(0, shown)}
        {shown >= QUOTE.length ? <div style={{ fontSize: 46, marginTop: 24, color: "#ffd166", opacity: interpolate(f, [quoteStart + 150, quoteStart + 170], [0, 1], clamp) }}>— А.С. Макаренко</div> : null}
      </div>
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        {[560, 960, 1360].map((x) => (
          <g key={x}>
            <rect x={x - 150} y="760" width="300" height="30" fill="#c08552" />
            <rect x={x - 140} y="790" width="20" height="90" fill="#7f5539" />
            <rect x={x + 120} y="790" width="20" height="90" fill="#7f5539" />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

const StudyScene: React.FC<{ f: number }> = ({ f }) => {
  const dawn = interpolate(f, [60, 170], [0, 1], clamp);
  const b = blink(f, 5);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(rgb(${20 + dawn * 230},${25 + dawn * 150},${60 + dawn * 60}), rgb(${40 + dawn * 210},${40 + dawn * 170},${90 + dawn * 60}))` }} />
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        <rect x="1150" y="140" width="520" height="400" fill={`rgba(${30 + dawn * 220},${40 + dawn * 160},${90 + dawn * 70},1)`} stroke="#6b4226" strokeWidth="16" />
        <circle cx={1400} cy={interpolate(f, [0, 170], [260, 560])} r="55" fill={dawn > 0.5 ? "#ffb703" : "#f1faee"} />
        <line x1="1410" y1="140" x2="1410" y2="540" stroke="#6b4226" strokeWidth="10" />
        {/* lamp glow */}
        <defs><radialGradient id="glow"><stop offset="0" stopColor="#ffd166" stopOpacity="0.55" /><stop offset="1" stopColor="#ffd166" stopOpacity="0" /></radialGradient></defs>
        <circle cx="620" cy="560" r={300 + Math.sin(f / 8) * 8} fill="url(#glow)" opacity={1 - dawn * 0.7} />
        <rect x="300" y="700" width="900" height="40" fill="#8d5524" />
        <rect x="330" y="740" width="30" height="300" fill="#6f4518" />
        <rect x="1140" y="740" width="30" height="300" fill="#6f4518" />
        <path d="M560 700 L600 520 L640 700" stroke="#333" strokeWidth="10" fill="none" />
        <path d="M560 520 L660 520 L630 470 L590 470 Z" fill="#2a9d8f" />
        {/* book stack */}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={340 + (i % 2) * 10} y={660 - i * 34} width="180" height="32" rx="4" fill={["#e63946", "#457b9d", "#2a9d8f", "#f4a261", "#6d597a"][i]} />
        ))}
        {/* boy at desk */}
        <ellipse cx="860" cy="530" rx="70" ry="76" fill="#f0c9a6" />
        <path d="M790 525 Q786 450 860 452 Q934 450 930 525 Q915 485 860 488 Q805 485 790 525 Z" fill="#2a1a12" />
        <ellipse cx="835" cy="545" rx="8" ry={8 * b} fill="#20140c" />
        <ellipse cx="885" cy="545" rx="8" ry={8 * b} fill="#20140c" />
        <path d="M780 610 Q860 590 940 610 L960 700 L760 700 Z" fill="#f1faee" />
        <path d="M760 690 L960 690 L920 700 L800 700 Z" fill="#fff" />
        <g transform={`rotate(${Math.sin(f / 6) * 6} 940 680)`}>
          <line x1="940" y1="680" x2="980" y2="640" stroke="#264653" strokeWidth="6" />
        </g>
        <rect x="770" y="670" width="200" height="30" fill="#fefae0" stroke="#ccc" />
      </svg>
    </AbsoluteFill>
  );
};

const YearsScene: React.FC<{ f: number }> = ({ f }) => {
  const season = Math.floor(f / 45) % 4;
  const bgs = ["linear-gradient(#f6bd60,#f7ede2)", "linear-gradient(#a2d2ff,#ffffff)", "linear-gradient(#b7e4c7,#fefae0)", "linear-gradient(#8ecae6,#ffe5a0)"];
  const leafColors = [["#f4a261", "#e76f51"], ["#ffffff", "#e0fbfc"], ["#ffafcc", "#ffc8dd"], ["#90be6d", "#43aa8b"]];
  const tree = [["#e9a03b", "#d1495b"], ["#e9ecef", "#ced4da"], ["#ffc8dd", "#95d5b2"], ["#52b788", "#2d6a4f"]];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: bgs[season] }} />
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        <path d="M0 830 L1920 830 L1920 1080 L0 1080 Z" fill={season === 1 ? "#f8f9fa" : "#c2a878"} />
      </svg>
      <School f={500} />
      <Trees colors={tree[season]} />
      <Leaves f={f} color={leafColors[season]} n={season === 1 ? 60 : 26} />
      {/* graduation caps */}
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const t = f - 60 - i * 6;
          if (t < 0) return null;
          const x = 600 + i * 90 + Math.sin(i) * 60;
          const y = 820 - t * (9 - t * 0.04) - i * 5;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${t * 4 * (i % 2 ? 1 : -1)})`}>
              <path d="M-50 0 L0 -22 L50 0 L0 22 Z" fill="#1d3557" />
              <rect x="-24" y="8" width="48" height="22" fill="#1d3557" />
              <line x1="30" y1="0" x2="40" y2="35" stroke="#ffd166" strokeWidth="4" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const ReturnScene: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(#ff9e7d, #ffd6a5 60%, #fdf0d5)" }} />
    <svg width="1920" height="1080" style={{ position: "absolute" }}>
      <circle cx="1500" cy={330 + f * 0.05} r="120" fill="#ffd166" opacity="0.9" />
      <path d="M0 830 L1920 830 L1920 1080 L0 1080 Z" fill="#b5895b" />
    </svg>
    <School f={500} tint="rgba(255,140,80,0.18)" lights />
    <Trees colors={["#e9a03b", "#d1495b"]} />
    <Leaves f={f} n={12} />
  </AbsoluteFill>
);

/* ---------- overlays ---------- */
const Subtitle: React.FC<{ f: number; vertical?: boolean; high?: boolean }> = ({ f, vertical, high }) => {
  const l = speakingAt(f);
  if (!l) return null;
  const k = f - l.from;
  const op = interpolate(k, [0, 6, l.frames - 4, l.frames], [0, 1, 1, 0], clamp);
  const narr = l.who === "n";
  return (
    <div
      style={{
        position: "absolute",
        bottom: vertical ? (high ? 1380 : 360) : 36,
        left: vertical ? 50 : narr ? 260 : 560,
        right: vertical ? 50 : narr ? 260 : 560,
        opacity: op,
        background: "rgba(12,14,28,0.8)",
        borderRadius: 22,
        padding: "18px 30px",
        fontFamily: "Arial, sans-serif",
        color: "#fff",
        fontSize: vertical ? 50 : 38,
        lineHeight: 1.25,
        textAlign: "center",
        fontStyle: narr ? "italic" : "normal",
        borderTop: `6px solid ${COLOR[l.who]}`,
      }}
    >
      <span style={{ color: COLOR[l.who], fontWeight: 800 }}>{NAME[l.who]}: </span>
      {l.text}
    </div>
  );
};

const Title: React.FC<{ f: number; dur: number; text: string; sub: string; small?: string }> = ({ f, dur, text, sub, small }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14 } });
  const op = interpolate(f, [0, 10, dur - 20, dur], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: op, background: "radial-gradient(rgba(20,20,40,0.55), rgba(10,10,25,0.85))" }}>
      <div style={{ transform: `scale(${0.8 + 0.2 * s})`, textAlign: "center", fontFamily: "Arial, sans-serif", maxWidth: "92%" }}>
        <div style={{ fontSize: 130, fontWeight: 900, color: "#ffd166", letterSpacing: 6, textShadow: "0 10px 30px rgba(0,0,0,0.6)" }}>{text}</div>
        <div style={{ fontSize: 52, color: "#fff", marginTop: 18, fontWeight: 700, opacity: interpolate(f, [20, 40], [0, 1], clamp) }}>{sub}</div>
        {small ? <div style={{ fontSize: 34, color: "#ddd", marginTop: 18, opacity: interpolate(f, [40, 60], [0, 1], clamp) }}>{small}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

const Hearts: React.FC<{ f: number }> = ({ f }) => (
  <svg width="1920" height="1080" style={{ position: "absolute" }}>
    {Array.from({ length: 16 }).map((_, i) => {
      const t = f - i * 8;
      if (t < 0) return null;
      const x = 700 + ((i * 137) % 520) + Math.sin(t / 10 + i) * 20;
      const y = 700 - t * 2.2;
      const op = interpolate(t, [0, 20, 160, 220], [0, 0.9, 0.9, 0], clamp);
      return <path key={i} transform={`translate(${x} ${y}) scale(${1 + (i % 3) * 0.4})`} d="M0 8 C-14 -6 -24 6 0 24 C24 6 14 -6 0 8 Z" fill="#ff4d6d" opacity={op} />;
    })}
  </svg>
);

/* ---------- vertical camera ---------- */
const VS = 1.45; // scene scale in vertical mode
const SCENE_TOP = 180;
const manCenterAt = (g: number) => {
  const retFrom = TIMED[7].from - 10;
  const manX = interpolate(g - retFrom, [0, 80], [1950, 1180], clamp);
  const closer = interpolate(g, [TIMED[9].from, TIMED[9].from + 40], [0, 220], clamp);
  return manX - closer + 180;
};
const rawTarget = (g: number): number => {
  if (g < INTRO) return 960;
  const l = [...TIMED].reverse().find((x) => g >= x.from - 6) ?? TIMED[0];
  if (l.scene === "return") return (600 + Math.min(manCenterAt(g), 1500)) / 2;
  if (l.scene === "study") return 760;
  if (l.scene === "years") return 960;
  if (l.scene === "class" && l.idx === 4) return 960;
  if (l.who === "t") return l.scene === "class" ? 300 : 360;
  if (l.who === "b") return l.scene === "class" ? 1640 : 1580;
  return 960;
};
const rawScale = (g: number) => {
  if (g < INTRO) return VS;
  const l = [...TIMED].reverse().find((x) => g >= x.from - 6) ?? TIMED[0];
  return l.scene === "return" ? 1.06 : VS;
};
const SCENE_BOTTOM = SCENE_TOP + 1080 * VS;
const cam = (f: number) => {
  let sx = 0;
  let ss = 0;
  const N = 16;
  for (let i = 0; i < N; i++) {
    sx += rawTarget(Math.max(0, f - i));
    ss += rawScale(Math.max(0, f - i));
  }
  const scale = ss / N;
  const half = 540 / scale;
  return { x: Math.max(half, Math.min(1920 - half, sx / N)), scale };
};

/* ---------- main ---------- */
export const MakarenkoFilm: React.FC<{ vertical?: boolean }> = ({ vertical = false }) => {
  const f = useCurrentFrame();
  const scene = (n: SceneName) => SCENES.find((s) => s.name === n)!;
  const gate = scene("gate");
  const cls = scene("class");
  const ret = scene("return");
  const inRange = (s: { from: number; to: number }) => f >= s.from && f < s.to + XF;
  const quoteStart = TIMED[4].from - cls.from;

  // reunion choreography
  const rf = f - ret.from;
  const manX = interpolate(rf, [0, 80], [1950, 1180], clamp);
  const closer = interpolate(f, [TIMED[9].from, TIMED[9].from + 40], [0, 220], clamp);
  const offer = interpolate(f, [TIMED[9].from + 20, TIMED[9].from + 50], [0, 1], clamp);
  const heartsFrom = TIMED[10].from;
  const outroFrom = TOTAL - OUTRO;

  const COMPS: Record<SceneName, React.FC<{ f: number }>> = {
    gate: GateScene,
    class: ({ f: lf }) => <ClassScene f={lf} quoteStart={quoteStart} vertical={vertical} />,
    study: StudyScene,
    years: YearsScene,
    return: ReturnScene,
  };

  const stage = (
    <>
      {SCENES.map((sc) => {
        const C = COMPS[sc.name];
        const local = f - sc.from;
        const op = sc.from === 0 ? 1 : interpolate(local, [0, XF], [0, 1], clamp);
        const zoom = 1 + local * 0.00025;
        return (
          <Sequence key={sc.name} from={sc.from} durationInFrames={sc.to - sc.from + XF}>
            <AbsoluteFill style={{ opacity: op, transform: `scale(${zoom})` }}>
              <C f={local} />
              {sc.name === "gate" && inRange(gate) ? (
                <>
                  <Teacher f={f} x={180} y={400} who="t" />
                  <Boy f={f} x={1440} y={590} scared={f < TIMED[2].from + 60} />
                </>
              ) : null}
              {sc.name === "class" ? (
                <>
                  <Teacher f={f} x={120} y={400} who="t" armUp={f >= TIMED[4].from ? 50 : 0} />
                  <Boy f={f} x={1500} y={590} />
                </>
              ) : null}
              {sc.name === "return" ? (
                <>
                  <Teacher f={f} x={420} y={400} who="o" old armUp={f > TIMED[8].from ? 25 : 0} />
                  <Man f={rf} x={manX - closer} y={380} offer={offer} />
                  {f >= heartsFrom ? <Hearts f={f - heartsFrom} /> : null}
                </>
              ) : null}
            </AbsoluteFill>
          </Sequence>
        );
      })}

      {/* film vignette */}
      {vertical ? null : <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)", pointerEvents: "none" }} />}
    </>
  );

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {vertical ? (
        <>
          <AbsoluteFill style={{ background: "linear-gradient(#1b1035, #3a1d3f 50%, #1b1035)" }} />
          <AbsoluteFill style={{ background: "linear-gradient(#ff7f6b, #ff9e7d 80%)", opacity: interpolate(cam(f).scale, [1.06, 1.45], [1, 0], clamp) }} />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: SCENE_BOTTOM - 1080 * cam(f).scale,
              width: 1920,
              height: 1080,
              overflow: "hidden",
              transformOrigin: "0 0",
              transform: `translateX(${540 - cam(f).x * cam(f).scale}px) scale(${cam(f).scale})`,
            }}
          >
            {stage}
          </div>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: SCENE_TOP, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", fontFamily: "Arial", background: "linear-gradient(#120a24, #1b1035)" }}>
            <div style={{ fontSize: 58, fontWeight: 900, color: "#ffd166", letterSpacing: 3 }}>ҰСТАЗ ЖҮРЕГІ</div>
            <div style={{ fontSize: 32, color: "#fff", opacity: 0.85 }}>Құлсары · №9 мектеп</div>
          </div>
          <div style={{ position: "absolute", top: SCENE_BOTTOM - 8, left: 0, right: 0, bottom: 0, background: "linear-gradient(#1b1035, #120a24)" }} />
        </>
      ) : (
        stage
      )}

      {/* "years later" card */}
      <Sequence from={TIMED[7].from - 40} durationInFrames={60}>
        <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: vertical ? 280 : 80 }}>
          <div style={{ fontFamily: "Arial", fontSize: 64, fontWeight: 900, color: "#fff", textShadow: "0 6px 20px rgba(0,0,0,0.7)" }}>
            20 жылдан соң...
          </div>
        </AbsoluteFill>
      </Sequence>

      <Subtitle f={f} vertical={vertical} high={vertical && cam(f).scale < 1.2} />

      <Sequence durationInFrames={INTRO}>
        <Title f={f} dur={INTRO} text="ҰСТАЗ ЖҮРЕГІ" sub="Құлсары қаласы · №9 мектеп" />
      </Sequence>
      <Sequence from={outroFrom} durationInFrames={OUTRO}>
        <Title f={f - outroFrom} dur={OUTRO + 40} text="РАХМЕТ, ҰСТАЗДАР!" sub="Құлсары қаласы, №9 мектеп" small="(бұрынғы А.С. Макаренко атындағы мектеп)" />
      </Sequence>

      <Audio src={staticFile("mak/music.wav")} volume={(fr) => (speakingAt(fr) ? 0.16 : 0.4)} />
      {TIMED.map((l) => (
        <Sequence key={l.file} from={l.from} durationInFrames={l.frames + 2}>
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
