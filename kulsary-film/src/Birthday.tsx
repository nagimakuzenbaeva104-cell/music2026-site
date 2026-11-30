import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./bday.json";

type Line = { who: "m" | "w"; text: string; file: string; dur: number };
const LINES = data as Line[];
const FPS = 30;
const INTRO = 75;
const GAP = 14;
const FINALE = 7 * FPS;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const TIMED = (() => {
  let t = INTRO;
  return LINES.map((l) => {
    const frames = Math.ceil(l.dur * FPS);
    const it = { ...l, from: t, frames };
    t += frames + GAP;
    return it;
  });
})();
const BLOW = TIMED[TIMED.length - 1].from + TIMED[TIMED.length - 1].frames + 6;
const TOTAL = BLOW + FINALE;

export const BirthdayComposition = () => (
  <Composition id="BauyrzhanBirthday" component={BirthdayFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);

const speaking = (f: number) => TIMED.find((l) => f >= l.from && f < l.from + l.frames);
const mouth = (f: number, who: "m" | "w") => {
  const l = speaking(f);
  if (!l || l.who !== who) return 0;
  const k = f - l.from;
  return (Math.abs(Math.sin(k * 0.8)) * 0.7 + Math.abs(Math.sin(k * 0.33 + 1)) * 0.3) * Math.max(0, Math.min(1, k / 4, (l.frames - k) / 4));
};

const PartyHat: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-40 0 L0 -110 L40 0 Z" fill={c} />
    <path d="M-28 -30 L28 -30 M-16 -62 L16 -62" stroke="#fff" strokeWidth="8" />
    <circle cx="0" cy="-112" r="14" fill="#ffd166" />
  </g>
);

const Friend: React.FC<{ f: number; who: "m" | "w"; x: number; y: number }> = ({ f, who, x, y }) => {
  const m = mouth(f, who);
  const hop = Math.abs(Math.sin(f / 9 + (who === "w" ? 1 : 0))) * 14;
  const blink = (f + (who === "w" ? 40 : 0)) % 100 < 4 ? 0.1 : 1;
  const wave = Math.sin(f / 5) * (m > 0 ? 25 : 10);
  const body = who === "m" ? "#2a9d8f" : "#e76f51";
  const hair = who === "m" ? "#1b120c" : "#2a1a12";
  return (
    <svg width="360" height="620" viewBox="0 0 360 620" style={{ position: "absolute", left: x, top: y }}>
      <g transform={`translate(0 ${-hop})`}>
        <rect x="130" y="470" width="36" height="120" rx="10" fill="#264653" />
        <rect x="194" y="470" width="36" height="120" rx="10" fill="#264653" />
        <path d={who === "m" ? "M100 280 Q180 250 260 280 L265 480 L95 480 Z" : "M105 280 Q180 250 255 280 L300 500 Q180 520 60 500 Z"} fill={body} />
        <g transform={`rotate(${-30 - wave} 105 295)`}>
          <path d="M105 295 Q60 360 75 420" stroke={body} strokeWidth="38" fill="none" strokeLinecap="round" />
          <circle cx="75" cy="428" r="18" fill="#f0c9a6" />
        </g>
        <g transform={`rotate(${30 + wave} 255 295)`}>
          <path d="M255 295 Q300 360 285 420" stroke={body} strokeWidth="38" fill="none" strokeLinecap="round" />
          <circle cx="285" cy="428" r="18" fill="#f0c9a6" />
        </g>
        <ellipse cx="180" cy="175" rx="78" ry="86" fill="#f0c9a6" />
        {who === "w" ? (
          <>
            <path d="M100 170 Q95 85 180 82 Q265 85 260 170 Q250 120 180 118 Q110 120 100 170 Z" fill={hair} />
            <path d="M100 170 Q85 260 110 300 M260 170 Q275 260 250 300" stroke={hair} strokeWidth="26" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <path d="M104 160 Q100 88 180 86 Q260 88 256 160 Q240 115 180 118 Q120 115 104 160 Z" fill={hair} />
        )}
        <ellipse cx="150" cy="172" rx="9" ry={11 * blink} fill="#20140c" />
        <ellipse cx="210" cy="172" rx="9" ry={11 * blink} fill="#20140c" />
        <ellipse cx="128" cy="205" rx="13" ry="8" fill="#f4a3a3" opacity="0.7" />
        <ellipse cx="232" cy="205" rx="13" ry="8" fill="#f4a3a3" opacity="0.7" />
        {m > 0.05 ? (
          <ellipse cx="180" cy={222 + m * 4} rx="16" ry={3 + m * 13} fill="#8e2b2b" />
        ) : (
          <path d="M155 215 Q180 240 205 215" stroke="#8e2b2b" strokeWidth="6" fill="none" strokeLinecap="round" />
        )}
        <PartyHat x={who === "m" ? 200 : 160} y={100} c={who === "m" ? "#9b5de5" : "#00bbf9"} />
      </g>
    </svg>
  );
};

