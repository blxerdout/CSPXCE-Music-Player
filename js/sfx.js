// sfx.js — Synthesized UI sound effects via Web Audio API

const SFX = (() => {
  let ctx = null;

  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Gain envelope: quick attack, exponential decay
  function env(ac, t, peak, decay) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    return g;
  }

  // Filtered noise burst
  function noiseBurst(ac, t, freq, q, peak, decay) {
    const len  = Math.ceil(ac.sampleRate * (decay + 0.02));
    const buf  = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const src = ac.createBufferSource();
    src.buffer = buf;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = q;

    src.connect(bp).connect(env(ac, t, peak, decay)).connect(ac.destination);
    src.start(t);
  }

  // Panel / album open: a light switch snapping on
  function panelOpen() {
    const ac = getCtx();
    const t  = ac.currentTime;

    // Main snap
    noiseBurst(ac, t, 2200, 3, 0.45, 0.012);

    // Tiny mechanical body under the snap
    const osc = ac.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(900, t);
    osc.frequency.exponentialRampToValueAtTime(500, t + 0.02);
    osc.connect(env(ac, t, 0.05, 0.02)).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.04);

    // Bright settle tick right after
    noiseBurst(ac, t + 0.012, 5000, 2, 0.2, 0.008);
  }

  return { panelOpen };
})();
