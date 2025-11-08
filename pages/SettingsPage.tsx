import React, { useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Settings, ThemeName, AIMood, AppFont } from '../types';
import { THEME_NAMES, AI_MOODS, FONT_STYLES } from '../constants';

interface SettingsPageProps {
  onThemeChange: () => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ onThemeChange }) => {
  const [settings, setSettings] = useLocalStorage<Settings | null>('luvverse-settings', null);
  
  const [theme, setTheme] = useState<ThemeName>(settings?.theme || 'Classic Red');
  const [aiMood, setAiMood] = useState<AIMood>(settings?.aiMood || 'Poetic');
  const [font, setFont] = useState<AppFont>(settings?.font || 'sans');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings) {
        setTheme(settings.theme);
        setAiMood(settings.aiMood);
        setFont(settings.font);
    }
  }, [settings]);

  const handleSave = () => {
    setSettings({
      ...settings,
      theme,
      aiMood,
      font,
    } as Settings);
    setSaved(true);
    onThemeChange();
    setTimeout(() => setSaved(false), 2000);
  };

  const handleCopyLink = () => {
    if (settings?.roomId) {
        // Use a hash-based URL for reliable client-side routing
        const joinLink = `${window.location.origin}/#${`/room/${settings.roomId}`}`;
        navigator.clipboard.writeText(joinLink);
        alert(`Join link copied to clipboard!`);
    }
  }

  if (!settings) return null;

  return (
    <div className="p-4 pt-20 min-h-screen text-[var(--text-primary)]">
      <h1 className="text-4xl font-script text-center mb-8 text-[var(--accent-color)]">Our World's Settings</h1>

      <div className="max-w-2xl mx-auto space-y-8 bg-[var(--bg-secondary)]/50 p-8 rounded-lg">
        <div className="p-4 bg-black/20 rounded-lg text-center">
            <h3 className="font-bold text-lg">Share Your World</h3>
            <p className="text-sm text-gray-300 mb-2">Share this link with your partner so they can join.</p>
            <div className="flex justify-center items-center gap-4">
                <p className="text-xl font-mono tracking-widest bg-black/30 px-4 py-1 rounded truncate">{`${window.location.origin}/#${`/room/${settings.roomId}`}`}</p>
                <button onClick={handleCopyLink} className="px-4 py-1 bg-[var(--accent-color)] rounded text-sm font-bold">Copy Link</button>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold mb-2">Your Name</label>
            <input type="text" value={settings.userName} disabled className="w-full p-2 bg-black/30 rounded cursor-not-allowed" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-2">Partner's Name</label>
            <input type="text" value={settings.partnerName} disabled className="w-full p-2 bg-black/30 rounded cursor-not-allowed" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold mb-2">Theme Color</label>
          <select value={theme} onChange={(e) => setTheme(e.target.value as ThemeName)} className="w-full p-2 bg-black/20 rounded focus:outline-none focus:ring-2 focus:ring-[var(--accent-color)]">
            {THEME_NAMES.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-bold mb-2">Partner's Tone (For AI Letters)</label>
          <select value={aiMood} onChange={(e) => setAiMood(e.target.value as AIMood)} className="w-full p-2 bg-black/20 rounded focus:outline-none focus:ring-2 focus:ring-[var(--accent-color)]">
            {AI_MOODS.map(mood => <option key={mood} value={mood}>{mood}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold mb-2">Chat Font Style</label>
          <select value={font} onChange={(e) => setFont(e.target.value as AppFont)} className="w-full p-2 bg-black/20 rounded focus:outline-none focus:ring-2 focus:ring-[var(--accent-color)]">
            {FONT_STYLES.map(style => <option key={style} value={style} className="capitalize">{style === 'sans' ? 'Modern' : 'Romantic'}</option>)}
          </select>
        </div>

        <div className="pt-4 border-t border-white/20">
            <h3 className="text-lg font-bold text-[var(--accent-color)]">Privacy</h3>
            <button 
                disabled 
                className="mt-4 w-full py-2 bg-red-800/30 text-white/70 rounded-lg cursor-not-allowed"
                title="This feature requires a secure backend function and is disabled."
            >
                Clear Chat History
            </button>
            <p className="text-xs text-center mt-2 text-gray-400">
                For your security, deleting entire conversations requires a backend process and is currently disabled.
            </p>
        </div>
        
        <div className="text-center">
            <button onClick={handleSave} className="px-8 py-3 bg-[var(--accent-color)] text-white font-bold rounded-full shadow-lg hover:scale-105 transform transition-transform">
                {saved ? 'Saved with Love!' : 'Save Changes'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;