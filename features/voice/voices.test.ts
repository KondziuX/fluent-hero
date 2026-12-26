import { describe, expect, it } from 'vitest';
import { DEFAULT_VOICE_SETTINGS, parseVoiceSettings, pickVoice, voicesFor } from './voices';

const voices = [
  { voiceURI: 'us-1', lang: 'en-US' },
  { voiceURI: 'us-2', lang: 'en_US', default: true },
  { voiceURI: 'gb-1', lang: 'en-GB' },
];

describe('dobór głosu', () => {
  it('filtruje po języku, także w zapisie z podkreśleniem', () => {
    expect(voicesFor(voices, 'en-US').map((v) => v.voiceURI)).toEqual(['us-1', 'us-2']);
  });

  it('bierze wybrany, potem domyślny, potem pierwszy', () => {
    expect(pickVoice(voices, 'en-US', 'us-1')?.voiceURI).toBe('us-1');
    expect(pickVoice(voices, 'en-US', 'nie-ma')?.voiceURI).toBe('us-2');
    expect(pickVoice(voices, 'en-GB')?.voiceURI).toBe('gb-1');
  });

  it('zwraca brak, gdy nie ma głosu dla języka', () => {
    expect(pickVoice(voices, 'pl-PL')).toBeUndefined();
  });
});

describe('zapisane ustawienia', () => {
  it('przy śmieciach wraca do domyślnych', () => {
    expect(parseVoiceSettings('{zepsute')).toEqual(DEFAULT_VOICE_SETTINGS);
    expect(parseVoiceSettings(null)).toEqual(DEFAULT_VOICE_SETTINGS);
  });

  it('poprawia tylko błędne pola', () => {
    expect(parseVoiceSettings('{"accent":"en-GB","rate":3,"voices":{}}')).toEqual({
      accent: 'en-GB',
      rate: 1,
      voices: {},
    });
  });
});
