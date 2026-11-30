import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./com.json";

type Line = { user: string; text: string; file: string; dur: number };
const LINES = data as Line[];
const FPS = 30;
const GAP = 10;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// text shown on screen (with emoji); spoken text stays emoji-free
const DISPLAY = [
  "",
  "Құлсарым, мықтысыңдар! Сендермен мақтанамын! 🔥❤️",
  "Жылыойдың жүрегі — Құлсары! 💛",
  "Мұнайшылар қаласы — еңбекқор халық! 💪🛢️",
  "Жем өзенінің бойы — ең әдемі жер! 🌅",
  "Қайда жүрсем де, Құлсарымды сағынамын 🥹",
  "Туған жерім — тұғырым! Алға, Құлсары! 🇰🇿",
];
const LIKES = [0, 1248, 873, 1530, 642, 2105, 3377];
const AVATAR = ["", "#e63946", "#2a9d8f", "#f4a261", "#457b9d", "#9b5de5", "#00a6fb"];

const TIMED = (() => {
  let t = 15;
  return LINES.map((l, i) => {
    const frames = Math.ceil(l.dur * FPS);
    const item = { ...l, from: t, frames, idx: i };
    t += frames + GAP + (i === 0 ? 10 : 0);
    return item;
  });
})();
const END = TIMED[TIMED.length - 1];
const TOTAL = END.from + END.frames + 60;

export const CommentsComposition = () => (
  <Composition id="KulsaryComments" component={CommentsFilm} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);

const Skyline: React.FC<{ f: number }> = ({ f }) => (
  <svg width="1080" height="1920" style={{ position: "absolute" }}>
    <circle cx="540" cy="1420" r="230" fill="#ffd166" opacity="0.85" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const h = 160 + ((i * 71) % 200);
      return (
        <g key={i}>
          <rect x={i * 140} y={1650 - h} width="120" height={h} fill="#2b1846" />
          {[0, 1, 2].map((r) => (
            <rect key={r} x={i * 140 + 25} y={1680 - h + r * 55} width="22" height="26" fill="#ffd166" opacity={0.5 + 0.5 * Math.sin(f / 12 + i + r)} />
          ))}
        </g>
      );
    })}
    {[150, 820].map((x, i) => (
      <g key={x} transform={`translate(${x} 1560)`}>
        <path d="M0 90 L18 0 L36 90 Z" fill="#1a0f2e" />
        <g transform={`rotate(${Math.sin(f / 10 + i * 2) * 14} 18 0)`}>
          <rect x="-80" y="-10" width="200" height="18" rx="5" fill="#1a0f2e" />
          <path d="M120 -16 Q150 0 120 18 Z" fill="#1a0f2e" />
        </g>
      </g>
    ))}
    <rect x="0" y="1648" width="1080" height="272" fill="#1a0f2e" />
  </svg>
);

const FloatingHearts: React.FC<{ f: number }> = ({ f }) => (
  <svg width="1080" height="1920" style={{ position: "absolute" }}>
    {Array.from({ length: 18 }).map((_, i) => {
      const y = 1900 - ((f * (2 + (i % 3)) + i * 140) % 2100);
      const x = (i * 173) % 1080 + Math.sin(f / 15 + i) * 25;
      return <path key={i} transform={`translate(${x} ${y}) scale(${1 + (i % 3) * 0.6})`} d="M0 8 C-14 -6 -24 6 0 24 C24 6 14 -6 0 8 Z" fill={i % 2 ? "#ff4d6d" : "#ffd166"} opacity="0.35" />;
    })}
  </svg>
);

