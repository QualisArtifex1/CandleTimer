import { useRef, useCallback } from 'react';

export const useSound = (soundUri: string) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const play = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(soundUri);
      audioRef.current.loop = true;
    }
    audioRef.current.play().catch(error => console.error("Audio play failed:", error));
  }, [soundUri]);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, []);

  return { play, stop };
};
