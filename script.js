(() => {
  "use strict";

  const STORAGE_KEY = "sorry-cutiee-coupons-v1";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const body = document.body;
  const bloomStage = document.getElementById("bloom-stage");
  const bloomBtn = document.getElementById("bloom-btn");
  const pageContent = document.getElementById("page-content");
  const replayBtn = document.getElementById("replay-btn");
  const soundBtn = document.getElementById("sound-btn");
  const soundLabel = document.getElementById("sound-label");
  const couponCounter = document.getElementById("coupon-counter");
  const bunnyStage = document.getElementById("bunny-stage");
  const moodSlider = document.getElementById("mood-slider");
  const moodCaption = document.getElementById("mood-caption");
  const forgiveBtn = document.getElementById("forgive-btn");
  const timeBtn = document.getElementById("time-btn");
  const responsePanel = document.getElementById("response-panel");
  const responseEmoji = document.getElementById("response-emoji");
  const responseTitle = document.getElementById("response-title");
  const responseText = document.getElementById("response-text");
  const copyReplyBtn = document.getElementById("copy-reply-btn");
  const toastEl = document.getElementById("toast");

  body.classList.add("bloom-locked");

  /* ----------------------------------
     Toast helper
  ---------------------------------- */
  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  /* ----------------------------------
     Gentle Petal Canvas + Bursts
  ---------------------------------- */
  const canvas = document.getElementById("petals-canvas");
  const ctx = canvas.getContext("2d");
  let cw = 0;
  let ch = 0;
  let petals = [];
  let sparkles = [];
  let floatingHearts = [];
  let bursts = [];
  let trail = [];
  let lastTrailTime = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = window.innerWidth;
    ch = window.innerHeight;
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createPetal(randomY = true) {
    const colors = [
      "rgba(245, 198, 207, 0.72)",
      "rgba(250, 218, 224, 0.75)",
      "rgba(235, 178, 189, 0.62)",
      "rgba(255, 240, 236, 0.8)"
    ];
    return {
      x: Math.random() * cw,
      y: randomY ? Math.random() * ch : -20,
      r: 4.5 + Math.random() * 6.5,
      vx: -0.35 + Math.random() * 0.7,
      vy: 0.42 + Math.random() * 0.62,
      rot: Math.random() * Math.PI * 2,
      vRot: (-0.015 + Math.random() * 0.03),
      sway: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    };
  }

  function createSparkle(randomY = true) {
    const colors = [
      "rgba(244, 208, 146, 0.9)",
      "rgba(255, 244, 222, 0.95)",
      "rgba(244, 188, 200, 0.85)"
    ];
    return {
      x: Math.random() * cw,
      y: randomY ? Math.random() * ch : ch + 16,
      r: 1.4 + Math.random() * 2.4,
      vy: -(0.18 + Math.random() * 0.34),
      vx: -0.14 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
      speed: 0.018 + Math.random() * 0.025,
      color: colors[Math.floor(Math.random() * colors.length)]
    };
  }

  function createFloatingHeart(randomY = true) {
    return {
      x: Math.random() * cw,
      y: randomY ? Math.random() * ch : ch + 28,
      size: 6 + Math.random() * 6,
      vy: -(0.28 + Math.random() * 0.35),
      sway: Math.random() * Math.PI * 2,
      alpha: 0.14 + Math.random() * 0.16,
      rot: (Math.random() - 0.5) * 0.45,
      color: Math.random() > 0.45 ? "#e58998" : "#f0b2be"
    };
  }

  function spawnBurst(originX, originY, count = 26) {
    if (reducedMotion) return;
    const palette = ["#e27e90", "#f4b9c5", "#f8dce1", "#e8c48d", "#c8dbc6"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 2.2 + Math.random() * 4.5;
      bursts.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: -0.14 + Math.random() * 0.28,
        alpha: 1,
        life: 0,
        maxLife: 58 + Math.random() * 34,
        color: palette[Math.floor(Math.random() * palette.length)],
        isHeart: Math.random() > 0.45
      });
    }
  }

  function drawHeart(x, y, size, color, alpha, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(-size, -size * 0.45, -size * 0.5, -size * 1.15, 0, -size * 0.42);
    ctx.bezierCurveTo(size * 0.5, -size * 1.15, size, -size * 0.45, 0, size * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function animatePetals() {
    ctx.clearRect(0, 0, cw, ch);

    // Subtle rising ambient hearts
    for (const h of floatingHearts) {
      h.sway += 0.015;
      h.x += Math.sin(h.sway) * 0.35;
      h.y += h.vy;
      if (h.y < -30) {
        Object.assign(h, createFloatingHeart(false));
      }
      drawHeart(h.x, h.y, h.size, h.color, h.alpha, h.rot + Math.sin(h.sway) * 0.12);
    }

    // Soft twinkling dust sparkles
    for (const s of sparkles) {
      s.phase += s.speed;
      s.x += s.vx;
      s.y += s.vy;
      if (s.y < -16) {
        Object.assign(s, createSparkle(false));
      }
      if (s.x > cw + 12) s.x = -12;
      if (s.x < -12) s.x = cw + 12;

      const twinkle = 0.25 + 0.75 * ((Math.sin(s.phase) + 1) * 0.5);
      ctx.save();
      ctx.globalAlpha = twinkle * 0.72;
      ctx.fillStyle = s.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Drifting rose petals
    for (const p of petals) {
      p.sway += 0.012;
      p.x += p.vx + Math.sin(p.sway) * 0.28;
      p.y += p.vy;
      p.rot += p.vRot;

      if (p.y > ch + 24) {
        Object.assign(p, createPetal(false));
      }
      if (p.x > cw + 24) p.x = -16;
      if (p.x < -24) p.x = cw + 16;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Subtle cursor stardust trail
    trail = trail.filter((t) => t.life < t.maxLife);
    for (const t of trail) {
      t.life += 1;
      t.y -= 0.35;
      t.alpha = Math.max(0, 1 - t.life / t.maxLife) * 0.65;
      if (t.isHeart) {
        drawHeart(t.x, t.y, t.size, t.color, t.alpha, t.rot);
      } else {
        ctx.save();
        ctx.globalAlpha = t.alpha;
        ctx.fillStyle = t.color;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Click petal & heart bursts
    bursts = bursts.filter((b) => b.life < b.maxLife);
    for (const b of bursts) {
      b.life += 1;
      b.vy += 0.09;
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.vRot;
      b.alpha = Math.max(0, 1 - b.life / b.maxLife);

      if (b.isHeart) {
        drawHeart(b.x, b.y, b.size, b.color, b.alpha, b.rot);
      } else {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.globalAlpha = b.alpha;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, b.size * 0.8, b.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    requestAnimationFrame(animatePetals);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  if (!reducedMotion) {
    petals = Array.from({ length: 22 }, () => createPetal(true));
    sparkles = Array.from({ length: 28 }, () => createSparkle(true));
    floatingHearts = Array.from({ length: 10 }, () => createFloatingHeart(true));
    requestAnimationFrame(animatePetals);

    window.addEventListener("pointermove", (event) => {
      const now = performance.now();
      if (now - lastTrailTime < 55) return;
      lastTrailTime = now;
      if (trail.length > 36) trail.shift();
      trail.push({
        x: event.clientX + (Math.random() - 0.5) * 10,
        y: event.clientY + (Math.random() - 0.5) * 10,
        size: 3 + Math.random() * 3.5,
        rot: (Math.random() - 0.5) * 0.5,
        life: 0,
        maxLife: 34 + Math.random() * 16,
        alpha: 0.65,
        color: Math.random() > 0.5 ? "#eb9cab" : "#e8c891",
        isHeart: Math.random() > 0.68
      });
    }, { passive: true });
  }

  /* ----------------------------------
     Blooming Flower Open / Replay
  ---------------------------------- */
  let isBlooming = false;

  function revealVisibleElements() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || reducedMotion) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    items.forEach((el) => observer.observe(el));
  }

  function openBloom() {
    if (isBlooming || body.classList.contains("is-opened")) return;
    isBlooming = true;
    bloomStage.classList.add("is-blooming");

    const rect = bloomBtn.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.44, 30);

    window.setTimeout(() => {
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.44, 18);
    }, 280);

    const delay = reducedMotion ? 100 : 1080;
    window.setTimeout(() => {
      body.classList.remove("bloom-locked");
      body.classList.add("is-opened");
      pageContent.setAttribute("aria-hidden", "false");
      window.scrollTo({ top: 0, behavior: "auto" });
      revealVisibleElements();
      isBlooming = false;
    }, delay);
  }

  function replayBloom() {
    body.classList.remove("is-opened");
    body.classList.add("bloom-locked");
    bloomStage.classList.remove("is-blooming");
    pageContent.setAttribute("aria-hidden", "true");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  bloomBtn.addEventListener("click", openBloom);
  replayBtn.addEventListener("click", replayBloom);

  /* ----------------------------------
     Shimmering Plea Box Burst
  ---------------------------------- */
  const pleaBox = document.getElementById("plea-box");
  if (pleaBox) {
    pleaBox.addEventListener("click", () => {
      const rect = pleaBox.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
      showToast("Maaf krdoo naa cutiee, pleasee 🥺🎀");
    });
  }

  /* ----------------------------------
     "Srry" Button -> Honest Check-In
  ---------------------------------- */
  const srryJumpBtn = document.getElementById("srry-jump-btn");
  const meterSection = document.getElementById("meter");
  if (srryJumpBtn && meterSection) {
    srryJumpBtn.addEventListener("click", () => {
      const rect = srryJumpBtn.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
      meterSection.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      const card = meterSection.querySelector(".meter-card");
      if (card) {
        card.classList.remove("is-highlighted");
        void card.offsetWidth;
        card.classList.add("is-highlighted");
      }
    });
  }

  /* ----------------------------------
     Flip Promise Cards
  ---------------------------------- */
  document.querySelectorAll(".flip-card").forEach((card) => {
    card.addEventListener("click", () => {
      const flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(flipped));
    });
  });

  /* ----------------------------------
     Coupons / Peace-Offering Tickets
  ---------------------------------- */
  const tickets = Array.from(document.querySelectorAll(".ticket"));

  function readClaimedCoupons() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveClaimedCoupons(ids) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Storage unavailable; keep visual state only.
    }
  }

  const validCouponIds = new Set(tickets.map((t) => t.dataset.coupon));
  const claimedSet = new Set(readClaimedCoupons().filter((id) => validCouponIds.has(id)));

  function syncCouponUI() {
    tickets.forEach((ticket) => {
      const id = ticket.dataset.coupon;
      const isClaimed = claimedSet.has(id);
      ticket.classList.toggle("is-claimed", isClaimed);
      ticket.setAttribute("aria-pressed", String(isClaimed));
    });
    couponCounter.textContent = `${claimedSet.size} of ${tickets.length} claimed`;
  }

  tickets.forEach((ticket) => {
    ticket.addEventListener("click", () => {
      const id = ticket.dataset.coupon;
      if (claimedSet.has(id)) {
        claimedSet.delete(id);
        showToast("Ticket put back in the deck ♡");
      } else {
        claimedSet.add(id);
        const rect = ticket.getBoundingClientRect();
        spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
        showToast("Claimed! I promise to deliver this soon 🌷");
      }
      saveClaimedCoupons(Array.from(claimedSet));
      syncCouponUI();
    });
  });

  syncCouponUI();

  /* ----------------------------------
     Interactive Bunny Mood Meter
  ---------------------------------- */
  function updateMood(val) {
    const n = Number(val);
    let mood = "pout";
    let caption = "Still a little grumpy… totally fair.";

    if (n >= 85) {
      mood = "happy";
      caption = "Okay, come here for the biggest warm hug.";
    } else if (n >= 60) {
      mood = "warm";
      caption = "Almost smiling… I can feel the sunshine!";
    } else if (n >= 30) {
      mood = "soft";
      caption = "Thinking about it… maybe a sweet treat helps?";
    }

    bunnyStage.dataset.mood = mood;
    moodCaption.textContent = caption;
  }

  moodSlider.addEventListener("input", (event) => {
    updateMood(event.target.value);
  });
  updateMood(moodSlider.value);

  /* ----------------------------------
     Forgiveness & Playful Dodge Button
  ---------------------------------- */
  const meterCard = timeBtn.closest(".meter-card");
  let timeClicks = 0;
  const maxTimeClicks = 5;
  let lastOffset = { x: 0, y: 0 };

  const dodgeMessages = [
    "Wait nooo, reconsider? 🥺",
    "Are you suuure about that?",
    "Okay I brought extra sorrys this time!",
    "Last chance before I hide this button…",
    "Hehe okay, only forgiveness left now ♡"
  ];

  function moveTimeButton(step) {
    meterCard.classList.add("is-dodging");
    timeBtn.classList.add("is-dodging");

    // Measure after compact sizing + extra bottom breathing room apply
    const cardRect = meterCard.getBoundingClientRect();
    const btnRect = timeBtn.getBoundingClientRect();
    const forgiveRect = forgiveBtn.getBoundingClientRect();
    const bunnyRect = bunnyStage.getBoundingClientRect();

    // Resting position (undo current transform)
    const restLeft = btnRect.left - lastOffset.x;
    const restTop = btnRect.top - lastOffset.y;

    const padX = 20;
    const leftX = cardRect.left + padX;
    const rightX = cardRect.right - padX - btnRect.width;
    const upperY = Math.max(cardRect.top + 118, bunnyRect.top + 10);
    const lowerY = forgiveRect.bottom + 22;

    // 4 clean, diagonal, non-overlapping slots around the card
    const slots = [
      { x: rightX, y: upperY },
      { x: leftX, y: lowerY },
      { x: leftX, y: upperY },
      { x: rightX, y: lowerY }
    ];

    const target = slots[(step - 1) % slots.length];
    const safeX = Math.min(Math.max(target.x, 12), window.innerWidth - btnRect.width - 12);
    const safeY = Math.min(Math.max(target.y, 82), window.innerHeight - btnRect.height - 14);

    lastOffset = {
      x: Math.round(safeX - restLeft),
      y: Math.round(safeY - restTop)
    };
    timeBtn.style.transform = `translate(${lastOffset.x}px, ${lastOffset.y}px)`;
  }

  forgiveBtn.addEventListener("click", () => {
    moodSlider.value = "100";
    updateMood(100);
    meterCard.classList.remove("is-dodging");
    forgiveBtn.style.transform = "";
    timeBtn.hidden = true;
    responsePanel.hidden = false;
    responseEmoji.textContent = "🌷♡✨";
    responseTitle.textContent = "Thank you for giving me grace, cutiee";
    responseText.textContent =
      "My heart just did the happiest little flip. I won't take it lightly — I'll prove it with softer words, better listening, and making it up to you right away.";
    copyReplyBtn.hidden = false;

    const rect = forgiveBtn.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top, 38);
    spawnBurst(window.innerWidth * 0.25, window.innerHeight * 0.5, 18);
    spawnBurst(window.innerWidth * 0.75, window.innerHeight * 0.5, 18);
  });

  timeBtn.addEventListener("click", () => {
    timeClicks += 1;
    const msg = dodgeMessages[Math.min(timeClicks - 1, dodgeMessages.length - 1)];
    showToast(msg);

    if (timeClicks < maxTimeClicks) {
      const scale = 1 + timeClicks * 0.04;
      forgiveBtn.style.transform = `scale(${scale.toFixed(2)})`;
      moodCaption.textContent = msg;
      moveTimeButton(timeClicks);
      return;
    }

    // 5th click: pop away and leave only "Okay, I forgive you ♡"
    const rect = timeBtn.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
    timeBtn.classList.add("is-vanishing");
    timeBtn.style.transform = `translate(${lastOffset.x}px, ${lastOffset.y}px) scale(0.6)`;
    forgiveBtn.style.transform = "scale(1.06)";
    moodCaption.textContent = "Okay, only one button left… pretty please? 🌷";

    window.setTimeout(() => {
      timeBtn.hidden = true;
      meterCard.classList.remove("is-dodging");
    }, 300);
  });

  copyReplyBtn.addEventListener("click", async () => {
    const sweetText = "Okay fine, you're forgiven cutiee… but you still owe me that sweet treat date 🌷♡";
    try {
      await navigator.clipboard.writeText(sweetText);
      showToast("Copied! Paste it in our chat ♡");
    } catch {
      showToast(sweetText);
    }
  });

  /* ----------------------------------
     Soft Web Audio Music-Box Lullaby
  ---------------------------------- */
  let audioCtx = null;
  let melodyTimer = null;
  let isPlaying = false;
  let stepIndex = 0;

  // Delicate F-major music box arpeggio notes (Hz)
  const melody = [
    349.23, 440.0, 523.25, 659.25,
    523.25, 440.0, 392.0, 493.88,
    587.33, 493.88, 392.0, 329.63,
    349.23, 440.0, 523.25, 698.46
  ];

  function playMusicBoxNote(freq) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const shimmer = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    shimmer.type = "triangle";
    shimmer.frequency.setValueAtTime(freq * 2, now);

    const shimmerGain = audioCtx.createGain();
    shimmerGain.gain.setValueAtTime(0.08, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

    osc.connect(gain);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    shimmer.start(now);
    osc.stop(now + 1.45);
    shimmer.stop(now + 1.45);
  }

  function startMusic() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      showToast("Music box isn't supported in this browser");
      return;
    }
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume();

    isPlaying = true;
    soundBtn.setAttribute("aria-pressed", "true");
    soundLabel.textContent = "Playing";

    playMusicBoxNote(melody[stepIndex % melody.length]);
    stepIndex += 1;
    melodyTimer = window.setInterval(() => {
      playMusicBoxNote(melody[stepIndex % melody.length]);
      stepIndex += 1;
    }, 680);
  }

  function stopMusic() {
    isPlaying = false;
    window.clearInterval(melodyTimer);
    melodyTimer = null;
    soundBtn.setAttribute("aria-pressed", "false");
    soundLabel.textContent = "Music Box";
  }

  soundBtn.addEventListener("click", () => {
    if (isPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  });
})();