const Cake: React.FC<{ f: number }> = ({ f }) => {
  const out = f >= BLOW;
  const smoke = f - BLOW;
  return (
    <svg width="1080" height="1920" style={{ position: "absolute" }}>
      <ellipse cx="540" cy="1390" rx="300" ry="40" fill="#e0e0e0" />
      <rect x="290" y="1230" width="500" height="160" rx="20" fill="#f6bd60" />
      <path d="M290 1250 Q330 1300 370 1250 Q410 1300 450 1250 Q490 1300 530 1250 Q570 1300 610 1250 Q650 1300 690 1250 Q730 1300 770 1250 L790 1240 L790 1230 L290 1230 Z" fill="#fff" />
      <rect x="350" y="1110" width="380" height="130" rx="18" fill="#f28482" />
      <path d="M350 1125 Q385 1165 420 1125 Q455 1165 490 1125 Q525 1165 560 1125 Q595 1165 630 1125 Q665 1165 700 1125 L730 1115 L730 1110 L350 1110 Z" fill="#fff" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={380 + i * 80} cy={1300} r="12" fill={["#e63946", "#2a9d8f", "#9b5de5", "#00bbf9", "#e63946"][i]} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 410 + i * 65;
        return (
          <g key={i}>
            <rect x={x - 9} y="1030" width="18" height="80" rx="4" fill={["#00bbf9", "#fee440", "#f15bb5", "#00f5d4", "#9b5de5"][i]} />
            {!out ? (
              <>
                <ellipse cx={x + Math.sin(f / 3 + i) * 3} cy={1008} rx="16" ry={26 + Math.sin(f / 2 + i) * 4} fill="#ffb703" opacity="0.5" />
                <ellipse cx={x + Math.sin(f / 3 + i) * 2} cy={1012} rx="8" ry="18" fill="#ffd60a" />
              </>
            ) : (
              <path d={`M${x} 1020 q${10 + i} ${-30 - smoke} ${-5} ${-60 - smoke * 2}`} stroke="#bbb" strokeWidth="5" fill="none" opacity={interpolate(smoke, [0, 50], [0.8, 0], clamp)} />
            )}
          </g>
        );
      })}
    </svg>
  );
};

const Balloons: React.FC<{ f: number }> = ({ f }) => (
  <svg width="1080" height="1920" style={{ position: "absolute" }}>
    {Array.from({ length: 12 }).map((_, i) => {
      const x = (i * 97 + 40) % 1080 + Math.sin(f / 20 + i) * 30;
      const y = 2050 - ((f * (2.2 + (i % 3) * 0.6) + i * 230) % 2400);
      const c = ["#e63946", "#ffd166", "#00bbf9", "#9b5de5", "#06d6a0", "#f15bb5"][i % 6];
      return (
        <g key={i} opacity="0.85">
          <path d={`M${x} ${y + 60} q10 40 -5 90`} stroke="#ddd" strokeWidth="2" fill="none" />
          <ellipse cx={x} cy={y} rx="45" ry="58" fill={c} />
          <ellipse cx={x - 14} cy={y - 20} rx="10" ry="16" fill="#fff" opacity="0.4" />
        </g>
      );
    })}
  </svg>
);

const Bunting: React.FC<{ f: number }> = ({ f }) => (
  <svg width="1080" height="1920" style={{ position: "absolute" }}>
    <path d="M0 40 Q540 170 1080 40" stroke="#fff" strokeWidth="4" fill="none" />
    {Array.from({ length: 14 }).map((_, i) => {
      const t = (i + 0.5) / 14;
      const x = t * 1080;
      const y = 40 + 4 * 130 * t * (1 - t) * 0.5 * 2;
      return <path key={i} transform={`rotate(${Math.sin(f / 10 + i) * 6} ${x} ${y})`} d={`M${x - 30} ${y} L${x + 30} ${y} L${x} ${y + 60} Z`} fill={["#e63946", "#ffd166", "#00bbf9", "#06d6a0"][i % 4]} />;
    })}
  </svg>
);

const Confetti: React.FC<{ f: number; n?: number }> = ({ f, n = 90 }) => (
  <svg width="1080" height="1920" style={{ position: "absolute" }}>
    {Array.from({ length: n }).map((_, i) => {
      const x = ((i * 113) % 1080) + Math.sin(f / 8 + i) * 40;
      const y = -40 + f * (8 + (i % 5) * 2) - ((i * 37) % 600);
      return <rect key={i} x={x} y={y} width="16" height="26" fill={["#e63946", "#ffd166", "#00bbf9", "#9b5de5", "#06d6a0", "#f15bb5"][i % 6]} transform={`rotate(${f * 9 + i * 30} ${x} ${y})`} />;
    })}
  </svg>
);

