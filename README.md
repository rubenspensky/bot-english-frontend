# Interview Coach Frontend

React + TypeScript frontend for the Interview Coach API, built with Vite.

## Setup

### Prerequisites

- Node.js 18+
- The Interview Coach backend running (default: `http://localhost:3000`)

### Environment

Copy or edit `.env` in the project root:

```
VITE_API_BASE_URL=http://localhost:3000
```

### Install & Run

```bash
npm install
npm run dev
```

The app starts at `http://localhost:5173` by default.

### Build for production

```bash
npm run build
npm run preview
```

## App Flow

1. **Start Session** — Configure question count (1-10) and follow-up preference, then start a new interview session.

2. **Interview** — Read each interview prompt and respond via text or audio upload. After submitting, see the interviewer's feedback and proceed to the next question. Progress is shown as "Question N / Total".

3. **Results** — When the interview completes, view:
   - Timing summary (avg response delay, long pauses, total turns)
   - Language corrections (original vs corrected with reasons)
   - An improved "best answer" example
   - Interview tips

### Session Persistence

The active session ID is saved to `localStorage`. If you close and reopen the app, it automatically resumes the in-progress session. Completed sessions show results directly.

## Project Structure

```
src/
  api/
    client.ts          # Base fetch wrapper with error handling
    sessions.ts        # API endpoint functions
  types/
    api.ts             # TypeScript interfaces for all payloads
  features/session/
    StartSessionForm.tsx
    InterviewPanel.tsx
    ResultView.tsx
    hooks.ts           # React Query hooks
  pages/
    StartSessionPage.tsx
    InterviewPage.tsx
    ResultPage.tsx
  utils/
    audioToBase64.ts   # File -> base64 conversion
    storage.ts         # localStorage helpers
  App.tsx              # Router + QueryClient setup
  main.tsx             # Entry point
```

## Tech Stack

- **React 19** + **TypeScript** (Vite)
- **@tanstack/react-query** — server state management
- **react-hook-form** + **zod** — form handling and validation
- **react-router-dom** — client-side routing
