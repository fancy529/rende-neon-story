export class AudioController {
  enabled = false;
  context = null;
  master = null;
  ambient = null;
  filter = null;
  scene = 0;

  async toggle() {
    if (this.enabled) {
      this.enabled = false;
      this.master.gain.setTargetAtTime(0, this.context.currentTime, .055);
      return false;
    }
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return false;
    try {
      if (!this.context) {
        this.context = new Context();
        this.master = this.context.createGain();
        this.master.gain.value = 0;
        this.master.connect(this.context.destination);
        this.startAmbience();
      }
      await this.context.resume();
      this.master.gain.setTargetAtTime(.44, this.context.currentTime, .13);
      this.enabled = true;
      this.setScene(this.scene);
      return true;
    } catch { return false; }
  }

  startAmbience() {
    const context = this.context;
    const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
    const sample = buffer.getChannelData(0);
    let current = 0;
    for (let index = 0; index < sample.length; index++) {
      current = current * .975 + (Math.random() * 2 - 1) * .022;
      sample[index] = current;
    }
    const noise = context.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    this.filter = context.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.ambient = context.createGain();
    this.ambient.gain.value = .14;
    noise.connect(this.filter).connect(this.ambient).connect(this.master);
    noise.start();
  }

  setScene(scene) {
    this.scene = scene;
    if (!this.context) return;
    const time = this.context.currentTime;
    this.filter.frequency.setTargetAtTime([510, 110, 280, 420, 650, 145][scene] ?? 290, time, .5);
    this.ambient.gain.setTargetAtTime(scene === 4 ? .42 : scene === 1 || scene === 5 ? .08 : .24, time, .5);
  }

  cue(kind = 'click') {
    if (!this.enabled) return;
    const time = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    const power = kind === 'power';
    osc.type = power ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(power ? 100 : kind === 'glass' ? 1180 : 430, time);
    osc.frequency.exponentialRampToValueAtTime(power ? 58 : 280, time + .18);
    gain.gain.setValueAtTime(.001, time);
    gain.gain.exponentialRampToValueAtTime(power ? .24 : .075, time + .025);
    gain.gain.exponentialRampToValueAtTime(.001, time + (power ? .75 : .21));
    osc.connect(gain).connect(this.master);
    osc.start(time);
    osc.stop(time + .8);
  }
}
