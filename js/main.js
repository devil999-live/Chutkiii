/* =========================================================
   CHUTKIII — Spatial UI v4, Auto-Music, Starfield, Hug & PWA
   ========================================================= */

// 0. Birthday Countdown Lock Config (Unlocks 25 Jan 2027, 12:00 AM IST)
const BIRTHDAY_UNLOCK_AT = new Date("2027-01-25T00:00:00+05:30").getTime();

// 1. Global Background Music Controller (with Pause/Resume for Open Surprise + Ambient Glow)
window.BgMusic = (function () {
  let audio = null;

  function syncGlow() {
    document.body.classList.toggle("music-playing", Boolean(audio && !audio.paused));
  }

  function ensureAudio() {
    if (!audio) {
      audio = new Audio("assets/audio/music.mp3");
      audio.loop = true;
      audio.volume = 0.55;
      audio.addEventListener("play", syncGlow);
      audio.addEventListener("pause", syncGlow);
      const savedTime = parseFloat(sessionStorage.getItem("chutkiii_bgm_time") || "0");
      if (!isNaN(savedTime) && savedTime > 0) {
        audio.addEventListener("loadedmetadata", () => {
          if (savedTime < audio.duration) audio.currentTime = savedTime;
        }, { once: true });
      }
    }
    return audio;
  }

  function start() {
    sessionStorage.setItem("chutkiii_bgm_active", "1");
    const a = ensureAudio();
    if (a.paused) {
      a.play().catch(() => {
        const resumeOnTap = () => {
          if (sessionStorage.getItem("chutkiii_bgm_active") === "1") {
            a.play().catch(() => {});
          }
          document.removeEventListener("pointerdown", resumeOnTap);
        };
        document.addEventListener("pointerdown", resumeOnTap, { once: true });
      });
    }
  }

  function isPlaying() {
    return Boolean(audio && !audio.paused);
  }

  function pauseForMedia() {
    if (audio && !audio.paused) {
      sessionStorage.setItem("chutkiii_bgm_time", String(audio.currentTime));
      audio.pause();
    }
    syncGlow();
  }

  function resume() {
    const a = ensureAudio();
    sessionStorage.setItem("chutkiii_bgm_active", "1");
    if (a.paused) {
      a.play().catch(() => {});
    }
  }

  function stopCompletely() {
    sessionStorage.setItem("chutkiii_bgm_active", "0");
    sessionStorage.setItem("chutkiii_bgm_time", "0");
    if (audio) {
      audio.pause();
      try { audio.currentTime = 0; } catch (e) {}
    }
    syncGlow();
  }

  const persistTime = () => {
    if (audio && !audio.paused) {
      sessionStorage.setItem("chutkiii_bgm_time", String(audio.currentTime));
    }
  };
  window.addEventListener("beforeunload", persistTime);
  window.addEventListener("pagehide", persistTime);

  return { start, isPlaying, pauseForMedia, resume, stopCompletely };
})();

