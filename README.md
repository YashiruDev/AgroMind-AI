# AgroMind AI

A multilingual (Sinhala / Tamil / English) smart-farming assistant for Sri Lankan farmers. Farmers describe a crop problem and receive a short, practical, mobile-card-style diagnosis with step-by-step, organic-first recommendations.

> **Project type:** personal development project (AI-assisted prototype). Not a production deployment.

## Features

- Chat interface that returns structured "AgroMind Card" responses (problem, status, analysis, recommended steps).
- Language selection with simple-language response rules per language.
- Server-side Gemini integration: the API key never reaches the browser.
- React 19 + Vite front end served by an Express (TypeScript) server.

## Architecture

```
Browser (React + Tailwind)  --POST-->  Express server (server.ts)  -->  Gemini API
        src/App.tsx                    holds GEMINI_API_KEY (env)
```

| Path | Purpose |
|------|---------|
| `server.ts` | Express API, system prompt, structured-output schema, Vite dev middleware |
| `src/App.tsx` | Chat UI and card rendering |
| `src/types.ts` | Shared TypeScript types for cards and messages |

## Getting started

Requirements: Node.js 20+ and a Gemini API key.

```bash
npm install
cp .env.example .env.local   # then set GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

| Command | Description |
|---------|-------------|
| `npm run dev` | Start server with Vite middleware |
| `npm run lint` | Type-check (`tsc --noEmit`) |
| `npm run build` | Build client and bundle server into `dist/` |
| `npm start` | Run the production bundle |

## Security

The API key is read from `GEMINI_API_KEY` on the server only. See [SECURITY.md](SECURITY.md).

## Limitations / roadmap

- No automated tests yet; CI runs type-check and build.
- No authentication or rate limiting on the API route.
- Advice is AI-generated and should not replace local agricultural-officer guidance.

## License

MIT - see [LICENSE](LICENSE).