const Card: React.FC<{ i: number; f: number; slot: number }> = ({ i, f, slot }) => {
  const { fps } = useVideoConfig();
  const l = TIMED[i];
  const k = f - l.from;
  const s = spring({ frame: k, fps, config: { damping: 13 } });
  const y = 1240 - slot * 225 + (1 - s) * 400;
  const likes = Math.floor(interpolate(k, [0, 60], [Math.floor(LIKES[i] * 0.7), LIKES[i]], clamp));
  const pop = spring({ frame: k - 20, fps, config: { damping: 6 } });
  const speaking = k >= 0 && k < l.frames;
  const op = interpolate(slot, [3, 4], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
        top: y,
        opacity: op * s,
        background: "rgba(255,255,255,0.96)",
        borderRadius: 34,
        padding: "24px 28px",
        display: "flex",
        gap: 22,
        alignItems: "flex-start",
        boxShadow: speaking ? "0 0 0 6px #ffd166, 0 20px 40px rgba(0,0,0,0.35)" : "0 14px 30px rgba(0,0,0,0.3)",
        transform: `scale(${speaking ? 1.03 : 1})`,
        fontFamily: "Arial, 'Noto Color Emoji', sans-serif",
      }}
    >
      <div style={{ width: 86, height: 86, borderRadius: 43, background: AVATAR[i], flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 44, fontWeight: 900 }}>
        {l.user[0].toUpperCase()}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 30, color: "#666", fontWeight: 700 }}>@{l.user} · қазір</div>
        <div style={{ fontSize: 42, color: "#111", fontWeight: 700, lineHeight: 1.2, marginTop: 6 }}>{DISPLAY[i]}</div>
      </div>
      <div style={{ textAlign: "center", flexShrink: 0, width: 90 }}>
        <div style={{ fontSize: 50, transform: `scale(${0.6 + 0.4 * pop})`, color: "#ff2d55" }}>♥</div>
        <div style={{ fontSize: 26, color: "#444", fontWeight: 700 }}>{likes.toLocaleString("ru-RU")}</div>
      </div>
    </div>
  );
};

export const CommentsFilm: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleS = spring({ frame: f, fps, config: { damping: 8 } });
  const pulse = 1 + Math.sin(f / 6) * 0.025;
  const shown = TIMED.filter((l) => l.idx >= 1 && l.idx <= 6 && f >= l.from);
  const endFrom = END.from;
  const endS = spring({ frame: f - endFrom, fps, config: { damping: 9 } });
  const hue = interpolate(f, [0, TOTAL], [0, 40]);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(hsl(${265 + hue},60%,22%), hsl(${330 + hue},70%,45%) 60%, #ff9e7d)` }}>
      <FloatingHearts f={f} />
      <Skyline f={f} />

      {/* title */}
      <div style={{ position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", fontFamily: "Arial", transform: `scale(${titleS * pulse})`, opacity: interpolate(f, [endFrom - 10, endFrom], [1, 0], clamp) }}>
        <div style={{ fontSize: 96, fontWeight: 900, color: "#ffd166", lineHeight: 1.05, textShadow: "0 8px 0 #9b2226, 0 16px 30px rgba(0,0,0,0.5)" }}>
          ҚҰЛСАРЫМ,
          <br />
          МЫҚТЫСЫҢДАР!
        </div>
        <div style={{ marginTop: 26, display: "inline-block", background: "#00a6fb", color: "#fff", fontSize: 38, fontWeight: 800, padding: "10px 30px", borderRadius: 40, opacity: interpolate(f, [15, 30], [0, 1], clamp) }}>
          💬 Жерлестердің пікірлері
        </div>
      </div>

      {/* comment feed */}
      {f < endFrom
        ? shown.map((l, j) => <Card key={l.idx} i={l.idx} f={f} slot={shown.length - 1 - j} />)
        : null}

      {/* finale */}
      {f >= endFrom ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", fontFamily: "Arial, 'Noto Color Emoji'" }}>
          <div style={{ transform: `scale(${endS})`, textAlign: "center", marginTop: -200 }}>
            <div style={{ fontSize: 120, fontWeight: 900, color: "#fff", textShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>АЛҒА,</div>
            <div style={{ fontSize: 140, fontWeight: 900, color: "#ffd166", textShadow: "0 10px 0 #9b2226, 0 18px 30px rgba(0,0,0,0.5)" }}>ҚҰЛСАРЫ!</div>
            <div style={{ marginTop: 50, fontSize: 52, color: "#fff", fontWeight: 800, background: "rgba(0,0,0,0.35)", padding: "18px 36px", borderRadius: 40 }}>
              Сен де пікіріңді жаз!
            </div>
            <div style={{ fontSize: 110, marginTop: 20, transform: `translateY(${Math.abs(Math.sin(f / 6)) * 30}px)` }}>👇</div>
          </div>
        </AbsoluteFill>
      ) : null}

      <Audio src={staticFile("com/music.wav")} volume={(fr) => (TIMED.some((l) => fr >= l.from && fr < l.from + l.frames) ? 0.18 : 0.45)} />
      {TIMED.map((l) => (
        <Sequence key={l.file} from={l.from} durationInFrames={l.frames + 2}>
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