const Fireworks: React.FC<{ f: number }> = ({ f }) => (
  <svg width="1080" height="1920" style={{ position: "absolute" }}>
    {[
      [250, 420, 0, "#ffd166"],
      [820, 360, 12, "#f15bb5"],
      [540, 250, 24, "#00bbf9"],
      [200, 700, 40, "#06d6a0"],
      [880, 650, 52, "#ffd166"],
    ].map(([cx, cy, d, c], k) => {
      const t = f - (d as number);
      if (t < 0) return null;
      const r = interpolate(t, [0, 30], [0, 170], clamp);
      const op = interpolate(t, [0, 10, 45, 70], [0, 1, 1, 0], clamp);
      return (
        <g key={k} opacity={op}>
          {Array.from({ length: 16 }).map((_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return <line key={i} x1={(cx as number) + Math.cos(a) * r * 0.5} y1={(cy as number) + Math.sin(a) * r * 0.5} x2={(cx as number) + Math.cos(a) * r} y2={(cy as number) + Math.sin(a) * r + t * 0.6} stroke={c as string} strokeWidth="7" strokeLinecap="round" />;
          })}
        </g>
      );
    })}
  </svg>
);

export const BirthdayFilm: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nameS = spring({ frame: f - 10, fps, config: { damping: 9 } });
  const l = speaking(f);
  const subOp = l ? interpolate(f - l.from, [0, 6, l.frames - 4, l.frames], [0, 1, 1, 0], clamp) : 0;
  const finS = spring({ frame: f - BLOW - 8, fps, config: { damping: 8 } });
  const glow = 0.5 + 0.5 * Math.sin(f / 8);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, #5a189a, #240046 70%, #10002b)" }}>
      {/* sparkles */}
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        {Array.from({ length: 50 }).map((_, i) => (
          <circle key={i} cx={(i * 211) % 1080} cy={(i * 389) % 1920} r={2 + (i % 3)} fill="#fff" opacity={0.2 + 0.6 * Math.abs(Math.sin(f / 15 + i))} />
        ))}
      </svg>
      <Balloons f={f} />
      <Bunting f={f} />

      {/* name block */}
      <div style={{ position: "absolute", top: 230, left: 40, right: 40, textAlign: "center", fontFamily: "Arial, sans-serif", transform: `scale(${nameS})` }}>
        <div style={{ fontSize: 64, fontWeight: 800, color: "#fff", letterSpacing: 2 }}>Туған күніңізбен,</div>
        <div style={{ fontSize: 104, fontWeight: 900, color: "#ffd166", lineHeight: 1.05, marginTop: 10, textShadow: `0 0 ${20 + glow * 30}px rgba(255,209,102,0.7), 0 8px 0 #9d0208` }}>
          БАУЫРЖАН
          <br />
          МҰРАТҰЛЫ!
        </div>
        <div style={{ fontSize: 44, color: "#e0c3fc", marginTop: 16, fontWeight: 700, letterSpacing: 6 }}>БИРМАГАМБЕТОВ</div>
      </div>

      <Cake f={f} />
      <Friend f={f} who="m" x={-30} y={1080} />
      <Friend f={f} who="w" x={750} y={1080} />

      {/* subtitle */}
      {l ? (
        <div style={{ position: "absolute", top: 760, left: 60, right: 60, opacity: subOp, background: "rgba(255,255,255,0.95)", borderRadius: 36, padding: "26px 34px", fontFamily: "Arial", fontSize: 48, fontWeight: 700, color: "#240046", textAlign: "center", lineHeight: 1.25, boxShadow: "0 16px 40px rgba(0,0,0,0.4)" }}>
          {l.text}
        </div>
      ) : null}

      {/* finale */}
      {f >= BLOW ? (
        <>
          <Fireworks f={f - BLOW} />
          <Confetti f={f - BLOW} />
          <div style={{ position: "absolute", top: 760, left: 0, right: 0, textAlign: "center", fontFamily: "Arial", transform: `scale(${finS})` }}>
            <div style={{ fontSize: 120, fontWeight: 900, color: "#fff", textShadow: "0 0 30px #f15bb5, 0 8px 0 #7209b7" }}>ҚҰТТЫ</div>
            <div style={{ fontSize: 120, fontWeight: 900, color: "#ffd166", textShadow: "0 0 30px #ffd166, 0 8px 0 #9d0208" }}>БОЛСЫН!</div>
          </div>
        </>
      ) : null}

      <Audio src={staticFile("bday/music.wav")} volume={(fr) => (speaking(fr) ? 0.2 : 0.55)} />
      {TIMED.map((t) => (
        <Sequence key={t.file} from={t.from} durationInFrames={t.frames + 2}>
          <Audio src={staticFile(t.file)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
