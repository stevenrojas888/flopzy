class SoundEngine {
    constructor() {
        this.ctx = null;
        this.muted = false;
    }

    _ensureCtx() {
        if (this.muted) return null;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    _tone(freq, duration, type = 'sine', gainVal = 0.12, delay = 0) {
        const ctx = this._ensureCtx();
        if (!ctx) return;

        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + duration + 0.02);
    }

    _noise(duration, filterFreq = 1200, gainVal = 0.08, delay = 0) {
        const ctx = this._ensureCtx();
        if (!ctx) return;

        const bufferSize = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const now = ctx.currentTime + delay;
        const src = ctx.createBufferSource();
        src.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(filterFreq, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(gainVal, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        src.start(now);
        src.stop(now + duration + 0.02);
    }

    deal() {
        this._noise(0.07, 1800, 0.09);
    }

    flip() {
        this._noise(0.05, 2400, 0.11);
        this._tone(520, 0.04, 'triangle', 0.05);
    }

    chips() {
        this._tone(1650, 0.05, 'triangle', 0.08, 0);
        this._tone(2100, 0.05, 'triangle', 0.07, 0.045);
        this._tone(1850, 0.06, 'triangle', 0.06, 0.09);
    }

    check() {
        this._tone(140, 0.08, 'sine', 0.16);
    }

    fold() {
        this._noise(0.09, 900, 0.07);
        this._tone(220, 0.08, 'sine', 0.05);
    }

    allin() {
        this.chips();
        this._tone(440, 0.12, 'triangle', 0.08, 0.12);
        this._tone(660, 0.18, 'triangle', 0.09, 0.22);
    }

    turn() {
        this._tone(784, 0.09, 'sine', 0.08, 0);
        this._tone(988, 0.12, 'sine', 0.08, 0.08);
    }

    win() {
        this._tone(523.25, 0.12, 'triangle', 0.1, 0);
        this._tone(659.25, 0.12, 'triangle', 0.1, 0.1);
        this._tone(783.99, 0.22, 'triangle', 0.12, 0.2);
    }

    dice() {
        this._noise(0.035, 1800, 0.12, 0);
        this._tone(240, 0.03, 'triangle', 0.08, 0.02);
        this._noise(0.03, 2100, 0.10, 0.08);
        this._tone(290, 0.03, 'triangle', 0.07, 0.10);
        this._noise(0.028, 1600, 0.08, 0.18);
    }
}

export const sound = new SoundEngine();
