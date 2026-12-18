/* =========================================================
   CHUTKIII — Memories Hub (Audio, Photos, Videos & Surprise)
   ========================================================= */

// Kept exactly as your hosted Netlify URL
const NETLIFY_SURPRISE_URL = "https://sakhiii-jiii.netlify.app/";

// 1. Voice & Song Vault Tracks (assets/audio/)
const audioTracks = [
  {
    id: "bg",
    icon: "🎵",
    title: "Background Melody",
    subtitle: "Soft loop • music.mp3",
    src: "assets/audio/music.mp3",
    loop: true
  },
  {
    id: "bday",
    icon: "🎂",
    title: "Birthday Special Wish",
    subtitle: "By Madam Jiii • .m4a",
    src: "assets/audio/Birthday Special wish by Madam jiii.m4a",
    loop: false
  },
  {
    id: "sammi1",
    icon: "🎙️",
    title: "Sammi Mere Waar (Part 1)",
    subtitle: "Your sweet voice • .opus",
    src: "assets/audio/Sammi mere waar song.opus",
    loop: false
  },
  {
    id: "sammi2",
    icon: "🎶",
    title: "Sammi Mere Waar (Part 2)",
    subtitle: "Part 2 clip • .opus",
    src: "assets/audio/Sammi mere waar song 2.opus",
    loop: false
  }
];

// 2. Photo Gallery (assets/images/)
const photos = [
  { id: "p1", src: "assets/images/photo1.jpg", caption: "Little ray of sunshine ☀️", note: "Always brings good vibes.", tag: "sweet" },
  { id: "p2", src: "assets/images/photo2.jpg", caption: "Pure cute energy 🌸", note: "Hard not to smile looking at this.", tag: "sweet" },
  { id: "p3", src: "assets/images/photo3.jpg", caption: "Best laugh ever 😄", note: "One of those fun days.", tag: "fun" },
  { id: "p4", src: "assets/images/photo4.jpg", caption: "Peaceful moment 🤍", note: "Simple, calm, and happy.", tag: "sweet" },
  { id: "p5", src: "assets/images/photo5.jpg", caption: "Silly mood on 🤪", note: "Zero seriousness allowed.", tag: "fun" },
  { id: "p6", src: "assets/images/photo6.jpg", caption: "Favorite vibe ✨", note: "Saved forever right here.", tag: "sweet" },
  { id: "p7", src: "assets/images/photo7.jpg", caption: "New favorite shot 🌸", note: "Added to the vault.", tag: "sweet" },
  { id: "p8", src: "assets/images/photo8.jpg", caption: "Chaos & smiles 😄", note: "Another keeper.", tag: "fun" },
  { id: "p9", src: "assets/images/photo9.jpg", caption: "Golden hour glow 🌅", note: "Effortless frame.", tag: "sweet" },
  { id: "p10", src: "assets/images/photo10.jpg", caption: "Doraemon energy 🤖", note: "Instant mood lifter.", tag: "fun" },
  { id: "p11", src: "assets/images/photo11.jpg", caption: "Soft smile moment 😊", note: "Quiet and sweet.", tag: "sweet" },
  { id: "p12", src: "assets/images/photo12.jpg", caption: "Zero filter fun 🎉", note: "Pure candid memory.", tag: "fun" },
  { id: "p13", src: "assets/images/photo13.jpg", caption: "Festive sparkle 🪔", note: "Kept safe in the gallery.", tag: "sweet" },
  { id: "p14", src: "assets/images/photo14.jpg", caption: "Partner in crime 😜", note: "Always making things lively.", tag: "fun" },
  { id: "p15", src: "assets/images/photo15.jpg", caption: "Forever favorite 🧿", note: "Top of the album.", tag: "sweet" }
];

