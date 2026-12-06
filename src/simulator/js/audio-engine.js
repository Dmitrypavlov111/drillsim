// =========================================================================
// audio-engine.js — реконструирован из index.html (строки 4069–4176)
// RigAudioEngine — звуковой движок буровой на Web Audio API: гул мотора СВП, тревожная сирена, щелчки кнопок, гидравлический клац.
// =========================================================================
class RigAudioEngine {
    constructor() {
        this.enabled = true;
        this.ctx = null;
        this.motorGain = null;
        this.motorOsc = null;
        this.alarmGain = null;
        this.alarmOsc = null;
    }
    init() {
        if (this.ctx) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
            
            // Моторный гул СВП
            this.motorOsc = this.ctx.createOscillator();
            this.motorOsc.type = 'triangle';
            this.motorOsc.frequency.value = 55;
            this.motorGain = this.ctx.createGain();
            this.motorGain.gain.value = 0.0;
            this.motorOsc.connect(this.motorGain);
            this.motorGain.connect(this.ctx.destination);
            this.motorOsc.start();

            // Тревожный зуммер сирены
            this.alarmOsc = this.ctx.createOscillator();
            this.alarmOsc.type = 'sawtooth';
            this.alarmOsc.frequency.value = 750;
            this.alarmGain = this.ctx.createGain();
            this.alarmGain.gain.value = 0.0;
            this.alarmOsc.connect(this.alarmGain);
            this.alarmGain.connect(this.ctx.destination);
            this.alarmOsc.start();
        } catch (e) {
            console.log('Web Audio API not supported', e);
        }
    }
    playClick(freq = 600, duration = 0.04, type = 'sine') {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            if (this.ctx.state === 'suspended') this.ctx.resume();
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            g.gain.setValueAtTime(0.15, this.ctx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.connect(g);
            g.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch(err) {}
    }
    playHydraulicClunk() {
        this.playClick(140, 0.12, 'square');
    }
    playErrorBuzzer() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            if (this.ctx.state === 'suspended') this.ctx.resume();
            const now = this.ctx.currentTime;
            [220, 185, 140].forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(freq, now + idx * 0.14);
                g.gain.setValueAtTime(0.16, now + idx * 0.14);
                g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.13);
                osc.connect(g);
                g.connect(this.ctx.destination);
                osc.start(now + idx * 0.14);
                osc.stop(now + idx * 0.14 + 0.14);
            });
        } catch(err) {}
    }
    updateContinuous(tdsEnabled, actualRpm, pumpOn, sirenActive) {
        if (!this.ctx) return;
        if (!this.enabled) {
            this.motorGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
            this.alarmGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
            return;
        }
        let targetGain = 0;
        if (tdsEnabled) targetGain += 0.018;
        if (actualRpm > 0) targetGain += Math.min(0.055, (actualRpm / 228) * 0.055);
        if (pumpOn) targetGain += 0.015;
        const freq = 48 + (actualRpm / 228) * 135;
        this.motorOsc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.1);
        this.motorGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.1);

        if (sirenActive) {
            const pulse = Math.sin(performance.now() * 0.015) > 0 ? 0.05 : 0.01;
            this.alarmOsc.frequency.setValueAtTime(pulse > 0.02 ? 920 : 680, this.ctx.currentTime);
            this.alarmGain.gain.setTargetAtTime(pulse, this.ctx.currentTime, 0.03);
        } else {
            this.alarmGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
        }
    }
}

const audio = new RigAudioEngine();

// --- СОСТОЯНИЕ СИМУЛЯТОРА ВЕРХНЕГО ПРИВОДА TDS-11SA ---
