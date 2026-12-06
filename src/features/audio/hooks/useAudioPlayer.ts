'use client';

import { useEffect, useRef, useState } from 'react';
import { MelodySynth } from '../services/melodySynth';

interface UseAudioPlayerOptions {
  audioUrl: string;
  defaultDurationSeconds: number;
}

export function useAudioPlayer({ audioUrl, defaultDurationSeconds }: UseAudioPlayerOptions) {
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [duration, setDuration] = useState(defaultDurationSeconds);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<MelodySynth | null>(null);

  const hasRealAudio = Boolean(audioUrl);

  useEffect(() => {
    if (hasRealAudio) {
      const el = audioElRef.current;
      if (!el) return;
      if (playing) {
        void el.play().catch(() => setPlaying(false));
      } else {
        el.pause();
      }
      return;
    }

    if (!playing) return;

    if (!synthRef.current) {
      synthRef.current = new MelodySynth();
    }

    synthRef.current.playSoftNote();
    const interval = window.setInterval(() => {
      setSeconds((prev) => {
        if (prev >= duration) {
          setPlaying(false);
          return 0;
        }
        synthRef.current?.playSoftNote();
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [playing, hasRealAudio, duration]);

  useEffect(() => {
    return () => {
      synthRef.current?.dispose();
      synthRef.current = null;
    };
  }, []);

  const togglePlay = () => setPlaying((prev) => !prev);
  const progressPercent = duration > 0 ? Math.min(100, Math.round((seconds / duration) * 100)) : 0;

  return {
    playing,
    seconds,
    duration,
    progressPercent,
    hasRealAudio,
    audioElRef,
    setDuration,
    setSeconds,
    setPlaying,
    togglePlay,
  };
}
