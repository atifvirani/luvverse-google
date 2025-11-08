
import { Themes, AIMood, ThemeName, AppFont } from './types';

export const THEMES: Themes = {
  'Classic Red': {
    name: 'Classic Red',
    styles: {
      '--bg-primary': '#1a0000',
      '--bg-secondary': '#4d0000',
      '--accent-color': '#ff4d4d',
      '--text-primary': '#ffffff',
      '--text-secondary': '#ffb3b3',
    } as React.CSSProperties,
    primary: 'bg-[#1a0000]',
    secondary: 'bg-[#4d0000]',
    accent: 'text-[#ff4d4d]',
    text: 'text-white',
    font: 'sans',
  },
  'Midnight Blue': {
    name: 'Midnight Blue',
    styles: {
      '--bg-primary': '#0c1445',
      '--bg-secondary': '#192a8a',
      '--accent-color': '#6699ff',
      '--text-primary': '#e0eaff',
      '--text-secondary': '#a8c0ff',
    } as React.CSSProperties,
    primary: 'bg-[#0c1445]',
    secondary: 'bg-[#192a8a]',
    accent: 'text-[#6699ff]',
    text: 'text-[#e0eaff]',
    font: 'sans',
  },
  'Rose Gold': {
    name: 'Rose Gold',
    styles: {
      '--bg-primary': '#3d2521',
      '--bg-secondary': '#6e453c',
      '--accent-color': '#f1c2b5',
      '--text-primary': '#ffffff',
      '--text-secondary': '#f3e0db',
    } as React.CSSProperties,
    primary: 'bg-[#3d2521]',
    secondary: 'bg-[#6e453c]',
    accent: 'text-[#f1c2b5]',
    text: 'text-white',
    font: 'script',
  },
  'Dreamy Lavender': {
    name: 'Dreamy Lavender',
    styles: {
      '--bg-primary': '#2b1a3d',
      '--bg-secondary': '#5d3a8a',
      '--accent-color': '#d1b3ff',
      '--text-primary': '#f3eaff',
      '--text-secondary': '#e0c8ff',
    } as React.CSSProperties,
    primary: 'bg-[#2b1a3d]',
    secondary: 'bg-[#5d3a8a]',
    accent: 'text-[#d1b3ff]',
    text: 'text-[#f3eaff]',
    font: 'script',
  },
};

export const AI_MOODS: AIMood[] = ['Poetic', 'Playful', 'Deep', 'Supportive'];
export const THEME_NAMES: ThemeName[] = ['Classic Red', 'Midnight Blue', 'Rose Gold', 'Dreamy Lavender'];
export const FONT_STYLES: AppFont[] = ['sans', 'script'];
