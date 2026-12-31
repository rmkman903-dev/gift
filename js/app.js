/**
 * ==========================================================
 *  MAIN APP ORCHESTRATION
 *  - Applies SITE_CONFIG personalization across all sections
 *  - Opening curtain transition & music unlock
 *  - Countdown / 2027 celebration clock
 *  - Emoji-safe typewriter love letter
 *  - Wishes, Promises & 3D Envelope Surprise
 *  - GSAP ScrollTrigger animations (graceful fallback built in)
 * ==========================================================
 */
(function () {
  const cfg = window.SITE_CONFIG || {};

  // Toast helper
  let toastTimer = null;
  window.showToast = function (msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.classList.remove("is-visible");
    }, 3000);
  };

  /* ----------------------------------------------------------
     1. POPULATE PERSONALIZED CONTENT FROM SITE_CONFIG
     ---------------------------------------------------------- */
  function setText(id, val) {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = val;
  }

  function hydrateContent() {
    setText("opening-recipient-hint", cfg.openingKicker);
    setText("opening-title", cfg.openingTitle);
    setText("opening-subtitle", cfg.openingSubtitle);
    const enterLabel = document.querySelector("#enter-btn .btn-enter-label");
    if (enterLabel && cfg.enterButtonText) enterLabel.textContent = cfg.enterButtonText;

    setText("hero-eyebrow", cfg.heroEyebrow);
    setText("recipient-name", cfg.recipientName);
    setText("recipient-tag", cfg.recipientTag);
    setText("opening-message", cfg.openingMessage);

    const heroHeading = document.getElementById("hero-heading");
    if (heroHeading && cfg.heroHeadlineLine1) {
      heroHeading.innerHTML = `${escapeHtml(cfg.heroHeadlineLine1)}<br><span class="hero-title-accent">${escapeHtml(cfg.heroHeadlineAccent || "My Love!")}</span>`;
    }

    if (cfg.letter) {
      setText("letter-date", cfg.letter.dateLabel);
      setText("letter-to", cfg.letter.toLabel);
    }
    setText("letter-sender-name", cfg.senderName);
    setText("wax-seal-monogram", cfg.recipientInitial || "V");
    setText("footer-recipient", cfg.recipientFullDisplay || cfg.recipientName);
    setText("footer-sender", cfg.senderName);

    renderWishes();
    renderPromises();
    renderFinalSurprise();
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  const wishIcons = {
    heart: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    infinity: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/></svg>'
  };

  function renderWishes() {
    const grid = document.getElementById("wishes-grid");
    if (!grid || !Array.isArray(cfg.wishes)) return;
    grid.innerHTML = "";

    cfg.wishes.forEach((wish) => {
      const card = document.createElement("div");
      card.className = "wish-card reveal-up";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.innerHTML = `
        <div class="wish-card-top">
          <span class="wish-num">${escapeHtml(wish.num)}</span>
          <div class="wish-icon" aria-hidden="true">${wishIcons[wish.icon] || wishIcons.heart}</div>
        </div>
        <h3 class="wish-title">${escapeHtml(wish.title)}</h3>
        <p class="wish-body">${escapeHtml(wish.body)}</p>
      `;

      const celebrateWish = (e) => {
        card.classList.add("is-glowing");
        window.setTimeout(() => card.classList.remove("is-glowing"), 1100);
        const rect = card.getBoundingClientRect();
        const x = e && e.clientX ? e.clientX : rect.left + rect.width / 2;
        const y = e && e.clientY ? e.clientY : rect.top + rect.height / 2;
        window.siteFX?.fireworks?.burst(x, y, { heart: true, count: 34, power: 0.85 });
        window.siteFX?.spawnHeartBurst?.(5);
        window.showToast(`Wish sent: ${wish.title} ✨`);
      };

      card.addEventListener("click", celebrateWish);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          celebrateWish(e);
        }
      });

      grid.appendChild(card);
    });
  }

  function renderPromises() {
    const list = document.getElementById("promises-list");
    if (!list || !Array.isArray(cfg.promises)) return;
    list.innerHTML = "";
    cfg.promises.forEach((p) => {
      const item = document.createElement("p");
      item.className = "promise-item";
      item.textContent = p;
      list.appendChild(item);
    });
  }

  function renderFinalSurprise() {
    const linesWrap = document.getElementById("final-message-lines");
    if (!linesWrap || !cfg.finalSurprise) return;
    linesWrap.innerHTML = "";

    (cfg.finalSurprise.lines || []).forEach((line) => {
      const p = document.createElement("p");
      if (!line.trim()) {
        p.className = "line-gap";
        p.setAttribute("aria-hidden", "true");
      } else if (line.includes("You are my 2027")) {
        p.className = "line-highlight";
        p.textContent = line;
      } else if (line.includes("I Love You")) {
        p.className = "line-rose";
        p.textContent = line;
      } else {
        p.textContent = line;
      }
      linesWrap.appendChild(p);
    });

    setText("final-closing", cfg.finalSurprise.closingLine);
    setText("final-signature", cfg.senderName);
  }

  /* ----------------------------------------------------------
     2. OPENING CURTAIN & HERO ENTRANCE
     ---------------------------------------------------------- */
  document.body.classList.add("locked");
  const openingScreen = document.getElementById("opening-screen");
  const enterBtn = document.getElementById("enter-btn");
  const siteHeader = document.getElementById("site-header");

  function enterExperience() {
    if (!openingScreen || openingScreen.classList.contains("is-leaving")) return;

    openingScreen.classList.add("is-leaving");
    document.body.classList.remove("locked");
    siteHeader?.classList.add("is-visible");

    window.siteFX?.stopOpeningStars?.();
    window.siteFX?.initThreeBackground?.();

    // Start background music smoothly on user gesture
    window.romanticAudio?.play?.();

    // Celebratory fireworks & hearts welcome
    window.setTimeout(() => {
      window.siteFX?.fireworks?.launchSalvo(4, true);
      window.siteFX?.spawnHeartBurst?.(12);
    }, 350);

    // Subtle GSAP hero stagger if loaded
    if (typeof window.gsap !== "undefined") {
      gsap.from(".hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.95,
        stagger: 0.12,
        ease: "power3.out",
        delay: 0.25,
        clearProps: "transform"
      });
    }

    window.setTimeout(() => {
      openingScreen.style.display = "none";
    }, 1250);
  }

  enterBtn?.addEventListener("click", enterExperience);

  // Light up sky button
  document.getElementById("btn-launch-fireworks")?.addEventListener("click", () => {
    window.siteFX?.fireworks?.launchSalvo(5, true);
    window.siteFX?.spawnHeartBurst?.(10);
    window.showToast("Happy New Year 2027, Rowdy 💖");
  });

  /* ----------------------------------------------------------
     3. LIVE COUNTDOWN / 2027 CELEBRATION CLOCK
     ---------------------------------------------------------- */
  function initCountdown() {
    const targetMs = new Date(cfg.countdownTargetISO || "2027-01-01T00:00:00").getTime();
    const captionEl = document.getElementById("countdown-caption");
    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-minutes");
    const sEl = document.getElementById("cd-seconds");

    function pad(n) {
      return String(Math.max(0, Math.floor(n))).padStart(2, "0");
    }

    function update() {
      const now = Date.now();
      let diff = targetMs - now;

      if (diff > 0) {
        if (captionEl) captionEl.textContent = "Counting down to our 2027 midnight";
      } else {
        diff = Math.abs(diff);
        if (captionEl) captionEl.textContent = "Time together in our beautiful 2027 ✨";
      }

      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      if (dEl) dEl.textContent = pad(days);
      if (hEl) hEl.textContent = pad(hours);
      if (mEl) mEl.textContent = pad(mins);
      if (sEl) sEl.textContent = pad(secs);
    }

    update();
    window.setInterval(update, 1000);
  }

  /* ----------------------------------------------------------
     4. EMOJI-SAFE TYPEWRITER LOVE LETTER
     ---------------------------------------------------------- */
  const fullLetterText = (cfg.letter && Array.isArray(cfg.letter.paragraphs))
    ? cfg.letter.paragraphs.join("\n\n")
    : "";

  // Use Intl.Segmenter when available so compound emojis (❤️‍🩹, 🫶🏻) stay intact!
  function splitGraphemes(text) {
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
      return Array.from(seg.segment(text), (s) => s.segment);
    }
    return Array.from(text);
  }

  const letterChars = splitGraphemes(fullLetterText);
  const targetEl = document.getElementById("typewriter-target");
  const cursorEl = document.getElementById("typewriter-cursor");
  const progressFill = document.getElementById("letter-progress-fill");
  const signatureEl = document.getElementById("letter-signature");
  const revealBtn = document.getElementById("letter-reveal-btn");
  const replayBtn = document.getElementById("letter-replay-btn");

  let typeTimer = null;
  let typeIndex = 0;
  let letterStarted = false;

  function finishLetter() {
    if (typeTimer) {
      clearTimeout(typeTimer);
      typeTimer = null;
    }
    typeIndex = letterChars.length;
    if (targetEl) targetEl.textContent = fullLetterText;
    if (progressFill) progressFill.style.width = "100%";
    cursorEl?.classList.add("done");
    signatureEl?.classList.add("is-visible");
  }

  function stepTypewriter() {
    if (typeIndex >= letterChars.length) {
      finishLetter();
      return;
    }
    const ch = letterChars[typeIndex];
    if (targetEl) targetEl.textContent += ch;
    typeIndex++;

    const pct = (typeIndex / Math.max(1, letterChars.length)) * 100;
    if (progressFill) progressFill.style.width = `${pct.toFixed(1)}%`;

    let delay = 22;
    if (ch === "\n") delay = 140;
    else if (ch === "." || ch === "!" || ch === "?") delay = 180;
    else if (ch === ",") delay = 85;
    else if (ch.length > 1 || ch.charCodeAt(0) > 255) delay = 55;

    typeTimer = window.setTimeout(stepTypewriter, delay);
  }

  function startTypewriter(reset = false) {
    if (typeTimer) {
      clearTimeout(typeTimer);
      typeTimer = null;
    }
    if (reset) {
      typeIndex = 0;
      if (targetEl) targetEl.textContent = "";
      if (progressFill) progressFill.style.width = "0%";
      cursorEl?.classList.remove("done");
      signatureEl?.classList.remove("is-visible");
    }
    letterStarted = true;
    stepTypewriter();
  }

  revealBtn?.addEventListener("click", () => {
    finishLetter();
    window.siteFX?.spawnHeartBurst?.(6);
  });

  replayBtn?.addEventListener("click", () => {
    startTypewriter(true);
  });

  // Trigger typewriter automatically when letter scrolls into view
  const letterSection = document.getElementById("letter");
  if (letterSection && "IntersectionObserver" in window) {
    const letterObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !letterStarted) {
            startTypewriter(true);
            letterObs.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );
    letterObs.observe(letterSection);
  } else {
    finishLetter();
  }

  /* ----------------------------------------------------------
     5. INTERACTIVE 3D ENVELOPE FINAL SURPRISE
     ---------------------------------------------------------- */
  const envelopeWrapper = document.getElementById("envelope-wrapper");
  const envelopeCue = document.getElementById("envelope-tap-cue");
  const finalCard = document.getElementById("final-reveal-card");
  const loveBurstBtn = document.getElementById("btn-final-love-burst");
  const replayEnvelopeBtn = document.getElementById("btn-replay-envelope");

  function openEnvelope() {
    if (!envelopeWrapper || envelopeWrapper.classList.contains("is-open")) return;
    envelopeWrapper.classList.add("is-open");
    envelopeWrapper.setAttribute("aria-expanded", "true");
    envelopeCue?.classList.add("is-hidden");

    window.siteFX?.fireworks?.launchSalvo(6, true);
    window.siteFX?.spawnHeartBurst?.(16);

    window.setTimeout(() => {
      finalCard?.classList.add("is-visible");
      finalCard?.setAttribute("aria-hidden", "false");
      window.setTimeout(() => {
        finalCard?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 280);
    }, 520);
  }

  function closeEnvelope() {
    if (!envelopeWrapper) return;
    finalCard?.classList.remove("is-visible");
    finalCard?.setAttribute("aria-hidden", "true");
    envelopeWrapper.classList.remove("is-open");
    envelopeWrapper.setAttribute("aria-expanded", "false");
    envelopeCue?.classList.remove("is-hidden");
  }

  envelopeWrapper?.addEventListener("click", openEnvelope);
  envelopeWrapper?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });

  loveBurstBtn?.addEventListener("click", () => {
    window.siteFX?.fireworks?.launchSalvo(7, true);
    window.siteFX?.spawnHeartBurst?.(20);
    window.showToast("I Love You chooo muchhhh rowdy 💖🫂");
  });

  replayEnvelopeBtn?.addEventListener("click", closeEnvelope);

  /* ----------------------------------------------------------
     6. SCROLL PROGRESS, REVEAL & ACTIVE NAV
     ---------------------------------------------------------- */
  const scrollProgress = document.getElementById("scroll-progress");
  window.addEventListener("scroll", () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? (doc.scrollTop / max) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = `${pct.toFixed(1)}%`;
  }, { passive: true });

  // Active nav highlight
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((l) => l.classList.toggle("active", l.dataset.section === id));
          }
        });
      },
      { rootMargin: "-38% 0px -48% 0px" }
    );
    sections.forEach((s) => navObs.observe(s));
  }

  hydrateContent();
  initCountdown();

  // Smooth scroll reveal (run AFTER hydrateContent so dynamic wish cards are observed!)
  document.documentElement.classList.add("js-anim-ready");
  const revealEls = document.querySelectorAll(".reveal-up");
  if ("IntersectionObserver" in window) {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => revObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Optional GSAP ScrollTrigger subtle parallax on hero ambient orbs
  if (typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    gsap.to(".hero-orb-1", {
      yPercent: 25,
      ease: "none",
      scrollTrigger: { trigger: "#welcome", start: "top top", end: "bottom top", scrub: true }
    });
    gsap.to(".hero-orb-2", {
      yPercent: -20,
      ease: "none",
      scrollTrigger: { trigger: "#welcome", start: "top top", end: "bottom top", scrub: true }
    });
  }
})();
