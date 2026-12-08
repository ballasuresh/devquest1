# DevQuest AI · LLM Lab

A browser course on how large language models (LLMs) work, with hands-on LLM Lab practice. Help **Lyra**, a brand-new chatbot, learn about prompts, tokens, temperature and context windows.

## What you get

- Student register / sign-in (PBKDF2 + IndexedDB, stored only on this device)
- **Module 1: Prompt Basics** (`Token Detective` mission). Covers tokens, prompts, temperature, top_k, max_tokens and the context window, tuned as live model settings
- **Module 2: Token Counters** (`Token Budget` mission). Tracks token usage, API calls and cost with `+=` running totals
- Diagnostic → adaptive path (Guided / Supported / Independent) → reassessment
- Neural-network canvas that lights up as tokens are added, plus a lab console for model settings and an XP trail
- Light / Dark / System theme

## Run locally

```bash
cd devquest1
npx --yes serve .
```

Open the printed `localhost` URL. Profiles need `http://localhost` (or HTTPS) for `crypto.subtle`.

## Deploy

Upload this folder to Vercel or any static host. No backend required.

## Files

| File | Role |
|------|------|
| `index.html` | App shell |
| `theme.css` | Theme and layout |
| `course.js` | Modules, LLM quizzes, IndexedDB profiles |
| `game.js` | Mission stages, network canvas, LLM lab console |
| `student.js` | Auth, dashboard, routing |
| `assets/scene0.jpg` … `scene5.jpg` | Cinematic LLM Lab art |
