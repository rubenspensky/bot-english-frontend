# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Vite dev server (port 5173), proxies API to localhost:3000
npm run build      # TypeScript check + Vite production build
npm run lint       # ESLint
npm run preview    # Preview production build
npx tsc --noEmit   # Type-check only (strict mode, no unused vars/params)
```

There are no tests configured in this project.

## Architecture

React 19 + TypeScript SPA for an English interview coaching app. The backend lives at `/home/dragon/Projects/bot-english` (Fastify + OpenAI).

### API Layer (`src/api/`)
- `client.ts` — fetch wrapper with `get<T>()`, `post<T>()`, `postForBlob()` and `ApiRequestError` (carries HTTP status)
- `sessions.ts` — CRUD for interview sessions
- `tts.ts` — text-to-speech endpoint

All API paths are relative — Vite proxies `/sessions`, `/health`, `/tts` to `http://localhost:3000` in dev. Production uses `VITE_API_BASE_URL`.

### Pages & Routing (`src/pages/`)
- `/` → `StartSessionPage` — create session form
- `/interview/:sessionId` → `InterviewPage` — question loop with voice/text input and TTS
- `/result/:sessionId` → `ResultPage` — final feedback display

`App.tsx` wraps everything in `QueryClientProvider` (TanStack React Query) and `BrowserRouter`. A `SessionResumer` component auto-navigates to an in-progress session from localStorage on reload.

### Features (`src/features/session/`)
Feature components are presentational. `hooks.ts` contains React Query hooks (`useQuestion`, `useSubmitAnswer`, `useResult`, `useCreateSession`) that wrap the API functions with query invalidation.

### Hooks (`src/hooks/`)
- `useTTS` — fetches audio from `/tts`, plays via `HTMLAudioElement`, falls back to browser `speechSynthesis` on error
- `useSpeechSynthesis` — browser-only `speechSynthesis` wrapper (kept as standalone fallback)
- `useAudioRecorder` — `MediaRecorder` wrapper returning base64-encoded audio

### Types (`src/types/api.ts`)
Manually maintained TypeScript interfaces mirroring backend request/response shapes. No codegen from OpenAPI.

### Styling
Vanilla CSS in `src/index.css` using CSS custom properties (e.g. `--color-primary`, `--color-surface`). No CSS-in-JS, preprocessors, or utility frameworks.

## Key Patterns

- **Server state**: TanStack React Query — mutations invalidate related queries (e.g. `submitAnswer` invalidates the `question` query)
- **Form validation**: react-hook-form + Zod schemas with `zodResolver`
- **Session persistence**: sessionId stored in localStorage, cleared on new session
- **TTS flow**: `InterviewPage` auto-speaks prompts and interviewer messages; `lastSpokenPrompt` ref prevents double-speaking after submit
