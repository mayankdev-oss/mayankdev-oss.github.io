(function () {
  "use strict";

  const SAMPLES = [
    {
      match: /gcd|euclid|270|192/i,
      route: "Route::Calculate · euclid_gcd (~2 µs)",
      answer:
        "Rust Euclid solver ran locally: gcd(270, 192) = 6 (270 = 1×192 + 78 → 192 = 2×78 + 36 → 78 = 2×36 + 6 → 36 = 6×6 + 0).",
    },
    {
      match: /deadlock|5 mark|10 mark|notes|os/i,
      route: "Route::Exam · Hybrid FTS5 + E5/Gemma",
      answer:
        "A deadlock occurs when processes hold resources while waiting circularly [NOTE | My notes | os.txt p.1]: mutual exclusion, hold & wait, no preemption, circular wait.",
    },
    {
      match: /viva|quiz|dbms|interview/i,
      route: "Mode::Viva · Examiner Mira",
      answer:
        "Sure — let's begin your DBMS viva. Why can a relation in 3NF still suffer redundancy, and what stricter condition does BCNF enforce?",
    },
    {
      match: /integrate|sin|derivative|calculus|x²/i,
      route: "Route::Calculate · math_eval (SymPy)",
      answer:
        "Verified via isolated SymPy worker: ∫ x² sin(x) dx = -x² cos(x) + 2x sin(x) + 2 cos(x) + C.",
    },
  ];

  const SCREENS = {
    home: {
      src: "assets/chat-home.png",
      alt: "Kibi Chat Home desktop interface",
      title: "Ask anything, attach PDFs, or switch to voice",
      desc: "Start clean in normal chat, drag in textbook PDFs, lecture slides, or scanned handwritten pages, or launch Viva and live voice right from the composer bar.",
      points: [
        "Zero cloud account or API key required once packs finish installing",
        "Attach digital PDFs, scanned notes (Windows OCR), PPTX slides, or audio",
        "Instant local search across every saved chat and uploaded document",
      ],
    },
    setup: {
      src: "assets/setup-welcome.png",
      alt: "Kibi hardware-aware first-time setup screen",
      title: "Hardware-aware first launch with resumable downloads",
      desc: "On first open, Kibi checks your NVIDIA VRAM, system RAM, and free disk space, chooses CUDA 12.4 or CPU automatically, and verifies every pack's SHA-256.",
      points: [
        "Resumes paused or dropped downloads cleanly using .part checkpoints",
        "Offers CUDA 12.4 automatically on NVIDIA GPUs with 2+ GiB VRAM",
        "Reuses already-installed packs cleanly across future app updates",
      ],
    },
    pyq: {
      src: "assets/pyq-explorer.png",
      alt: "Kibi PYQ Explorer browsing B.Tech CSE papers",
      title: "Stop digging through Drive — PYQs built right in",
      desc: "Filter by course, branch, semester, and subject inside PYQ Explorer, pick Mid-Sem or End-Sem bundles, or select one specific exam year cleanly.",
      points: [
        "Attach multi-year Markdown papers in one click and reuse them offline",
        "Ask directly about Q4(b) from a specific year with source grounding",
        "Automatic routing to verified CS solvers when OCR numbers match cleanly",
      ],
    },
    viva: {
      src: "assets/viva-practice.png",
      alt: "Kibi Viva practice examiner selection screen",
      title: "Practice real oral exams with Mira, Ren, or Prof. Sen",
      desc: "Choose your examiner style, difficulty tier, and time limit — or carry your currently attached PDF/PYQ notes directly into a timed viva call.",
      points: [
        "Three distinct examiner personas tuned for hints, probing, or formal rigor",
        "Numeric and algorithmic claim checking before feedback is shown",
        "Structured post-session review showing What went well and What to add",
      ],
    },
    voice: {
      src: "assets/voice-call.png",
      alt: "Kibi live offline voice call screen",
      title: "Live desktop voice calls that never touch the internet",
      desc: "Speak naturally in English or Hindi with endpoint detection, instant barge-in when you interrupt, pause/replay audio controls, and live transcripts.",
      points: [
        "TinyASR INT4 Zipformer (EN & HI) keeps speech recognition snappy on CPU",
        "Supertonic-3 INT8 TTS speaks technical acronyms clearly without skipping",
        "Optional Hinglish Whisper pack toggleable in Audio Settings",
      ],
    },
  };

  // WebGL hero beam controller
  const heroSection = document.getElementById("hero-section");
  const heroRing = document.getElementById("hero-ring");
  const ringRoute = document.getElementById("ring-route");
  const ringAnswer = document.getElementById("ring-answer");
  const askForm = document.getElementById("hero-ask-form");
  const askInput = document.getElementById("hero-ask-input");
  const sampleBtns = Array.from(document.querySelectorAll("[data-sample]"));

  let pendingReply = SAMPLES[0];
  let light = null;

  if (heroSection && typeof window.initKibiLight === "function") {
    light = window.initKibiLight(heroSection, function onArrive() {
      if (ringRoute) ringRoute.textContent = pendingReply.route;
      if (ringAnswer) ringAnswer.textContent = pendingReply.answer;
      if (heroRing) heroRing.dataset.open = "true";
    });
  }

  function triggerPrompt(text) {
    const clean = (text || "").trim();
    if (!clean) return;
    if (askInput) askInput.value = clean;
    const hit = SAMPLES.find((s) => s.match.test(clean));
    pendingReply = hit || {
      route: "Route::Chat · Local Qwen3.5-2B",
      answer:
        "Routed locally to Qwen3.5-2B Q5_K_M on your device — structured response streams directly with zero API calls.",
    };
    sampleBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.sample === clean ? "true" : "false");
    });
    if (heroRing) heroRing.dataset.open = "false";
    if (light) {
      light.ask();
    } else if (heroRing) {
      if (ringRoute) ringRoute.textContent = pendingReply.route;
      if (ringAnswer) ringAnswer.textContent = pendingReply.answer;
      heroRing.dataset.open = "true";
    }
  }

  if (askForm) {
    askForm.addEventListener("submit", function (e) {
      e.preventDefault();
      triggerPrompt(askInput ? askInput.value : "");
    });
  }

  sampleBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      triggerPrompt(btn.dataset.sample || "");
    });
  });

  // Audience mode toggle (Student vs CS Builder)
  const audienceBtns = Array.from(document.querySelectorAll("[data-set-audience]"));
  audienceBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      const mode = btn.dataset.setAudience === "builder" ? "builder" : "student";
      document.body.dataset.audience = mode;
      audienceBtns.forEach((b) => {
        b.setAttribute("aria-pressed", b.dataset.setAudience === mode ? "true" : "false");
      });
    });
  });

  // Interactive 5-screen showcase tabs
  const tabBtns = Array.from(document.querySelectorAll("[data-screen]"));
  const screenImg = document.getElementById("screen-img");
  const screenTitle = document.getElementById("screen-title");
  const screenDesc = document.getElementById("screen-desc");
  const screenPoints = document.getElementById("screen-points");

  function selectScreen(key) {
    const item = SCREENS[key];
    if (!item) return;
    tabBtns.forEach((btn) => {
      btn.setAttribute("aria-selected", btn.dataset.screen === key ? "true" : "false");
    });
    if (screenImg) {
      screenImg.src = item.src;
      screenImg.alt = item.alt;
    }
    if (screenTitle) screenTitle.textContent = item.title;
    if (screenDesc) screenDesc.textContent = item.desc;
    if (screenPoints) {
      screenPoints.innerHTML = item.points.map((pt) => "<li>" + pt + "</li>").join("");
    }
  }

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => selectScreen(btn.dataset.screen));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        const next = tabBtns[(idx + 1) % tabBtns.length];
        next.focus();
        selectScreen(next.dataset.screen);
      } else if (e.key === "ArrowLeft") {
        const prev = tabBtns[(idx - 1 + tabBtns.length) % tabBtns.length];
        prev.focus();
        selectScreen(prev.dataset.screen);
      }
    });
  });

  // Copy buttons (SHA-256 & Email)
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async function () {
      const value = btn.dataset.copy || "";
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = "Copied!";
      } catch {
        btn.textContent = value;
      }
      setTimeout(() => {
        btn.textContent = orig;
      }, 1800);
    });
  });

  // Mobile hamburger nav
  const burger = document.getElementById("burger-btn");
  const nav = document.getElementById("main-nav");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.dataset.open === "true";
      nav.dataset.open = open ? "false" : "true";
      burger.setAttribute("aria-expanded", open ? "false" : "true");
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.dataset.open = "false";
        burger.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.dataset.open === "true") {
        nav.dataset.open = "false";
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }
})();
