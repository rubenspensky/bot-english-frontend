// ── Request payloads ──

export interface CreateSessionRequest {
  questionCount?: number;
  allowFollowUps?: boolean;
}

export interface SubmitAnswerRequest {
  answerText?: string;
  audioBase64?: string;
  mimeType?: string;
  responseDelaySec?: number;
}

// ── Response payloads ──

export type SessionStatus = "in_progress" | "completed";
export type PromptType = "question" | "follow_up" | "completed";

export interface CreateSessionResponse {
  sessionId: string;
  status: "in_progress";
  allowFollowUps: boolean;
  questionNumber: number;
  totalQuestions: number;
  promptType: "question";
  prompt: string;
}

export interface QuestionResponse {
  sessionId: string;
  status: SessionStatus;
  prompt: string | null;
  promptType: PromptType;
  questionNumber: number;
  totalQuestions: number;
}

export interface TimingSummary {
  avgResponseDelaySec: number;
  longPausesCount: number;
  totalTurns: number;
}

export interface Correction {
  original: string;
  corrected: string;
  reason: string;
}

export interface ImprovedBestAnswer {
  question: string;
  answer: string;
}

export interface SessionResult {
  timingSummary: TimingSummary;
  corrections: Correction[];
  improvedBestAnswer: ImprovedBestAnswer;
  interviewTips: string[];
}

export interface SubmitAnswerResponse {
  sessionId: string;
  status: SessionStatus;
  usedTranscript: string;
  interviewerMessage: string;
  nextPrompt: string | null;
  promptType: PromptType;
  result: SessionResult | null;
}

export interface ResultResponse {
  sessionId: string;
  status: SessionStatus;
  result: SessionResult | null;
}

export interface HealthResponse {
  status: "ok";
}

export interface ApiError {
  error: string;
}
