import React, { RefObject } from 'react';

interface MatchboxProps {
  strikerRef: RefObject<HTMLDivElement>;
}

export const Matchbox: React.FC<MatchboxProps> = ({ strikerRef }) => {
  return (
    <div className="absolute left-1/4 top-3/4 -translate-x-1/2 -translate-y-1/2 w-32 h-16 bg-amber-800 rounded-lg shadow-2xl p-2 flex items-center justify-center">
      <div className="w-full h-1/2 bg-stone-700" ref={strikerRef}></div>
    </div>
  );
};
