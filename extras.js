/* Exchange 404 extras: crossed lines, hold music, an impatient operator. */
(() => {
  "use strict";
  const EX = window.EX;
  if (!EX) return;
  const $ = (s) => document.querySelector(s);

  // ---- Crossed lines: overheard calls from other lost pages ----
  const CROSSED = [
    "…no, Kevin, /login moved to /signin in 2014. Let it go.",
    "…I typed /pasword. One S. Now I'm talking to a switchboard.",
    "…Mum, it's not a virus, it's a 404. It means the page left.",
    "…hello? Is this /careers? I've been holding since the last redesign.",
    "…tell /about-us I said it's over. I'm seeing /about now.",
    "…the intern deleted /blog/2017 and blamed a cosmic ray.",
    "…who keeps dialing /admin? We can all hear you, Derek.",
    "…sir, this is a 404, not a drive-through.",
    "…I've been redirected so many times I don't know who I am anymore.",
    "…is /favicon.ico there? Tell it the browser's been asking for it all night.",
    "…no, YOU hang up. No, you hang up first. …Hello? Kevin?",
    "…my therapist says I have a trailing slash problem./",
  ];
  let ci = Math.floor(Math.random() * CROSSED.length);
  const box = $("#crossed"), txt = $("#crossed-text");
  function crossed() {
    box.hidden = false;
    txt.textContent = CROSSED[ci++ % CROSSED.length];
    EX.tone([300, 2900], 0.15, "sawtooth", 0.05); // static crackle
  }
  $("#eavesdrop").addEventListener("click", () => {
    crossed();
    if (Math.random() < 0.35) setTimeout(() => EX.say("Margery: Are you listening in on line 9? That's a federal offence, dear. Well, a municipal one. Fine, keep going."), 900);
  });
  // a stray crossed line drifts in on its own once
  setTimeout(() => { if (box.hidden) crossed(); }, 22000);

  // ---- Hold music: an original little tune, made in the browser ----
  const TUNE = [
    [523, 0.3], [659, 0.3], [784, 0.3], [659, 0.3], [698, 0.6], [587, 0.6],
    [523, 0.3], [587, 0.3], [659, 0.3], [523, 0.3], [494, 0.6], [392, 0.6],
    [440, 0.3], [523, 0.3], [659, 0.3], [587, 0.3], [523, 0.9],
  ];
  const HOLD_LINES = [
    "Your call is important to us. Not very important, but important.",
    "You are caller number 404 in the queue. You were also 404 a moment ago.",
    "Estimated wait time: one (1) eternity. Please enjoy this smooth jazz.",
    "Did you know? Most missing pages are just on a short holiday.",
    "Please stay on the line. The line is all we have.",
    "This hold music was composed by Margery's nephew. He is 'finding himself'.",
  ];
  let holding = false, holdTimer = null, step = 0, lineTimer = null, hl = 0;
  const holdBtn = $("#hold");
  function playNext() {
    if (!holding) return;
    const [f, d] = TUNE[step++ % TUNE.length];
    EX.tone([f, f * 2], d * 0.95, "triangle", 0.18);
    holdTimer = setTimeout(playNext, d * 1000);
  }
  holdBtn.addEventListener("click", () => {
    holding = !holding;
    holdBtn.setAttribute("aria-pressed", String(holding));
    holdBtn.textContent = holding ? "☎ Take me off hold" : "☎ Put me on hold";
    clearTimeout(holdTimer); clearInterval(lineTimer);
    if (holding) {
      step = 0; playNext();
      EX.say(HOLD_LINES[hl++ % HOLD_LINES.length]);
      lineTimer = setInterval(() => EX.say(HOLD_LINES[hl++ % HOLD_LINES.length]), 7000);
    } else {
      EX.say("Off hold! Thank you for your patience. It was noted. On a card.");
    }
  });

  // ---- Margery gets impatient if you just sit there ----
  const IDLE = [
    "Hello? Caller? I can hear you breathing.",
    "I'll just file my nails then. Take your time. All of it.",
    "You know there's a big amber 'Take me home' button, right? I'm not saying use it. I'm saying it's there.",
    "I've read three chapters of my novel. The butler did it. Are you still there?",
  ];
  let idleN = 0, idleT = null;
  function arm() {
    clearTimeout(idleT);
    idleT = setTimeout(() => {
      if (!holding && !EX.isConnected() && idleN < IDLE.length) { EX.say(IDLE[idleN++]); arm(); }
    }, 25000);
  }
  ["pointerdown", "keydown", "scroll"].forEach((ev) => document.addEventListener(ev, arm, { passive: true }));
  arm();

  // ---- Hero "Answer the call" button ----
  const ha = document.getElementById("hero-answer");
  if (ha) ha.addEventListener("click", () => {
    EX.answer();
    ha.textContent = "✓ Answered. Now pick a glowing line ↓";
    document.querySelector(".board").scrollIntoView({ behavior: EX.reduce ? "auto" : "smooth", block: "start" });
  });

  // ---- Talk back: speak to Margery (Web Speech recognition, Chrome/Edge) ----
  const micBtn = document.getElementById("mic"), micHint = document.getElementById("mic-hint");
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, listening = false;
  const WORDS = [
    [/home|start|main|lobby|घर|होम|inicio|casa/i, 1],
    [/about|who|info|बारे|acerca|sobre/i, 2],
    [/director|list|pages|सूची|directorio/i, 3],
    [/log|blog|journal|diary|news|लॉग|diario/i, 4],
  ];
  function heard(text) {
    micHint.textContent = "You said: “" + text + "”";
    text = " " + text.toLowerCase() + " ";
    if (/secret|drawer|404|four oh four|rahasya|secreto/i.test(text)) return EX.revealSecret();
    if (/hold|music/i.test(text)) return document.getElementById("hold").click();
    if (/joke|funny|bored|laugh/i.test(text)) return quip();
    if (/hello|hi |hey|namaste|hola/i.test(text + " ")) return EX.say("Well hello to you too, dear. Now, where shall I put you through? Say about, home, directory or log.");
    for (const [re, n] of WORDS) if (re.test(text)) { EX.answer(); return EX.connect(EX.LINES[n - 1]); }
    EX.say("I'm sorry, the line crackled. Did you say “" + text + "”? Try about, home, directory or log.");
  }
  const isBrave = !!(navigator.brave);
  const noVoice = !SR || isBrave;
  if (noVoice) {
    micBtn.textContent = "🎙️ Voice: Chrome/Edge only";
    micHint.textContent = (isBrave ? "Brave blocks voice input. " : "This browser has no voice input. ") + "Type to Margery below instead, she reads everything.";
  }
  document.getElementById("say-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const i = document.getElementById("say-input"), v = i.value.trim();
    if (!v) { i.focus(); return; }
    i.value = ""; heard(v);
  });
  micBtn.addEventListener("click", () => {
    if (noVoice) { EX.say("I can't hear you through this browser, dear. Type to me in the box instead. I read very fast."); document.getElementById("say-input").focus(); return; }
    if (!SR) { EX.say("Your browser won't let me hear you, dear. Try Chrome or Edge, or just click a line. I'm not offended. Much."); micHint.textContent = "Voice input needs Chrome or Edge."; return; }
    if (listening) { rec && rec.stop(); return; }
    rec = new SR();
    rec.lang = { en: "en-US", hi: "hi-IN", es: "es-ES" }[EX.getLang()] || "en-US";
    rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onstart = () => { listening = true; micBtn.setAttribute("aria-pressed", "true"); micBtn.textContent = "🔴 Listening… speak now"; micHint.textContent = "Speak now. Say “about”, “home”, “joke” or “secret”."; if (window.speechSynthesis) speechSynthesis.cancel(); };
    rec.onresult = (e) => heard(e.results[0][0].transcript);
    rec.onerror = (e) => {
      const m = { "not-allowed": "Microphone permission was blocked. Allow it in the address bar, or type below.", "no-speech": "I didn't hear anything. Click the mic and speak a bit louder.", network: "Voice service unavailable in this browser. Type below instead.", "audio-capture": "No microphone found. Type below instead." }[e.error];
      micHint.textContent = m || "Couldn't hear that. Type below instead.";
    };
    rec.onend = () => { listening = false; micBtn.setAttribute("aria-pressed", "false"); micBtn.textContent = "🎙️ Speak to Margery"; };
    try { rec.start(); } catch (_) {}
  });

  // ---- Clicking the operator panel: Margery's one-liners ----
  let qi = 0;
  const QUIPS = [
    "Fun fact: 404 was my locker number. Nobody could find me there either.",
    "I've connected kings, presidents and a man who wanted /pizza. Only one of them said thank you.",
    "Back in my day, we lost pages properly. On paper.",
    "Don't tell the manager, but line 4 is where I keep my gossip.",
    "If you find the page you're looking for, tell it to call its mother.",
  ];

  const op = document.querySelector(".operator .who");
  op.setAttribute("role", "button"); op.tabIndex = 0; op.title = "Talk to Margery";
  function quip() { EX.say(QUIPS[qi++ % QUIPS.length]); }
  op.addEventListener("click", quip);
  op.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); quip(); } });
})();
