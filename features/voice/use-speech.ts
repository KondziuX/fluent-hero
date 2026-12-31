'use client';

import { useCallback, useRef, useState, useSyncExternalStore } from 'react';
import {
  DEFAULT_VOICE_SETTINGS,
  parseVoiceSettings,
  pickVoice,
  type SpeechLang,
  type VoiceSettings,
} from './voices';

const STORAGE_KEY = 'fluent-hero:voice';
const NO_VOICES: SpeechSynthesisVoice[] = [];

const isSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

// --- lista głosów (ładuje się asynchronicznie) ---
let voiceList: SpeechSynthesisVoice[] = NO_VOICES;

function subscribeVoices(onChange: () => void) {
  if (!isSupported()) return () => {};
  const update = () => {
    voiceList = window.speechSynthesis.getVoices();
    onChange();
  };
  window.speechSynthesis.addEventListener('voiceschanged', update);
  update();
  return () => window.speechSynthesis.removeEventListener('voiceschanged', update);
}

// --- ustawienia (tylko to urządzenie) ---
const listeners = new Set<() => void>();
let cached: { raw: string | null; value: VoiceSettings } = { raw: null, value: DEFAULT_VOICE_SETTINGS };
let memoryRaw: string | null = null;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? memoryRaw;
  } catch {
    return memoryRaw;
  }
}

function readSettings(): VoiceSettings {
  const raw = readRaw();
  if (raw !== cached.raw) cached = { raw, value: parseVoiceSettings(raw) };
  return cached.value;
}

function subscribeSettings(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

function saveSettings(next: VoiceSettings) {
  memoryRaw = JSON.stringify(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, memoryRaw);
  } catch {
    // Pamięć zablokowana: ustawienie działa do zamknięcia karty.
  }
  listeners.forEach((listener) => listener());
}

export function useSpeech() {
  const voices = useSyncExternalStore(subscribeVoices, () => voiceList, () => NO_VOICES);
  const settings = useSyncExternalStore(subscribeSettings, readSettings, () => DEFAULT_VOICE_SETTINGS);
  const supported = useSyncExternalStore(subscribeVoices, isSupported, () => true);
  const [failed, setFailed] = useState(false);
  /** Numer bieżącej wypowiedzi: zdarzenia z przerwanych są ignorowane. */
  const generation = useRef(0);

  /** Pusta lista głosów może oznaczać, że jeszcze się nie załadowały — wtedy próbujemy mimo to. */
  const isMissing = useCallback(
    (lang: SpeechLang) => !supported || (voices.length > 0 && !pickVoice(voices, lang)),
    [supported, voices]
  );

  const speak = useCallback(
    (text: string, lang: SpeechLang, rate: number = settings.rate, onDone?: () => void) => {
      if (isMissing(lang)) return;
      const current = ++generation.current;
      const done = () => {
        if (current === generation.current) onDone?.();
      };
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate;
      const voice = pickVoice(voices, lang, settings.voices[lang]);
      if (voice) utterance.voice = voice;
      utterance.onstart = () => setFailed(false);
      utterance.onerror = (event) => {
        if (event.error !== 'interrupted' && event.error !== 'canceled') setFailed(true);
        done();
      };
      utterance.onend = done;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    },
    [isMissing, settings, voices]
  );

  const stop = useCallback(() => {
    generation.current += 1;
    if (isSupported()) window.speechSynthesis.cancel();
  }, []);

  return { voices, settings, saveSettings, speak, stop, isMissing, failed };
}
