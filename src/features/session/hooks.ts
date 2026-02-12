import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../../api/sessions";
import type {
  CreateSessionRequest,
  SubmitAnswerRequest,
} from "../../types/api";

export function useCreateSession() {
  return useMutation({
    mutationFn: (body: CreateSessionRequest) => api.createSession(body),
  });
}

export function useQuestion(sessionId: string | null) {
  return useQuery({
    queryKey: ["question", sessionId],
    queryFn: () => api.getQuestion(sessionId!),
    enabled: !!sessionId,
    retry: false,
  });
}

export function useSubmitAnswer(sessionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: SubmitAnswerRequest) =>
      api.submitAnswer(sessionId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["question", sessionId] });
    },
  });
}

export function useResult(sessionId: string | null) {
  return useQuery({
    queryKey: ["result", sessionId],
    queryFn: () => api.getResult(sessionId!),
    enabled: !!sessionId,
  });
}
