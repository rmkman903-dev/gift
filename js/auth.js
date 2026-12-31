/**
 * ==========================================================
 *  PRIVATE PASSCODE GATE
 *  Note: Because this is a static site with no backend server,
 *  the passcode is checked client-side against its salted
 *  SHA-256 hash (works offline, on file://, and GitHub Pages).
 * ==========================================================
 */
(function () {
  const SESSION_KEY = "gift_unlocked_v1";
  const PASS_SALT = "rowdy-2027:";
  const PASS_HASH = "8a0bcf4c16bb9aa01bd03bac048174f4aab5c6dc4f9ae0af947cf2bc79878bd9";

  // Compact pure-JS SHA-256 (works identically on file://, http://, and https://)
  function sha256(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }

    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    const lengthProperty = "length";
    let i, j;
    let result = "";

    const words = [];
    const asciiBitLength = ascii[lengthProperty] * 8;

    let hash = (sha256.h = sha256.h || []);
    const k = (sha256.k = sha256.k || []);
    let primeCounter = k[lengthProperty];

    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 313; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    ascii += "\x80";
    while ((ascii[lengthProperty] % 64) - 56) ascii += "\x00";
    for (i = 0; i < ascii[lengthProperty]; i++) {
      j = ascii.charCodeAt(i);
      if (j >> 8) return "";
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words[lengthProperty]] = (asciiBitLength / maxWord) | 0;
    words[words[lengthProperty]] = asciiBitLength;

    for (j = 0; j < words[lengthProperty]; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash;
      hash = hash.slice(0, 8);

      for (i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }

      for (i = 0; i < 8; i++) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }

    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? 0 : "") + b.toString(16);
      }
    }
    return result;
  }

  function unlockGate(instant) {
    const gate = document.getElementById("auth-gate");
    document.body.classList.remove("auth-locked");

    if (!gate) return;
    if (instant) {
      gate.style.display = "none";
      gate.setAttribute("aria-hidden", "true");
      return;
    }

    gate.classList.add("is-unlocked");
    gate.setAttribute("aria-hidden", "true");
    window.setTimeout(() => {
      gate.style.display = "none";
      document.getElementById("enter-btn")?.focus?.({ preventScroll: true });
    }, 650);
  }

  function isSessionUnlocked() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      return false;
    }
  }

  function saveSessionUnlocked() {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage restriction in private/sandboxed contexts
    }
  }

  const gate = document.getElementById("auth-gate");
  const form = document.getElementById("auth-form");
  const input = document.getElementById("auth-password");
  const toggleBtn = document.getElementById("auth-toggle-visibility");
  const eyeOpen = document.getElementById("auth-eye-open");
  const eyeClosed = document.getElementById("auth-eye-closed");
  const errorEl = document.getElementById("auth-error");
  const card = document.getElementById("auth-card");

  if (!gate || !form || !input) {
    document.body.classList.remove("auth-locked");
    return;
  }

  if (isSessionUnlocked()) {
    unlockGate(true);
    return;
  }

  window.setTimeout(() => {
    input.focus?.({ preventScroll: true });
  }, 150);

  toggleBtn?.addEventListener("click", () => {
    const showing = input.type === "text";
    input.type = showing ? "password" : "text";
    eyeOpen?.classList.toggle("hidden", !showing);
    eyeClosed?.classList.toggle("hidden", showing);
    toggleBtn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    input.focus();
  });

  input.addEventListener("input", () => {
    if (errorEl) errorEl.textContent = "";
    card?.classList.remove("is-error");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const entered = String(input.value || "").trim();

    if (!entered) {
      if (errorEl) errorEl.textContent = "Please enter the passcode.";
      card?.classList.remove("is-error");
      void card?.offsetWidth;
      card?.classList.add("is-error");
      input.focus();
      return;
    }

    const digest = sha256(PASS_SALT + entered);
    if (digest === PASS_HASH) {
      saveSessionUnlocked();
      if (errorEl) errorEl.textContent = "";
      input.blur();
      unlockGate(false);
    } else {
      if (errorEl) errorEl.textContent = "Incorrect passcode. Please try again.";
      input.value = "";
      card?.classList.remove("is-error");
      void card?.offsetWidth;
      card?.classList.add("is-error");
      input.focus();
    }
  });
})();
