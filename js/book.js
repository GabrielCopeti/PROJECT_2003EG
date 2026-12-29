// =====================================================================
// LIVRO / CÓDICE INTERATIVO (8 FOLHAS COM VIRADA 3D REALISTA)
// Folhas 1–5: Capítulos com Polaroid carimbada + Lightbox
// Folha 6: Grécia + Ampulheta Dourada de Cronos + Pote "Motivos para Te Amar"
// Folha 7: Caça ao Tesouro (Pista #1) + Cartão QR Code para impressão
// Folha 8: Carta Final Lacrada em Cera Real (pós-caça ao tesouro)
// =====================================================================
window.Temple2003 = window.Temple2003 || {};

window.Temple2003.Book = (() => {
  const CFG = window.Temple2003.CONFIG;
  const TOTAL_SPREADS = CFG.milestones.length + 3; // 5 capítulos + Grécia/Ampulheta + Pista #1 + Carta Lacrada

  let bookModal, bookShell, pageLeft, pageRight;
  let flipSheet, flipFrontContent, flipBackContent, turnShadow;
  let pageIndicator, bookDots, prevBtn, nextBtn, cornerPrev, cornerNext;
  let lightbox, lightboxImg, lightboxCaption;

  let currentSpread = 0;
  let activeGreekIdx = 0;
  let activeQuoteIdx = 0;
  let activeCuriosityIdx = 0;
  let activeReasonIdx = 0;
  let letterUnlocked = false;
  let firstOpenCelebrated = false;

  let clockInterval = null;
  let isTurning = false;

  let onOpenCb = null;
  let onCloseCb = null;

  function formatNumberPT(n) {
    return Math.floor(n).toLocaleString("pt-BR");
  }

  function getNextAnniversaryDate(now) {
    const month = (CFG.nextAnniversaryMonth || 3) - 1;
    const day = CFG.nextAnniversaryDay || 20;
    const year = now.getFullYear();
    let candidate = new Date(year, month, day, 0, 0, 0);
    if (candidate <= now) {
      candidate = new Date(year + 1, month, day, 0, 0, 0);
    }
    return candidate;
  }

  function computeRelationshipMetrics() {
    const now = new Date();
    const startDate = new Date(CFG.startDateISO);
    const elapsedSec = Math.max(0, Math.floor((now - startDate) / 1000));
    const useLive = !Number.isNaN(startDate.getTime()) && elapsedSec > 0;

    const totalDays = useLive ? Math.floor(elapsedSec / 86400) : 730;
    const totalHours = useLive ? Math.floor(elapsedSec / 3600) : 17520;
    const totalMinutes = useLive ? Math.floor(elapsedSec / 60) : 1051200;
    const totalSeconds = useLive ? elapsedSec : 63072000;

    const target = getNextAnniversaryDate(now);
    const diff = Math.max(0, Math.floor((target - now) / 1000));
    const d = Math.floor(diff / 86400);
    const h = Math.floor((diff % 86400) / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;

    // Progresso cíclico do minuto atual para animar sutilmente as dunas da ampulheta
    const minuteCycle = (now.getSeconds() + now.getMilliseconds() / 1000) / 60;

    return {
      totalDays,
      totalHours,
      totalMinutes,
      totalSeconds,
      countdownText: `${d}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s até 20/03/${target.getFullYear()}`,
      minuteCycle
    };
  }

  function updateHourglassAndStats() {
    const metrics = computeRelationshipMetrics();

    const elDays = pageLeft.querySelector('[data-role="stat-days"]');
    const elHours = pageLeft.querySelector('[data-role="stat-hours"]');
    const elMins = pageLeft.querySelector('[data-role="stat-mins"]');
    const elSecs = pageLeft.querySelector('[data-role="stat-secs"]');
    const elGrains = pageRight.querySelector('[data-role="hourglass-grains"]');
    const elCountdown = pageRight.querySelector('[data-role="hourglass-countdown"]');
    const topSandRect = pageRight.querySelector('[data-role="sand-top-clip"]');
    const bottomSandRect = pageRight.querySelector('[data-role="sand-bottom-clip"]');

    if (elDays) elDays.textContent = formatNumberPT(metrics.totalDays);
    if (elHours) elHours.textContent = formatNumberPT(metrics.totalHours);
    if (elMins) elMins.textContent = formatNumberPT(metrics.totalMinutes);
    if (elSecs) elSecs.textContent = formatNumberPT(metrics.totalSeconds);
    if (elGrains) elGrains.textContent = `${formatNumberPT(metrics.totalSeconds)} grãos de areia vividos`;
    if (elCountdown) elCountdown.textContent = `Próximo marco: ${metrics.countdownText}`;

    // Oscila delicadamente o nível da areia superior/inferior ao longo de cada minuto
    if (topSandRect && bottomSandRect) {
      const k = 0.25 + 0.5 * metrics.minuteCycle; // mantém ambos os bulbos sempre visíveis e vivos
      const topY = 22 + k * 18;
      const topH = Math.max(6, 56 - topY);
      const botH = 10 + k * 22;
      const botY = 114 - botH;
      topSandRect.setAttribute("y", topY.toFixed(1));
      topSandRect.setAttribute("height", topH.toFixed(1));
      bottomSandRect.setAttribute("y", botY.toFixed(1));
      bottomSandRect.setAttribute("height", botH.toFixed(1));
    }
  }

  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Foto de nossa história";
    lightboxCaption.textContent = caption || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  function isLightboxOpen() {
    return lightbox && lightbox.classList.contains("open");
  }

  // Gera o HTML puro de qualquer folha (usado tanto nas páginas fixas quanto na folha 3D virando!)
  function buildSpreadMarkup(spreadIdx, uid = "live") {
    if (spreadIdx < CFG.milestones.length) {
      const m = CFG.milestones[spreadIdx];
      const stampHtml = m.stamp ? `<span class="photo-stamp">${m.stamp}</span>` : "";
      const leftHtml = `
        <div>
          <div class="page-kicker">${m.kicker}</div>
          <div class="photo-frame" data-role="photo-frame">
            <img data-role="photo-img" src="${m.photo}" alt="${m.title}" loading="lazy"
              onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';" />
            <div class="photo-fallback" data-role="photo-fallback" style="display:none;">
              <div class="photo-fallback-title">✦ ${m.title} ✦</div>
              <div class="photo-fallback-hint">
                Adicione sua foto em<br/><strong>${m.photo}</strong>
              </div>
            </div>
            ${stampHtml}
          </div>
          <div class="photo-caption">${m.caption}</div>
        </div>
        <div class="page-number">Página ${spreadIdx * 2 + 1}</div>
      `;

      const rightHtml = `
        <div>
          <div class="page-kicker">${m.date}</div>
          <h2 class="page-title">${m.title}</h2>
          <p class="page-body">${m.text}</p>
          <div class="page-ornament" aria-hidden="true">✦ · Ω · ✦</div>
        </div>
        <div class="page-number" style="text-align:right;">Página ${spreadIdx * 2 + 2}</div>
      `;
      return { leftHtml, rightHtml };
    }

    if (spreadIdx === CFG.milestones.length) {
      // Folha 6: Grécia + Ampulheta Dourada de Cronos + Pote de Motivos
      const metrics = computeRelationshipMetrics();
      const reasons = CFG.loveReasons || ["Porque cada segundo ao seu lado vale por uma eternidade."];
      const clipTopId = `hgTopBulb_${uid}`;
      const clipBotId = `hgBotBulb_${uid}`;

      const showingCuriosity = activeGreekIdx === -1;
      const cardText = showingCuriosity
        ? CFG.timeCuriosities[activeCuriosityIdx]
        : CFG.greekFacts[activeGreekIdx].text;

      const leftHtml = `
        <div>
          <div class="page-kicker">Epílogo • O Peso do Tempo &amp; a Grécia</div>
          <h2 class="page-title">Nosso Tempo em Números</h2>
          <div class="stats-grid">
            <div class="stat-box"><strong data-role="stat-days">${formatNumberPT(metrics.totalDays)}</strong><span>Dias juntos</span></div>
            <div class="stat-box"><strong data-role="stat-hours">${formatNumberPT(metrics.totalHours)}</strong><span>Horas</span></div>
            <div class="stat-box"><strong data-role="stat-mins">${formatNumberPT(metrics.totalMinutes)}</strong><span>Minutos</span></div>
            <div class="stat-box"><strong data-role="stat-secs">${formatNumberPT(metrics.totalSeconds)}</strong><span>Grãos / Segundos</span></div>
          </div>
          <div class="tab-row">
            ${CFG.greekFacts.map((f, i) => `<button type="button" class="tab-btn ${!showingCuriosity && i === activeGreekIdx ? "active" : ""}" data-g="${i}">${f.label}</button>`).join("")}
            <button type="button" class="tab-btn ${showingCuriosity ? "active" : ""}" data-role="next-curiosity">Curiosidade ✦</button>
          </div>
          <div class="info-card" data-role="greek-card">${cardText}</div>
          <div class="page-kicker" style="margin-top:10px;">Filósofos &amp; Poetas Gregos</div>
          <div class="tab-row">
            ${CFG.greekQuotes.map((q, i) => `<button type="button" class="tab-btn ${i === activeQuoteIdx ? "active" : ""}" data-q="${i}">${q.author}</button>`).join("")}
          </div>
          <div class="quote-card">
            <div class="quote-greek" data-role="quote-greek">${CFG.greekQuotes[activeQuoteIdx].greek}</div>
            <div class="quote-pt" data-role="quote-pt">${CFG.greekQuotes[activeQuoteIdx].pt}</div>
          </div>
        </div>
        <div class="page-number">Página ${spreadIdx * 2 + 1}</div>
      `;

      const rightHtml = `
        <div>
          <div class="page-kicker">Areias de Cronos &amp; Kairós</div>
          <h2 class="page-title">A Ampulheta do Nosso Amor</h2>
          <div class="hourglass-card">
            <div class="hourglass-top-row">
              <svg viewBox="0 0 90 132" class="hourglass-svg" aria-hidden="true">
                <defs>
                  <linearGradient id="goldFrame_${uid}" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#9e7332" />
                    <stop offset="50%" stop-color="#f7e3b5" />
                    <stop offset="100%" stop-color="#9e7332" />
                  </linearGradient>
                  <linearGradient id="sandGold_${uid}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#fff1c9" />
                    <stop offset="55%" stop-color="#e7c278" />
                    <stop offset="100%" stop-color="#b98536" />
                  </linearGradient>
                  <clipPath id="${clipTopId}">
                    <path d="M22,18 C22,42 40,54 45,64 C50,54 68,42 68,18 Z" />
                  </clipPath>
                  <clipPath id="${clipBotId}">
                    <path d="M45,68 C40,78 22,90 22,114 L68,114 C68,90 50,78 45,68 Z" />
                  </clipPath>
                </defs>

                <!-- Colunas laterais da ampulheta -->
                <line x1="18" y1="16" x2="18" y2="116" stroke="url(#goldFrame_${uid})" stroke-width="2.2" opacity="0.75" />
                <line x1="72" y1="16" x2="72" y2="116" stroke="url(#goldFrame_${uid})" stroke-width="2.2" opacity="0.75" />

                <!-- Areia no bulbo superior -->
                <g clip-path="url(#${clipTopId})">
                  <rect data-role="sand-top-clip" x="18" y="30" width="54" height="34" fill="url(#sandGold_${uid})" />
                </g>

                <!-- Fio de grãos dourados caindo no centro -->
                <line x1="45" y1="64" x2="45" y2="108" stroke="#f7e3b5" stroke-width="1.8" class="sand-stream" />
                <circle cx="42" cy="88" r="1.2" fill="#fff4d2" class="sand-grain-1" />
                <circle cx="48" cy="94" r="1.1" fill="#fb7185" class="sand-grain-2" />
                <circle cx="45" cy="82" r="1.0" fill="#f5dfb0" class="sand-grain-2" />

                <!-- Duna de areia acumulando na base -->
                <g clip-path="url(#${clipBotId})">
                  <rect data-role="sand-bottom-clip" x="18" y="96" width="54" height="20" fill="url(#sandGold_${uid})" />
                  <ellipse cx="45" cy="97" rx="18" ry="4" fill="#fff1c9" opacity="0.65" />
                </g>

                <!-- Contorno de vidro soprado -->
                <path d="M21,17 C21,43 40,55 43.5,66 C40,77 21,89 21,115 L69,115 C69,89 50,77 46.5,66 C50,55 69,43 69,17 Z"
                  fill="rgba(255, 248, 230, 0.05)" stroke="rgba(245, 223, 176, 0.72)" stroke-width="1.7" />
                <!-- Reflexo de luz no vidro -->
                <path d="M27,23 C27,38 36,48 41,57" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="1.4" stroke-linecap="round" />
                <path d="M28,108 C28,95 35,86 40,78" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.3" stroke-linecap="round" />

                <!-- Tampo e base de bronze/ouro -->
                <rect x="13" y="11" width="64" height="6" rx="2.5" fill="url(#goldFrame_${uid})" />
                <rect x="10" y="8" width="70" height="3.5" rx="1.5" fill="#e7c278" />
                <rect x="13" y="115" width="64" height="6" rx="2.5" fill="url(#goldFrame_${uid})" />
                <rect x="10" y="120.5" width="70" height="3.5" rx="1.5" fill="#e7c278" />
              </svg>

              <div class="hourglass-readout">
                <strong data-role="hourglass-grains">${formatNumberPT(metrics.totalSeconds)} grãos de areia vividos</strong>
                Cada grão que atravessa o vidro é um segundo ao seu lado — e um motivo a mais para te escolher.
                <span class="hourglass-countdown" data-role="hourglass-countdown">Próximo marco: ${metrics.countdownText}</span>
              </div>
            </div>
            <div class="hourglass-poetry">${CFG.hourglassPoetry}</div>
          </div>

          <!-- Pote Digital de Motivos -->
          <div class="love-jar-box">
            <div class="love-jar-header">
              <span class="love-jar-badge">♥ Oráculo dos Motivos</span>
              <span class="love-jar-counter" data-role="reason-counter">Bilhete ${activeReasonIdx + 1} / ${reasons.length}</span>
            </div>
            <div class="love-jar-note" data-role="reason-note">“${reasons[activeReasonIdx]}”</div>
            <div class="mini-btn-row">
              <button type="button" class="action-btn" data-role="next-reason">Sortear outro motivo ♥</button>
            </div>
          </div>
        </div>
        <div class="page-number" style="text-align:right;">Página ${spreadIdx * 2 + 2}</div>
      `;
      return { leftHtml, rightHtml };
    }

    if (spreadIdx === CFG.milestones.length + 1) {
      // Folha 7: Caça ao Tesouro (Pista #1)
      const leftHtml = `
        <div>
          <div class="page-kicker">Caça ao Tesouro • Etapa Física</div>
          <h2 class="page-title">O Mapa Começa Agora</h2>
          <p class="page-body">${CFG.clue1Intro}</p>
          <div class="page-ornament" aria-hidden="true">✦ · 20.03 · ✦</div>
          <div class="qr-link-card">
            Quer guardar ou imprimir o cartão dourado de entrada deste Templo?<br />
            <a href="cartao-qrcode.html" target="_blank" rel="noopener">Abrir Cartão QR Code para Impressão ↗</a>
          </div>
        </div>
        <div class="page-number">Página ${spreadIdx * 2 + 1}</div>
      `;

      const rightHtml = `
        <div>
          <div class="enigma-seal">
            <div class="page-kicker" style="color:var(--gold); margin:0;">Pista #1 — O Primeiro Enigma</div>
            <p>${CFG.clue1Text}</p>
            <div class="mini-btn-row">
              <button type="button" class="action-btn" data-role="copy-clue-btn">Copiar Pista #1</button>
              <button type="button" class="action-btn" data-role="goto-seal-btn" style="background:rgba(231,194,120,0.16); border-color:rgba(231,194,120,0.5); color:var(--gold-soft);">Ir ao Lacre Final →</button>
            </div>
          </div>
        </div>
        <div class="page-number" style="text-align:right;">Página ${spreadIdx * 2 + 2}</div>
      `;
      return { leftHtml, rightHtml };
    }

    // Folha 8: Carta Bônus Lacrada em Cera Real
    const sealCfg = CFG.sealedLetter || {};
    if (!letterUnlocked) {
      const leftHtml = `
        <div>
          <div class="page-kicker">Folha VIII • Segredo Pós-Caça ao Tesouro</div>
          <h2 class="page-title">${sealCfg.lockTitle || "Folha Lacrada em Cera"}</h2>
          <p class="page-body">${sealCfg.lockSubtitle || ""}</p>
          <div class="page-ornament" aria-hidden="true">✦ · ΜΥΣΤΗΡΙΟΝ · ✦</div>
        </div>
        <div class="page-number">Página ${spreadIdx * 2 + 1}</div>
      `;

      const rightHtml = `
        <div class="wax-seal-panel">
          <div class="wax-emblem" data-role="wax-emblem">
            <span class="wax-emblem-monogram">G ♥ E</span>
            <span class="wax-emblem-date">20 · 03</span>
          </div>
          <div class="page-kicker" style="margin-bottom:2px;">Selo Real Intacto</div>
          <form class="wax-unlock-form" data-role="wax-form" autocomplete="off">
            <input
              type="text"
              class="wax-input"
              data-role="wax-input"
              placeholder="Palavra da última pista..."
              autocomplete="off"
              spellcheck="false"
            />
            <button type="submit" class="action-btn">Romper Lacre de Cera ✦</button>
          </form>
          <div class="wax-feedback" data-role="wax-feedback"></div>
          <button type="button" class="wax-hint-btn" data-role="wax-hint-btn">Preciso de uma dica</button>
        </div>
        <div class="page-number" style="text-align:right;">Página ${spreadIdx * 2 + 2} • Selada</div>
      `;
      return { leftHtml, rightHtml };
    }

    const paragraphs = sealCfg.unlockedParagraphs || [];
    const leftHtml = `
      <div>
        <div class="page-kicker">${sealCfg.unlockedKicker || "Lacre Rompido"}</div>
        <h2 class="page-title">${sealCfg.unlockedTitle || "Carta Final"}</h2>
        <div class="letter-manuscript">
          <p>${paragraphs[0] || ""}</p>
          ${paragraphs[1] ? `<p style="margin-bottom:0;">${paragraphs[1]}</p>` : ""}
        </div>
      </div>
      <div class="page-number">Página ${spreadIdx * 2 + 1}</div>
    `;

    const rightHtml = `
      <div>
        <div class="page-kicker">Eternamente Nós • 20 de Março</div>
        <div class="letter-manuscript">
          <p>${paragraphs[2] || ""}</p>
          <div class="letter-signature">${sealCfg.signature || "Com amor, Gabriel ♥"}</div>
        </div>
        <div class="page-ornament" style="text-align:center; margin-top:18px;" aria-hidden="true">✦ · ♥ · ✦</div>
      </div>
      <div class="page-number" style="text-align:right;">Página ${spreadIdx * 2 + 2} • Fim</div>
    `;
    return { leftHtml, rightHtml };
  }

  // Conecta todos os ouvintes interativos da folha atualmente visível
  function bindActiveSpreadEvents() {
    if (clockInterval) {
      clearInterval(clockInterval);
      clockInterval = null;
    }

    if (currentSpread < CFG.milestones.length) {
      const m = CFG.milestones[currentSpread];
      const frame = pageLeft.querySelector('[data-role="photo-frame"]');
      const img = pageLeft.querySelector('[data-role="photo-img"]');
      const fallback = pageLeft.querySelector('[data-role="photo-fallback"]');

      if (img && frame && fallback) {
        const markLoaded = () => {
          if (frame.classList.contains("has-photo")) return;
          frame.classList.add("has-photo");
          frame.setAttribute("role", "button");
          frame.setAttribute("tabindex", "0");
          frame.setAttribute("aria-label", `Ampliar foto: ${m.title}`);
          const handleZoom = () => openLightbox(m.photo, `${m.title} — ${m.caption}`);
          frame.addEventListener("click", handleZoom);
          frame.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleZoom();
            }
          });
        };

        img.addEventListener("error", () => {
          img.style.display = "none";
          fallback.style.display = "flex";
        });
        img.addEventListener("load", markLoaded);
        if (img.complete && img.naturalWidth > 0) {
          markLoaded();
        }
      }
      return;
    }

    if (currentSpread === CFG.milestones.length) {
      // Abas da Grécia + Curiosidade do Tempo sem piscar
      const greekBtns = pageLeft.querySelectorAll("[data-g]");
      const nextCurBtn = pageLeft.querySelector('[data-role="next-curiosity"]');
      const greekCard = pageLeft.querySelector('[data-role="greek-card"]');

      greekBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          activeGreekIdx = Number(btn.dataset.g);
          greekBtns.forEach((b) => b.classList.toggle("active", b === btn));
          if (nextCurBtn) nextCurBtn.classList.remove("active");
          if (greekCard) greekCard.textContent = CFG.greekFacts[activeGreekIdx].text;
        });
      });

      if (nextCurBtn && greekCard) {
        nextCurBtn.addEventListener("click", () => {
          if (activeGreekIdx === -1) {
            activeCuriosityIdx = (activeCuriosityIdx + 1) % CFG.timeCuriosities.length;
          } else {
            activeGreekIdx = -1;
          }
          greekBtns.forEach((b) => b.classList.remove("active"));
          nextCurBtn.classList.add("active");
          greekCard.textContent = CFG.timeCuriosities[activeCuriosityIdx];
        });
      }

      // Abas de Citações
      const quoteBtns = pageLeft.querySelectorAll("[data-q]");
      const quoteGreek = pageLeft.querySelector('[data-role="quote-greek"]');
      const quotePt = pageLeft.querySelector('[data-role="quote-pt"]');
      quoteBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          activeQuoteIdx = Number(btn.dataset.q);
          quoteBtns.forEach((b) => b.classList.toggle("active", b === btn));
          if (quoteGreek) quoteGreek.textContent = CFG.greekQuotes[activeQuoteIdx].greek;
          if (quotePt) quotePt.textContent = CFG.greekQuotes[activeQuoteIdx].pt;
        });
      });

      // Pote Digital: Motivos para Eu Te Amar
      const reasons = CFG.loveReasons || [];
      const nextReasonBtn = pageRight.querySelector('[data-role="next-reason"]');
      const reasonNote = pageRight.querySelector('[data-role="reason-note"]');
      const reasonCounter = pageRight.querySelector('[data-role="reason-counter"]');
      if (nextReasonBtn && reasonNote && reasons.length > 0) {
        nextReasonBtn.addEventListener("click", () => {
          window.Temple2003.Audio.playSparkleSound();
          reasonNote.classList.add("pop");
          setTimeout(() => {
            if (reasons.length > 1) {
              let candidate = activeReasonIdx;
              while (candidate === activeReasonIdx) {
                candidate = Math.floor(Math.random() * reasons.length);
              }
              activeReasonIdx = candidate;
            }
            reasonNote.textContent = `“${reasons[activeReasonIdx]}”`;
            if (reasonCounter) {
              reasonCounter.textContent = `Bilhete ${activeReasonIdx + 1} / ${reasons.length}`;
            }
            reasonNote.classList.remove("pop");
          }, 160);
        });
      }

      updateHourglassAndStats();
      clockInterval = setInterval(updateHourglassAndStats, 1000);
      return;
    }

    if (currentSpread === CFG.milestones.length + 1) {
      // Folha 7: Copiar Pista #1 e atalho para Folha 8
      const copyBtn = pageRight.querySelector('[data-role="copy-clue-btn"]');
      if (copyBtn) {
        copyBtn.addEventListener("click", async () => {
          const showCopied = () => {
            copyBtn.textContent = "Pista copiada! ✓";
            setTimeout(() => { copyBtn.textContent = "Copiar Pista #1"; }, 2000);
          };
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(CFG.clue1Text);
              showCopied();
              return;
            }
          } catch (_) {}

          const ta = document.createElement("textarea");
          ta.value = CFG.clue1Text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand("copy");
            showCopied();
          } catch (_) {}
          document.body.removeChild(ta);
        });
      }

      const gotoSealBtn = pageRight.querySelector('[data-role="goto-seal-btn"]');
      if (gotoSealBtn) {
        gotoSealBtn.addEventListener("click", () => goToSpread(TOTAL_SPREADS - 1));
      }
      return;
    }

    // Folha 8: Lacre de Cera Real
    if (!letterUnlocked) {
      const sealCfg = CFG.sealedLetter || {};
      const validSet = new Set(
        (sealCfg.passwords || ["kairos", "kairós"]).map((w) => w.toLowerCase().replace(/\s+/g, ""))
      );
      const waxForm = pageRight.querySelector('[data-role="wax-form"]');
      const waxInput = pageRight.querySelector('[data-role="wax-input"]');
      const waxFeedback = pageRight.querySelector('[data-role="wax-feedback"]');
      const waxHintBtn = pageRight.querySelector('[data-role="wax-hint-btn"]');
      const waxEmblem = pageRight.querySelector('[data-role="wax-emblem"]');

      if (waxHintBtn && waxFeedback) {
        waxHintBtn.addEventListener("click", () => {
          waxFeedback.style.color = "#7c4d2b";
          waxFeedback.textContent = sealCfg.hint || "Procure a palavra escrita na última pista física!";
          if (waxInput) waxInput.focus();
        });
      }

      if (waxForm && waxInput) {
        waxForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const typed = waxInput.value.trim().toLowerCase().replace(/\s+/g, "");
          if (validSet.has(typed)) {
            letterUnlocked = true;
            window.Temple2003.Audio.playWaxBreakSound();
            if (window.Temple2003.Scene3D && window.Temple2003.Scene3D.launchPetals) {
              window.Temple2003.Scene3D.launchPetals(48);
            }
            if (waxEmblem) waxEmblem.classList.add("breaking");
            setTimeout(() => {
              renderStaticSpread(currentSpread);
            }, 400);
          } else if (waxFeedback) {
            waxFeedback.style.color = "#9f1239";
            waxFeedback.textContent = "O selo permanece intacto... confira a palavra da pista final!";
            waxInput.focus();
          }
        });
      }
    }
  }

  function renderStaticSpread(spreadIdx) {
    const { leftHtml, rightHtml } = buildSpreadMarkup(spreadIdx, "active");
    pageLeft.scrollTop = 0;
    pageRight.scrollTop = 0;
    if (bookShell) bookShell.scrollTop = 0;
    pageLeft.innerHTML = leftHtml;
    pageRight.innerHTML = rightHtml;
    updateControls();
    bindActiveSpreadEvents();
  }

  function updateControls() {
    pageIndicator.textContent = `Folha ${currentSpread + 1} / ${TOTAL_SPREADS}`;
    prevBtn.disabled = currentSpread === 0;
    nextBtn.disabled = currentSpread === TOTAL_SPREADS - 1;
    cornerPrev.disabled = currentSpread === 0;
    cornerNext.disabled = currentSpread === TOTAL_SPREADS - 1;

    bookDots.querySelectorAll(".book-dot").forEach((dot, idx) => {
      dot.classList.toggle("active", idx === currentSpread);
      dot.setAttribute("aria-current", idx === currentSpread ? "page" : "false");
    });
  }

  // Coreografia completa de virada física da folha em 3D (Desktop & Mobile)
  function goToSpread(targetIndex) {
    if (isTurning) return;
    if (targetIndex < 0 || targetIndex >= TOTAL_SPREADS || targetIndex === currentSpread) return;

    if (clockInterval) {
      clearInterval(clockInterval);
      clockInterval = null;
    }

    const prevIndex = currentSpread;
    const direction = targetIndex > prevIndex ? "next" : "prev";
    currentSpread = targetIndex;
    updateControls();
    window.Temple2003.Audio.playPageFlipSound();

    const isDesktopBook = window.innerWidth > 760 && flipSheet && flipFrontContent && flipBackContent;

    if (!isDesktopBook) {
      // Virada 3D de caderno adaptada para smartphone
      isTurning = true;
      const outClass = direction === "next" ? "mobile-turn-out-next" : "mobile-turn-out-prev";
      const inClass = direction === "next" ? "mobile-turn-in-next" : "mobile-turn-in-prev";

      bookShell.classList.remove(
        "mobile-turn-out-next", "mobile-turn-in-next",
        "mobile-turn-out-prev", "mobile-turn-in-prev"
      );
      void bookShell.offsetWidth;
      bookShell.classList.add(outClass);

      setTimeout(() => {
        renderStaticSpread(targetIndex);
        bookShell.classList.remove(outClass);
        void bookShell.offsetWidth;
        bookShell.classList.add(inClass);
      }, 235);

      setTimeout(() => {
        bookShell.classList.remove(inClass);
        isTurning = false;
      }, 530);
      return;
    }

    // Desktop: folha 3D real com o conteúdo da página da frente e do verso!
    isTurning = true;
    const oldMarkup = buildSpreadMarkup(prevIndex, "flipOld");
    const newMarkup = buildSpreadMarkup(targetIndex, "flipNew");

    if (direction === "next") {
      // A folha da direita levanta: frente = direita antiga, verso = esquerda nova
      // Enquanto gira, a página fixa da direita por baixo já revela a direita nova!
      flipFrontContent.innerHTML = oldMarkup.rightHtml;
      flipBackContent.innerHTML = newMarkup.leftHtml;
      pageRight.scrollTop = 0;
      pageRight.innerHTML = newMarkup.rightHtml;
    } else {
      // A folha da esquerda volta para a direita: começa em -180deg mostrando esquerda antiga no verso
      // Enquanto levanta, a página fixa da esquerda por baixo já revela a esquerda nova!
      flipBackContent.innerHTML = oldMarkup.leftHtml;
      flipFrontContent.innerHTML = newMarkup.rightHtml;
      pageLeft.scrollTop = 0;
      pageLeft.innerHTML = newMarkup.leftHtml;
    }

    flipSheet.classList.remove("anim-next", "anim-prev", "turning");
    if (turnShadow) turnShadow.classList.remove("active");
    void flipSheet.offsetWidth;

    flipSheet.classList.add("turning", direction === "next" ? "anim-next" : "anim-prev");
    if (turnShadow) turnShadow.classList.add("active");

    setTimeout(() => {
      // Quando a folha pousa do outro lado, sincroniza a página fixa restante e ativa os eventos
      if (direction === "next") {
        pageLeft.scrollTop = 0;
        pageLeft.innerHTML = newMarkup.leftHtml;
      } else {
        pageRight.scrollTop = 0;
        pageRight.innerHTML = newMarkup.rightHtml;
      }
      flipSheet.classList.remove("anim-next", "anim-prev", "turning");
      if (turnShadow) turnShadow.classList.remove("active");
      flipFrontContent.innerHTML = "";
      flipBackContent.innerHTML = "";
      bindActiveSpreadEvents();
      isTurning = false;
    }, 685);
  }

  function open() {
    bookModal.classList.add("open");
    bookModal.setAttribute("aria-hidden", "false");
    window.Temple2003.Audio.playPageFlipSound();
    window.Temple2003.Audio.setBookMode(true);

    if (!firstOpenCelebrated) {
      firstOpenCelebrated = true;
      if (window.Temple2003.Scene3D && window.Temple2003.Scene3D.launchPetals) {
        window.Temple2003.Scene3D.launchPetals(28);
      }
    }

    renderStaticSpread(currentSpread);
    if (onOpenCb) onOpenCb();
  }

  function close() {
    if (isLightboxOpen()) closeLightbox();
    bookModal.classList.remove("open");
    bookModal.setAttribute("aria-hidden", "true");
    window.Temple2003.Audio.setBookMode(false);

    if (clockInterval) {
      clearInterval(clockInterval);
      clockInterval = null;
    }
    if (onCloseCb) onCloseCb();
  }

  function isOpen() {
    return bookModal && bookModal.classList.contains("open");
  }

  function init({ onOpen, onClose }) {
    onOpenCb = onOpen;
    onCloseCb = onClose;

    bookModal = document.getElementById("book-modal");
    bookShell = document.getElementById("book-shell");
    pageLeft = document.getElementById("page-left");
    pageRight = document.getElementById("page-right");
    flipSheet = document.getElementById("flip-sheet");
    flipFrontContent = document.getElementById("flip-front-content");
    flipBackContent = document.getElementById("flip-back-content");
    turnShadow = document.getElementById("book-turn-shadow");

    pageIndicator = document.getElementById("page-indicator");
    bookDots = document.getElementById("book-dots");
    prevBtn = document.getElementById("prev-page");
    nextBtn = document.getElementById("next-page");
    cornerPrev = document.getElementById("corner-prev");
    cornerNext = document.getElementById("corner-next");

    lightbox = document.getElementById("photo-lightbox");
    lightboxImg = document.getElementById("lightbox-img");
    lightboxCaption = document.getElementById("lightbox-caption");

    // Cria bolinhas clicáveis para todas as 8 folhas (a 8ª destaca o selo de cera)
    bookDots.innerHTML = "";
    for (let i = 0; i < TOTAL_SPREADS; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      const isSealPage = i === TOTAL_SPREADS - 1;
      dot.className = isSealPage ? "book-dot book-dot-sealed" : "book-dot";
      const label = isSealPage ? `Ir para Folha ${i + 1} (Carta Lacrada)` : `Ir para Folha ${i + 1}`;
      dot.title = label;
      dot.setAttribute("aria-label", label);
      dot.addEventListener("click", () => goToSpread(i));
      bookDots.appendChild(dot);
    }

    prevBtn.addEventListener("click", () => goToSpread(currentSpread - 1));
    nextBtn.addEventListener("click", () => goToSpread(currentSpread + 1));
    cornerPrev.addEventListener("click", () => goToSpread(currentSpread - 1));
    cornerNext.addEventListener("click", () => goToSpread(currentSpread + 1));
    document.getElementById("close-book").addEventListener("click", close);

    bookModal.addEventListener("click", (e) => {
      if (e.target === bookModal) close();
    });

    document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    window.addEventListener("keydown", (e) => {
      if (isLightboxOpen()) {
        if (e.key === "Escape") closeLightbox();
        return;
      }
      if (!isOpen()) return;
      if (document.activeElement && document.activeElement.tagName === "INPUT") {
        if (e.key === "Escape") close();
        return;
      }
      if (e.key === "ArrowRight") goToSpread(currentSpread + 1);
      if (e.key === "ArrowLeft") goToSpread(currentSpread - 1);
      if (e.key === "Escape") close();
    });

    // Swipe inteligente no celular (ignora rolagem vertical)
    let touchStartX = 0;
    let touchStartY = 0;
    bookShell.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    bookShell.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.45) {
        if (dx < 0) goToSpread(currentSpread + 1);
        else goToSpread(currentSpread - 1);
      }
    }, { passive: true });
  }

  return {
    init,
    open,
    close,
    isOpen
  };
})();
