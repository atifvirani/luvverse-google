
import React from 'react';

const FloatingHearts: React.FC<{ count?: number }> = ({ count = 15 }) => {
  const hearts = Array.from({ length: count });

  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
      <style>{`
        @keyframes float-up {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(-100vh) rotate(720deg);
            opacity: 0;
          }
        }
        .heart {
          position: absolute;
          bottom: -20px;
          animation: float-up linear infinite;
          color: rgba(255, 182, 193, 0.4);
        }
      `}</style>
      {hearts.map((_, i) => {
        const style = {
          left: `${Math.random() * 100}%`,
          animationDuration: `${Math.random() * 10 + 10}s`,
          animationDelay: `${Math.random() * 5}s`,
          fontSize: `${Math.random() * 20 + 10}px`,
        };
        return (
          <div key={i} className="heart" style={style}>
            💖
          </div>
        );
      })}
    </div>
  );
};

export default FloatingHearts;
