import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import InterviewPanel from "../features/session/InterviewPanel";
import ResultView from "../features/session/ResultView";
import {
  useQuestion,
  useSubmitAnswer,
  useResult,
} from "../features/session/hooks";
import { useTTS } from "../hooks/useTTS";
import { clearSessionId } from "../utils/storage";
import { ApiRequestError } from "../api/client";
import type { SubmitAnswerRequest, SessionResult } from "../types/api";

export default function InterviewPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { speak, stop, isSpeaking } = useTTS();

  const questionQuery = useQuestion(sessionId ?? null);
  const submitAnswer = useSubmitAnswer(sessionId!);

  const isCompleted =
    questionQuery.data?.status === "completed" ||
    questionQuery.data?.promptType === "completed";

  // Fetch result only when the session is completed and we don't have it from submit
  const resultQuery = useResult(isCompleted ? sessionId! : null);

  const [interviewerMessage, setInterviewerMessage] = useState<string | null>(
    null,
  );
  const [submitResult, setSubmitResult] = useState<SessionResult | null>(null);

  // Clear interviewer message and auto-speak when question advances
  const lastSpokenPrompt = useRef<string | null>(null);
  useEffect(() => {
    const prompt = questionQuery.data?.prompt;
    if (prompt && prompt !== lastSpokenPrompt.current) {
      lastSpokenPrompt.current = prompt;
      setInterviewerMessage(null);
      speak(prompt);
    }
  }, [questionQuery.data?.prompt, speak]);

  // Auto-speak interviewer message when it changes
  const lastSpokenMessage = useRef<string | null>(null);
  useEffect(() => {
    if (interviewerMessage && interviewerMessage !== lastSpokenMessage.current) {
      lastSpokenMessage.current = interviewerMessage;
      speak(interviewerMessage);
    }
  }, [interviewerMessage, speak]);

  // Stop speech on unmount (navigating away)
  useEffect(() => {
    return () => stop();
  }, [stop]);

  function handleSubmit(body: SubmitAnswerRequest) {
    submitAnswer.mutate(body, {
      onSuccess: (data) => {
        setInterviewerMessage(data.interviewerMessage);
        // Mark the next prompt as already spoken — the interviewer message
        // already transitions into it, so skip the auto-speak effect.
        if (data.nextPrompt) {
          lastSpokenPrompt.current = data.nextPrompt;
        }
        if (data.status === "completed" && data.result) {
          setSubmitResult(data.result);
        }
      },
    });
  }

  function handleNewSession() {
    stop();
    clearSessionId();
    navigate("/");
  }

  function handleRecordingStart() {
    stop();
  }

  // Loading state
  if (questionQuery.isLoading) {
    return (
      <div className="page">
        <div className="spinner" />
        <p>Loading session…</p>
      </div>
    );
  }

  // 404 / error
  if (questionQuery.isError) {
    const is404 =
      questionQuery.error instanceof ApiRequestError &&
      questionQuery.error.status === 404;
    return (
      <div className="page">
        <div className="card">
          <p className="error">
            {is404
              ? "Session not found."
              : (questionQuery.error as Error).message}
          </p>
          <button onClick={handleNewSession}>Start a New Session</button>
        </div>
      </div>
    );
  }

  const question = questionQuery.data!;

  // Determine which result to show: prefer the one from submit response
  const finalResult = submitResult ?? resultQuery.data?.result ?? null;

  // Show results if completed
  if (isCompleted && finalResult) {
    return (
      <div className="page">
        <ResultView result={finalResult} onNewSession={handleNewSession} />
      </div>
    );
  }

  // Completed but result still loading
  if (isCompleted && !finalResult) {
    if (resultQuery.isLoading) {
      return (
        <div className="page">
          <div className="spinner" />
          <p>Loading results…</p>
        </div>
      );
    }
    return (
      <div className="page">
        <div className="card">
          <p>Session completed but no results available yet.</p>
          <button onClick={handleNewSession}>Start a New Session</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <InterviewPanel
        question={question}
        interviewerMessage={interviewerMessage}
        onSubmit={handleSubmit}
        isSubmitting={submitAnswer.isPending}
        onRecordingStart={handleRecordingStart}
        speak={speak}
        isSpeaking={isSpeaking}
      />
      {submitAnswer.isError && (
        <p className="error">
          {submitAnswer.error instanceof ApiRequestError
            ? submitAnswer.error.message
            : "Failed to submit answer"}
        </p>
      )}
    </div>
  );
}
