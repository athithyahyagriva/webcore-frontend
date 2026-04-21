const gate = document.getElementById("gate");
const loader = document.getElementById("loader");
const main = document.getElementById("main");
const skipMain = document.getElementById("skip-main");
const muteToggle = document.getElementById("mute-toggle");
let isMuted = false;
let audioCtx = null;
let systemsReady = false;

function setupHeroHud() {
  const heroInner = document.querySelector(".hero .hero-inner");
  if (!heroInner) return;
  if (heroInner.classList.contains("is-hud-ready")) return;

  heroInner.className = "hero-inner hero-hud is-hud-ready";
  heroInner.innerHTML = `
      <aside class="hud-column left-hud">
        <article class="hud-card hud-card-xl">
          <span class="hud-label">Origin</span>
          <h3>Madurai, Tamil Nadu, India</h3>
          <p>Built with a deep obsession for performance, motion, and clean engineering.</p>
        </article>
        <article class="hud-card">
          <span class="hud-label">Core Stack</span>
          <p>HTML, CSS, MongoDB, Python, Django, SQL, JavaScript, UI Motion</p>
        </article>
        <article class="hud-card">
          <span class="hud-label">Build Focus</span>
          <p>Interactive portfolios, cinematic landing pages, audio-reactive UI and visual storytelling.</p>
        </article>
      </aside>

      <div class="hero-center">
        <div class="hud-symbol-cloud" aria-hidden="true">
          <span class="hud-glyph">◉</span>
          <span class="hud-glyph">◈</span>
          <span class="hud-glyph">⟡</span>
          <span class="hud-glyph">⌬</span>
          <span class="hud-glyph">◉</span>
        </div>
        <h1 class="hero-name">ATHITHYA HYAGRIVA</h1>
        <p class="hero-role">Developer</p>
        <div class="hero-core-tag">Personal Signature Protocol</div>
      </div>

      <aside class="hud-column right-hud">
        <article class="hud-card hud-card-xl">
          <span class="hud-label">Profile</span>
          <ul class="hud-list">
            <li><strong>DOB:</strong> 04/12/2010</li>
            <li><strong>Age:</strong> 15</li>
            <li><strong>Role:</strong> Fullstack Developer</li>
            <li><strong>Country:</strong> India</li>
          </ul>
        </article>
        <article class="hud-card">
          <span class="hud-label">Signal Links</span>
          <p><strong>Instagram:</strong> @athithyahyagriva</p>
          <p>Focused on high-impact personal promotion experiences with animation and audio.</p>
        </article>
        <article class="hud-card">
          <span class="hud-label">Status</span>
          <p>Mode: Building. Signal strength: Maximum. Mission: unforgettable web experiences.</p>
        </article>
      </aside>
  `;
}

function setupScrollReveals() {
  const targets = document.querySelectorAll(
    ".hero-inner > *, .section-head, .feature-card, .showcase-card, .contact-card, .deck-panel, .gallery-card, .time-node"
  );
  targets.forEach((el) => el.classList.add("reveal"));

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    targets.forEach((el) => observer.observe(el));
  } else {
    targets.forEach((el) => el.classList.add("is-visible"));
  }
}

function setupTiltCards() {
  const cards = document.querySelectorAll(".tilt-card");
  const maxTilt = 8;

  cards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * maxTilt * 2;
      const rotateX = (0.5 - py) * maxTilt * 2;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)";
    });
  });
}

function setupCounters() {
  const counters = document.querySelectorAll("[data-count]");

  if (!("IntersectionObserver" in window)) {
    counters.forEach((counter) => {
      counter.textContent = counter.dataset.count;
    });
    return;
  }

  const animateCounter = (counter) => {
    const target = Number(counter.dataset.count) || 0;
    const startTime = performance.now();
    const duration = 1400;

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.round(target * eased).toString();
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

function setupFxCanvas() {
  const canvas = document.getElementById("fx-canvas");
  if (!canvas) return;

  const context = canvas.getContext("2d");
  if (!context) return;

  let width = 0;
  let height = 0;
  let rafId = 0;
  let pointerX = 0.5;
  let pointerY = 0.5;

  const particles = Array.from({ length: 80 }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: Math.random() * 1.8 + 0.6,
    speed: Math.random() * 0.0018 + 0.0008
  }));

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }

  function drawGrid(time) {
    context.strokeStyle = "rgba(124, 213, 255, 0.09)";
    context.lineWidth = 1;
    const step = 42;
    const offset = (time * 0.03) % step;

    for (let x = -step; x < width + step; x += step) {
      context.beginPath();
      context.moveTo(x + offset, 0);
      context.lineTo(x + offset, height);
      context.stroke();
    }

    for (let y = -step; y < height + step; y += step) {
      context.beginPath();
      context.moveTo(0, y + offset);
      context.lineTo(width, y + offset);
      context.stroke();
    }
  }

  function drawParticles(time) {
    particles.forEach((particle, index) => {
      particle.y += particle.speed;
      if (particle.y > 1.05) {
        particle.y = -0.05;
        particle.x = Math.random();
      }

      const px = particle.x * width + Math.sin(time * 0.0005 + index) * 8;
      const py = particle.y * height;
      const glow = 0.25 + Math.abs(Math.sin(time * 0.0008 + index));

      context.beginPath();
      context.fillStyle = `rgba(136, 230, 255, ${glow * 0.45})`;
      context.arc(px, py, particle.size, 0, Math.PI * 2);
      context.fill();
    });
  }

  function drawPulse(time) {
    const pulseX = pointerX * width;
    const pulseY = pointerY * height;
    const radius = Math.max(width, height) * (0.12 + Math.sin(time * 0.0013) * 0.015);
    const gradient = context.createRadialGradient(pulseX, pulseY, 0, pulseX, pulseY, radius);
    gradient.addColorStop(0, "rgba(130, 222, 255, 0.16)");
    gradient.addColorStop(0.6, "rgba(141, 117, 255, 0.08)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
  }

  function render(time) {
    context.clearRect(0, 0, width, height);
    drawGrid(time);
    drawParticles(time);
    drawPulse(time);
    rafId = requestAnimationFrame(render);
  }

  function onPointerMove(event) {
    pointerX = event.clientX / window.innerWidth;
    pointerY = event.clientY / window.innerHeight;
  }

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  rafId = requestAnimationFrame(render);

  window.addEventListener("beforeunload", () => {
    cancelAnimationFrame(rafId);
  });
}

