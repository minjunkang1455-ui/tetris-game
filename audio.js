// Web Audio API Synthesizer for Retro Tetris Sound Effects and BGM
class SoundController {
    constructor() {
        this.ctx = null;
        this.soundEnabled = true;
        this.musicEnabled = false;
        this.bgmPlaying = false;
        this.bgmTimer = null;
        this.masterVolume = 0.3;
        this.musicVolume = 0.15;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playMove() {
        if (!this.soundEnabled || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.04);
        gain.gain.setValueAtTime(this.masterVolume * 0.4, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.04);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
    }

    playRotate() {
        if (!this.soundEnabled || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.06);
        gain.gain.setValueAtTime(this.masterVolume * 0.5, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.06);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
    }

    playHold() {
        if (!this.soundEnabled || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.linearRampToValueAtTime(520, now + 0.08);
        gain.gain.setValueAtTime(this.masterVolume * 0.5, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
    }

    playHardDrop() {
        if (!this.soundEnabled || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);
        gain.gain.setValueAtTime(this.masterVolume * 0.8, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
    }

    playLock() {
        if (!this.soundEnabled || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime;
        osc.type = 'square';
        osc.frequency.setValueAtTime(120, now);
        gain.gain.setValueAtTime(this.masterVolume * 0.3, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.05);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
    }

    playLineClear(lines = 1) {
        if (!this.soundEnabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (lines === 4) {
            // Tetris Fanfare
            const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
            notes.forEach((freq, i) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                const t = now + i * 0.06;
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(this.masterVolume * 0.6, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.18);
            });
        } else {
            // Normal clear
            const notes = [330, 440, 550, 660].slice(0, lines + 1);
            notes.forEach((freq, i) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                const t = now + i * 0.05;
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(this.masterVolume * 0.5, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.14);
            });
        }
    }

    playLevelUp() {
        if (!this.soundEnabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((f, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const t = now + i * 0.08;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(this.masterVolume * 0.6, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.2);
        });
    }

    playGameOver() {
        if (!this.soundEnabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = [440, 415.3, 392, 349.2, 311.1, 261.6];
        notes.forEach((f, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const t = now + i * 0.12;
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(this.masterVolume * 0.4, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.22);
        });
    }

    // 8-bit Korobeiniki Background Music Synthesizer
    toggleMusic() {
        this.init();
        this.musicEnabled = !this.musicEnabled;
        if (this.musicEnabled) {
            this.startMusic();
        } else {
            this.stopMusic();
        }
        return this.musicEnabled;
    }

    startMusic() {
        if (!this.ctx || this.bgmPlaying) return;
        this.bgmPlaying = true;
        this.playBgmLoop();
    }

    stopMusic() {
        this.bgmPlaying = false;
        if (this.bgmTimer) {
            clearTimeout(this.bgmTimer);
            this.bgmTimer = null;
        }
    }

    playBgmLoop() {
        if (!this.bgmPlaying || !this.musicEnabled || !this.ctx) return;

        // Korobeiniki Melody Notes [pitch, duration in 16th notes]
        // E5=659.25, B4=493.88, C5=523.25, D5=587.33, A4=440, G4=392, F4=349.23, E4=329.63, G#4=415.30
        const tempo = 140; // BPM
        const sixteenth = 60 / tempo / 4; // duration of one 16th note in seconds

        const melody = [
            // Bar 1
            [659.25, 4], [493.88, 2], [523.25, 2], [587.33, 4], [523.25, 2], [493.88, 2],
            // Bar 2
            [440.00, 4], [440.00, 2], [523.25, 2], [659.25, 4], [587.33, 2], [523.25, 2],
            // Bar 3
            [493.88, 6], [523.25, 2], [587.33, 4], [659.25, 4],
            // Bar 4
            [523.25, 4], [440.00, 4], [440.00, 4], [0, 4],
            // Bar 5
            [0, 2], [587.33, 4], [698.46, 2], [880.00, 4], [783.99, 2], [698.46, 2],
            // Bar 6
            [659.25, 6], [523.25, 2], [659.25, 4], [587.33, 2], [523.25, 2],
            // Bar 7
            [493.88, 4], [493.88, 2], [523.25, 2], [587.33, 4], [659.25, 4],
            // Bar 8
            [523.25, 4], [440.00, 4], [440.00, 4], [0, 4]
        ];

        let curTime = this.ctx.currentTime + 0.05;
        melody.forEach(([freq, dur]) => {
            const durationSec = dur * sixteenth;
            if (freq > 0) {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'square';
                osc.frequency.setValueAtTime(freq, curTime);

                const noteLen = Math.max(0.01, durationSec * 0.82);
                gain.gain.setValueAtTime(this.musicVolume, curTime);
                gain.gain.setValueAtTime(this.musicVolume * 0.7, curTime + noteLen * 0.5);
                gain.gain.exponentialRampToValueAtTime(0.001, curTime + noteLen);

                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(curTime);
                osc.stop(curTime + noteLen);
            }
            curTime += durationSec;
        });

        const totalDurationMs = (curTime - this.ctx.currentTime) * 1000;
        this.bgmTimer = setTimeout(() => {
            if (this.bgmPlaying) {
                this.playBgmLoop();
            }
        }, totalDurationMs - 100);
    }
}

window.soundController = new SoundController();
