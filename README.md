# Happy New Year 2027 — Romantic Surprise Website for Varshini (#Rowdy)

A private, luxury, mobile-first Happy New Year 2027 romantic surprise website built with **HTML5, CSS3, Vanilla JavaScript, Three.js, and GSAP**.

## Folder Structure

```text
new-year-2027/
├── index.html          # Semantic HTML5 structure
├── css/
│   └── style.css       # Romantic luxury design system (black, burgundy, rose pink, pearl white, gold)
├── js/
│   ├── config.js       # ⭐ Easy customization for names, letter, promises, wishes, photos & song
│   ├── audio.js        # Background music player (supports "Kabile Tareef Tu" MP3 + romantic ambient fallback)
│   ├── effects.js      # Three.js 3D starfield, twinkling opening stars, heart fireworks & floating hearts
│   ├── gallery.js      # Interactive photo gallery with upload, replace, caption edit & lightbox swipe
│   └── app.js          # Opening curtain, countdown, grapheme-safe typewriter & 3D wax-seal envelope
└── assets/
    ├── images/         # Curated romantic gallery imagery (memory-1.jpg .. memory-6.jpg)
    └── audio/          # Bundled Kabile-Tareef-Tu.mp3 song file
```

## How to Add "Kabile Tareef Tu" Background Song

You have two effortless options:

1. **Bundle it permanently (recommended before sharing the link):**
   - Put the MP3 file inside `assets/audio/` and name it **`Kabile-Tareef-Tu.mp3`**.
   - The website detects it automatically and plays it when she taps **Enter Our 2027**!
2. **Pick it live from your phone:**
   - Tap the **Kabile Tareef Tu** floating music pill in the bottom-right corner.
   - Tap **Choose "Kabile Tareef Tu" MP3** and select the file from your Android device.

If no MP3 is added yet, a soft romantic piano / music-box ambient melody plays smoothly so the experience never feels silent or broken.

## How to Add Your Real Couple Photos

- **Directly on the website (saved automatically on device):**
  - Tap **Add Your Photo** in the *Our Memories* section to upload one or multiple photos.
  - Or tap the **camera icon** on any photo card (or **Replace Photo** inside the lightbox) to swap that frame.
  - Tap **Edit Caption** inside the lightbox to personalize each memory's note.
- **Permanently in the files (before hosting):**
  - Replace `assets/images/memory-1.jpg` through `memory-6.jpg` with your own photos, or edit the `defaultMemories` array inside `js/config.js`.

## Easy Customization

Open **`js/config.js`** to quickly edit:
- Recipient & sender names (`Varshini`, `#Rowdy💖🫂`, `#your's idiot🫂`)
- Opening message
- Love letter paragraphs
- New Year wishes & promises
- Final surprise envelope message
- Countdown date/time

## Hosting & Sharing on Android

Upload the entire `new-year-2027` folder to any free static host:
- **Netlify Drop:** Drag & drop the folder at app.netlify.com/drop → get an instant shareable link!
- **GitHub Pages / Vercel:** Push the folder to a repository and enable Pages/Deploy.