function setupNavCta() {
  const cta = document.querySelector(".nav-cta");
  if (!cta) return;

  cta.addEventListener("click", () => {
    const system = document.querySelector("#system");
    if (!system) return;
    system.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function setupFuturisticSystems() {
  if (systemsReady) return;
  systemsReady = true;
  setupTiltCards();
  setupCounters();
  setupFxCanvas();
  setupNavCta();
}

main.style.opacity = "0";
main.style.pointerEvents = "none";
loader.style.display = "none";


gate.addEventListener("click", () => {

  gate.style.display = "none";

  loader.style.display = "flex";

 
  const signatureSound = document.getElementById("signature-sound");
  const whooshSound = document.getElementById("whoosh-sound");
  const outSound = document.getElementById("out-sound");
  const introTheme = document.getElementById("intro-theme");
  const bgTheme = document.getElementById("bg-theme");
  const allAudio = [signatureSound, whooshSound, outSound, introTheme, bgTheme];
  bgTheme.loop = true;

 
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  function resumeCtx() {
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function setMuted(nextMuted) {
    isMuted = nextMuted;
    allAudio.forEach((audio) => {
      audio.muted = isMuted;
    });
    if (audioCtx) {
      if (isMuted && audioCtx.state === "running") {
        audioCtx.suspend();
      } else if (!isMuted && audioCtx.state === "suspended") {
        audioCtx.resume();
      }
    }
    muteToggle.textContent = isMuted ? "Unmute" : "Mute";
    muteToggle.setAttribute("aria-pressed", String(isMuted));
  }

  
  const sigTrack = audioCtx.createMediaElementSource(signatureSound);
  const sigGain = audioCtx.createGain();
  sigGain.gain.value = 3;
  sigTrack.connect(sigGain).connect(audioCtx.destination);

  // ---------- WHOOSH SOUND ----------
  const whooshTrack = audioCtx.createMediaElementSource(whooshSound);
  const whoGain = audioCtx.createGain();
  whoGain.gain.value = 1.2;
  whooshTrack.connect(whoGain).connect(audioCtx.destination);
  // Speed up whoosh slightly
  whooshSound.playbackRate = 1.25;


  const outTrack = audioCtx.createMediaElementSource(outSound);
  const outGain = audioCtx.createGain();
  outGain.gain.value = 4;
  outTrack.connect(outGain).connect(audioCtx.destination);

  const introTrack = audioCtx.createMediaElementSource(introTheme);
  const introGain = audioCtx.createGain();
  introGain.gain.value = 1.1;
  introTrack.connect(introGain).connect(audioCtx.destination);

  
  const bgTrack = audioCtx.createMediaElementSource(bgTheme);
  const bgGain = audioCtx.createGain();
  bgGain.gain.value = 0;
  bgTrack.connect(bgGain).connect(audioCtx.destination);


  // Signature sound (syncs with signature draw start)
  setTimeout(() => {
    resumeCtx();
    signatureSound.currentTime = 0;
    signatureSound.play();
  }, 1000);

  // Whoosh after signature begins
  setTimeout(() => {
    resumeCtx();
    whooshSound.currentTime = 0;
    whooshSound.play();
  }, 4700);

  // Intro theme starts when the "infinite possibilities" text appears.
  setTimeout(() => {
    resumeCtx();
    introTheme.currentTime = 0;
    introTheme.play().catch(() => {});
  }, 9300);

  setTimeout(() => {
    resumeCtx();
    outSound.currentTime = 0;
    outSound.play();
  },  18600);


  const skipTimer = setTimeout(() => {
    skipMain.style.opacity = "1";
    skipMain.style.pointerEvents = "auto";
  }, 7600);

  function goToMain() {
    loader.style.display = "none";
    main.style.opacity = "1";
    main.style.pointerEvents = "auto";
    document.body.style.overflow = "auto";
    setupHeroHud();
    setupScrollReveals();
    setupFuturisticSystems();

    skipMain.style.opacity = "0";
    skipMain.style.pointerEvents = "none";
    clearTimeout(skipTimer);

    signatureSound.pause();
    whooshSound.pause();
    outSound.pause();
    introTheme.pause();

    signatureSound.currentTime = 0;
    whooshSound.currentTime = 0;
    outSound.currentTime = 0;
    introTheme.currentTime = 0;

    if (!isMuted) {
      resumeCtx();
    }
    bgTheme.currentTime = 0;
    bgTheme.play().catch(() => {});
    const now = audioCtx.currentTime;
    bgGain.gain.cancelScheduledValues(now);
    bgGain.gain.setValueAtTime(0, now);
    bgGain.gain.linearRampToValueAtTime(0.72, now + 1.6);
  }

  muteToggle.addEventListener("click", () => {
    setMuted(!isMuted);
  });

  skipMain.addEventListener("click", goToMain, { once: true });


  setTimeout(goToMain, 19300);
});
