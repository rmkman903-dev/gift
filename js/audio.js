/**
 * ==========================================================
 *  AUDIO ENGINE — "Kabil Tharif Tu"
 *  Supports:
 *   1. Bundled MP3 at config.music.src (assets/audio/kabil-tharif-tu.mp3)
 *   2. User-selected MP3/audio file from Android phone/computer
 *   3. Lush romantic Web Audio API piano/music-box ambient fallback
 * ==========================================================
 */
(function () {
  const cfg = (window.SITE_CONFIG && window.SITE_CONFIG.music) || {
    title: "Kabil Tharif Tu",
    src: "assets/audio/kabil-tharif-tu.mp3",
    defaultVolume: 0.65
  };

  class RomanticAudio {
    constructor() {
      this.audioEl = new Audio();
      this.audioEl.loop = true;
      this.audioEl.preload = "metadata";
      this.volume = cfg.defaultVolume ?? 0.65;
      this.audioEl.volume = this.volume;

      this.mode = "ambient"; // "file" | "ambient"
      this.isPlaying = false;
      this.customObjectUrl = null;
      this.hasCheckedBundled = false;
      this.bundledAvailable = false;

      // Web Audio ambient state
      this.ctx = null;
      this.masterGain = null;
      this.ambientTimer = null;
      this.stepIndex = 0;

      // Soft romantic progression (Fmaj7 - Dm7 - Bbmaj7 - Csus4/C)
      this.chords = [
        [174.61, 220.0, 261.63, 329.63, 440.0],
        [146.83, 220.0, 261.63, 329.63, 349.23],
        [116.54, 174.61, 220.0, 293.66, 349.23],
        [130.81, 196.0, 261.63, 329.63, 392.0]
      ];
      this.melodyPattern = [0, 2, 4, 3, 1, 2, 3, 4];

      this.bindUI();
      this.probeBundledAudio();
    }

    bindUI() {
      this.toggleBtn = document.getElementById("music-toggle-btn");
      this.iconPlay = document.getElementById("icon-play");
      this.iconPause = document.getElementById("icon-pause");
      this.eq = document.getElementById("music-eq");
      this.trackNameEl = document.getElementById("music-track-name");
      this.panelTitleEl = document.getElementById("music-panel-title");
      this.panelModeEl = document.getElementById("music-panel-mode");
      this.settingsBtn = document.getElementById("music-settings-btn");
      this.panel = document.getElementById("music-panel");
      this.closeBtn = document.getElementById("music-close-btn");
      this.volumeInput = document.getElementById("music-volume");
      this.fileInput = document.getElementById("audio-file-input");

      if (this.trackNameEl) this.trackNameEl.textContent = cfg.title;
      if (this.panelTitleEl) this.panelTitleEl.textContent = cfg.title;
      if (this.volumeInput) this.volumeInput.value = String(this.volume);

      this.toggleBtn?.addEventListener("click", () => this.toggle());

      this.settingsBtn?.addEventListener("click", () => {
        const open = this.panel?.classList.toggle("is-open");
        this.settingsBtn.setAttribute("aria-expanded", String(Boolean(open)));
        this.panel?.setAttribute("aria-hidden", String(!open));
      });

      this.closeBtn?.addEventListener("click", () => this.closePanel());

      document.addEventListener("click", (e) => {
        const widget = document.getElementById("music-widget");
        if (widget && !widget.contains(e.target) && this.panel?.classList.contains("is-open")) {
          this.closePanel();
        }
      });

      this.volumeInput?.addEventListener("input", (e) => {
        this.setVolume(parseFloat(e.target.value));
      });

      this.fileInput?.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        this.loadLocalFile(file);
        e.target.value = "";
      });

      this.audioEl.addEventListener("error", () => {
        if (this.mode === "file" && !this.customObjectUrl) {
          this.mode = "ambient";
          this.bundledAvailable = false;
          this.updateLabels();
        }
      });
    }

    closePanel() {
      this.panel?.classList.remove("is-open");
      this.settingsBtn?.setAttribute("aria-expanded", "false");
      this.panel?.setAttribute("aria-hidden", "true");
    }

    async probeBundledAudio() {
      if (this.hasCheckedBundled || !cfg.src) return;
      this.hasCheckedBundled = true;
      try {
        const res = await fetch(cfg.src, { method: "HEAD" });
        if (res.ok) {
          this.bundledAvailable = true;
          this.audioEl.src = cfg.src;
          this.mode = "file";
          this.updateLabels();
        }
      } catch {
        // Offline or file not placed yet — ambient fallback remains ready seamlessly
        this.mode = "ambient";
        this.updateLabels();
      }
    }

    loadLocalFile(file) {
      if (this.customObjectUrl) {
        URL.revokeObjectURL(this.customObjectUrl);
      }
      this.stopAmbient();
      this.customObjectUrl = URL.createObjectURL(file);
      this.audioEl.src = this.customObjectUrl;
      this.audioEl.load();
      this.mode = "file";
      const cleanName = file.name.replace(/\.[^/.]+$/, "");
      if (this.panelTitleEl) this.panelTitleEl.textContent = cleanName || cfg.title;
      if (this.trackNameEl) this.trackNameEl.textContent = cleanName || cfg.title;
      this.updateLabels();
      this.play();
      if (window.showToast) {
        window.showToast(`Now playing: ${cleanName || cfg.title}`);
      }
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, val));
      this.audioEl.volume = this.volume;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.volume * 0.22, this.ctx.currentTime, 0.08);
      }
    }

    ensureAudioCtx() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume * 0.22;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playTone(freq, duration, gainLevel, type = "sine", delay = 0) {
      const ctx = this.ctx;
      if (!ctx || !this.masterGain) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + duration + 0.08);
    }

    startAmbient() {
      const ctx = this.ensureAudioCtx();
      if (!ctx) return;
      this.stopAmbient();

      const tick = () => {
        if (!this.isPlaying || this.mode !== "ambient") return;
        const chordIdx = Math.floor(this.stepIndex / 8) % this.chords.length;
        const notePos = this.stepIndex % 8;
        const chord = this.chords[chordIdx];

        // Warm velvet pad on start of each bar
        if (notePos === 0) {
          this.playTone(chord[0], 4.6, 0.22, "sine");
          this.playTone(chord[1], 4.4, 0.12, "triangle", 0.05);
          this.playTone(chord[2], 4.2, 0.1, "sine", 0.1);
        }

        // Delicate music-box arpeggio note
        const idx = this.melodyPattern[notePos];
        const freq = chord[idx] * (notePos % 4 === 2 ? 2 : 1);
        this.playTone(freq, 2.2, 0.16, "sine");
        this.playTone(freq * 2, 1.4, 0.035, "triangle", 0.02);

        this.stepIndex++;
      };

      tick();
      this.ambientTimer = window.setInterval(tick, 560);
    }

    stopAmbient() {
      if (this.ambientTimer) {
        clearInterval(this.ambientTimer);
        this.ambientTimer = null;
      }
    }

    async play() {
      this.isPlaying = true;
      if (this.mode === "file" && (this.customObjectUrl || this.bundledAvailable)) {
        try {
          await this.audioEl.play();
        } catch {
          // Fallback to ambient if MP3 playback fails
          this.mode = "ambient";
          this.startAmbient();
        }
      } else {
        this.mode = "ambient";
        this.startAmbient();
      }
      this.updateUI();
    }

    pause() {
      this.isPlaying = false;
      this.audioEl.pause();
      this.stopAmbient();
      this.updateUI();
    }

    toggle() {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.play();
      }
    }

    updateLabels() {
      if (!this.panelModeEl) return;
      if (this.customObjectUrl) {
        this.panelModeEl.textContent = "Playing your selected song";
      } else if (this.bundledAvailable) {
        this.panelModeEl.textContent = "Original Audio Track";
      } else {
        this.panelModeEl.textContent = "Romantic Ambient Melody (Tap to add MP3)";
      }
    }

    updateUI() {
      this.iconPlay?.classList.toggle("hidden", this.isPlaying);
      this.iconPause?.classList.toggle("hidden", !this.isPlaying);
      this.eq?.classList.toggle("is-playing", this.isPlaying);
      this.toggleBtn?.setAttribute(
        "aria-label",
        this.isPlaying ? "Pause background music" : "Play background music"
      );
      this.updateLabels();
    }
  }

  window.romanticAudio = new RomanticAudio();
})();
