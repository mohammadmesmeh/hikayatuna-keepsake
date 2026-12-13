export const SUPPORTED_AUDIO_MIME_TYPES = [
  'audio/mpeg',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
  'audio/webm',
] as const;

export type SupportedAudioMimeType = (typeof SUPPORTED_AUDIO_MIME_TYPES)[number];

export type AudioPlaybackStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'ended'
  | 'error'
  | 'unavailable';

export interface AudioPlayerController {
  status: AudioPlaybackStatus;
  hasAudio: boolean;
  playing: boolean;
  loading: boolean;
  errorMessage: string | null;
  seconds: number;
  duration: number;
  progressPercent: number;
  togglePlay: () => void;
  startFromInteraction: () => void;
  stop: () => void;
}
