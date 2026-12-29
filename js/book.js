// =====================================================================
// LIVRO / CÓDICE INTERATIVO (7 FOLHAS)
// Virada 3D realista, abas instantâneas sem piscar, contador ao vivo,
// zoom de fotos (Lightbox) e swipe inteligente no celular.
// =====================================================================
window.Temple2003 = window.Temple2003 || {};

window.Temple2003.Book = (() => {
  const CFG = window.Temple2003.CONFIG;
  const TOTAL_SPREADS = CFG.milestones.length + 2; // 5 capítulos + Grécia/Cronos + Pista #1

  let bookModal, bookShell, pageLeft, pageRight, flipSheet;
  let pageIndicator, bookDots, prevBtn, nextBtn, cornerPrev, cornerNext;
  let lightbox, lightboxImg, lightboxCaption;

  let currentSpread = 0;
  let activeGreekIdx = 0;
  let activeQuoteIdx = 0;
  let activeCuriosityIdx = 0;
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
    let year = now.getFullYear();
    let candidate = new Date(year, month, day, 0, 0, 0);
    if (candidate <= now) {
      candidate = new Date(year + 1, month, day, 0, 0, 0);
    }
    return candidate;
  }

  function updateCronosAndStats() {
    const now = new Date();
    const sec = now.getSeconds();
    const min = now.getMinutes();
    const hr = now.getHours() % 12;

    const secHand = document.getElementById("hand-sec");
    const minHand = document.getElementById("hand-min");
    const hrHand = document.getElementById("hand-hr");
    if (secHand) secHand.setAttribute("transform", `rotate(${sec * 6} 50 50)`);
    if (minHand) minHand.setAttribute("transform", `rotate(${min * 6 + sec * 0.1} 50 50)`);
    if (hrHand) hrHand.setAttribute("transform", `rotate(${hr * 30 + min * 0.5} 50 50)`);

    // Contador ao vivo desde a data de início
    const startDate = new Date(CFG.startDateISO);
    const elapsedSec = Math.max(0, Math.floor((now - startDate) / 1000));
    const useLive = !Number.isNaN(startDate.getTime()) && elapsedSec > 0;

    const totalDays = useLive ? Math.floor(elapsedSec / 86400) : 730;
    const totalHours = useLive ? Math.floor(elapsedSec / 3600) : 17520;
    const totalMinutes = useLive ? Math.floor(elapsedSec / 60) : 1051200;
    const totalSeconds = useLive ? elapsedSec : 63072000;

    const elDays = document.getElementById("stat-days");
    const elHours = document.getElementById("stat-hours");
    const elMins = document.getElementById("stat-mins");
    const elSecs = document.getElementById("stat-secs");
    const elCronosTotal = document.getElementById("cronos-total-sec");
    const elLive = document.getElementById("cronos-live");

    if (elDays) elDays.textContent = formatNumberPT(totalDays);
    if (elHours) elHours.textContent = formatNumberPT(totalHours);
    if (elMins) elMins.textContent = formatNumberPT(totalMinutes);
    if (elSecs) elSecs.textContent = formatNumberPT(totalSeconds);
    if (elCronosTotal) elCronosTotal.textContent = `${formatNumberPT(totalSeconds)} segundos juntos`;

    if (elLive) {
      const target = getNextAnniversaryDate(now);
      const diff = Math.max(0, Math.floor((target - now) / 1000));
      const d = Math.floor(diff / 86400);
      const h = Math.floor((diff % 86400) / 3600);
      const m = Math.floor((diff % 3600) / 60);
      const s = diff % 60;
      const targetYear = target.getFullYear();
      elLive.textContent = `${d}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s até 20/03/${targetYear}`;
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

  function renderSpreadContent() {
    if (clockInterval) {
      clearInterval(clockInterval);
      clockInterval = null;
    }

    // Volta a rolagem das páginas ao topo
    pageLeft.scrollTop = 0;
    pageRight.scrollTop = 0;
    if (bookShell) bookShell.scrollTop = 0;

    if (currentSpread < CFG.milestones.length) {
      const m = CFG.milestones[currentSpread];
      pageLeft.innerHTML = `
        <div>
          <div class="page-kicker">${m.kicker}</div>
          <div class="photo-frame" id="active-photo-frame">
            <img id="active-photo-img" src="${m.photo}" alt="${m.title}" loading="lazy" />
            <div class="photo-fallback" id="active-photo-fallback" style="display:none;">
              <div class="photo-fallback-title">✦ ${m.title} ✦</div>
              <div class="photo-fallback-hint">
                Adicione sua foto em<br/><strong>${m.photo}</strong>
              </div>
            </div>
          </div>
          <div class="photo-caption">${m.caption}</div>
        </div>
        <div class="page-number">Página ${currentSpread * 2 + 1}</div>
      `;

      pageRight.innerHTML = `
        <div>
          <div class="page-kicker">${m.date}</div>
          <h2 class="page-title">${m.title}</h2>
          <p class="page-body">${m.text}</p>
          <div class="page-ornament" aria-hidden="true">✦ · Ω · ✦</div>
        </div>
        <div class="page-number" style="text-align:right;">Página ${currentSpread * 2 + 2}</div>
      `;

      // Configura fallback elegante e Lightbox ao carregar a foto
      const frame = document.getElementById("active-photo-frame");
      const img = document.getElementById("active-photo-img");
      const fallback = document.getElementById("active-photo-fallback");

      if (img && frame && fallback) {
        const markLoaded = () => {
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
    } else if (currentSpread === CFG.milestones.length) {
      // Folha 6: Epílogo, Grécia, Frases & Relógio de Cronos ao vivo
      pageLeft.innerHTML = `
        <div>
          <div class="page-kicker">Epílogo • O Peso do Tempo &amp; a Grécia</div>
          <h2 class="page-title">Nosso Tempo em Números</h2>
          <div class="stats-grid">
            <div class="stat-box"><strong id="stat-days">--</strong><span>Dias juntos</span></div>
            <div class="stat-box"><strong id="stat-hours">--</strong><span>Horas</span></div>
            <div class="stat-box"><strong id="stat-mins">--</strong><span>Minutos</span></div>
            <div class="stat-box"><strong id="stat-secs">--</strong><span>Segundos</span></div>
          </div>
          <div class="tab-row" id="greek-tabs">
            ${CFG.greekFacts.map((f, i) => `<button type="button" class="tab-btn ${i === activeGreekIdx ? "active" : ""}" data-g="${i}">${f.label}</button>`).join("")}
          </div>
          <div class="info-card" id="greek-card">${CFG.greekFacts[activeGreekIdx].text}</div>
          <div class="tab-row" id="quote-tabs">
            ${CFG.greekQuotes.map((q, i) => `<button type="button" class="tab-btn ${i === activeQuoteIdx ? "active" : ""}" data-q="${i}">${q.author}</button>`).join("")}
          </div>
          <div class="quote-card" id="quote-card">
            <div class="quote-greek" id="quote-greek">${CFG.greekQuotes[activeQuoteIdx].greek}</div>
            <div class="quote-pt" id="quote-pt">${CFG.greekQuotes[activeQuoteIdx].pt}</div>
          </div>
        </div>
        <div class="page-number">Página ${currentSpread * 2 + 1}</div>
      `;

      pageRight.innerHTML = `
        <div>
          <div class="page-kicker">Cronos em Movimento</div>
          <h2 class="page-title">O Relógio do Tempo</h2>
          <div class="cronos-box">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="44" fill="none" stroke="#e7c278" stroke-width="2.5" />
              <circle cx="50" cy="50" r="39" fill="none" stroke="rgba(231,194,120,0.28)" stroke-width="1" stroke-dasharray="2 4" />
              <line id="hand-hr" x1="50" y1="50" x2="50" y2="27" stroke="#fff7eb" stroke-width="3.2" stroke-linecap="round" />
              <line id="hand-min" x1="50" y1="50" x2="50" y2="18" stroke="#f5dfb0" stroke-width="2.2" stroke-linecap="round" />
              <line id="hand-sec" x1="50" y1="50" x2="50" y2="14" stroke="#fb7185" stroke-width="1.4" stroke-linecap="round" />
              <circle cx="50" cy="50" r="3" fill="#e7c278" />
            </svg>
            <div class="cronos-readout">
              <strong id="cronos-total-sec">--</strong><br />
              Próximo marco:<br />
              <span class="cronos-sub" id="cronos-live">--</span>
            </div>
          </div>
          <div class="page-kicker" style="margin-top:8px;">Fatos Curiosos do Tempo</div>
          <div class="info-card" id="curiosity-text">${CFG.timeCuriosities[activeCuriosityIdx]}</div>
          <button type="button" class="action-btn" id="next-curiosity">Outra curiosidade ✦</button>
        </div>
        <div class="page-number" style="text-align:right;">Página ${currentSpread * 2 + 2}</div>
      `;

      // Atualiza abas instantaneamente SEM recarregar/piscar a página!
      const greekBtns = pageLeft.querySelectorAll("[data-g]");
      const greekCard = document.getElementById("greek-card");
      greekBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          activeGreekIdx = Number(btn.dataset.g);
          greekBtns.forEach((b) => b.classList.toggle("active", b === btn));
          if (greekCard) greekCard.textContent = CFG.greekFacts[activeGreekIdx].text;
        });
      });

      const quoteBtns = pageLeft.querySelectorAll("[data-q]");
      const quoteGreek = document.getElementById("quote-greek");
      const quotePt = document.getElementById("quote-pt");
      quoteBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          activeQuoteIdx = Number(btn.dataset.q);
          quoteBtns.forEach((b) => b.classList.toggle("active", b === btn));
          if (quoteGreek) quoteGreek.textContent = CFG.greekQuotes[activeQuoteIdx].greek;
          if (quotePt) quotePt.textContent = CFG.greekQuotes[activeQuoteIdx].pt;
        });
      });

      document.getElementById("next-curiosity").addEventListener("click", () => {
        activeCuriosityIdx = (activeCuriosityIdx + 1) % CFG.timeCuriosities.length;
        const curEl = document.getElementById("curiosity-text");
        if (curEl) curEl.textContent = CFG.timeCuriosities[activeCuriosityIdx];
      });

      updateCronosAndStats();
      clockInterval = setInterval(updateCronosAndStats, 1000);
    } else {
      // Folha 7: Caça ao Tesouro / Pista #1
      pageLeft.innerHTML = `
        <div>
          <div class="page-kicker">Caça ao Tesouro • Etapa Final</div>
          <h2 class="page-title">O Mapa Começa Agora</h2>
          <p class="page-body">${CFG.clue1Intro}</p>
          <div class="page-ornament" aria-hidden="true">✦ · 20.03 · ✦</div>
        </div>
        <div class="page-number">Página ${currentSpread * 2 + 1}</div>
      `;

      pageRight.innerHTML = `
        <div>
          <div class="enigma-seal">
            <div class="page-kicker" style="color:var(--gold); margin:0;">Pista #1 — O Primeiro Enigma</div>
            <p id="clue-1-copy">${CFG.clue1Text}</p>
            <button type="button" class="action-btn" id="copy-clue-btn">Copiar Pista #1</button>
          </div>
        </div>
        <div class="page-number" style="text-align:right;">Página ${currentSpread * 2 + 2} • Fim</div>
      `;

      const copyBtn = document.getElementById("copy-clue-btn");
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

        // Fallback seguro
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

    updateControls();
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

  function goToSpread(targetIndex) {
    if (isTurning) return;
    if (targetIndex < 0 || targetIndex >= TOTAL_SPREADS || targetIndex === currentSpread) return;

    const direction = targetIndex > currentSpread ? "next" : "prev";
    currentSpread = targetIndex;
    window.Temple2003.Audio.playPageFlipSound();

    const use3DFlip = window.innerWidth > 760 && flipSheet;
    if (!use3DFlip) {
      pageLeft.classList.add("fading");
      pageRight.classList.add("fading");
      setTimeout(() => {
        renderSpreadContent();
        pageLeft.classList.remove("fading");
        pageRight.classList.remove("fading");
      }, 130);
      return;
    }

    isTurning = true;
    flipSheet.classList.remove("anim-next", "anim-prev");
    void flipSheet.offsetWidth; // reinicia keyframe
    flipSheet.classList.add(direction === "next" ? "anim-next" : "anim-prev");

    setTimeout(() => {
      renderSpreadContent();
    }, 210);

    setTimeout(() => {
      flipSheet.classList.remove("anim-next", "anim-prev");
      isTurning = false;
    }, 450);
  }

  function open() {
    bookModal.classList.add("open");
    bookModal.setAttribute("aria-hidden", "false");
    window.Temple2003.Audio.playPageFlipSound();
    renderSpreadContent();
    if (onOpenCb) onOpenCb();
  }

  function close() {
    if (isLightboxOpen()) closeLightbox();
    bookModal.classList.remove("open");
    bookModal.setAttribute("aria-hidden", "true");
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
    pageIndicator = document.getElementById("page-indicator");
    bookDots = document.getElementById("book-dots");
    prevBtn = document.getElementById("prev-page");
    nextBtn = document.getElementById("next-page");
    cornerPrev = document.getElementById("corner-prev");
    cornerNext = document.getElementById("corner-next");

    lightbox = document.getElementById("photo-lightbox");
    lightboxImg = document.getElementById("lightbox-img");
    lightboxCaption = document.getElementById("lightbox-caption");

    // Cria bolinhas clicáveis de navegação
    bookDots.innerHTML = "";
    for (let i = 0; i < TOTAL_SPREADS; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "book-dot";
      dot.title = `Ir para Folha ${i + 1}`;
      dot.setAttribute("aria-label", `Ir para Folha ${i + 1}`);
      dot.addEventListener("click", () => goToSpread(i));
      bookDots.appendChild(dot);
    }

    prevBtn.addEventListener("click", () => goToSpread(currentSpread - 1));
    nextBtn.addEventListener("click", () => goToSpread(currentSpread + 1));
    cornerPrev.addEventListener("click", () => goToSpread(currentSpread - 1));
    cornerNext.addEventListener("click", () => goToSpread(currentSpread + 1));
    document.getElementById("close-book").addEventListener("click", close);

    // Clicar fora do livro fecha o modal
    bookModal.addEventListener("click", (e) => {
      if (e.target === bookModal) close();
    });

    // Lightbox fechar
    document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    // Atalhos de teclado
    window.addEventListener("keydown", (e) => {
      if (isLightboxOpen()) {
        if (e.key === "Escape") closeLightbox();
        return;
      }
      if (!isOpen()) return;
      if (e.key === "ArrowRight") goToSpread(currentSpread + 1);
      if (e.key === "ArrowLeft") goToSpread(currentSpread - 1);
      if (e.key === "Escape") close();
    });

    // Swipe inteligente no celular (ignora rolagem vertical!)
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
