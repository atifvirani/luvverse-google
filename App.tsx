import React, { useState, useEffect, useCallback } from 'react';
import SplashScreen from './components/SplashScreen';
import LoginPage from './pages/LoginPage';
import ChatRoom from './pages/ChatRoom';
import LettersPage from './pages/LettersPage';
import MemoriesPage from './pages/MemoriesPage';
import SettingsPage from './pages/SettingsPage';
import Layout from './components/Layout';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Page, Theme, Settings } from './types';
import { THEMES } from './constants';

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [currentPage, setCurrentPage] = useState<Page>('chat');
  const [settings, setSettings] = useLocalStorage<Settings | null>('luvverse-settings', null);
  const [theme, setTheme] = useState<Theme>(THEMES['Classic Red']);
  const [roomIdFromUrl, setRoomIdFromUrl] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 4000);

    // Read from the URL hash for client-side routing
    const path = window.location.hash.substring(1); // Remove the leading '#'
    const match = path.match(/\/room\/([a-zA-Z0-9]+)/);
    if (match && match[1]) {
      setRoomIdFromUrl(match[1]);
    }

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (settings?.theme) {
      setTheme(THEMES[settings.theme] || THEMES['Classic Red']);
    }

    // Once the user is logged in (settings are set), we can safely clean the URL hash
    // if they originally arrived from a join link.
    if (settings && window.location.hash.startsWith('#/room/')) {
        window.history.replaceState(null, '', window.location.pathname);
    }
  }, [settings]);
  
  const handleLogin = useCallback(() => {
    // This function will be called from LoginPage to refresh settings
    const newSettings = JSON.parse(localStorage.getItem('luvverse-settings') || 'null');
    setSettings(newSettings);
    setCurrentPage('chat');
  }, [setSettings]);

  const renderPage = () => {
    if (!settings) return null;
    switch (currentPage) {
      case 'chat':
        return <ChatRoom settings={settings} />;
      case 'letters':
        return <LettersPage />;
      case 'memories':
        return <MemoriesPage />;
      case 'settings':
        return <SettingsPage onThemeChange={handleLogin} />;
      default:
        return <ChatRoom settings={settings} />;
    }
  };

  if (showSplash) {
    return <SplashScreen />;
  }

  if (!settings || !settings.userName || !settings.roomId) {
    return <LoginPage onLogin={handleLogin} roomIdFromUrl={roomIdFromUrl} />;
  }
  
  return (
    <div style={{...theme.styles}} className={`min-h-screen w-full transition-colors duration-1000 ${theme.font === 'script' ? 'font-script' : 'font-sans'}`}>
      <Layout currentPage={currentPage} setCurrentPage={setCurrentPage}>
        {renderPage()}
      </Layout>
    </div>
  );
};

export default App;