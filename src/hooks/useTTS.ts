import { useState, useCallback, useRef, useEffect } from "react";
import { synthesizeSpeech } from "../api/tts";

export function useTTS() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);

  const cleanup = useCallback(() => {
    window.speechSynthesis.cancel();

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current = null;
    }

    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  const fallbackToBrowserTTS = useCallback((text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!text) return;

      cleanup();
      setIsSpeaking(true);

      synthesizeSpeech(text)
        .then((blob) => {
          const url = URL.createObjectURL(blob);
          urlRef.current = url;

          const audio = new Audio(url);
          audioRef.current = audio;

          audio.onended = () => {
            cleanup();
            setIsSpeaking(false);
          };

          audio.onerror = () => {
            cleanup();
            fallbackToBrowserTTS(text);
          };

          audio.play().catch(() => {
            cleanup();
            fallbackToBrowserTTS(text);
          });
        })
        .catch(() => {
          fallbackToBrowserTTS(text);
        });
    },
    [cleanup, fallbackToBrowserTTS],
  );

  const stop = useCallback(() => {
    cleanup();
    setIsSpeaking(false);
  }, [cleanup]);

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  return { speak, stop, isSpeaking };
}
