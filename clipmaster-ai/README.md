# ClipMaster AI — MVP interface

AI video editing platform for YouTube, TikTok and Instagram creators. **This is a UI-only MVP.**

## Run

```bash
cd clipmaster-ai
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint       # TypeScript check
```

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, lucide-react icons.

## What works vs. what is demo

| Area | Status |
|---|---|
| Landing page (hero, features, pricing toggle, footer, mobile menu) | Works |
| Upload: drag-and-drop / browse, MP4 · MOV · WEBM + 2 GB validation, reads duration, local preview | Works **in the browser only** — the file is never sent anywhere and isn't kept after reload |
| Projects: search, platform filter, rename, delete | Works (localStorage) |
| Editor: playhead, split, select, delete, reset, cut summary, mark as ready | Works on a local cut list; **no rendering/export** |
| AI Shorts: format, subtitle style, clip count, max length, layout preview | Works as configuration |
| AI Shorts "Generate" | Adds a job to a local **demo queue** marked "not processed". No AI runs. |
| Settings: profile, defaults, toggles, reset demo data | Works (localStorage) |

No API keys, database, authentication or paid services are used.

## Structure

```
app/                     routes (landing + /dashboard/*)
components/ui/           Button, Card, Badge, Logo, DemoNotice
components/landing/      Navbar, Hero, Features, Pricing, Footer
components/dashboard/    Sidebar, Topbar, VideoUploader, ShortsGenerator, Editor, Timeline, ...
lib/                     types, demo data, localStorage store (React context), utils
```

## Next steps for real processing

1. Storage for uploads (e.g. S3/R2 presigned URLs) instead of browser object URLs.
2. A backend job queue + worker (FFmpeg) for cutting, reframing and subtitle burn-in.
3. Speech-to-text for captions and a highlight-detection step for Shorts.
4. Auth + database to replace localStorage.
