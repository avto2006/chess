type SoundEvent = 'move' | 'capture' | 'check' | 'castle' | 'gameOver';

class ChessSoundManager {
  private ctx: AudioContext | null = null;
  private enabled = true;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(val: boolean): void {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public play(event: SoundEvent): void {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    switch (event) {
      case 'move':
        this.playTone(ctx, now, 220, 140, 0.075, 'triangle', 0.16);
        break;
      case 'capture':
        this.playTone(ctx, now, 310, 110, 0.1, 'sawtooth', 0.14);
        this.playTone(ctx, now + 0.02, 160, 90, 0.09, 'sine', 0.18);
        break;
      case 'castle':
        this.playTone(ctx, now, 240, 160, 0.065, 'triangle', 0.15);
        this.playTone(ctx, now + 0.09, 280, 190, 0.07, 'triangle', 0.15);
        break;
      case 'check':
        this.playTone(ctx, now, 520, 440, 0.12, 'sine', 0.18);
        this.playTone(ctx, now + 0.07, 660, 540, 0.14, 'triangle', 0.13);
        break;
      case 'gameOver':
        this.playTone(ctx, now, 392, 392, 0.14, 'sine', 0.16);
        this.playTone(ctx, now + 0.13, 494, 494, 0.14, 'sine', 0.16);
        this.playTone(ctx, now + 0.26, 587, 587, 0.24, 'sine', 0.18);
        break;
    }
  }

  private playTone(
    ctx: AudioContext,
    startTime: number,
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number
  ): void {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, startTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    } catch {
      // Ignore audio errors when browser blocks autoplay
    }
  }
}

export const soundManager = new ChessSoundManager();
