import type { LanguageCode } from '../types';
import { getLanguage } from '../config';

let currentUtterance: SpeechSynthesisUtterance | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve([]);
      return;
    }
    const existing = window.speechSynthesis.getVoices();
    if (existing.length > 0) {
      cachedVoices = existing;
      resolve(existing);
      return;
    }
    // Voices not loaded yet — wait for the event
    const handler = () => {
      const voices = window.speechSynthesis.getVoices();
      cachedVoices = voices;
      window.speechSynthesis.removeEventListener('voiceschanged', handler);
      resolve(voices);
    };
    window.speechSynthesis.addEventListener('voiceschanged', handler);
    // Safety timeout — resolve with whatever we have after 1.5s
    setTimeout(() => {
      window.speechSynthesis.removeEventListener('voiceschanged', handler);
      resolve(window.speechSynthesis.getVoices());
    }, 1500);
  });
}

function pickVoice(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | null {
  // Exact match first
  let voice = voices.find((v) => v.lang === lang);
  if (voice) return voice;
  // Match language prefix (e.g. "ta" matches "ta-IN")
  const prefix = lang.split('-')[0];
  voice = voices.find((v) => v.lang.startsWith(prefix));
  if (voice) return voice;
  // Try case-insensitive
  voice = voices.find((v) => v.lang.toLowerCase().startsWith(prefix.toLowerCase()));
  return voice ?? null;
}

export async function speak(text: string, lang: LanguageCode): Promise<void> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  window.speechSynthesis.cancel();

  // Ensure voices are loaded before picking one
  const voices = cachedVoices.length > 0 ? cachedVoices : await loadVoices();

  const utterance = new SpeechSynthesisUtterance(text);
  const langOpt = getLanguage(lang);
  utterance.lang = langOpt.bcp47;
  utterance.rate = 0.8;
  utterance.pitch = 1.1;
  utterance.volume = 1;

  const voice = pickVoice(voices, langOpt.bcp47);
  if (voice) utterance.voice = voice;

  return new Promise((resolve) => {
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();

    currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  });
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  currentUtterance = null;
}

export function isSpeaking(): boolean {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    return window.speechSynthesis.speaking;
  }
  return false;
}

// Preload voices on module init (some browsers load async)
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
}

// ---- Voice input (Speech Recognition) ----

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
};

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isVoiceInputSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export interface VoiceInputHandlers {
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (err: string) => void;
  onEnd: () => void;
}

export function startVoiceInput(
  lang: LanguageCode,
  handlers: VoiceInputHandlers
): () => void {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    handlers.onError('Voice input is not supported in this browser.');
    return () => {};
  }

  const recognition = new Ctor();
  const langOpt = getLanguage(lang);
  recognition.lang = lang === 'ta' ? 'ta-IN' : 'en-IN';
  recognition.continuous = false;
  recognition.interimResults = true;
  void langOpt;

  recognition.onresult = (e: any) => {
    let interim = '';
    let final = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const transcript = e.results[i][0].transcript;
      if (e.results[i].isFinal) final += transcript;
      else interim += transcript;
    }
    if (interim) handlers.onInterim(interim);
    if (final) handlers.onFinal(final);
  };
  recognition.onerror = (e: any) => handlers.onError(e.error ?? 'voice error');
  recognition.onend = () => handlers.onEnd();

  try {
    recognition.start();
  } catch (err) {
    handlers.onError('Could not start microphone.');
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      /* noop */
    }
  };
}
