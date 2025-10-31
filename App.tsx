import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Candle } from './components/Candle';
import { Match } from './components/Match';
import { Matchbox } from './components/Matchbox';
import type { MatchState, CandleState, GameState } from './types';

// Helper to check if two elements are colliding
const isColliding = (el1: HTMLElement, el2: HTMLElement): boolean => {
  if (!el1 || !el2) return false;
  const rect1 = el1.getBoundingClientRect();
  const rect2 = el2.getBoundingClientRect();
  return !(
    rect1.right < rect2.left ||
    rect1.left > rect2.right ||
    rect1.bottom < rect2.top ||
    rect1.top > rect2.bottom
  );
};

const DURATION_OPTIONS = [
  { label: '1 min', seconds: 60 },
  { label: '2 min', seconds: 120 },
  { label: '3 min', seconds: 180 },
  { label: '4 min', seconds: 240 },
  { label: '5 min', seconds: 300 },
];

export default function App() {
  const [gameState, setGameState] = useState<GameState>('intro');
  const [matchState, setMatchState] = useState<MatchState>('unlit');
  const [candleState, setCandleState] = useState<CandleState>('unlit');
  const [selectedDuration, setSelectedDuration] = useState(300); // Default to 5 minutes
  const [timeLeft, setTimeLeft] = useState(selectedDuration);
  const [matchPosition, setMatchPosition] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const strikerRef = useRef<HTMLDivElement>(null);
  const wickRef = useRef<HTMLDivElement>(null);
  const matchRef = useRef<HTMLDivElement>(null);

  const getInitialMatchPosition = useCallback(() => {
    if (containerRef.current) {
      const { width, height } = containerRef.current.getBoundingClientRect();
      // Position match relative to matchbox
      return { x: (width * 0.25) - 80, y: (height * 0.75) - 80 };
    }
    return { x: 200, y: 400 };
  }, []);

  // Set initial position for the match once container is mounted
  useEffect(() => {
    const timer = setTimeout(() => setMatchPosition(getInitialMatchPosition()), 100);
    return () => clearTimeout(timer);
  }, [getInitialMatchPosition]);

  // Game timer logic
  useEffect(() => {
    if (candleState === 'lit' && gameState === 'playing') {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setCandleState('out');
            setGameState('finished');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => {
        clearInterval(timer);
      };
    }
  }, [candleState, gameState]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;
    setMatchPosition({ x: newX, y: newY });
  }, [dragOffset.x, dragOffset.y]);
  
  const handleMouseUp = useCallback(() => {
    if (matchState === 'grabbed') {
      setMatchState('unlit');
      setMatchPosition(getInitialMatchPosition());
    }
  }, [matchState, getInitialMatchPosition]);
  
  const handleMatchMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (matchState !== 'unlit' || gameState === 'playing') return;
    
    setMatchState('grabbed');
    const matchRect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - matchRect.left,
      y: e.clientY - matchRect.top,
    });
  }, [matchState, gameState]);

  // Manage global mouse listeners via useEffect to prevent stale closures
  useEffect(() => {
    if (matchState === 'grabbed' || matchState === 'lit') {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [matchState, handleMouseMove, handleMouseUp]);

  // Collision detection logic
  useEffect(() => {
    if (matchState !== 'grabbed' && matchState !== 'lit') return;

    const matchEl = matchRef.current;
    if (!matchEl || !strikerRef.current || !wickRef.current) return;
    
    // Strike the match
    if (matchState === 'grabbed' && isColliding(matchEl, strikerRef.current)) {
      setMatchState('lit');
    }
    
    // Light the candle
    if (matchState === 'lit' && isColliding(matchEl, wickRef.current)) {
      setCandleState('lit');
      setMatchState('used');
      setGameState('playing');
      setTimeLeft(selectedDuration); // Start timer with selected duration
    }
  }, [matchPosition, matchState, selectedDuration]);

  const handleReset = () => {
    setGameState('intro');
    setMatchState('unlit');
    setCandleState('unlit');
    setTimeLeft(selectedDuration);
    setMatchPosition(getInitialMatchPosition());
  };

  const handleDurationChange = (seconds: number) => {
    setSelectedDuration(seconds);
    setTimeLeft(seconds);
  };

  const burnProgress = candleState === 'unlit' ? 0 : (selectedDuration - timeLeft) / selectedDuration;

  const getInstructionText = () => {
    if (gameState === 'finished') return "Your session has finished.";
    if (candleState === 'lit') return "Relax and focus on the flame.";
    if (matchState === 'lit') return "Light the candle.";
    if (matchState === 'grabbed') return "Strike the match on the box.";
    return "Select a duration and drag the match to begin.";
  }

  return (
    <main ref={containerRef} className="w-screen h-screen bg-slate-900 text-white overflow-hidden relative select-none flex flex-col items-center justify-center font-serif">
      <div className="absolute top-8 text-center text-gray-400 transition-opacity duration-500 z-20">
        <h1 className="text-3xl mb-2">Candle Meditation</h1>
        <p className="text-lg">{getInstructionText()}</p>
        {candleState === 'lit' && (
          <p className="text-4xl mt-4 font-mono tracking-widest">
            {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}
          </p>
        )}
      </div>

      {gameState === 'intro' && (
        <div className="absolute bottom-12 z-20 flex flex-col items-center space-y-3 transition-opacity duration-500">
          <p className="text-gray-300">Choose your session length:</p>
          <div className="flex space-x-2 bg-slate-800/50 p-2 rounded-lg">
            {DURATION_OPTIONS.map(opt => (
              <button 
                key={opt.seconds}
                onClick={() => handleDurationChange(opt.seconds)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  selectedDuration === opt.seconds 
                  ? 'bg-amber-600 text-white shadow-md' 
                  : 'bg-slate-700 hover:bg-slate-600 text-gray-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <Candle state={candleState} burnProgress={burnProgress} wickRef={wickRef} />
      
      {matchState !== 'used' && (
        <>
          <Matchbox strikerRef={strikerRef} />
          <Match ref={matchRef} state={matchState} position={matchPosition} onMouseDown={handleMatchMouseDown} />
        </>
      )}

      {gameState === 'finished' && (
         <button 
           onClick={handleReset}
           className="absolute bottom-10 bg-amber-700 hover:bg-amber-600 text-white font-bold py-3 px-6 rounded-lg shadow-lg transition-transform hover:scale-105 z-20"
         >
           Begin Again
         </button>
      )}
    </main>
  );
}