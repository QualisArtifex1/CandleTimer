import React, { RefObject } from 'react';
import type { CandleState } from '../types';

interface CandleProps {
  state: CandleState;
  burnProgress: number; // 0 to 1 (0 = full, 1 = empty)
  wickRef: RefObject<HTMLDivElement>;
}

// A more complex, layered flame for hyper-realism
const Flame: React.FC = () => (
  // Main container for flame and glow. Uses absolute positioning for robust centering.
  <div className="relative w-16 h-20">

    {/* Glow: Centered in the middle of the container */}
    <div 
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-orange-400/80 rounded-full animate-glowPulse"
      style={{ filter: 'blur(120px)' }}
    />

    {/* Container for the flame layers, absolutely positioned at the bottom-center of the main container */}
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-8 h-12">
      {/* Layer 1: Outer Aura - softer, more transparent, and redder */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-t from-red-500/50 via-orange-400/60 to-yellow-300/30 rounded-[50%_50%_40%_40%_/_60%_60%_40%_40%] animate-flameSway blur-md"
        style={{ animationDuration: '4s' }}
      />
      
      {/* Layer 2: Main Flame Body - brighter with more dynamic flicker */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5/6 h-5/6 bg-gradient-to-t from-orange-400 via-yellow-300 to-yellow-100 rounded-[50%_50%_30%_30%_/_70%_70%_30%_30%] animate-flameFlickerFast blur-[2px]"
        style={{ animationDuration: '1.5s' }}
      />

      {/* Layer 3: Blueish Hot Base - subtle and quick */}
      <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-1/4 bg-gradient-to-t from-blue-300/70 to-white/70 rounded-[50%_50%_50%_50%_/_80%_80%_20%_20%] blur-sm animate-flameVibrate"
          style={{ animationDuration: '0.15s' }}
      />

      {/* Layer 4: Bright Inner Core - erratic and sharp */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/3 h-2/3 bg-white/80 rounded-[50%_50%_50%_50%_/_60%_60%_40%_40%] animate-flameFlickerFast blur-sm"
        style={{ animationDuration: '0.7s', animationDelay: '0.05s' }}
      />
    </div>
  </div>
);


export const Candle: React.FC<CandleProps> = ({ state, burnProgress, wickRef }) => {
  const initialHeight = 288; // h-72
  const height = initialHeight * (1 - burnProgress);
  const burnDownOffset = initialHeight * burnProgress;

  return (
    // Main container for the candle, positioned on the screen
    <div className="absolute right-1/4 bottom-[20vh] flex flex-col items-center">
      {/* A container with a fixed height to act as a stable reference for positioning */}
      <div className="relative" style={{ height: `${initialHeight}px`, width: '48px' }}>
        
        {/* The visible wax part of the candle. It's anchored to the bottom and its height shrinks. */}
        <div 
          className="absolute bottom-0 w-full bg-gradient-to-b from-amber-50 to-amber-100 rounded-t-md shadow-inner overflow-hidden filter drop-shadow-lg"
          style={{ height: `${height}px` }}
        >
          {/* Melted wax pool - moves with the top of the candle */}
          <div className="absolute top-0 w-16 h-4 bg-amber-100/60 rounded-full -mt-1 blur-sm -translate-x-1/2 left-1/2" />
          <div className="absolute top-0 w-12 h-3 bg-amber-200/80 rounded-full -translate-x-1/2 left-1/2" />
          
          {/* Flame light reflection on candle - also moves with the top */}
          {state === 'lit' && (
            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-yellow-200/50 to-transparent animate-flameSway" style={{animationDuration: '1.8s'}} />
          )}
        </div>

        {/* This container holds the wick and flame. It moves down as the candle burns. */}
        <div 
          className={`absolute top-0 left-0 w-full ${state === 'lit' ? 'transition-transform duration-1000 ease-linear' : ''}`}
          style={{ transform: `translateY(${burnDownOffset}px)` }}
        >
          {/* Wick */}
          <div 
            ref={wickRef} 
            className="absolute -top-2 left-1/2 w-1 h-3 bg-gray-800 z-10" 
            style={{ transform: 'translateX(-50%)' }} 
          />

          {/* Flame and its glow effects, only rendered when lit. Centered with a precise transform. */}
          {state === 'lit' && (
            <div
              className="absolute -top-20 left-1/2"
              style={{ transform: 'translateX(-50%) translateX(-10px)' }}
            >
              <Flame />
            </div>
          )}
        </div>

      </div>
    </div>
  );
};