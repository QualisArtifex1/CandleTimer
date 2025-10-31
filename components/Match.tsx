import React, { forwardRef } from 'react';
import type { MatchState } from '../types';

interface MatchProps {
  state: MatchState;
  position: { x: number; y: number };
  onMouseDown: (e: React.MouseEvent<HTMLDivElement>) => void;
}

const MatchFlame: React.FC = () => (
    // Container positions the flame relative to the match head
    <div className="absolute -top-10 -left-1 w-5 h-9 filter drop-shadow-[0_0_6px_rgba(255,150,50,0.7)]">
        {/* Outer flicker, more orange/red */}
        <div 
            className="absolute w-full h-full bg-gradient-to-t from-red-500/80 via-orange-400 to-yellow-300/80 rounded-[50%_50%_20%_20%_/_70%_70%_30%_30%] animate-flameSway"
            style={{ animationDuration: '1.5s' }}
        />
        {/* Inner core, faster flicker */}
        <div 
            className="absolute w-5/6 h-5/6 bg-gradient-to-t from-orange-300 to-yellow-200 rounded-[50%_50%_20%_20%_/_80%_80%_20%_20%] animate-flameFlickerFast"
            style={{ animationDuration: '0.8s' }}
        />
    </div>
);

export const Match = forwardRef<HTMLDivElement, MatchProps>(({ state, position, onMouseDown }, ref) => {
  if (state === 'used') {
    return null;
  }

  const cursorClass = state === 'unlit' ? 'cursor-grab' : 'cursor-grabbing';

  return (
    <div
      ref={ref}
      className={`absolute w-2 h-24 transform ${cursorClass}`}
      style={{ 
        left: `${position.x}px`, 
        top: `${position.y}px`,
        transform: state === 'unlit' ? 'rotate(12deg)' : 'rotate(-15deg) translateY(-10px)',
        pointerEvents: state === 'used' ? 'none' : 'auto',
        transition: state === 'unlit' ? 'all 0.3s ease' : 'none',
      }}
      onMouseDown={onMouseDown}
    >
      <div className="w-full h-full bg-yellow-900/80 rounded-full shadow-lg" />
      <div className={`absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 ${state === 'lit' ? 'bg-gray-600' : 'bg-red-800'} rounded-full`} />
      {state === 'lit' && <MatchFlame />}
    </div>
  );
});

Match.displayName = "Match";