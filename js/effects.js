/**
 * ==========================================================
 *  VISUAL EFFECTS ENGINE
 *  - Three.js 3D floating rose-gold & champagne starfield
 *  - Opening curtain twinkling stars
 *  - Interactive Canvas 2D fireworks (including heart bursts!)
 *  - Floating glowing hearts generator
 * ==========================================================
 */
(function () {
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 768;

  /* ----------------------------------------------------------
     1. OPENING CURTAIN TWINKLING STARS
     ---------------------------------------------------------- */
  function initOpeningStars() {
    const canvas = document.getElementById("opening-stars-canvas");
    if (!canvas) return () => {};
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let rafId = null;
    let active = true;
    const starCount = isMobile ? 75 : 140;
    const stars = [];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.018 + 0.006,
        hue: Math.random() > 0.35 ? "42, 76%, 82%" : "345, 78%, 84%"
      });
    }

    function draw() {
      if (!active) return;
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.phase += s.speed;
        const alpha = 0.25 + (Math.sin(s.phase) * 0.5 + 0.5) * 0.72;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${s.hue}, ${alpha})`;
        ctx.shadowBlur = s.r > 1.3 ? 10 : 4;
        ctx.shadowColor = `hsla(${s.hue}, 0.75)`;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    }

    draw();

    return () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }

  /* ----------------------------------------------------------
     2. THREE.JS 3D BACKGROUND STARFIELD & ROSE-GOLD DUST
     ---------------------------------------------------------- */
  function initThreeBackground() {
    if (prefersReduced || typeof window.THREE === "undefined") return;
    const canvas = document.getElementById("bg-three-canvas");
    if (!canvas) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 26;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    // Particle field geometry
    const count = isMobile ? 280 : 620;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color("#f0d39a"), // Champagne gold
      new THREE.Color("#f2a6b9"), // Rose pink
      new THREE.Color("#faf0f2"), // Pearl white
      new THREE.Color("#d96b88")  // Deep rose
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 68;
      positions[i3 + 1] = (Math.random() - 0.5) * 68;
      positions[i3 + 2] = (Math.random() - 0.5) * 44;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const spriteCanvas = document.createElement("canvas");
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sctx = spriteCanvas.getContext("2d");
    const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.28, "rgba(255,245,235,0.85)");
    grad.addColorStop(0.65, "rgba(255,210,220,0.22)");
    grad.addColorStop(1, "rgba(255,210,220,0)");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 64, 64);
    const starTexture = new THREE.CanvasTexture(spriteCanvas);

    const material = new THREE.PointsMaterial({
      size: isMobile ? 0.56 : 0.48,
      map: starTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const stars = new THREE.Points(geometry, material);
    scene.add(stars);

    let mouseX = 0;
    let mouseY = 0;

    if (!isMobile) {
      window.addEventListener("pointermove", (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }, { passive: true });

    let frameId = null;
    function animate() {
      frameId = requestAnimationFrame(animate);
      stars.rotation.y += 0.00055;
      stars.rotation.x += 0.00018;

      camera.position.x += (mouseX * 1.4 - camera.position.x) * 0.02;
      camera.position.y += (-mouseY * 1.1 - camera.position.y) * 0.02;
      renderer.render(scene, camera);
    }

    animate();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && frameId) {
        cancelAnimationFrame(frameId);
        frameId = null;
      } else if (!document.hidden && !frameId) {
        animate();
      }
    });
  }

  /* ----------------------------------------------------------
     3. FIREWORKS & SPARKLES CANVAS ENGINE
     ---------------------------------------------------------- */
  class FireworksEngine {
    constructor() {
      this.canvas = document.getElementById("fireworks-canvas");
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext("2d");
      this.particles = [];
      this.rockets = [];
      this.palette = [
        { h: 42, s: 82, l: 74 },  // Gold
        { h: 345, s: 80, l: 76 }, // Rose Pink
        { h: 348, s: 72, l: 88 }, // Soft Blush
        { h: 30, s: 78, l: 82 },  // Champagne
        { h: 342, s: 74, l: 56 }  // Burgundy Rose
      ];
      this.maxParticles = isMobile ? 220 : 440;
      this.rafId = null;

      this.resize();
      window.addEventListener("resize", () => this.resize(), { passive: true });
      this.loop();
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    burst(x, y, options = {}) {
      if (prefersReduced || !this.ctx) return;
      const heart = Boolean(options.heart);
      const count = options.count || (isMobile ? 34 : 58);
      const color = this.palette[Math.floor(Math.random() * this.palette.length)];

      for (let i = 0; i < count; i++) {
        if (this.particles.length >= this.maxParticles) {
          this.particles.shift();
        }
        let vx, vy;
        if (heart) {
          const t = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const scale = (isMobile ? 0.16 : 0.24) + Math.random() * 0.04;
          vx = hx * scale;
          vy = hy * scale;
        } else {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
          const speed = (1.5 + Math.random() * 3.6) * (options.power || 1);
          vx = Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
        }

        const hueShift = (Math.random() - 0.5) * 14;
        this.particles.push({
          x,
          y,
          vx,
          vy,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          size: 1.5 + Math.random() * 2.1,
          h: color.h + hueShift,
          s: color.s,
          l: color.l + (Math.random() - 0.5) * 10
        });
      }
    }

    launchRocket(targetX, targetY, heart = false) {
      if (prefersReduced || !this.ctx) return;
      const startX = targetX !== undefined ? targetX : this.width * (0.16 + Math.random() * 0.68);
      const endY = targetY !== undefined ? targetY : this.height * (0.14 + Math.random() * 0.36);

      this.rockets.push({
        x: startX,
        y: this.height + 10,
        targetY: endY,
        vy: -(8.5 + Math.random() * 3.5),
        heart
      });
    }

    launchSalvo(count = 4, withHearts = true) {
      for (let i = 0; i < count; i++) {
        window.setTimeout(() => {
          const x = this.width * (0.18 + Math.random() * 0.64);
          const y = this.height * (0.16 + Math.random() * 0.32);
          this.burst(x, y, { heart: withHearts && i % 2 === 1, power: 1.05 });
          if (withHearts) spawnHeartBurst(4);
        }, i * 320);
      }
    }

    loop() {
      this.rafId = requestAnimationFrame(() => this.loop());
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Rockets rising
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.y += r.vy;
        r.vy *= 0.985;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = "hsla(42, 90%, 86%, 0.95)";
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -1.2) {
          this.burst(r.x, r.y, { heart: r.heart });
          this.rockets.splice(i, 1);
        }
      }

      // Burst particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.vx *= 0.968;
        p.vy *= 0.968;
        p.vy += 0.042; // gentle gravity
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) {
          this.particles.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.h}, ${p.s}%, ${p.l}%, ${p.alpha})`;
        ctx.fill();
      }
    }
  }

  /* ----------------------------------------------------------
     4. FLOATING HEARTS LAYER
     ---------------------------------------------------------- */
  const heartsLayer = document.getElementById("hearts-layer");
  const heartGlyphs = ["❤", "💖", "💗", "✨", "♥"];

  function createFloatingHeart(xPercent) {
    if (!heartsLayer || prefersReduced) return;
    if (heartsLayer.childElementCount > (isMobile ? 16 : 26)) return;

    const el = document.createElement("span");
    el.className = "floating-heart";
    const isSymbol = Math.random() > 0.35;
    el.textContent = isSymbol ? "♥" : heartGlyphs[Math.floor(Math.random() * heartGlyphs.length)];

    const left = xPercent !== undefined ? xPercent : Math.random() * 96 + 2;
    const size = Math.random() * 14 + 10;
    const dur = Math.random() * 4.5 + 6.5;
    const drift = (Math.random() - 0.5) * 90;

    el.style.left = `${left}%`;
    el.style.fontSize = `${size}px`;
    el.style.color = Math.random() > 0.4 ? "hsl(345, 76%, 76%)" : "hsl(42, 76%, 78%)";
    el.style.setProperty("--dur", `${dur}s`);
    el.style.setProperty("--drift", `${drift}px`);
    el.style.setProperty("--scale", (Math.random() * 0.5 + 0.75).toFixed(2));
    el.style.setProperty("--alpha", (Math.random() * 0.32 + 0.42).toFixed(2));
    el.style.setProperty("--rot-start", `${(Math.random() - 0.5) * 30}deg`);
    el.style.setProperty("--rot-mid", `${(Math.random() - 0.5) * 30}deg`);
    el.style.setProperty("--rot-end", `${(Math.random() - 0.5) * 40}deg`);

    heartsLayer.appendChild(el);
    window.setTimeout(() => el.remove(), dur * 1000 + 200);
  }

  function spawnHeartBurst(count = 8) {
    for (let i = 0; i < count; i++) {
      window.setTimeout(() => {
        createFloatingHeart(18 + Math.random() * 64);
      }, i * 110);
    }
  }

  // Gentle ambient hearts
  if (!prefersReduced) {
    window.setInterval(() => {
      if (!document.hidden && !document.body.classList.contains("locked")) {
        createFloatingHeart();
      }
    }, isMobile ? 2200 : 1450);
  }

  const stopOpeningStars = initOpeningStars();
  const fireworks = new FireworksEngine();

  // Ambient gentle fireworks every few seconds after opening
  if (!prefersReduced) {
    window.setInterval(() => {
      if (!document.hidden && !document.body.classList.contains("locked")) {
        if (Math.random() > 0.35) {
          fireworks.launchRocket(undefined, undefined, Math.random() > 0.72);
        }
      }
    }, isMobile ? 5400 : 3800);
  }

  // Tap anywhere on empty sky for fireworks burst
  document.addEventListener("pointerdown", (e) => {
    if (document.body.classList.contains("locked")) return;
    const interactive = e.target.closest("button, a, input, label, .memory-card, .envelope-wrapper, .music-widget, .lightbox, .wish-card");
    if (interactive) return;
    fireworks.burst(e.clientX, e.clientY, {
      count: isMobile ? 28 : 42,
      heart: Math.random() > 0.65,
      power: 0.92
    });
  }, { passive: true });

  window.siteFX = {
    stopOpeningStars,
    initThreeBackground,
    fireworks,
    spawnHeartBurst
  };
})();
