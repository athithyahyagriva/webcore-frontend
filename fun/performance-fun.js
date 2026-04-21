const sparkleLayer = document.getElementById("sparkle-layer");
const burstBtn = document.getElementById("burst-btn");
const shuffleVibeBtn = document.getElementById("shuffle-vibe-btn");
const moodLine = document.getElementById("mood-line");

const breatheOrb = document.getElementById("breathe-orb");
const breathePhase = document.getElementById("breathe-phase");
const breatheBtn = document.getElementById("breathe-btn");

const moodChips = document.getElementById("mood-chips");
const moodCopy = document.getElementById("mood-copy");

const complimentBtn = document.getElementById("compliment-btn");
const complimentZone = document.getElementById("compliment-zone");

const canvas = document.getElementById("doodle-canvas");
const brushColor = document.getElementById("brush-color");
const brushSize = document.getElementById("brush-size");
const clearCanvasBtn = document.getElementById("clear-canvas-btn");

const stickerWall = document.getElementById("sticker-wall");

const padGrid = document.getElementById("pad-grid");
const challengeBtn = document.getElementById("challenge-btn");
const challengeText = document.getElementById("challenge-text");
const laughBtn = document.getElementById("laugh-btn");
const laughText = document.getElementById("laugh-text");

const timerDisplay = document.getElementById("timer-display");
const timerStartBtn = document.getElementById("timer-start-btn");
const timerPauseBtn = document.getElementById("timer-pause-btn");
const timerResetBtn = document.getElementById("timer-reset-btn");
const joyStream = document.getElementById("joy-stream");

const compliments = [
  "You are doing better than you think.",
  "Your creativity is ridiculously strong.",
  "You make hard work look elegant.",
  "Your future self is proud already.",
  "You have main-character momentum today.",
  "Your ideas are electric."
];

const missions = [
  "Take 3 deep breaths and stretch both shoulders.",
  "Message one friend: 'You are awesome'.",
  "Drink water, then do a 10-second happy dance.",
  "Write one wild website idea in your notes.",
  "Close your eyes for 20 seconds and reset.",
  "Pick a color and find 5 things matching it around you."
];

const laughs = [
  "If stress had legs, we just made it trip.",
  "Your brain deserves a snack and a standing ovation.",
  "Today’s vibe: mildly chaotic, deeply iconic.",
  "You are not behind. You are buffering greatness.",
  "This website believes in you aggressively.",
  "Productivity tip: breathe, blink, then continue being legendary."
];

const moodConfig = {
  sunburst: { line: "Current vibe: Sunburst Gold", copy: "Warm, upbeat, and glowing." },
  lagoon: { line: "Current vibe: Lagoon Chill", copy: "Cool, fresh, and mentally spacious." },
  neon: { line: "Current vibe: Neon Night", copy: "Bold, electric, and high-energy focus." },
  candy: { line: "Current vibe: Candy Pop", copy: "Playful, colorful, and joy-heavy." }
};

let breatheTimer = null;
let drawing = false;
let previousX = 0;
let previousY = 0;
let audioCtx = null;
let timerSeconds = 600;
let timerInterval = null;

const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

const spawnSparkle = (x = null, y = null) => {
  const spark = document.createElement("span");
  spark.className = "sparkle";
  spark.style.left = `${x ?? Math.random() * window.innerWidth}px`;
  spark.style.top = `${y ?? (window.innerHeight * 0.8 + Math.random() * 120)}px`;
  spark.style.animationDuration = `${1.2 + Math.random() * 1.8}s`;
  spark.style.width = `${5 + Math.random() * 8}px`;
  spark.style.height = spark.style.width;
  sparkleLayer.appendChild(spark);
  window.setTimeout(() => spark.remove(), 3000);
};

const burst = () => {
  for (let i = 0; i < 36; i += 1) {
    const x = Math.random() * window.innerWidth;
    const y = window.innerHeight * (0.5 + Math.random() * 0.5);
    window.setTimeout(() => spawnSparkle(x, y), i * 15);
  }
};

const setMood = (mood) => {
  document.body.setAttribute("data-theme", mood);
  const config = moodConfig[mood];
  moodLine.textContent = config.line;
  moodCopy.textContent = config.copy;

  moodChips.querySelectorAll(".chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.mood === mood);
  });
};

const startBreathing = () => {
  if (breatheTimer) {
    window.clearInterval(breatheTimer);
    breatheTimer = null;
    breatheBtn.textContent = "Start Breathing";
    breathePhase.textContent = "Ready";
    breatheOrb.style.transform = "scale(1)";
    return;
  }

  const sequence = [
    { label: "Inhale", scale: 1.35, secs: 4 },
    { label: "Hold", scale: 1.35, secs: 3 },
    { label: "Exhale", scale: 0.9, secs: 5 },
    { label: "Hold", scale: 0.9, secs: 2 }
  ];

  let index = 0;
  let tick = 0;
  let remaining = sequence[0].secs;

  breatheBtn.textContent = "Stop Breathing";

  const applyStep = () => {
    const step = sequence[index];
    breathePhase.textContent = `${step.label} (${remaining})`;
    breatheOrb.style.transform = `scale(${step.scale})`;
  };

  applyStep();

  breatheTimer = window.setInterval(() => {
    tick += 1;
    remaining -= 1;

    if (remaining <= 0) {
      index = (index + 1) % sequence.length;
      remaining = sequence[index].secs;
    }

    applyStep();

    if (tick > 240) {
      window.clearInterval(breatheTimer);
      breatheTimer = null;
      breatheBtn.textContent = "Start Breathing";
      breathePhase.textContent = "Great session. You reset your system.";
    }
  }, 1000);
};

