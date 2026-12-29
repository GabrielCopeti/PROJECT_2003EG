// =====================================================================
// CENA 3D MONUMENTAL EM 4 ATOS + CHUVA DE PÉTALAS E FAÍSCAS DOURADAS
// HiDPI, densidade adaptativa, pulsação sincronizada com a música,
// inércia suave, zoom, pausa automática no livro e Easter Egg 20.03.
// =====================================================================
window.Temple2003 = window.Temple2003 || {};

window.Temple2003.Scene3D = (() => {
  const CFG = window.Temple2003.CONFIG;
  const ASCII_CHARS = "@#%&$*+=<>";
  const GREEK_CHARS = "ΩΔΘΛΠΣΦΨΞ";

  let canvas = null;
  let ctx = null;
  let petalsCanvas = null;
  let petalsCtx = null;
  let codeStatusEl = null;
  let progressFillEl = null;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let isCompact = false;

  const sealPts = [];
  const templePts = [];
  const heartPts = [];
  const lanterns = [];
  const stars = [];
  const bursts = [];
  const petals = [];

  let sceneStarted = false;
  let paused = false;
  let pauseStartedAt = 0;
  let startTime = 0;

  let rotY = 0;
  let rotX = 0.18;
  let velY = 0;
  let velX = 0;
  let camZ = 7.95;
  let targetCamZ = 7.95;
  let smoothedEnergy = 0;

  let isDragging = false;
  let dragDist = 0;
  let lastX = 0;
  let lastY = 0;
  let lastStatusPhase = -1;

  let heartCenterScreen = { x: 0, y: 0, r: 140 };
  let sealCenterScreen = { x: 0, y: 0, r: 70 };
  let shockwaveDone = false;
  let rafId = null;

  let onHeartClickCb = null;
  let onEasterEggCb = null;

  function buildGeometry() {
    sealPts.length = 0;
    templePts.length = 0;
    heartPts.length = 0;
    lanterns.length = 0;
    stars.length = 0;

    isCompact = window.innerWidth < 640;

    const starCount = isCompact ? 110 : 185;
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        r: Math.random() * 1.55 + 0.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1.4,
        drift: 0.00014 + Math.random() * 0.00038
      });
    }

    // Ato 1: Brasão dourado 20.03
    const sealSteps = isCompact ? 72 : 96;
    for (let i = 0; i < sealSteps; i++) {
      const a = (i / sealSteps) * Math.PI * 2;
      const r = 2.05;
      sealPts.push({
        x: Math.cos(a) * r,
        y: -1.62,
        z: Math.sin(a) * r,
        ch: i % 5 === 0 ? GREEK_CHARS[i % GREEK_CHARS.length] : (i % 2 === 0 ? "·" : "═"),
        color: "#f3c978",
        glow: i % 10 === 0,
        birth: 0.1 + (i / sealSteps) * 1.3
      });
    }
    const dateStr = "20.03";
    for (let i = 0; i < dateStr.length; i++) {
      sealPts.push({
        x: (i - 2) * 0.30,
        y: -1.48,
        z: 0,
        ch: dateStr[i],
        color: "#fff4d2",
        size: 16,
        glow: true,
        birth: 0.6 + i * 0.15
      });
    }

    // Ato 2: Templo Grego
    const colPositions = [
      [-2.35, -1.15], [-1.42, -1.78], [1.42, -1.78], [2.35, -1.15],
      [-2.35, 1.15], [-1.42, 1.78], [1.42, 1.78], [2.35, 1.15]
    ];
    const ringSteps = isCompact ? 44 : 64;
    for (let step = 0; step < 3; step++) {
      const rad = 2.95 - step * 0.24;
      const y = -2.05 + step * 0.20;
      for (let i = 0; i < ringSteps; i++) {
        const a = (i / ringSteps) * Math.PI * 2;
        templePts.push({
          x: Math.cos(a) * rad,
          y,
          z: Math.sin(a) * rad,
          ch: step === 0 ? "▓" : (step === 1 ? "▒" : "░"),
          color: step === 2 ? "#e2e8f0" : (step === 1 ? "#94a3b8" : "#475569"),
          birth: 2.0 + step * 0.32 + (i / ringSteps) * 0.38
        });
      }
    }

    const fluteChars = ["║", "│", "░", "▒", "║", "│", "░", "▒"];
    const colSides = isCompact ? 6 : 8;
    const colRows = isCompact ? 10 : 13;

    colPositions.forEach(([cx, cz], idx) => {
      const colBirth = 2.4 + idx * 0.11;
      for (let s = 0; s < colSides; s++) {
        const a = (s / colSides) * Math.PI * 2;
        templePts.push({
          x: cx + Math.cos(a) * 0.21,
          y: -1.48,
          z: cz + Math.sin(a) * 0.21,
          ch: "▄",
          color: "#cbd5e1",
          birth: colBirth
        });
      }
      for (let row = 0; row < colRows; row++) {
        const y = -1.32 + row * (2.1 / colRows);
        const taper = 0.165 - row * 0.0022;
        for (let side = 0; side < colSides; side++) {
          const a = (side / colSides) * Math.PI * 2;
          templePts.push({
            x: cx + Math.cos(a) * taper,
            y,
            z: cz + Math.sin(a) * taper,
            ch: fluteChars[side % fluteChars.length],
            color: side % 2 === 0 ? "#cbd5e1" : "#64748b",
            birth: colBirth + row * 0.055
          });
        }
      }
      for (let side = 0; side < colSides; side++) {
        const a = (side / colSides) * Math.PI * 2;
        templePts.push({
          x: cx + Math.cos(a) * 0.22,
          y: 0.96,
          z: cz + Math.sin(a) * 0.22,
          ch: side % 2 === 0 ? "╦" : "╬",
          color: "#f3c978",
          glow: true,
          birth: colBirth + 0.78
        });
      }
    });

    const archSteps = isCompact ? 48 : 64;
    for (let i = 0; i < archSteps; i++) {
      const a = (i / archSteps) * Math.PI * 2;
      templePts.push({
        x: Math.cos(a) * 2.55,
        y: 1.12,
        z: Math.sin(a) * 1.92,
        ch: i % 4 === 0 ? "╬" : "═",
        color: i % 2 === 0 ? "#e7c278" : "#cbd5e1",
        glow: i % 8 === 0,
        birth: 3.7 + (i / archSteps) * 0.45
      });
    }

    // Ato 3: Coração 3D Monumental
    const heartWords = CFG.heartWords || ["AMOR", "ELO", "2ANOS", "20/03"];
    let wIdx = 0;
    const heartCenterY = 0.72;
    const vLayers = isCompact ? 19 : 26;
    const uSteps = isCompact ? 42 : 56;

    for (let v = 0; v < vLayers; v++) {
      const layer = (v / (vLayers - 1)) * 2 - 1;
      const thickness = Math.sqrt(Math.max(0.06, 1 - layer * layer));
      for (let u = 0; u < uSteps; u++) {
        const t = (u / uSteps) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const scale = 0.122;
        const x = hx * scale * (0.42 + 0.58 * thickness);
        const y = hy * scale * (0.42 + 0.58 * thickness) + heartCenterY;
        const z = layer * 1.18;

        const isWord = Math.random() < 0.23;
        const ch = isWord
          ? heartWords[wIdx++ % heartWords.length]
          : ASCII_CHARS[(u + v) % ASCII_CHARS.length];

        const distNorm = Math.hypot(x, y - heartCenterY) / 2.25;
        const isGold = Math.random() < 0.16;
        const color = distNorm > 0.80
          ? "#fecdd3"
          : (isGold ? "#f6d27a" : (z > 0.25 ? "#fb7185" : (z > -0.25 ? "#e11d48" : "#9f1239")));

        heartPts.push({
          x, y, z,
          ox: (Math.random() - 0.5) * 11,
          oy: (Math.random() - 0.5) * 8.5,
          oz: (Math.random() - 0.5) * 9.5,
          ch,
          color,
          isWord,
          glow: isGold || distNorm > 0.86,
          birth: 4.5 + (v / vLayers) * 1.9 + Math.random() * 0.55
        });
      }
    }

    const coreCount = isCompact ? 75 : 115;
    for (let i = 0; i < coreCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 0.72;
      const z = (Math.random() - 0.5) * 0.65;
      heartPts.push({
        x: Math.cos(a) * r,
        y: heartCenterY + Math.sin(a) * r * 0.85,
        z,
        ox: (Math.random() - 0.5) * 8,
        oy: (Math.random() - 0.5) * 8,
        oz: (Math.random() - 0.5) * 8,
        ch: Math.random() < 0.5 ? "✦" : "♥",
        color: Math.random() < 0.55 ? "#fff1d0" : "#fda4af",
        isWord: false,
        glow: true,
        birth: 4.9 + Math.random() * 1.4
      });
    }

    // Ato 4: Lanternas douradas ascendentes
    const lanternCount = isCompact ? 30 : 46;
    for (let i = 0; i < lanternCount; i++) {
      lanterns.push({
        x: (Math.random() - 0.5) * 7.8,
        y: -2.4 + Math.random() * 6.0,
        z: -2.4 + Math.random() * 4.4,
        speed: 0.22 + Math.random() * 0.28,
        sway: Math.random() * Math.PI * 2,
        ch: Math.random() < 0.5 ? "◊" : "✦"
      });
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (petalsCanvas && petalsCtx) {
      petalsCanvas.width = Math.floor(width * dpr);
      petalsCanvas.height = Math.floor(height * dpr);
      petalsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (width < 520 && targetCamZ < 9.2) {
      targetCamZ = 9.4;
      camZ = 9.4;
    } else if (width >= 520 && targetCamZ > 9.0 && camZ > 9.0) {
      targetCamZ = 7.95;
    }
  }

  function triggerBurst(sx, sy, count = 46, goldOnly = false) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1.6 + Math.random() * 5.2;
      bursts.push({
        x: sx,
        y: sy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 1,
        ch: Math.random() < 0.45 ? "✦" : (goldOnly ? "Ω" : "♥"),
        color: goldOnly
          ? (Math.random() < 0.5 ? "#fff4d2" : "#e7c278")
          : (Math.random() < 0.5 ? "#f5d08a" : "#fb7185")
      });
    }
  }

  // Chuva suave de pétalas carmesim e faíscas de ouro sobre a tela
  function launchPetals(count = 36) {
    const actual = isCompact ? Math.round(count * 0.7) : count;
    for (let i = 0; i < actual; i++) {
      const isPetal = Math.random() < 0.62;
      petals.push({
        x: Math.random() * width,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 1.1,
        vy: 1.2 + Math.random() * 1.9,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.05,
        swayPhase: Math.random() * Math.PI * 2,
        size: isPetal ? (5.5 + Math.random() * 5.5) : (2.2 + Math.random() * 2.4),
        isPetal,
        color: isPetal
          ? (Math.random() < 0.55 ? "#fb7185" : "#e11d48")
          : (Math.random() < 0.6 ? "#f5dfb0" : "#e7c278"),
        life: 1.0
      });
    }
  }

  function renderPetals(t) {
    if (!petalsCtx) return;
    petalsCtx.clearRect(0, 0, width, height);
    if (petals.length === 0) return;

    for (let i = petals.length - 1; i >= 0; i--) {
      const pt = petals[i];
      pt.x += pt.vx + Math.sin(t * 1.8 + pt.swayPhase) * 0.65;
      pt.y += pt.vy;
      pt.rot += pt.vRot;
      if (pt.y > height * 0.78) {
        pt.life -= 0.02;
      }
      if (pt.y > height + 30 || pt.life <= 0) {
        petals.splice(i, 1);
        continue;
      }

      petalsCtx.save();
      petalsCtx.globalAlpha = Math.max(0, pt.life * 0.88);
      petalsCtx.translate(pt.x, pt.y);
      petalsCtx.rotate(pt.rot);
      petalsCtx.fillStyle = pt.color;

      if (pt.isPetal) {
        // Pétala orgânica desenhada com curvas Bézier
        const s = pt.size;
        petalsCtx.beginPath();
        petalsCtx.moveTo(0, -s);
        petalsCtx.bezierCurveTo(s * 0.85, -s * 0.5, s * 0.75, s * 0.7, 0, s);
        petalsCtx.bezierCurveTo(-s * 0.75, s * 0.7, -s * 0.85, -s * 0.5, 0, -s);
        petalsCtx.fill();
      } else {
        // Faísca dourada em estrela
        petalsCtx.beginPath();
        petalsCtx.arc(0, 0, pt.size, 0, Math.PI * 2);
        petalsCtx.fill();
      }
      petalsCtx.restore();
    }
  }

  function project(p, elapsed) {
    const autoRot = elapsed * 0.26;
    const ry = rotY + autoRot;
    const cy = Math.cos(ry);
    const sy = Math.sin(ry);
    const cx = Math.cos(rotX);
    const sx = Math.sin(rotX);

    const x = p.x * cy - p.z * sy;
    let z = p.x * sy + p.z * cy;
    const y = p.y * cx - z * sx;
    z = p.y * sx + z * cx;

    const fov = Math.min(width, height) * 0.82;
    const depth = camZ - z;
    const s = fov / Math.max(0.5, depth);
    return {
      x: width / 2 + x * s,
      y: height / 2 - (y - 0.12) * s,
      z,
      s
    };
  }

  function updateStatus(elapsed) {
    const pct = Math.min(100, (elapsed / 8.5) * 100);
    if (progressFillEl) progressFillEl.style.width = pct.toFixed(1) + "%";

    const phase = elapsed < 2.0 ? 0 : (elapsed < 4.5 ? 1 : (elapsed < 7.5 ? 2 : 3));
    if (phase === lastStatusPhase || !codeStatusEl) return;
    lastStatusPhase = phase;

    if (phase === 0) {
      codeStatusEl.innerHTML = `<span class="fn">brasao()</span> — gravando o selo grego dourado 20.03...`;
    } else if (phase === 1) {
      codeStatusEl.innerHTML = `<span class="fn">templo()</span> — erguendo degraus e 8 colunas estriadas...`;
    } else if (phase === 2) {
      codeStatusEl.innerHTML = `<span class="fn">coracao()</span> — condensando memória e palavras de 2 anos...`;
    } else {
      codeStatusEl.innerHTML = `<span class="fn">lanternas()</span> — cena completa • clique no coração para o livro ou no brasão 20.03`;
    }
  }

  function render(now) {
    rafId = requestAnimationFrame(render);
    const t = now * 0.001;

    // Pétalas celebratórias continuam animando mesmo com o livro aberto
    renderPetals(t);

    if (paused) return;

    ctx.clearRect(0, 0, width, height);

    if (!isDragging) {
      rotY += velY;
      rotX = Math.max(-0.55, Math.min(0.65, rotX + velX));
      velY *= 0.93;
      velX *= 0.93;
    }
    camZ += (targetCamZ - camZ) * 0.1;

    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      st.y -= st.drift * 0.8;
      if (st.y < -0.02) st.y = 1.02;
      const alpha = 0.24 + 0.54 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
      ctx.fillStyle = `rgba(255, 240, 198, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(st.x * width, st.y * height, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!sceneStarted) return;

    const elapsed = t - startTime;
    updateStatus(elapsed);

    // Energia sonora para pulsar o coração no ritmo da música
    const rawEnergy = window.Temple2003.Audio ? window.Temple2003.Audio.getAudioEnergy() : 0;
    smoothedEnergy += (rawEnergy - smoothedEnergy) * 0.18;

    const drawQueue = [];
    const heartCenterY = 0.72;

    const sc = project({ x: 0, y: -1.55, z: 0 }, elapsed);
    sealCenterScreen = { x: sc.x, y: sc.y, r: Math.max(54, sc.s * 0.85) };

    for (let i = 0; i < sealPts.length; i++) {
      const p = sealPts[i];
      if (elapsed < p.birth) continue;
      const k = Math.min(1, (elapsed - p.birth) / 0.7);
      const pr = project(p, elapsed);
      drawQueue.push({
        x: pr.x, y: pr.y, z: pr.z,
        ch: p.ch,
        color: p.color,
        glow: p.glow,
        alpha: k * 0.92,
        size: Math.round(p.size || Math.max(9, pr.s * 0.14))
      });
    }

    for (let i = 0; i < templePts.length; i++) {
      const p = templePts[i];
      if (elapsed < p.birth) continue;
      const k = Math.min(1, (elapsed - p.birth) / 0.65);
      const rise = (1 - k) * -0.9;
      const pr = project({ x: p.x, y: p.y + rise, z: p.z }, elapsed);
      drawQueue.push({
        x: pr.x, y: pr.y, z: pr.z,
        ch: p.ch,
        color: p.color,
        glow: p.glow,
        alpha: k * 0.86,
        size: Math.round(Math.max(9, pr.s * 0.135))
      });
    }

    if (elapsed >= 4.5) {
      const hc = project({ x: 0, y: heartCenterY, z: 0 }, elapsed);
      heartCenterScreen = { x: hc.x, y: hc.y, r: Math.max(105, hc.s * 1.85) };

      if (elapsed >= 7.1 && !shockwaveDone) {
        shockwaveDone = true;
        triggerBurst(heartCenterScreen.x, heartCenterScreen.y, 60);
      }

      // Batimento orgânico somado ao pulso musical
      const naturalBeat = 0.026 * Math.sin(t * 2.8);
      const musicPulse = smoothedEnergy * 0.075;
      const beat = 1 + naturalBeat + musicPulse;

      for (let i = 0; i < heartPts.length; i++) {
        const p = heartPts[i];
        if (elapsed < p.birth) continue;
        const k = Math.min(1, (elapsed - p.birth) / 1.05);
        const ease = 1 - Math.pow(1 - k, 3);
        const px = p.ox + (p.x * beat - p.ox) * ease;
        const py = p.oy + (p.y * beat - p.oy) * ease;
        const pz = p.oz + (p.z * beat - p.oz) * ease;
        const pr = project({ x: px, y: py, z: pz }, elapsed);
        drawQueue.push({
          x: pr.x, y: pr.y, z: pr.z,
          ch: p.ch,
          color: p.color,
          glow: p.glow,
          alpha: 0.28 + 0.72 * ease,
          size: Math.round(p.isWord ? Math.max(10, pr.s * 0.115) : Math.max(9, pr.s * 0.145))
        });
      }
    }

    if (elapsed >= 7.2) {
      const lk = Math.min(1, (elapsed - 7.2) / 1.2);
      for (let i = 0; i < lanterns.length; i++) {
        const ln = lanterns[i];
        ln.y += ln.speed * 0.014;
        if (ln.y > 3.6) ln.y = -2.4;
        const swayX = Math.sin(t * 0.9 + ln.sway) * 0.22;
        const pr = project({ x: ln.x + swayX, y: ln.y, z: ln.z }, elapsed * 0.25);
        drawQueue.push({
          x: pr.x, y: pr.y, z: pr.z,
          ch: ln.ch,
          color: "#f6d27a",
          glow: true,
          alpha: lk * 0.88,
          size: Math.round(Math.max(10, pr.s * 0.15))
        });
      }
    }

    drawQueue.sort((a, b) => a.z - b.z);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let lastSize = -1;
    let lastColor = "";
    for (let i = 0; i < drawQueue.length; i++) {
      const d = drawQueue[i];
      if (d.size !== lastSize) {
        ctx.font = `700 ${d.size}px "JetBrains Mono", monospace`;
        lastSize = d.size;
      }
      if (d.color !== lastColor) {
        ctx.fillStyle = d.color;
        lastColor = d.color;
      }
      if (d.glow) {
        ctx.globalAlpha = d.alpha * (0.25 + smoothedEnergy * 0.18);
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size * 0.62, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = d.alpha;
      ctx.fillText(d.ch, d.x, d.y);
    }
    ctx.globalAlpha = 1;

    if (bursts.length > 0) {
      ctx.font = `700 14px "JetBrains Mono", monospace`;
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.04;
        b.life -= 0.018;
        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = b.life;
        ctx.fillStyle = b.color;
        ctx.fillText(b.ch, b.x, b.y);
      }
      ctx.globalAlpha = 1;
    }
  }

  function replay() {
    startTime = performance.now() * 0.001;
    shockwaveDone = false;
    lastStatusPhase = -1;
    sceneStarted = true;
    paused = false;
  }

  function stop() {
    sceneStarted = false;
    paused = false;
    shockwaveDone = false;
    lastStatusPhase = -1;
    bursts.length = 0;
  }

  function setPaused(value) {
    if (paused === value) return;
    if (value) {
      paused = true;
      pauseStartedAt = performance.now() * 0.001;
    } else {
      const pauseDelta = performance.now() * 0.001 - pauseStartedAt;
      startTime += pauseDelta;
      paused = false;
    }
  }

  function attachControls() {
    canvas.addEventListener("pointerdown", (e) => {
      isDragging = true;
      dragDist = 0;
      velY = 0;
      velX = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    window.addEventListener("pointermove", (e) => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        dragDist += Math.hypot(dx, dy);
        velY = dx * 0.0075;
        velX = dy * 0.0055;
        rotY += velY;
        rotX = Math.max(-0.55, Math.min(0.65, rotX + velX));
        lastX = e.clientX;
        lastY = e.clientY;
        return;
      }

      if (!sceneStarted || paused) return;
      const dHeart = Math.hypot(e.clientX - heartCenterScreen.x, e.clientY - heartCenterScreen.y);
      const dSeal = Math.hypot(e.clientX - sealCenterScreen.x, e.clientY - sealCenterScreen.y);
      const isOverInteractive = dHeart < heartCenterScreen.r || dSeal < sealCenterScreen.r;
      canvas.classList.toggle("hover-interactive", isOverInteractive);
    });

    window.addEventListener("pointerup", (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragDist < 9 && sceneStarted && !paused) {
        const dHeart = Math.hypot(e.clientX - heartCenterScreen.x, e.clientY - heartCenterScreen.y);
        if (dHeart < heartCenterScreen.r) {
          triggerBurst(heartCenterScreen.x, heartCenterScreen.y, 48, false);
          if (onHeartClickCb) onHeartClickCb();
          return;
        }
        const dSeal = Math.hypot(e.clientX - sealCenterScreen.x, e.clientY - sealCenterScreen.y);
        if (dSeal < sealCenterScreen.r) {
          triggerBurst(sealCenterScreen.x, sealCenterScreen.y, 34, true);
          if (onEasterEggCb) onEasterEggCb();
        }
      }
    });

    canvas.addEventListener("wheel", (e) => {
      if (!sceneStarted || paused) return;
      e.preventDefault();
      targetCamZ = Math.max(6.2, Math.min(10.8, targetCamZ + e.deltaY * 0.0035));
    }, { passive: false });
  }

  function init({ onHeartClick, onEasterEgg }) {
    canvas = document.getElementById("scene");
    ctx = canvas.getContext("2d");
    petalsCanvas = document.getElementById("petals-layer");
    petalsCtx = petalsCanvas ? petalsCanvas.getContext("2d") : null;
    codeStatusEl = document.getElementById("code-status");
    progressFillEl = document.getElementById("progress-fill");
    onHeartClickCb = onHeartClick;
    onEasterEggCb = onEasterEgg;

    buildGeometry();
    resize();
    attachControls();

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const wasCompact = isCompact;
        resize();
        if (wasCompact !== (window.innerWidth < 640)) {
          buildGeometry();
        }
      }, 120);
    });

    if (!rafId) {
      rafId = requestAnimationFrame(render);
    }
  }

  return {
    init,
    replay,
    stop,
    setPaused,
    triggerBurst,
    launchPetals
  };
})();
