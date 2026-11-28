import { Platform, useColorScheme } from 'react-native';

export const colors = {
  bg: '#0b0b0e',
  surface: '#121216',
  surfaceRaised: '#17171c',
  border: 'rgba(255,255,255,0.09)',
  text: '#f1f1f5',
  muted: '#9b9ba7',
  accent: '#6c5ce7',
  accentText: '#b7aaff',
  accentSoft: 'rgba(108,92,231,0.16)',
  danger: '#ff6b6b',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

export type Palette = { [K in keyof typeof colors]: string };
const light: Palette = {
  bg: '#f5f5fa', surface: '#ffffff', surfaceRaised: '#ffffff', border: '#d7d7df',
  text: '#16161c', muted: '#5b5b69', accent: '#5842c4', accentText: '#5842c4', accentSoft: '#e9e3fc', danger: '#b62835',
};
const androidDark: Palette = {
  ...colors, bg: '#141218', surface: '#211f26', surfaceRaised: '#2b2930',
  border: '#49454f', text: '#e6e0e9', muted: '#cac4d0', accentText: '#d0bcff', accentSoft: '#4f378b',
};
const androidLight: Palette = {
  ...light, bg: '#fdf7ff', surface: '#f3edf7', surfaceRaised: '#ece6f0',
  border: '#cac4d0', text: '#1d1b20', muted: '#49454f',
};
export function useColors(): Palette {
  const isLight = useColorScheme() === 'light';
  return Platform.OS === 'android' ? (isLight ? androidLight : androidDark) : (isLight ? light : colors);
}
