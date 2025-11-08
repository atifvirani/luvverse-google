export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'partner'; // This can still be used for styling
  senderId: string; // To identify the actual sender
  timestamp: any; // Use 'any' for Firebase ServerTimestamp
  reaction?: '❤️';
}

export interface Letter {
  id: string;
  title: string;
  content: string;
  date: string;
  emotion: string;
}

export type ThemeName = 'Classic Red' | 'Midnight Blue' | 'Rose Gold' | 'Dreamy Lavender';
export type AIMood = 'Poetic' | 'Playful' | 'Deep' | 'Supportive';
export type AppFont = 'sans' | 'script';
export type Page = 'chat' | 'letters' | 'memories' | 'settings';

export interface Settings {
  userName: string;
  partnerName: string;
  roomId: string; // Added to connect users
  theme: ThemeName;
  aiMood: AIMood;
  font: AppFont;
  music: boolean;
}

export interface Theme {
  name: ThemeName;
  styles: React.CSSProperties;
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  font: AppFont;
}

export interface Themes {
  'Classic Red': Theme;
  'Midnight Blue': Theme;
  'Rose Gold': Theme;
  'Dreamy Lavender': Theme;
}
