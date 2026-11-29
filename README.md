# CloudPath — AWS Training

A static AWS training site (no build step) with two tracks:

- **Basic** (Cloud Practitioner level) — 8 lessons
- **Advanced** (Solutions Architect Associate level) — 9 lessons

Each lesson has an embedded YouTube video (some have two), written notes with tables, diagrams and CLI examples, and a 3-question quiz. Features: progress tracking (saved in the browser), search across all lessons (press `/`), and a dark-mode toggle.

## Run locally

YouTube embeds need the page served over http (opening `index.html` straight from disk can break the player):

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Project layout

```
index.html            page shell (header, footer)
css/styles.css        all styles, light/dark tokens
js/data-basic.js      Basic track lessons, videos, quizzes
js/data-advanced.js   Advanced track lessons, videos, quizzes
js/app.js             router, rendering, quiz, progress, search, theme
```

## Editing content

Lessons are plain objects in `js/data-*.js`:

```js
{
  id: "b9",                       // unique; "b" = basic, "a" = advanced
  title: "…", summary: "…", minutes: 20,
  videos: [{ id: "YOUTUBE_ID", title: "…", channel: "…" }],
  content: `<h2>…</h2><p>…</p>`,  // HTML
  quiz: [{ q: "…", options: ["…", "…"], answer: 0, explain: "…" }]
}
```

Add an object to a track's `lessons` array and it shows up in navigation, search and progress automatically. To swap a video, change its YouTube `id`.

## Deploy

Any static host works: S3 + CloudFront, GitHub Pages, Netlify, Cloudflare Pages. Upload the folder as is.
