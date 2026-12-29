// =====================================================================
// ORQUESTRAÇÃO PRINCIPAL — LOGIN, PORTÕES DO TEMPLO, HUD E EASTER EGGS
// =====================================================================
(() => {
  const CFG = window.Temple2003.CONFIG;
  const Audio = window.Temple2003.Audio;
  const Scene3D = window.Temple2003.Scene3D;
  const Book = window.Temple2003.Book;

  const validPasswords = new Set(
    (CFG.validPasswords || ["2003", "20/03"]).map((p) => p.toLowerCase().replace(/\s+/g, ""))
  );

  const loginScreen = document.getElementById("login-screen");
  const templeFacade = document.getElementById("temple-facade");
  const loginForm = document.getElementById("login-form");
  const userInput = document.getElementById("user-input");
  const passInput = document.getElementById("pass-input");
  const togglePassBtn = document.getElementById("toggle-pass");
  const loginFeedback = document.getElementById("login-feedback");
  const hud = document.getElementById("hud");
  const soundBtn = document.getElementById("sound-btn");
  const easterToast = document.getElementById("easter-toast");

  if (userInput && CFG.recipientLabel) {
    userInput.value = CFG.recipientLabel;
  }

  let easterIdx = 0;
  let toastTimer = null;

  function showEasterEgg() {
    const messages = CFG.easterEggs || [];
    if (!messages.length || !easterToast) return;

    Audio.playSparkleSound();
    easterToast.textContent = messages[easterIdx % messages.length];
    easterIdx++;

    easterToast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      easterToast.classList.remove("show");
    }, 4500);
  }

  // Inicializa Livro e Cena 3D
  Book.init({
    onOpen: () => Scene3D.setPaused(true),
    onClose: () => Scene3D.setPaused(false)
  });

  Scene3D.init({
    onHeartClick: () => {
      Audio.playSparkleSound();
      Book.open();
    },
    onEasterEgg: showEasterEgg
  });

  // Botão mostrar/ocultar senha
  togglePassBtn.addEventListener("click", () => {
    const showing = passInput.type === "text";
    passInput.type = showing ? "password" : "text";
    togglePassBtn.title = showing ? "Mostrar senha" : "Ocultar senha";
    togglePassBtn.setAttribute("aria-label", showing ? "Mostrar senha" : "Ocultar senha");
    passInput.focus();
  });

  // Submissão do formulário de desbloqueio
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = passInput.value.trim().toLowerCase().replace(/\s+/g, "");

    if (validPasswords.has(val)) {
      loginFeedback.textContent = "";
      loginFeedback.classList.remove("hint");

      Audio.playUnlockChime();
      Audio.start();

      // Anima os portões/colunas abrindo antes de revelar a cena
      loginScreen.classList.add("unlocking");
      setTimeout(() => {
        loginScreen.classList.add("hidden");
        hud.classList.add("visible");
        Scene3D.replay();
      }, 420);
    } else {
      loginFeedback.classList.remove("hint");
      loginFeedback.textContent = "Ops! Tente a nossa data especial de março (ex: 20/03 ou 2003).";
      templeFacade.classList.remove("shake");
      void templeFacade.offsetWidth;
      templeFacade.classList.add("shake");
      passInput.focus();
    }
  });

  document.getElementById("hint-btn").addEventListener("click", () => {
    loginFeedback.classList.add("hint");
    loginFeedback.textContent = "Dica fofa: é o dia em que tudo começou em março (tente 20/03 ou 2003).";
    passInput.focus();
  });

  // Ações do HUD
  document.getElementById("replay-btn").addEventListener("click", () => {
    Audio.playSparkleSound();
    Scene3D.replay();
  });

  document.getElementById("open-book-btn").addEventListener("click", () => {
    Book.open();
  });

  document.getElementById("lock-btn").addEventListener("click", () => {
    Book.close();
    Audio.pause();
    Scene3D.stop();
    hud.classList.remove("visible");
    loginScreen.classList.remove("hidden", "unlocking");
    passInput.value = "";
    passInput.type = "password";
    togglePassBtn.title = "Mostrar senha";
    togglePassBtn.setAttribute("aria-label", "Mostrar senha");
    loginFeedback.textContent = "";
    setTimeout(() => passInput.focus(), 200);
  });

  soundBtn.addEventListener("click", () => {
    const on = Audio.toggleMute();
    soundBtn.textContent = on ? "Som: Ligado" : "Som: Mudo";
    soundBtn.setAttribute("aria-pressed", String(on));
  });
})();