const addCompliment = () => {
  const chip = document.createElement("span");
  chip.className = "badge";
  chip.textContent = randomItem(compliments);
  complimentZone.prepend(chip);

  while (complimentZone.children.length > 6) {
    complimentZone.lastElementChild?.remove();
  }

  burst();
};

const getCanvasContext = () => canvas.getContext("2d");

const startDraw = (x, y) => {
  drawing = true;
  previousX = x;
  previousY = y;
};

const drawTo = (x, y) => {
  if (!drawing) return;
  const ctx = getCanvasContext();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = brushColor.value;
  ctx.lineWidth = Number(brushSize.value);
  ctx.beginPath();
  ctx.moveTo(previousX, previousY);
  ctx.lineTo(x, y);
  ctx.stroke();
  previousX = x;
  previousY = y;
};

const stopDraw = () => {
  drawing = false;
};

const positionFromEvent = (event) => {
  const rect = canvas.getBoundingClientRect();
  const clientX = event.clientX ?? (event.touches?.[0]?.clientX ?? 0);
  const clientY = event.clientY ?? (event.touches?.[0]?.clientY ?? 0);
  return {
    x: ((clientX - rect.left) / rect.width) * canvas.width,
    y: ((clientY - rect.top) / rect.height) * canvas.height
  };
};

const clearCanvas = () => {
  const ctx = getCanvasContext();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
};

const stickers = ["?", "??", "??", "??", "??", "??", "??", "??", "??", "??"];

const dropSticker = (event) => {
  const rect = stickerWall.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  const sticker = document.createElement("span");
  sticker.className = "sticker";
  sticker.textContent = randomItem(stickers);
  sticker.style.left = `${Math.max(4, x - 12)}px`;
  sticker.style.top = `${Math.max(4, y - 16)}px`;
  stickerWall.appendChild(sticker);

  while (stickerWall.children.length > 80) {
    stickerWall.firstElementChild?.remove();
  }
};

const beep = (frequency) => {
  audioCtx = audioCtx || new AudioContext();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "sine";
  osc.frequency.value = Number(frequency);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + 0.42);
};

const formatTimer = (seconds) => {
  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
};

const refreshTimer = () => {
  timerDisplay.textContent = formatTimer(timerSeconds);
};

const startTimer = () => {
  if (timerInterval) return;
  timerInterval = window.setInterval(() => {
    timerSeconds -= 1;
    refreshTimer();
    if (timerSeconds <= 0) {
      window.clearInterval(timerInterval);
      timerInterval = null;
      timerSeconds = 600;
      refreshTimer();
      addJoyItem("Focus sprint complete. Take a tiny victory break.");
      burst();
    }
  }, 1000);
};

const pauseTimer = () => {
  if (!timerInterval) return;
  window.clearInterval(timerInterval);
  timerInterval = null;
};

const resetTimer = () => {
  pauseTimer();
  timerSeconds = 600;
  refreshTimer();
};

const addJoyItem = (text) => {
  const row = document.createElement("div");
  row.className = "joy-item";
  row.textContent = text;
  joyStream.prepend(row);
  while (joyStream.children.length > 8) {
    joyStream.lastElementChild?.remove();
  }
};

const bootJoyStream = () => {
  [
    "You just opened a joy portal.",
    "Progress: fun mode activated.",
    "Reminder: small resets beat burnout.",
    "Playfulness is productive too."
  ].forEach((line) => addJoyItem(line));
};

const wireEvents = () => {
  burstBtn.addEventListener("click", burst);

  shuffleVibeBtn.addEventListener("click", () => {
    const moods = Object.keys(moodConfig);
    setMood(randomItem(moods));
  });

  breatheBtn.addEventListener("click", startBreathing);

  moodChips.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement)) return;
    const mood = target.dataset.mood;
    if (!mood || !moodConfig[mood]) return;
    setMood(mood);
  });

  complimentBtn.addEventListener("click", addCompliment);

  canvas.addEventListener("pointerdown", (event) => {
    canvas.setPointerCapture(event.pointerId);
    const pos = positionFromEvent(event);
    startDraw(pos.x, pos.y);
  });

  canvas.addEventListener("pointermove", (event) => {
    const pos = positionFromEvent(event);
    drawTo(pos.x, pos.y);
  });

  canvas.addEventListener("pointerup", stopDraw);
  canvas.addEventListener("pointerleave", stopDraw);
  clearCanvasBtn.addEventListener("click", clearCanvas);

  stickerWall.addEventListener("click", dropSticker);

  padGrid.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement)) return;
    const tone = target.dataset.tone;
    if (!tone) return;
    beep(tone);
    target.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(0.95)" },
        { transform: "scale(1)" }
      ],
      { duration: 170, easing: "ease-out" }
    );
  });

  challengeBtn.addEventListener("click", () => {
    const mission = randomItem(missions);
    challengeText.textContent = mission;
    addJoyItem(`Mission unlocked: ${mission}`);
  });

  laughBtn.addEventListener("click", () => {
    const line = randomItem(laughs);
    laughText.textContent = line;
    addJoyItem(line);
  });

  timerStartBtn.addEventListener("click", startTimer);
  timerPauseBtn.addEventListener("click", pauseTimer);
  timerResetBtn.addEventListener("click", resetTimer);
};

const ambientSparkles = () => {
  window.setInterval(() => spawnSparkle(), 260);
};

const init = () => {
  wireEvents();
  setMood("sunburst");
  refreshTimer();
  bootJoyStream();
  ambientSparkles();
  burst();
};

init();
