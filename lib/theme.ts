/**
 * Kolory potrzebne poza CSS (manifest, pasek systemowy, widgety Clerk).
 * Muszą odpowiadać tokenom z app/globals.css — pilnuje tego test.
 */
export const THEME_BACKGROUND = '#101418';
export const THEME_CARD = '#20262E';
export const THEME_ACCENT = '#5EE6A0';

export const clerkAppearance = {
  variables: {
    colorPrimary: THEME_ACCENT,
    colorTextOnPrimaryBackground: '#0A1F14',
    colorBackground: THEME_CARD,
    colorText: '#F2F5F7',
    colorTextSecondary: '#A7B2BE',
    colorNeutral: '#F2F5F7',
    colorInputBackground: THEME_BACKGROUND,
    colorInputText: '#F2F5F7',
  },
};
