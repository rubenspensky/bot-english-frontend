import { useState, useRef, useCallback } from "react";

type RecordingStatus = "idle" | "recording" | "recorded";

export function useAudioRecorder() {
  const [status, setStatus] = useState<RecordingStatus>("idle");
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("audio/webm");
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const startRecording = useCallback(async () => {
    setError(null);
    setAudioBase64(null);

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError("Microphone access denied. Please allow mic permissions.");
      return;
    }

    streamRef.current = stream;
    chunksRef.current = [];

    const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : "audio/webm";

    const recorder = new MediaRecorder(stream, { mimeType: mime });
    recorderRef.current = recorder;
    // Strip codec params (e.g. "audio/webm;codecs=opus" → "audio/webm")
    // so the backend's extensionFromMimeType can match it
    setMimeType(mime.split(";")[0]);

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mime });

      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(",")[1];
        setAudioBase64(base64);
        setStatus("recorded");
      };
      reader.onerror = () => {
        setError("Failed to process recorded audio.");
        setStatus("idle");
      };
      reader.readAsDataURL(blob);

      // Stop all tracks to release the mic
      stream.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };

    recorder.start();
    setStatus("recording");
  }, []);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state === "recording") {
      recorderRef.current.stop();
    }
  }, []);

  const reset = useCallback(() => {
    // Stop recorder if still running
    if (recorderRef.current && recorderRef.current.state === "recording") {
      recorderRef.current.stop();
    }
    // Release mic stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    recorderRef.current = null;
    chunksRef.current = [];
    setAudioBase64(null);
    setStatus("idle");
    setError(null);
  }, []);

  return {
    status,
    audioBase64,
    mimeType,
    error,
    startRecording,
    stopRecording,
    reset,
  };
}
