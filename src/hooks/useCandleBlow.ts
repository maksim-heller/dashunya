import { useCallback, useEffect, useRef, useState } from 'react';
import { isMicBlowDetected } from '../novel/story';

export function useCandleBlow(onBlowSuccess: () => void) {
  const [isListening, setIsListening] = useState(false);
  const [level, setLevel] = useState(0);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const triggeredRef = useRef(false);

  const stopListening = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsListening(false);
    setLevel(0);
  }, []);

  useEffect(() => {
    return () => stopListening();
  }, [stopListening]);

  const startListening = useCallback(async () => {
    if (isListening) return;
    triggeredRef.current = false;

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      onBlowSuccess();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      const data = new Uint8Array(analyser.fftSize);
      setIsListening(true);

      const checkVolume = () => {
        if (triggeredRef.current) return;
        analyser.getByteTimeDomainData(data);
        let sumSq = 0;
        for (let i = 0; i < data.length; i++) {
          const normalized = (data[i] - 128) / 128;
          sumSq += normalized * normalized;
        }
        const rms = Math.sqrt(sumSq / data.length);
        setLevel(Math.min(1, rms * 5));

        if (isMicBlowDetected(rms)) {
          triggeredRef.current = true;
          stopListening();
          onBlowSuccess();
          return;
        }
        rafRef.current = requestAnimationFrame(checkVolume);
      };

      rafRef.current = requestAnimationFrame(checkVolume);
    } catch {
      stopListening();
      onBlowSuccess();
    }
  }, [isListening, onBlowSuccess, stopListening]);

  return { isListening, level, startListening, stopListening };
}
