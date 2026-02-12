import { postForBlob } from "./client";

export function synthesizeSpeech(text: string): Promise<Blob> {
  return postForBlob("/tts", { text });
}
