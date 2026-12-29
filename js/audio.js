// =====================================================================
// TRILHA SONORA (LIRA GREGA WEB AUDIO + SUPORTE A MP3 PERSONALIZADO)
// =====================================================================
window.Temple2003 = window.Temple2003 || {};

window.Temple2003.Audio = (() => {
  const CFG = window.Temple2003.CONFIG;

  let audioCtx = null;
  let masterGain = null;
  let delayNode = null;
  let delayFeedback = null;
  let musicTimer = null;
  let soundOn = true;
  let isPlaying = false;
  let usingCustomFile = false;

  // Progressão suave estilo lira clássica (Am9 -> Fmaj7 -> Cmaj7 -> G6)
  const ARPEGGIO = [
    220.00, 261.63, 329.63, 493.88, 392.00, 329.63,
    174.61, 220.00, 261.63, 329.63, 392.00, 329.63,
    261.63, 329.63, 392.00, 493.88, 523.25, 392.00,
    196.00, 246.94, 293.66, 392.00, 440.00, 329.63
  ];
  let step = 0;

  function ensureContext() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return audioCtx;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = soundOn ? 0.14 : 0.0;

    // Eco suave de templo de mármore
    delayNode = audioCtx.createDelay(1.0);
    delayNode.delayTime.value = 0.36;
    delayFeedback = audioCtx.createGain();
    delayFeedback.gain.value = 0.28;

    const wetFilter = audioCtx.createBiquadFilter();
    wetFilter.type = "lowpass";
    wetFilter.frequency.value = 1800;

    masterGain.connect(audioCtx.destination);
    masterGain.connect(delayNode);
    delayNode.connect(wetFilter);
    wetFilter.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    wetFilter.connect(audioCtx.destination);

    return audioCtx;
  }

  function playLyreNote(freq, duration = 2.6, volume = 0.26) {
    const ctx = ensureContext();
    if (!ctx || !soundOn) return;
    const now = ctx.currentTime;

    // Fundamental quente (triangle) + harmônico suave (sine uma oitava acima)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, now);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.18;

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.08);
    osc2.stop(now + duration + 0.08);
  }

  function startSynthLoop() {
    if (musicTimer) return;
    ensureContext();
    isPlaying = true;

    const tick = () => {
      if (!isPlaying || !soundOn) return;
      const freq = ARPEGGIO[step % ARPEGGIO.length];
      step++;
      playLyreNote(freq, 2.5, 0.24);
    };

    tick();
    musicTimer = setInterval(tick, 1180);
  }

  function start() {
    const bgAudio = document.getElementById("bg-music");
    if (CFG.customAudioSrc && bgAudio) {
      if (!bgAudio.getAttribute("src")) {
        bgAudio.setAttribute("src", CFG.customAudioSrc);
      }
      bgAudio.volume = 0.38;
      bgAudio.muted = !soundOn;
      bgAudio.play()
        .then(() => {
          usingCustomFile = true;
          isPlaying = true;
        })
        .catch(() => {
          usingCustomFile = false;
          startSynthLoop();
        });
      return;
    }
    startSynthLoop();
  }

  function pause() {
    isPlaying = false;
    const bgAudio = document.getElementById("bg-music");
    if (bgAudio && usingCustomFile) {
      bgAudio.pause();
    }
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(0.0, audioCtx.currentTime, 0.08);
    }
  }

  function toggleMute() {
    soundOn = !soundOn;
    const bgAudio = document.getElementById("bg-music");
    if (bgAudio && usingCustomFile) {
      bgAudio.muted = !soundOn;
    }
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(soundOn ? 0.14 : 0.0, audioCtx.currentTime, 0.08);
    }
    return soundOn;
  }

  function isSoundOn() {
    return soundOn;
  }

  // Acorde dourado ao abrir os portões do templo
  function playUnlockChime() {
    if (!soundOn) return;
    ensureContext();
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(0.14, audioCtx.currentTime, 0.05);
    }
    [261.63, 329.63, 392.00, 523.25, 659.25].forEach((freq, i) => {
      setTimeout(() => playLyreNote(freq, 2.2, 0.2), i * 95);
    });
  }

  // Som cintilante para easter egg e clique no coração
  function playSparkleSound() {
    if (!soundOn) return;
    ensureContext();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      setTimeout(() => playLyreNote(freq, 1.3, 0.16), i * 65);
    });
  }

  // Efeito realista de página de pergaminho virando
  function playPageFlipSound() {
    if (!soundOn) return;
    const ctx = ensureContext();
    if (!ctx) return;

    const duration = 0.24;
    const sampleRate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.sin((i / data.length) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * (1 - (i / data.length) * 0.4);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2200, ctx.currentTime + duration);
    filter.Q.value = 1.5;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.24, ctx.currentTime + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  return {
    start,
    pause,
    toggleMute,
    isSoundOn,
    playUnlockChime,
    playSparkleSound,
    playPageFlipSound
  };
})();
