/**
 * ==========================================================
 *  OUR MEMORIES — INTERACTIVE PHOTO GALLERY
 *  - Loads default romantic gallery or saved personal photos
 *  - Upload multiple photos or replace any single frame
 *  - Auto-compresses photos for safe localStorage persistence
 *  - Fullscreen lightbox with swipe, keyboard & caption edit
 * ==========================================================
 */
(function () {
  const STORAGE_KEY = "ny2027_varshini_memories_v2";
  const defaults = (window.SITE_CONFIG && window.SITE_CONFIG.defaultMemories) || [];

  let memories = loadMemories();
  let activeIndex = 0;
  let replaceTargetIndex = null;
  let touchStartX = 0;

  const grid = document.getElementById("memories-grid");
  const uploadInput = document.getElementById("gallery-upload-input");
  const cardReplaceInput = document.getElementById("card-replace-input");
  const resetBtn = document.getElementById("gallery-reset-btn");

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxDate = document.getElementById("lightbox-date");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxBackdrop = document.getElementById("lightbox-backdrop");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const lightboxReplaceInput = document.getElementById("lightbox-replace-input");
  const lightboxEditCaptionBtn = document.getElementById("lightbox-edit-caption-btn");

  function loadMemories() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return defaults.map((item) => ({ ...item }));
  }

  function saveMemories() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
    } catch {
      if (window.showToast) {
        window.showToast("Gallery updated for this session (storage full for extra saves).");
      }
    }
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const maxDim = 960;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.8));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function escapeAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function renderGallery() {
    if (!grid) return;
    grid.innerHTML = "";

    memories.forEach((mem, idx) => {
      const card = document.createElement("article");
      card.className = "memory-card reveal-up is-visible";
      card.setAttribute("role", "listitem");

      card.innerHTML = `
        <div class="memory-media" data-idx="${idx}">
          <img src="${escapeAttr(mem.src)}" alt="${escapeAttr(mem.caption)}" loading="lazy">
          <button type="button" class="memory-replace-btn" data-replace-idx="${idx}" title="Replace with your photo" aria-label="Replace photo ${idx + 1}">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
              <circle cx="12" cy="13" r="4"/>
            </svg>
          </button>
          <span class="memory-badge">${escapeAttr(mem.date || "Our Memory")}</span>
        </div>
        <div class="memory-caption-wrap" data-idx="${idx}">
          <p class="memory-caption">${escapeAttr(mem.caption)}</p>
        </div>
      `;

      card.querySelector(".memory-media")?.addEventListener("click", (e) => {
        if (e.target.closest(".memory-replace-btn")) return;
        openLightbox(idx);
      });

      card.querySelector(".memory-caption-wrap")?.addEventListener("click", () => {
        openLightbox(idx);
      });

      card.querySelector(".memory-replace-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        replaceTargetIndex = idx;
        cardReplaceInput?.click();
      });

      grid.appendChild(card);
    });
  }

  function openLightbox(idx) {
    activeIndex = idx;
    updateLightbox();
    lightbox?.classList.add("is-open");
    lightbox?.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox?.classList.remove("is-open");
    lightbox?.setAttribute("aria-hidden", "true");
    if (!document.body.classList.contains("locked")) {
      document.body.style.overflow = "";
    }
  }

  function updateLightbox() {
    const item = memories[activeIndex];
    if (!item || !lightboxImg) return;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption || "Our memory";
    if (lightboxDate) lightboxDate.textContent = item.date || "Our Memory";
    if (lightboxCaption) lightboxCaption.textContent = item.caption || "";
  }

  function stepLightbox(delta) {
    if (!memories.length) return;
    activeIndex = (activeIndex + delta + memories.length) % memories.length;
    updateLightbox();
  }

  // Add new photo(s)
  uploadInput?.addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    for (const file of files) {
      if (!file.type.startsWith("image/")) continue;
      try {
        const dataUrl = await compressImage(file);
        memories.unshift({
          id: `mem-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          src: dataUrl,
          caption: "A favorite moment kept close to my heart.",
          date: "Our Story"
        });
      } catch {
        // Skip unreadable files
      }
    }
    saveMemories();
    renderGallery();
    e.target.value = "";
    if (window.showToast) {
      window.showToast(files.length > 1 ? "Added your photos to our memories ❤️" : "Photo added to our memories ❤️");
    }
  });

  // Replace single card photo
  cardReplaceInput?.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || replaceTargetIndex === null) return;
    try {
      const dataUrl = await compressImage(file);
      if (memories[replaceTargetIndex]) {
        memories[replaceTargetIndex].src = dataUrl;
        saveMemories();
        renderGallery();
        if (window.showToast) window.showToast("Memory photo updated 💖");
      }
    } catch {
      if (window.showToast) window.showToast("Could not load that image. Try another photo.");
    }
    replaceTargetIndex = null;
    e.target.value = "";
  });

  // Replace photo inside lightbox
  lightboxReplaceInput?.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await compressImage(file);
      if (memories[activeIndex]) {
        memories[activeIndex].src = dataUrl;
        saveMemories();
        renderGallery();
        updateLightbox();
        if (window.showToast) window.showToast("Photo replaced 💖");
      }
    } catch {
      if (window.showToast) window.showToast("Could not load that image.");
    }
    e.target.value = "";
  });

  // Edit caption inside lightbox
  lightboxEditCaptionBtn?.addEventListener("click", () => {
    const current = memories[activeIndex];
    if (!current) return;
    const nextCaption = window.prompt("Write a romantic caption for this memory:", current.caption);
    if (nextCaption !== null && nextCaption.trim() !== "") {
      current.caption = nextCaption.trim();
      saveMemories();
      renderGallery();
      updateLightbox();
      if (window.showToast) window.showToast("Caption saved ✨");
    }
  });

  // Reset gallery to default curated photos
  resetBtn?.addEventListener("click", () => {
    const ok = window.confirm("Reset the gallery back to the original romantic images?");
    if (!ok) return;
    memories = defaults.map((item) => ({ ...item }));
    localStorage.removeItem(STORAGE_KEY);
    renderGallery();
    if (window.showToast) window.showToast("Gallery restored to defaults ✨");
  });

  // Lightbox navigation
  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxBackdrop?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () => stepLightbox(-1));
  lightboxNext?.addEventListener("click", () => stepLightbox(1));

  document.addEventListener("keydown", (e) => {
    if (!lightbox?.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });

  // Mobile swipe support inside lightbox
  lightbox?.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox?.addEventListener("touchend", (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 48) {
      stepLightbox(diff > 0 ? -1 : 1);
    }
  }, { passive: true });

  renderGallery();
})();