// 2. Global Glass Toast Helper
window.showToast = function (message, duration = 2500) {
  let toast = document.getElementById("global-glass-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "global-glass-toast";
    toast.className = "glass-toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove("show"), duration);
};

// 3. Global Emoji Burst Helper
window.spawnEmojiBurst = function (x, y, emojis = ["💖", "✨", "🤍", "🌸"], count = 12) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "stardust";
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.fontSize = `${0.9 + Math.random() * 0.65}rem`;
    document.body.appendChild(el);

    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = 44 + Math.random() * 72;
    requestAnimationFrame(() => {
      el.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist - 18}px) scale(0.4)`;
      el.style.opacity = "0";
    });
    setTimeout(() => el.remove(), 780);
  }
};

// 4. Full-Screen 5s "Need a Quick Hug" Controller
window.triggerQuickHug = function (message = "Biggest warm comfort hug for you, Madam G! 🫂🤍") {
  let overlay = document.getElementById("quick-hug-overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "quick-hug-overlay";
    overlay.className = "hug-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML = `
      <div class="hug-stage">
        <div class="hug-aura"></div>
        <div class="hug-halo-ring"></div>
        <div class="hug-pair">
          <span class="hug-person left" aria-hidden="true">🫂</span>
          <span class="hug-person right" aria-hidden="true">🫂</span>
          <span class="hug-heart-burst" aria-hidden="true">💖</span>
          <span class="hug-spark s1" aria-hidden="true">✨</span>
          <span class="hug-spark s2" aria-hidden="true">🤍</span>
          <span class="hug-spark s3" aria-hidden="true">🌸</span>
          <span class="hug-spark s4" aria-hidden="true">✨</span>
        </div>
        <h2 class="romantic-font hug-title">Warmest Hug</h2>
        <p class="hug-subtitle" id="hug-subtitle-text"></p>
        <div class="hug-timer-track">
          <div class="hug-timer-fill" id="hug-timer-fill"></div>
        </div>
        <p class="hug-dismiss">Tap anywhere or press Esc to close early</p>
      </div>
    `;
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.closest(".hug-stage")) {
        window.closeQuickHug();
      }
    });
    document.body.appendChild(overlay);
  }

  const sub = document.getElementById("hug-subtitle-text");
  if (sub) sub.textContent = message;

  // Restart CSS animations cleanly for a fresh 5s cycle
  overlay.classList.remove("active");
  overlay.querySelectorAll(".hug-person, .hug-heart-burst, .hug-spark, .hug-aura, .hug-halo-ring, .hug-timer-fill, .hug-stage").forEach((el) => {
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
  });
  void overlay.offsetWidth;
  overlay.classList.add("active");

  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  window.spawnEmojiBurst(cx, cy, ["🫂", "💖", "🤍", "✨"], 18);
  clearTimeout(window.__hugBurstTimer);
  window.__hugBurstTimer = setTimeout(() => {
    if (overlay.classList.contains("active")) {
      window.spawnEmojiBurst(cx, cy - 30, ["💖", "🌸", "✨"], 10);
    }
  }, 1800);

  clearTimeout(window.__hugTimer);
  window.__hugTimer = setTimeout(() => window.closeQuickHug(), 5000);
};

window.closeQuickHug = function () {
  clearTimeout(window.__hugTimer);
  clearTimeout(window.__hugBurstTimer);
  const overlay = document.getElementById("quick-hug-overlay");
  if (overlay) overlay.classList.remove("active");
};

// 5. Birthday Countdown Lock Controller
function initBirthdayLock() {
  const isPreview = new URLSearchParams(window.location.search).has("preview");
  if (isPreview || Date.now() >= BIRTHDAY_UNLOCK_AT) return;

  document.body.classList.add("bday-locked");

  const overlay = document.createElement("div");
  overlay.id = "bday-lock-overlay";
  overlay.className = "bday-lock-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.innerHTML = `
    <div class="bday-lock-card">
      <div class="bday-lock-icon">🎁</div>
      <h1 class="romantic-font bday-lock-title">Locked for Radhe</h1>
      <p class="bday-lock-sub">
        Madam G ka birthday surprise abhi sealed hai — 25 January 2027 ko theek 12:00 AM IST par khulega! ✨
      </p>
      <div class="bday-timer-grid">
        <div class="bday-unit"><span class="bday-num" id="bd-days">00</span><span class="bday-label">Days</span></div>
        <div class="bday-unit"><span class="bday-num" id="bd-hours">00</span><span class="bday-label">Hours</span></div>
        <div class="bday-unit"><span class="bday-num" id="bd-mins">00</span><span class="bday-label">Mins</span></div>
        <div class="bday-unit"><span class="bday-num" id="bd-secs">00</span><span class="bday-label">Secs</span></div>
      </div>
      <div class="bday-lock-pill">
        <i class="fa-solid fa-lock" style="color:var(--accent-pink)"></i>
        Unlocks • 25 Jan 2027, 12:00 AM IST
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const daysEl = document.getElementById("bd-days");
  const hoursEl = document.getElementById("bd-hours");
  const minsEl = document.getElementById("bd-mins");
  const secsEl = document.getElementById("bd-secs");
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  let timerId = null;
  function tick() {
    const diff = BIRTHDAY_UNLOCK_AT - Date.now();
    if (diff <= 0) {
      clearInterval(timerId);
      overlay.classList.add("unlocking");
      document.body.classList.remove("bday-locked");
      window.spawnEmojiBurst(window.innerWidth / 2, window.innerHeight / 2, ["🎂", "🎉", "💖", "✨", "🦚"], 28);
      window.showToast("Happy Birthday, Radhe! 🎂💖", 4200);
      setTimeout(() => overlay.remove(), 760);
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    daysEl.textContent = pad(Math.floor(totalSec / 86400));
    hoursEl.textContent = pad(Math.floor((totalSec % 86400) / 3600));
    minsEl.textContent = pad(Math.floor((totalSec % 3600) / 60));
    secsEl.textContent = pad(totalSec % 60);
  }

  tick();
  timerId = setInterval(tick, 1000);
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") window.closeQuickHug();
});

