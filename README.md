# Dir.Zayne — Zayne Editz & Visuals Portfolio

Built with **React**, **Vite**, **TypeScript**, **React Router**, **Tailwind CSS**, and **shadcn/ui**.

## Getting Started

```bash
pnpm dev
```

Open the local URL printed in the terminal (by default `http://localhost:5173`).

## Adding Real Videos / Motion Reels

Every project in `src/data/projects.ts` (and `SHOWREEL` in `src/data/hero.ts`) already runs an interactive live motion preview out of the box. To attach a real video clip or embed to any project:

1. Place `.mp4` / `.webm` files in `public/videos/` and set `videoUrl: "/videos/your-clip.mp4"`, **or**
2. Set `videoUrl` to a YouTube/Vimeo embed URL (e.g. `https://www.youtube.com/embed/VIDEO_ID`).

## Connecting Real Email Contact

Copy `.env.example` to `.env` and set your form endpoint:

```env
VITE_CONTACT_ENDPOINT=https://formspree.io/f/your-form-id
```

Or for Web3Forms:

```env
VITE_CONTACT_ENDPOINT=https://api.web3forms.com/submit
VITE_WEB3FORMS_KEY=your-access-key
```

Without an endpoint configured, visitors can still submit the form locally or click **Email App** to open a pre-filled draft to `hello@zayneeditz.com`.
