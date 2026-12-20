'use client';

import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from 'react';
import type { AudioPlaybackStatus, AudioPlayerController } from '../types/audio.types';

interface UseAudioPlayerOptions {
  audioUrl: string;
  enabled: boolean;
  defaultDurationSeconds?: number;
}

export interface UseAudioPlayerResult extends AudioPlayerController {
  audioElRef: React.RefObject<HTMLAudioElement | null>;
  audioUrl: string;
  onLoadStart: () => void;
  onLoadedMetadata: (event: SyntheticEvent<HTMLAudioElement>) => void;
  onCanPlay: () => void;
  onTimeUpdate: (event: SyntheticEvent<HTMLAudioElement>) => void;
  onEnded: () => void;
  onError: () => void;
}

export function useAudioPlayer({
  audioUrl,
  enabled,
  defaultDurationSeconds = 0,
}: UseAudioPlayerOptions): UseAudioPlayerResult {
  const hasAudio = Boolean(enabled && audioUrl.trim());
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const startedOnceRef = useRef(false);

  const [status, setStatus] = useState<AudioPlaybackStatus>(
    hasAudio ? 'idle' : 'unavailable',
  );
  const [seconds, setSeconds] = useState(0);
  const [duration, setDuration] = useState(defaultDurationSeconds);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!hasAudio) {
      setStatus('unavailable');
      setSeconds(0);
      setDuration(defaultDurationSeconds);
      return;
    }
    startedOnceRef.current = false;
    setStatus('idle');
    setErrorMessage(null);
    const el = audioElRef.current;
    if (el) {
      el.load();
    }
  }, [hasAudio, audioUrl, defaultDurationSeconds]);

  useEffect(() => {
    return () => {
      const el = audioElRef.current;
      if (el) {
        el.pause();
        el.currentTime = 0;
      }
    };
  }, []);

  const playAudio = useCallback(() => {
    if (!hasAudio) return;
    const el = audioElRef.current;
    if (!el) return;

    setErrorMessage(null);
    setStatus('loading');

    void el
      .play()
      .then(() => {
        setStatus('playing');
      })
      .catch(() => {
        setStatus('error');
        setErrorMessage('تعذر تشغيل الرسالة الصوتية، اضغطي لإعادة المحاولة.');
      });
  }, [hasAudio]);

  const pauseAudio = useCallback(() => {
    const el = audioElRef.current;
    if (!el) return;
    el.pause();
    setStatus('paused');
  }, []);

  const togglePlay = useCallback(() => {
    if (!hasAudio) return;
    if (status === 'playing') {
      pauseAudio();
    } else {
      playAudio();
    }
  }, [hasAudio, status, pauseAudio, playAudio]);

  const startFromInteraction = useCallback(() => {
    if (!hasAudio || startedOnceRef.current) return;
    startedOnceRef.current = true;
    playAudio();
  }, [hasAudio, playAudio]);

  const stop = useCallback(() => {
    const el = audioElRef.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
    setSeconds(0);
    setStatus(hasAudio ? 'idle' : 'unavailable');
  }, [hasAudio]);

  const onLoadStart = useCallback(() => {
    // Do not force 'loading' on passive metadata load; playAudio() owns active loading state.
  }, []);

  const onLoadedMetadata = useCallback((event: SyntheticEvent<HTMLAudioElement>) => {
    const loaded = event.currentTarget.duration;
    if (Number.isFinite(loaded) && loaded > 0) {
      setDuration(Math.round(loaded));
    }
  }, []);

  const onCanPlay = useCallback(() => {
    setStatus((prev) => (prev === 'loading' ? 'idle' : prev));
  }, []);

  const onTimeUpdate = useCallback((event: SyntheticEvent<HTMLAudioElement>) => {
    setSeconds(Math.floor(event.currentTarget.currentTime));
  }, []);

  const onEnded = useCallback(() => {
    setStatus('ended');
    setSeconds(0);
  }, []);

  const onError = useCallback(() => {
    setStatus('error');
    setErrorMessage('تعذر تحميل ملف الرسالة الصوتية.');
  }, []);

  const progressPercent =
    duration > 0 ? Math.min(100, Math.round((seconds / duration) * 100)) : 0;

  return {
    status,
    hasAudio,
    playing: status === 'playing',
    loading: status === 'loading',
    errorMessage,
    seconds,
    duration,
    progressPercent,
    audioElRef,
    audioUrl,
    togglePlay,
    startFromInteraction,
    stop,
    onLoadStart,
    onLoadedMetadata,
    onCanPlay,
    onTimeUpdate,
    onEnded,
    onError,
  };
}
