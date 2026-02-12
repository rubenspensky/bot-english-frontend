import { get, post } from "./client";
import type {
  CreateSessionRequest,
  CreateSessionResponse,
  QuestionResponse,
  SubmitAnswerRequest,
  SubmitAnswerResponse,
  ResultResponse,
} from "../types/api";

export function createSession(body: CreateSessionRequest) {
  return post<CreateSessionResponse>("/sessions", body);
}

export function getQuestion(sessionId: string) {
  return get<QuestionResponse>(`/sessions/${sessionId}/question`);
}

export function submitAnswer(sessionId: string, body: SubmitAnswerRequest) {
  return post<SubmitAnswerResponse>(`/sessions/${sessionId}/answer`, body);
}

export function getResult(sessionId: string) {
  return get<ResultResponse>(`/sessions/${sessionId}/result`);
}
