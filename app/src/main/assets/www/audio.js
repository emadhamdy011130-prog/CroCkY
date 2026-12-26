/* CroCkY Web Audio API Synthesizer + Android Haptic Bridge */
(function (global) {
  'use strict';

  class CroCkYAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.haptics = true;
      this.musicOn = true;
      this.comboCount = 0;
      this.lastGemTime = 0;
      this.musicTimer = null;
      this.musicStep = 0;
      this.paused = false;
      try {
        this.muted = localStorage.getItem('crocky_muted') === '1';
        this.haptics = localStorage.getItem('crocky_haptics') !== '0';
        this.musicOn = localStorage.getItem('crocky_music') !== '0';
      } catch (e) {}
    }

    unlock() {
      if (!this.ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (AC) {
          this.ctx = new AC();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this._syncMusic();
    }

    setMusic(on) {
      this.musicOn = !!on;
      try { localStorage.setItem('crocky_music', this.musicOn ? '1' : '0'); } catch (e) {}
      this._syncMusic();
    }

    setHaptics(on) {
      this.haptics = !!on;
      try { localStorage.setItem('crocky_haptics', this.haptics ? '1' : '0'); } catch (e) {}
    }

    setPaused(paused) {
      this.paused = !!paused;
      this._syncMusic();
    }

    _syncMusic() {
      const shouldPlay = this.musicOn && !this.muted && !this.paused && !!this.ctx;
      if (shouldPlay && !this.musicTimer) {
        const notes = [196, 233.08, 261.63, 293.66, 329.63, 293.66, 261.63, 233.08];
        this.musicTimer = setInterval(() => {
          if (this.muted || this.paused || !this.ctx || this.ctx.state !== 'running') return;
          const f = notes[this.musicStep % notes.length];
          this.musicStep++;
          this._tone(f, f * 1.01, 0.42, 'sine', 0.028);
          if (this.musicStep % 4 === 1) {
            this._tone(f / 2, f / 2, 0.9, 'triangle', 0.022);
          }
        }, 480);
      } else if (!shouldPlay && this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      try {
        localStorage.setItem('crocky_muted', this.muted ? '1' : '0');
      } catch (e) {}
      this._syncMusic();
      if (!this.muted) {
        this.unlock();
        this.playClick();
      }
      return this.muted;
    }

    vibrate(ms) {
      if (!this.haptics || this.muted) return;
      try {
        if (global.AndroidBridge && typeof global.AndroidBridge.vibrate === 'function') {
          global.AndroidBridge.vibrate(ms);
        } else if (navigator.vibrate) {
          navigator.vibrate(ms);
        }
      } catch (e) {}
    }

    _tone(freq, endFreq, dur, type, vol, delay = 0) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(Math.max(30, freq), now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    _noise(dur, vol, filterFreq, delay = 0) {
      if (this.muted || !this.ctx) return;
      const sampleRate = this.ctx.sampleRate;
      const len = Math.max(1, Math.floor(sampleRate * dur));
      const buffer = this.ctx.createBuffer(1, len, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq || 900, this.ctx.currentTime + delay);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, this.ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(this.ctx.currentTime + delay);
    }

    playClick() {
      this._tone(520, 740, 0.06, 'triangle', 0.12);
    }

    playStep() {
      this._tone(160, 110, 0.045, 'triangle', 0.05);
    }

    playDig() {
      this._noise(0.09, 0.18, 680);
      this._tone(150, 90, 0.07, 'square', 0.045);
      this.vibrate(12);
    }

    playChomp() {
      this._tone(340, 120, 0.08, 'sawtooth', 0.09);
      this._tone(520, 220, 0.06, 'triangle', 0.08, 0.05);
      this._noise(0.06, 0.12, 1200, 0.03);
      this.vibrate(18);
    }

    playPush() {
      this._noise(0.11, 0.14, 340);
      this._tone(95, 72, 0.1, 'sawtooth', 0.07);
      this.vibrate(22);
    }

    playBoulderThud() {
      this._noise(0.12, 0.2, 260);
      this._tone(110, 42, 0.12, 'sine', 0.18);
    }

    playGem() {
      const now = performance.now();
      if (now - this.lastGemTime < 1400) {
        this.comboCount = Math.min(this.comboCount + 1, 8);
      } else {
        this.comboCount = 0;
      }
      this.lastGemTime = now;
      const base = 523.25 * Math.pow(1.06, this.comboCount * 2);
      this._tone(base, base * 1.25, 0.12, 'sine', 0.16);
      this._tone(base * 1.5, base * 2, 0.16, 'triangle', 0.1, 0.055);
      this.vibrate(16);
    }

    playDuck() {
      // Funny rubber duck quack!
      this._tone(680, 960, 0.07, 'sawtooth', 0.1);
      this._tone(920, 440, 0.14, 'sawtooth', 0.11, 0.06);
      this._tone(520, 780, 0.08, 'triangle', 0.08, 0.15);
      this.vibrate(28);
    }

    playKey() {
      this._tone(659, 987, 0.1, 'triangle', 0.16);
      this._tone(987, 1318, 0.18, 'sine', 0.15, 0.09);
      this.vibrate(25);
    }

    playPortal() {
      this._tone(300, 900, 0.18, 'sine', 0.14);
      this._tone(800, 260, 0.22, 'triangle', 0.12, 0.08);
      this.vibrate(24);
    }

    playMagic() {
      this._tone(740, 1480, 0.16, 'sine', 0.12);
      this._tone(1110, 1760, 0.18, 'triangle', 0.08, 0.06);
    }

    playExitOpen() {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, i) => {
        this._tone(n, n * 1.02, 0.22, 'triangle', 0.14, i * 0.09);
      });
      this.vibrate(40);
    }

    playExplosion() {
      this._noise(0.45, 0.36, 480);
      this._tone(120, 28, 0.38, 'sawtooth', 0.22);
      this._tone(70, 24, 0.42, 'sine', 0.25, 0.03);
      this.vibrate(110);
    }

    playHurt() {
      this._tone(320, 120, 0.22, 'sawtooth', 0.15);
      this._tone(240, 80, 0.28, 'triangle', 0.14, 0.1);
      this.vibrate(140);
    }

    playWin() {
      const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const times = [0, 0.1, 0.2, 0.32, 0.46, 0.56];
      melody.forEach((f, i) => {
        this._tone(f, f * 1.01, i === melody.length - 1 ? 0.38 : 0.14, 'triangle', 0.16, times[i]);
      });
      this.vibrate(60);
    }

    playLose() {
      const notes = [330, 311, 293, 233];
      notes.forEach((f, i) => {
        this._tone(f, f * 0.94, i === 3 ? 0.42 : 0.18, 'sawtooth', 0.11, i * 0.16);
      });
    }

    playIdleSneeze() {
      this._tone(280, 480, 0.12, 'triangle', 0.06);
      this._noise(0.14, 0.12, 1800, 0.16);
    }

    playIdleFlySnap() {
      this._tone(780, 240, 0.06, 'triangle', 0.07);
      this._tone(220, 160, 0.05, 'sine', 0.06, 0.05);
    }

    playTick() {
      this._tone(880, 720, 0.04, 'square', 0.04);
    }

    playCombo(combo) {
      const base = 440 * Math.pow(1.09, Math.min(combo, 12));
      this._tone(base, base * 1.5, 0.14, 'triangle', 0.14);
      this._tone(base * 1.5, base * 2, 0.18, 'sine', 0.1, 0.06);
      this.vibrate(26);
    }

    playShield() {
      this._tone(523, 784, 0.12, 'sine', 0.14);
      this._tone(784, 1046, 0.2, 'triangle', 0.12, 0.09);
      this.vibrate(30);
    }

    playShieldBreak() {
      this._noise(0.2, 0.2, 1400);
      this._tone(880, 220, 0.22, 'triangle', 0.16);
      this.vibrate(70);
    }

    playClock() {
      this._tone(740, 988, 0.09, 'sine', 0.13);
      this._tone(988, 1318, 0.16, 'triangle', 0.12, 0.08);
      this.vibrate(20);
    }

    playAchievement() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this._tone(f, f * 1.01, 0.22, 'triangle', 0.14, i * 0.08);
      });
      this.vibrate(45);
    }

    playStar(starIndex) {
      this._tone(660 + starIndex * 180, 880 + starIndex * 220, 0.2, 'sine', 0.14);
      this.vibrate(18);
    }
  }

  global.crockyAudio = new CroCkYAudio();
})(window);
