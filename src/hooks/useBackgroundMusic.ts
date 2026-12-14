import { useCallback, useEffect, useRef, useState } from 'react';
import { ASSETS } from '../novel/story';

const TARGET_VOLUME = 0.09;
const FADE_DURATION_MS = 1600;

export function useBackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio(ASSETS.music);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audioRef.current = audio;

    const handlePause = () => setIsPlaying(false);
    const handlePlay = () => setIsPlaying(true);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('play', handlePlay);

    return () => {
      cancelAnimationFrame(fadeRafRef.current);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('play', handlePlay);
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const fadeToVolume = useCallback((target: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    cancelAnimationFrame(fadeRafRef.current);
    const startVol = audio.volume;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / FADE_DURATION_MS);
      const eased = 1 - Math.pow(1 - progress, 3);
      audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));
      if (progress < 1) {
        fadeRafRef.current = requestAnimationFrame(step);
      }
    };
    fadeRafRef.current = requestAnimationFrame(step);
  }, []);

  const startMusic = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.volume = 0;
      await audio.play();
      setIsPlaying(true);
      fadeToVolume(TARGET_VOLUME);
    } catch {
      setIsPlaying(false);
    }
  }, [fadeToVolume]);

  const toggleMusic = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        audio.volume = 0;
        await audio.play();
        setIsPlaying(true);
        fadeToVolume(TARGET_VOLUME);
      } catch {
        setIsPlaying(false);
      }
    } else {
      cancelAnimationFrame(fadeRafRef.current);
      audio.pause();
      setIsPlaying(false);
    }
  }, [fadeToVolume]);

  return { isPlaying, startMusic, toggleMusic };
}
