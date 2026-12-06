const MELODY_NOTES = [
  261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63,
  293.66, 349.23, 440.0, 523.25, 493.88, 392.0, 329.63,
] as const;

export class MelodySynth {
  private audioCtx: AudioContext | null = null;
  private noteIndex = 0;

  playSoftNote(): void {
    try {
      if (!this.audioCtx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.audioCtx = new AudioCtx();
      }

      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      const freq = MELODY_NOTES[this.noteIndex % MELODY_NOTES.length] ?? 261.63;
      this.noteIndex += 1;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 1.0);
    } catch {
      // Optional audio playback fallback
    }
  }

  dispose(): void {
    if (this.audioCtx) {
      void this.audioCtx.close();
      this.audioCtx = null;
    }
  }
}
