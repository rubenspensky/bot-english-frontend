import { useState } from "react";
import { useForm, type FieldValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { QuestionResponse, SubmitAnswerRequest } from "../../types/api";
import { useAudioRecorder } from "../../hooks/useAudioRecorder";

const textSchema = z.object({
  answerText: z.string().min(1, "Answer text is required"),
  responseDelaySec: z.coerce.number().min(0).optional().or(z.literal("")),
});

const voiceSchema = z.object({
  responseDelaySec: z.coerce.number().min(0).optional().or(z.literal("")),
});

type AnswerMode = "text" | "voice";

interface Props {
  question: QuestionResponse;
  interviewerMessage: string | null;
  onSubmit: (body: SubmitAnswerRequest) => void;
  isSubmitting: boolean;
  onRecordingStart?: () => void;
  speak?: (text: string) => void;
  isSpeaking?: boolean;
}

export default function InterviewPanel({
  question,
  interviewerMessage,
  onSubmit,
  isSubmitting,
  onRecordingStart,
  speak,
  isSpeaking,
}: Props) {
  const [mode, setMode] = useState<AnswerMode>("voice");
  const recorder = useAudioRecorder();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FieldValues>({
    resolver: zodResolver(mode === "text" ? textSchema : voiceSchema),
  });

  const promptTypeBadge: Record<string, string> = {
    question: "Question",
    follow_up: "Follow-up",
    completed: "Completed",
  };

  function handleFormSubmit(data: Record<string, unknown>) {
    const body: SubmitAnswerRequest = {};

    const delay = data.responseDelaySec;
    if (delay !== "" && delay !== undefined) {
      body.responseDelaySec = Number(delay);
    }

    if (mode === "text") {
      body.answerText = data.answerText as string;
    } else {
      if (!recorder.audioBase64) return;
      body.audioBase64 = recorder.audioBase64;
      body.mimeType = recorder.mimeType;
    }

    onSubmit(body);
    reset();
    recorder.reset();
  }

  function handleRecordToggle() {
    if (recorder.status === "idle" || recorder.status === "recorded") {
      onRecordingStart?.();
      recorder.startRecording();
    } else if (recorder.status === "recording") {
      recorder.stopRecording();
    }
  }

  return (
    <div className="interview-panel">
      <div className="progress-bar">
        <span className={`badge badge--${question.promptType}`}>
          {promptTypeBadge[question.promptType]}
        </span>
        <span className="progress-text">
          Question {question.questionNumber} / {question.totalQuestions}
        </span>
      </div>

      {question.prompt && (
        <div className="prompt-card">
          <p>{question.prompt}</p>
          {speak && (
            <button
              type="button"
              className="listen-btn"
              onClick={() => speak(question.prompt!)}
              disabled={isSpeaking}
            >
              {isSpeaking ? "Speaking…" : "Listen"}
            </button>
          )}
        </div>
      )}

      {interviewerMessage && (
        <div className="interviewer-message">
          <strong>Interviewer:</strong>
          <p>{interviewerMessage}</p>
          {speak && (
            <button
              type="button"
              className="listen-btn"
              onClick={() => speak(interviewerMessage)}
              disabled={isSpeaking}
            >
              {isSpeaking ? "Speaking…" : "Listen"}
            </button>
          )}
        </div>
      )}

      <form className="answer-form" onSubmit={handleSubmit(handleFormSubmit)}>
        <div className="mode-toggle">
          <button
            type="button"
            className={mode === "text" ? "active" : ""}
            onClick={() => {
              setMode("text");
              recorder.reset();
            }}
          >
            Text Answer
          </button>
          <button
            type="button"
            className={mode === "voice" ? "active" : ""}
            onClick={() => setMode("voice")}
          >
            Voice Record
          </button>
        </div>

        {mode === "text" ? (
          <div className="field">
            <textarea
              rows={4}
              placeholder="Type your answer…"
              {...register("answerText")}
            />
            {errors.answerText && (
              <p className="field-error">
                {errors.answerText.message as string}
              </p>
            )}
          </div>
        ) : (
          <div className="field voice-field">
            <button
              type="button"
              className={`record-btn ${recorder.status === "recording" ? "record-btn--recording" : ""}`}
              onClick={handleRecordToggle}
              disabled={isSubmitting}
            >
              {recorder.status === "recording" ? "Stop" : "Record"}
            </button>

            {recorder.status === "recording" && (
              <span className="recording-indicator">
                <span className="recording-indicator__dot" />
                Recording…
              </span>
            )}

            {recorder.status === "recorded" && (
              <span className="recorded-label">Audio ready</span>
            )}

            {recorder.error && (
              <p className="field-error">{recorder.error}</p>
            )}
          </div>
        )}

        <div className="field">
          <label htmlFor="responseDelaySec">
            Response delay (seconds, optional)
          </label>
          <input
            id="responseDelaySec"
            type="number"
            step="any"
            min={0}
            placeholder="0"
            {...register("responseDelaySec")}
          />
          {errors.responseDelaySec && (
            <p className="field-error">
              {errors.responseDelaySec.message as string}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || (mode === "voice" && !recorder.audioBase64)}
        >
          {isSubmitting ? "Submitting…" : "Submit Answer"}
        </button>
      </form>
    </div>
  );
}
