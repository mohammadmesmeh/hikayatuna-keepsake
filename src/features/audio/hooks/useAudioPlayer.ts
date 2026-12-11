'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
    if (!hasRealAudio) {
      setDuration(defaultDurationSeconds);
    }
  }, [hasRealAudio, defaultDurationSeconds]);

  useEffect(() => {
    if (!hasRealAudio) return;
    const el = audioElRef.current;
    if (!el) return;

    if (playing) {
      void el.play().catch(() => setPlaying(false));
    } else {
      el.pause();
    }
  }, [hasRealAudio, playing]);

  useEffect(() => {
    if (hasRealAudio || !playing) return;

    if (!synthRef.current) {
      synthRef.current = new MelodySynth();
    }

    synthRef.current.playSoftNote();
    const interval = window.setInterval(() => {
      synthRef.current?.playSoftNote();
      setSeconds((prev) => Math.min(prev + 1, duration));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [playing, hasRealAudio, duration]);

  useEffect(() => {
    if (hasRealAudio || !playing || duration <= 0) return;
    if (seconds < duration) return;

    setPlaying(false);
    setSeconds(0);
  }, [duration, hasRealAudio, playing, seconds]);

  useEffect(() => {
    return () => {
      synthRef.current?.dispose();
      synthRef.current = null;
    };
  }, []);

  const togglePlay = useCallback(() => setPlaying((prev) => !prev), []);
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