document.addEventListener("DOMContentLoaded", () => {
  // Birthday lock runs first so locked views never flash unblurred
  initBirthdayLock();

  // Fade page in smoothly
  requestAnimationFrame(() => document.body.classList.add("page-ready"));

  // Auto-resume background music if active
  if (sessionStorage.getItem("chutkiii_bgm_active") === "1") {
    window.BgMusic.start();
  }

  // Top Glowing Scroll-Progress Thread (rAF throttled)
  const progressBar = document.createElement("div");
  progressBar.id = "scroll-progress-bar";
  document.body.prepend(progressBar);

  let scrollRaf = null;
  const updateScrollBar = () => {
    scrollRaf = null;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, (window.scrollY / maxScroll) * 100) : 0;
    progressBar.style.width = `${pct}%`;
  };
  const scheduleScrollBar = () => {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollBar);
  };
  window.addEventListener("scroll", scheduleScrollBar, { passive: true });
  window.addEventListener("resize", scheduleScrollBar, { passive: true });
  updateScrollBar();

  // Highlight active dock tab
  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".dock-item").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === current || (current === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });

  // Smooth cross-page navigation (preserves ?preview=1 if active)
  const isPreviewMode = new URLSearchParams(window.location.search).has("preview");
  document.querySelectorAll('a[href$=".html"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const target = link.getAttribute("href");
      if (!target || target === current || target.startsWith("http")) return;
      e.preventDefault();
      const nextUrl = isPreviewMode ? `${target}?preview=1` : target;
      document.body.classList.remove("page-ready");
      document.body.classList.add("page-leaving");
      setTimeout(() => { window.location.href = nextUrl; }, 220);
    });
  });

  // Auto-bind any "Need a Quick Hug" trigger
  document.addEventListener("click", (e) => {
    if (e.target.closest("#quick-hug-overlay, #bday-lock-overlay")) return;
    const trigger = e.target.closest("button, a, [role='button'], .glass-card");
    if (!trigger) return;
    const label = (trigger.dataset.hugTrigger || trigger.textContent || "").toLowerCase();
    if (trigger.hasAttribute("data-hug-trigger") || label.includes("need a quick hug")) {
      if (trigger.tagName === "A") e.preventDefault();
      window.triggerQuickHug();
    }
  });

  // Liquid Touch Ripple on all glass buttons
  document.querySelectorAll(".glass-btn, .glass-btn-soft").forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      const rect = btn.getBoundingClientRect();
      const wave = document.createElement("span");
      wave.className = "ripple-wave";
      const size = Math.max(rect.width, rect.height) * 0.6;
      wave.style.width = wave.style.height = `${size}px`;
      wave.style.left = `${e.clientX - rect.left - size / 2}px`;
      wave.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(wave);
      setTimeout(() => wave.remove(), 660);
    });
  });

  // Desktop 3D Tilt + Smartphone Touch Specular Sheen
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  document.querySelectorAll(".glass-card").forEach((card) => {
    if (!isTouch && card.hasAttribute("data-tilt")) {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y - rect.height / 2) / rect.height) * -6.5;
        const ry = ((x - rect.width / 2) / rect.width) * 6.5;
        card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(5px)`;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)";
      });
    } else if (isTouch) {
      card.addEventListener("touchstart", (e) => {
        const t = e.touches[0];
        if (!t) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${t.clientX - rect.left}px`);
        card.style.setProperty("--my", `${t.clientY - rect.top}px`);
        card.classList.add("touch-glow");
      }, { passive: true });
      card.addEventListener("touchend", () => {
        setTimeout(() => card.classList.remove("touch-glow"), 280);
      }, { passive: true });
    }
  });

  // Mobile Gyroscope Parallax for Background Liquid Orbs
  if (isTouch && window.DeviceOrientationEvent) {
    window.addEventListener("deviceorientation", (e) => {
      if (e.gamma === null || e.beta === null) return;
      const gx = Math.max(-22, Math.min(22, e.gamma * 0.65));
      const gy = Math.max(-22, Math.min(22, (e.beta - 45) * 0.45));
      document.documentElement.style.setProperty("--gx", `${gx.toFixed(1)}px`);
      document.documentElement.style.setProperty("--gy", `${gy.toFixed(1)}px`);
    }, { passive: true });
  }

  // Staggered Spatial Cascade Reveal
  const observer = new IntersectionObserver(
    (entries) => {
      let delay = 0;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = `${delay}ms`;
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
          delay += 65;
        }
      });
    },
    { threshold: 0.06 }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  // Stardust Cursor / Touch Trail
  let lastStar = 0;
  const spawnStar = (x, y) => {
    const now = Date.now();
    if (now - lastStar < 48) return;
    lastStar = now;

    const star = document.createElement("span");
    star.className = "stardust";
    star.textContent = Math.random() > 0.5 ? "✨" : "🤍";
    star.style.left = `${x}px`;
    star.style.top = `${y}px`;
    document.body.appendChild(star);

    requestAnimationFrame(() => {
      const dx = (Math.random() - 0.5) * 44;
      const dy = -30 - Math.random() * 38;
      star.style.transform = `translate(${dx}px, ${dy}px) scale(0.32)`;
      star.style.opacity = "0";
    });
    setTimeout(() => star.remove(), 760);
  };

  document.addEventListener("mousemove", (e) => spawnStar(e.clientX, e.clientY));
  document.addEventListener("touchmove", (e) => {
    if (e.touches[0]) spawnStar(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  // Starfield + Bokeh Dust + Occasional Shooting Stars
  initStarfield();

  // PWA Service Worker + Chrome Install Banner
  initPWA();
});

/* =========================================================
   STARFIELD, BOKEH DUST & SHOOTING STARS
   ========================================================= */
function initStarfield() {
  let canvas = document.getElementById("starfield-canvas");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = "starfield-canvas";
    document.body.prepend(canvas);
  }
  const ctx = canvas.getContext("2d");
  let w, h, stars = [], bokeh = [], shooters = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const starCount = Math.min(70, Math.floor((w * h) / 14500));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random() * 1.4,
      a: Math.random(),
      da: (Math.random() - 0.5) * 0.015,
      vy: -0.07 - Math.random() * 0.14
    }));

    bokeh = Array.from({ length: 10 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 14 + Math.random() * 26,
      a: 0.03 + Math.random() * 0.05,
      vy: -0.14 - Math.random() * 0.2,
      hue: Math.random() > 0.5 ? "255, 126, 182" : "167, 139, 250"
    }));
  }

  resize();
  window.addEventListener("resize", resize);

  function spawnShooter() {
    shooters.push({
      x: Math.random() * w * 0.8 + w * 0.1,
      y: Math.random() * h * 0.35,
      vx: 6 + Math.random() * 4,
      vy: 3 + Math.random() * 2.5,
      len: 55 + Math.random() * 40,
      life: 1
    });
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);

    for (const b of bokeh) {
      b.y += b.vy;
      if (b.y < -b.r) { b.y = h + b.r; b.x = Math.random() * w; }
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      g.addColorStop(0, `rgba(${b.hue}, ${b.a})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const s of stars) {
      s.a += s.da;
      if (s.a <= 0.15 || s.a >= 0.95) s.da *= -1;
      s.y += s.vy;
      if (s.y < -4) { s.y = h + 4; s.x = Math.random() * w; }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 232, 246, ${s.a})`;
      ctx.fill();
    }

    if (Math.random() < 0.003 && shooters.length < 2) spawnShooter();
    for (let i = shooters.length - 1; i >= 0; i--) {
      const sh = shooters[i];
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.life -= 0.022;
      if (sh.life <= 0) { shooters.splice(i, 1); continue; }
      const grad = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.len, sh.y - sh.len * 0.5);
      grad.addColorStop(0, `rgba(255, 240, 250, ${sh.life})`);
      grad.addColorStop(1, "rgba(255, 126, 182, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sh.x, sh.y);
      ctx.lineTo(sh.x - sh.len, sh.y - sh.len * 0.5);
      ctx.stroke();
    }

    requestAnimationFrame(draw);
  }
  draw();
}

