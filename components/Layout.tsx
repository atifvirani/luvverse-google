import React from 'react';
import { Page } from '../types';
import { HeartIcon, BookOpenIcon, PhotographIcon, CogIcon } from './icons/Icons';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    aria-label={label}
    className={`relative flex flex-col items-center justify-center w-20 h-full space-y-1 transition-all duration-300 group focus:outline-none ${
      isActive ? 'text-[var(--accent-color)]' : 'text-[var(--text-secondary)] hover:text-white'
    }`}
  >
    <div
      className={`transition-transform duration-300 group-hover:scale-110 ${
        isActive ? 'scale-110 -translate-y-1' : 'scale-100'
      }`}
    >
      {icon}
    </div>
    <span
      className={`text-xs font-medium transition-all duration-300 ${
        isActive ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'
      }`}
    >
      {label}
    </span>
    {isActive && (
      <div className="absolute bottom-1.5 w-1.5 h-1.5 bg-[var(--accent-color)] rounded-full shadow-[0_0_6px_var(--accent-color)] animate-pulse"></div>
    )}
  </button>
);

const Layout: React.FC<LayoutProps> = ({ children, currentPage, setCurrentPage }) => {
  return (
    <div className="relative min-h-screen w-full bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <main className="pb-24">{children}</main>
      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[90%] max-w-sm h-16 bg-white/10 backdrop-blur-xl rounded-full shadow-lg border border-white/20 z-50">
        <div className="flex justify-around items-center h-full">
          <NavItem
            icon={<HeartIcon />}
            label="Chat"
            isActive={currentPage === 'chat'}
            onClick={() => setCurrentPage('chat')}
          />
          <NavItem
            icon={<BookOpenIcon />}
            label="Letters"
            isActive={currentPage === 'letters'}
            onClick={() => setCurrentPage('letters')}
          />
          <NavItem
            icon={<PhotographIcon />}
            label="Memories"
            isActive={currentPage === 'memories'}
            onClick={() => setCurrentPage('memories')}
          />
          <NavItem
            icon={<CogIcon />}
            label="Settings"
            isActive={currentPage === 'settings'}
            onClick={() => setCurrentPage('settings')}
          />
        </div>
      </nav>
    </div>
  );
};

export default Layout;
