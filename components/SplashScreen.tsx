
import React, { useEffect, useState } from 'react';
import FloatingHearts from './FloatingHearts';

const SplashScreen: React.FC = () => {
  const [showTagline, setShowTagline] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [heartExpand, setHeartExpand] = useState(false);

  useEffect(() => {
    const taglineTimer = setTimeout(() => setShowTagline(true), 1500);
    const fadeOutTimer = setTimeout(() => setFadeOut(true), 3000);
    const heartExpandTimer = setTimeout(() => setHeartExpand(true), 3200);

    // Mockup for the whisper sound
    const whisperTimer = setTimeout(() => {
      console.log("Whisper: Welcome to LuvVerse...");
    }, 3500);

    return () => {
      clearTimeout(taglineTimer);
      clearTimeout(fadeOutTimer);
      clearTimeout(heartExpandTimer);
      clearTimeout(whisperTimer);
    };
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-gradient-to-br from-[#ffdde1] via-[#ee9ca7] to-[#2c3e50] animate-gradient-xy">
      <style>{`
        @keyframes gradient-xy {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-xy {
          background-size: 200% 200%;
          animation: gradient-xy 15s ease infinite;
        }
        @keyframes type-swash {
          from { width: 0; }
          to { width: 100%; }
        }
        @keyframes fade-in-glow {
          0% { opacity: 0; text-shadow: 0 0 2px #fff, 0 0 5px #ff8a8a; }
          100% { opacity: 1; text-shadow: 0 0 10px #fff, 0 0 20px #ffafaf, 0 0 30px #ff4d6d; }
        }
        .typewriter h1 {
          overflow: hidden;
          white-space: nowrap;
          animation: type-swash 1.5s steps(10, end), fade-in-glow 1.5s ease-out forwards;
        }
      `}</style>
      <FloatingHearts count={20} />
      <div className={`flex flex-col items-center justify-center h-full transition-opacity duration-1000 ${fadeOut ? 'opacity-0' : 'opacity-100'}`}>
        <div className="typewriter">
          <h1 className="text-6xl md:text-8xl text-white font-script tracking-widest">
            LuvVerse
          </h1>
        </div>
        <p className={`mt-4 text-white text-lg md:text-2xl transition-opacity duration-1000 delay-500 ${showTagline ? 'opacity-100' : 'opacity-0'}`}>
          Where Love Speaks in Every Word
        </p>
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
         <svg className={`w-32 h-32 text-pink-300 transition-all duration-1000 ease-in-out ${heartExpand ? 'scale-[30] opacity-0' : 'scale-0 opacity-50'}`} fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
        </svg>
      </div>
    </div>
  );
};

export default SplashScreen;
