export interface AudioPlayerState {
  playing: boolean;
  seconds: number;
  duration: number;
  progressPercent: number;
  hasRealAudio: boolean;
}