/* =========================================================
   PWA: SERVICE WORKER + CHROME "INSTALL AS APP" BANNER
   ========================================================= */
function initPWA() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  let deferredPrompt = null;
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
  if (isStandalone || sessionStorage.getItem("chutkiii_pwa_dismissed") === "1") return;

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;

    let pill = document.getElementById("pwa-install-pill");
    if (!pill) {
      pill = document.createElement("div");
      pill.id = "pwa-install-pill";
      pill.className = "pwa-install-pill";
      pill.innerHTML = `
        <span>📲 Install Chutkiii App</span>
        <button class="pwa-install-go" id="pwa-go-btn">Install</button>
        <button class="pwa-install-close" id="pwa-close-btn" aria-label="Dismiss">✕</button>
      `;
      document.body.appendChild(pill);

      document.getElementById("pwa-go-btn").addEventListener("click", async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
        pill.classList.remove("show");
      });

      document.getElementById("pwa-close-btn").addEventListener("click", () => {
        sessionStorage.setItem("chutkiii_pwa_dismissed", "1");
        pill.classList.remove("show");
      });
    }

    setTimeout(() => pill.classList.add("show"), 1800);
  });

  window.addEventListener("appinstalled", () => {
    const pill = document.getElementById("pwa-install-pill");
    if (pill) pill.classList.remove("show");
    showToast("Chutkiii App installed! 🦚💖");
  });
}