// 3. Video Gallery (assets/videos/)
const videos = [
  { id: "v1", src: "assets/videos/video1.mp4", orientation: "portrait",  rotate: 0,   title: "Special Clip 01 🎬", desc: "Vertical / portrait clip." },
  { id: "v2", src: "assets/videos/video2.mp4", orientation: "landscape", rotate: 0,   title: "Fun Moment 02 ✨",   desc: "Horizontal / landscape clip." },
  { id: "v3", src: "assets/videos/video3.mp4", orientation: "portrait",  rotate: 0,   title: "Favorite Memory 03 🌸", desc: "Vertical / portrait clip." },
  { id: "v4", src: "assets/videos/video4.mp4", orientation: "landscape", rotate: 90,  title: "Bonus Clip 04 🎥",  desc: "Rotated 90° if sideways." }
];

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtTime(sec) {
  if (!sec || isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/* =========================================================
   EXCLUSIVE VIEW SWITCHING (Audio / Photos / Videos + Back)
   ========================================================= */
function openMemorySection(section) {
  document.querySelectorAll(".view-panel").forEach((p) => p.classList.remove("active"));
  const target = document.getElementById(`view-${section}`);
  if (target) target.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function backToHub() {
  pauseAllVideos();
  document.querySelectorAll(".view-panel").forEach((p) => p.classList.remove("active"));
  document.getElementById("view-hub").classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* =========================================================
   IN-PAGE SURPRISE MODAL (Turns off ALL main site audio!)
   ========================================================= */
let activePlayer = null;

function pauseActiveAudio() {
  if (!activePlayer) return;
  activePlayer.audio.pause();
  activePlayer.icon.className = "fa-solid fa-play";
  activePlayer.card.classList.remove("is-playing");
  updateNowPlayingBar(false);
}

function pauseAllVideos() {
  document.querySelectorAll("#video-list video").forEach((v) => {
    if (!v.paused) v.pause();
  });
}

let bgmWasPlayingBeforeSurprise = false;

function openSurpriseModal() {
  // Remember if background music was active, then pause it in place
  bgmWasPlayingBeforeSurprise = Boolean(
    window.BgMusic && (window.BgMusic.isPlaying() || sessionStorage.getItem("chutkiii_bgm_active") === "1")
  );
  if (window.BgMusic) window.BgMusic.pauseForMedia();
  pauseActiveAudio();
  pauseAllVideos();

  const modal = document.getElementById("surprise-modal");
  const iframe = document.getElementById("surprise-iframe");
  iframe.src = NETLIFY_SURPRISE_URL;
  modal.classList.add("open");
}

function reloadSurpriseFrame() {
  const iframe = document.getElementById("surprise-iframe");
  iframe.src = NETLIFY_SURPRISE_URL;
  if (typeof showToast === "function") showToast("Reloading surprise ✨");
}

function closeSurpriseModal(e, force = false) {
  if (force || (e && e.target && e.target.id === "surprise-modal")) {
    const modal = document.getElementById("surprise-modal");
    const iframe = document.getElementById("surprise-iframe");
    modal.classList.remove("open");
    iframe.src = "";

    // Resume main background music from the exact spot it paused
    if (bgmWasPlayingBeforeSurprise && window.BgMusic) {
      window.BgMusic.resume();
    }
    bgmWasPlayingBeforeSurprise = false;
  }
}

/* =========================================================
   VOICE & SONG VAULT
   ========================================================= */
function updateNowPlayingBar(isPlaying, title = "") {
  const bar = document.getElementById("now-playing-bar");
  const label = document.getElementById("np-title");
  const toggleIcon = document.querySelector("#np-toggle i");

  if (isPlaying) {
    label.textContent = title || (activePlayer ? activePlayer.track.title : "Playing");
    toggleIcon.className = "fa-solid fa-pause";
    bar.classList.add("active");
  } else {
    bar.classList.remove("active");
  }
}

function toggleActiveTrack() {
  if (!activePlayer) return;
  if (activePlayer.audio.paused) {
    if (window.BgMusic) window.BgMusic.pauseForMedia();
    pauseAllVideos();
    activePlayer.audio.play().then(() => {
      activePlayer.icon.className = "fa-solid fa-pause";
      activePlayer.card.classList.add("is-playing");
      updateNowPlayingBar(true, activePlayer.track.title);
    }).catch(() => {
      if (typeof showToast === "function") {
        showToast(`Put "${activePlayer.track.src}" in your folder to play 🎵`);
      }
    });
  } else {
    pauseActiveAudio();
  }
}

function buildAudioVault() {
  const list = document.getElementById("audio-list");
  list.innerHTML = "";

  audioTracks.forEach((track) => {
    const audio = new Audio(encodeURI(track.src));
    audio.loop = track.loop;
    audio.preload = "metadata";

    const card = document.createElement("div");
    card.className = "glass-card audio-card";
    card.innerHTML = `
      <div class="audio-top">
        <div class="audio-meta">
          <div class="track-badge">${escapeHtml(track.icon)}</div>
          <div class="track-text">
            <h4>${escapeHtml(track.title)}</h4>
            <span>${escapeHtml(track.subtitle)}</span>
          </div>
        </div>
        <div class="audio-controls">
          <button class="skip-btn" data-skip="-10" title="Back 10s">-10</button>
          <button class="play-btn" aria-label="Play ${escapeHtml(track.title)}">
            <i class="fa-solid fa-play"></i>
          </button>
          <button class="skip-btn" data-skip="10" title="Forward 10s">+10</button>
        </div>
      </div>
      <div class="audio-progress-wrap">
        <div class="progress-bar"><div class="progress-fill"></div></div>
        <div class="time-row">
          <span class="t-cur">0:00</span>
          <span class="t-dur">0:00</span>
        </div>
      </div>
    `;

    const playBtn = card.querySelector(".play-btn");
    const playIcon = playBtn.querySelector("i");
    const bar = card.querySelector(".progress-bar");
    const fill = card.querySelector(".progress-fill");
    const curEl = card.querySelector(".t-cur");
    const durEl = card.querySelector(".t-dur");

    audio.addEventListener("loadedmetadata", () => {
      durEl.textContent = fmtTime(audio.duration);
    });

    audio.addEventListener("timeupdate", () => {
      curEl.textContent = fmtTime(audio.currentTime);
      if (audio.duration) {
        fill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
      }
    });

    audio.addEventListener("ended", () => {
      playIcon.className = "fa-solid fa-play";
      card.classList.remove("is-playing");
      fill.style.width = "0%";
      curEl.textContent = "0:00";
      updateNowPlayingBar(false);
    });

    playBtn.addEventListener("click", () => {
      if (activePlayer && activePlayer.audio !== audio) {
        pauseActiveAudio();
      }
      if (audio.paused) {
        if (window.BgMusic) window.BgMusic.pauseForMedia();
        pauseAllVideos();
        audio.play().then(() => {
          playIcon.className = "fa-solid fa-pause";
          card.classList.add("is-playing");
          activePlayer = { audio, card, icon: playIcon, track };
          updateNowPlayingBar(true, track.title);
        }).catch(() => {
          if (typeof showToast === "function") {
            showToast(`Put "${track.src}" in your folder to play 🎵`);
          }
        });
      } else {
        pauseActiveAudio();
      }
    });

    card.querySelectorAll(".skip-btn").forEach((sb) => {
      sb.addEventListener("click", () => {
        if (!audio.duration) return;
        const delta = parseInt(sb.dataset.skip, 10);
        audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + delta));
      });
    });

    bar.addEventListener("click", (e) => {
      if (!audio.duration) return;
      const rect = bar.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      audio.currentTime = ratio * audio.duration;
    });

    list.appendChild(card);
  });
}

/* =========================================================
   PHOTO GALLERY (No Like Button / No Saved Tab)
   ========================================================= */
let currentFilter = "all";
let visiblePhotos = [...photos];
let lbIndex = 0;
let slideTimer = null;

function setPhotoFilter(filter, btn) {
  currentFilter = filter;
  document.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderGallery();
}

function renderGallery() {
  const grid = document.getElementById("gallery-grid");
  grid.innerHTML = "";

  visiblePhotos = photos.filter((p) => currentFilter === "all" || p.tag === currentFilter);

  visiblePhotos.forEach((p, idx) => {
    const card = document.createElement("article");
    card.className = "glass-card polaroid";
    card.style.animationDelay = `${idx * 55}ms`;
    card.innerHTML = `
      <div class="polaroid-img-wrap">
        <img src="${encodeURI(p.src)}" alt="${escapeHtml(p.caption)}" loading="lazy" />
      </div>
      <span class="polaroid-caption romantic-font">${escapeHtml(p.caption)}</span>
      <span class="polaroid-tag">${escapeHtml(p.note)}</span>
    `;
    card.addEventListener("click", () => openLightbox(idx));
    grid.appendChild(card);
  });
}

function openLightbox(index) {
  if (!visiblePhotos.length) return;
  lbIndex = index;
  updateLightboxView();
  document.getElementById("lightbox").classList.add("open");
}

function updateLightboxView() {
  const p = visiblePhotos[lbIndex];
  if (!p) return;
  document.getElementById("lb-img").src = encodeURI(p.src);
  document.getElementById("lb-caption").textContent = p.caption;
  document.getElementById("lb-sub").textContent = p.note;
  document.getElementById("lb-counter").textContent = `Photo ${lbIndex + 1} of ${visiblePhotos.length}`;
}

function stepLightbox(dir) {
  if (!visiblePhotos.length) return;
  lbIndex = (lbIndex + dir + visiblePhotos.length) % visiblePhotos.length;
  updateLightboxView();
}

function startSlideshow() {
  if (!visiblePhotos.length) return;
  openLightbox(0);
  if (!slideTimer) toggleSlideshow();
}

function toggleSlideshow() {
  const btn = document.getElementById("lb-slide-btn");
  if (slideTimer) {
    clearInterval(slideTimer);
    slideTimer = null;
    btn.innerHTML = `<i class="fa-solid fa-play"></i> Auto`;
  } else {
    slideTimer = setInterval(() => stepLightbox(1), 2800);
    btn.innerHTML = `<i class="fa-solid fa-pause"></i> Stop`;
    if (typeof showToast === "function") showToast("Slideshow started ✨");
  }
}

function closeLightbox(e, force = false) {
  if (force || (e && e.target && e.target.id === "lightbox")) {
    document.getElementById("lightbox").classList.remove("open");
    if (slideTimer) toggleSlideshow();
  }
}

// Touch swipe inside Lightbox
let touchStartX = 0;
const lbCard = document.getElementById("lightbox-card");
if (lbCard) {
  lbCard.addEventListener("touchstart", (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  lbCard.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 45) stepLightbox(dx < 0 ? 1 : -1);
  }, { passive: true });
}

/* =========================================================
   VIDEO GALLERY (Auto-pauses background music when played)
   ========================================================= */
function buildVideoGallery() {
  const list = document.getElementById("video-list");
  list.innerHTML = "";

  videos.forEach((v) => {
    const orientClass = v.orientation === "portrait" ? "is-portrait" : "";
    const rotClass = v.rotate ? `rot-${v.rotate}` : "";

    const card = document.createElement("article");
    card.className = "glass-card video-card";
    card.innerHTML = `
      <div class="video-box ${orientClass} ${rotClass}">
        <video src="${encodeURI(v.src)}" controls playsinline preload="metadata"></video>
        <div class="video-placeholder" style="display:none;">
          <i class="fa-solid fa-film"></i>
          <span>${escapeHtml(v.desc)}</span>
        </div>
      </div>
      <div class="video-meta">
        <h4>${escapeHtml(v.title)}</h4>
        <p>${escapeHtml(v.desc)}</p>
      </div>
    `;

    const videoEl = card.querySelector("video");
    const placeholder = card.querySelector(".video-placeholder");

    videoEl.addEventListener("error", () => {
      videoEl.style.display = "none";
      placeholder.style.display = "flex";
    });

    videoEl.addEventListener("play", () => {
      if (window.BgMusic) window.BgMusic.pauseForMedia();
      pauseActiveAudio();
      document.querySelectorAll("#video-list video").forEach((other) => {
        if (other !== videoEl && !other.paused) other.pause();
      });
    });

    list.appendChild(card);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  buildAudioVault();
  renderGallery();
  buildVideoGallery();
});