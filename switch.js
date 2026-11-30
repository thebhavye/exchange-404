/* Exchange 404 switchboard. No dependencies, no trackers, no network calls. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const base = new URL(document.baseURI).pathname; // e.g. "/exchange-404/" or "/"

  // ---- Where did the caller try to go? ----
  let lost = location.pathname;
  if (lost.startsWith(base)) lost = "/" + lost.slice(base.length);
  try { lost = decodeURIComponent(lost); } catch (_) {}
  if (lost.length > 80) lost = lost.slice(0, 77) + "…";
  ["#lost-path", "#caller-path", "#caller-code"].forEach((s) => ($(s).textContent = lost));

  // ---- Remember lost callers (this browser only, localStorage) ----
  let logbook = [];
  try {
    logbook = JSON.parse(localStorage.getItem("ex404-log") || "[]");
    if (logbook[0]?.p !== lost) logbook.unshift({ p: lost, t: Date.now() });
    logbook = logbook.slice(0, 8);
    localStorage.setItem("ex404-log", JSON.stringify(logbook));
  } catch (_) {}

  // ---- Lines in service (real pages on this site) ----
  const LINES = [
    { n: 1, name: "HOME", path: "./", keys: ["home", "index", "main", "start", "welcome", "exchange"] },
    { n: 2, name: "ABOUT", path: "about/", keys: ["about", "team", "who", "info", "contact", "story", "us", "me"] },
    { n: 3, name: "DIRECTORY", path: "directory/", keys: ["directory", "projects", "work", "pages", "list", "sitemap", "search", "phone", "book"] },
    { n: 4, name: "OPERATOR'S LOG", path: "operators-log/", keys: ["log", "blog", "journal", "news", "notes", "posts", "diary", "articles"] },
  ];

  // ---- "It knows the way back": guess what they meant ----
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const words = lost.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  let best = null, bestScore = Infinity;
  for (const line of LINES) {
    for (const k of line.keys) {
      for (const w of words) {
        let s = w === k ? 0 : (w.includes(k) || k.includes(w)) && Math.min(w.length, k.length) >= 3 ? 0.15 : lev(w, k) / Math.max(w.length, k.length);
        if (s < bestScore) { bestScore = s; best = line; }
      }
    }
  }
  const suggestion = bestScore <= 0.45 ? best : null;

  // ---- Three languages (side quest 06) ----
  const T = {
    en: {
      title: "The number you have dialed is not in service.",
      escH: "This page doesn't exist.", escP: "Nothing is broken on your side. The address",
      escP2: "doesn't lead to a page on this site. It may have moved, or there may be a typo.",
      home: "← Take me home", incoming: "Incoming call", answer: "Answer the call",
      ticket: "Trouble ticket", ticketP: "A caller asked for", ticketP2: "There is no such line on this exchange.",
      linesT: "Lines in service (patch the call through)", opName: "OPERATOR · MS. MARGERY OKAFOR",
      dialL: "Know the extension? Dial it:", dialB: "Dial",
      hello: "Exchange 404, how may I direct your call? Click the ringing jack to answer, or patch straight into a line.",
      answered: (p) => `Hello, caller. ${p} isn't a line on this exchange.`,
      guess: (n) => ` From the sound of it you wanted ${n}. Its lamp is lit, so patch it through.`,
      noguess: " I can't make out who you wanted. Pick any line and I'll connect you.",
      connecting: (n) => `Patching you through to ${n}… click, clack, connected.`,
      pickup: (n) => `Pick up the receiver → ${n}`,
      badext: "That extension isn't on my board, dear. Try 1 to 4.",
      likely: "LIKELY",
    },
    hi: {
      title: "आपने जो नंबर डायल किया है, वह सेवा में नहीं है।",
      escH: "यह पेज मौजूद नहीं है।", escP: "आपकी तरफ़ से कुछ गलत नहीं हुआ। पता",
      escP2: "इस साइट के किसी पेज तक नहीं जाता। शायद पेज हट गया है या पते में टाइपो है।",
      home: "← मुझे होम पर ले चलो", incoming: "आने वाली कॉल", answer: "कॉल उठाएँ",
      ticket: "शिकायत पर्ची", ticketP: "कॉल करने वाले ने माँगा", ticketP2: "इस एक्सचेंज पर ऐसी कोई लाइन नहीं है।",
      linesT: "चालू लाइनें (कॉल जोड़ें)", opName: "ऑपरेटर · मिस मार्जरी ओकाफ़ोर",
      dialL: "एक्सटेंशन पता है? डायल करें:", dialB: "डायल",
      hello: "एक्सचेंज 404, आपकी कॉल कहाँ जोड़ूँ? बजते जैक पर क्लिक करें या सीधे कोई लाइन चुनें।",
      answered: (p) => `नमस्ते। ${p} इस एक्सचेंज की लाइन नहीं है।`,
      guess: (n) => ` लगता है आप ${n} चाहते थे। उसका लैंप जल रहा है, उसे जोड़ दीजिए।`,
      noguess: " समझ नहीं आया आप किसे चाहते थे। कोई भी लाइन चुनिए, मैं जोड़ दूँगी।",
      connecting: (n) => `${n} से जोड़ रही हूँ… क्लिक, जुड़ गया।`,
      pickup: (n) => `रिसीवर उठाएँ → ${n}`,
      badext: "यह एक्सटेंशन मेरे बोर्ड पर नहीं है। 1 से 4 आज़माइए।",
      likely: "संभावित",
    },
    es: {
      title: "El número que usted marcó no está en servicio.",
      escH: "Esta página no existe.", escP: "No es culpa suya. La dirección",
      escP2: "no lleva a ninguna página de este sitio. Quizá se movió o hay un error de escritura.",
      home: "← Llévame al inicio", incoming: "Llamada entrante", answer: "Contestar la llamada",
      ticket: "Parte de avería", ticketP: "Alguien pidió", ticketP2: "No existe esa línea en esta central.",
      linesT: "Líneas en servicio (conecte la llamada)", opName: "OPERADORA · SRA. MARGERY OKAFOR",
      dialL: "¿Sabe la extensión? Márquela:", dialB: "Marcar",
      hello: "Central 404, ¿a dónde dirijo su llamada? Haga clic en la clavija que suena o conecte una línea.",
      answered: (p) => `Hola. ${p} no es una línea de esta central.`,
      guess: (n) => ` Parece que buscaba ${n}. Su lámpara está encendida: conéctela.`,
      noguess: " No entiendo a quién busca. Elija una línea y le conecto.",
      connecting: (n) => `Conectando con ${n}… clic, clac, conectado.`,
      pickup: (n) => `Descuelgue el auricular → ${n}`,
      badext: "Esa extensión no está en mi tablero. Pruebe del 1 al 4.",
      likely: "PROBABLE",
    },
  };
  let lang = "en";
  try { lang = localStorage.getItem("ex404-lang") || (navigator.language || "en").slice(0, 2); } catch (_) {}
  if (!T[lang]) lang = "en";
  const t = () => T[lang];

  // ---- Build line jacks ----
  const linesEl = $("#lines");
  LINES.forEach((l) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "jack";
    b.id = "line-" + l.n;
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = `<span class="hole" aria-hidden="true"></span><span class="lamp" aria-hidden="true"></span>
      <span class="label"><span>${l.n} · ${l.name}</span><small>${l.path === "./" ? "/" : "/" + l.path}</small></span>`;
    if (l === suggestion) {
      b.querySelector(".lamp").classList.add("on");
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.dataset.i18n = "likely";
      b.appendChild(tag);
    }
    b.addEventListener("click", () => connect(l));
    linesEl.appendChild(b);
  });

  // ---- Sound (off by default, Web Audio, no files) ----
  let soundOn = true, ctx = null;
  try { if (localStorage.getItem("ex404-sound") === "off") soundOn = false; } catch (_) {}
  const sBtn = $("#sound");
  const paintSound = () => { sBtn.setAttribute("aria-pressed", String(soundOn)); sBtn.textContent = soundOn ? "🔊 Sound: on (click to mute)" : "🔇 Sound: off"; };
  paintSound();
  sBtn.addEventListener("click", () => {
    soundOn = !soundOn; paintSound();
    if (!soundOn && window.speechSynthesis) speechSynthesis.cancel();
    try { localStorage.setItem("ex404-sound", soundOn ? "on" : "off"); } catch (_) {}
    if (soundOn) tone([440, 480], 0.4);
  });
  // Audio stays silent until the visitor's first click/keypress (rules + browser autoplay policy)
  const unlock = () => { interacted = true; if (soundOn) { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (_) {} } };
  document.addEventListener("pointerdown", unlock, { once: true });
  document.addEventListener("keydown", unlock, { once: true });
  function tone(freqs, dur, type = "sine", vol = 0.25) {
    if (!soundOn) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      g.connect(ctx.destination);
      freqs.forEach((f) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(g); o.start(); o.stop(ctx.currentTime + dur); });
    } catch (_) {}
  }
  const clack = () => tone([1800, 2400], 0.06, "square", 0.18);

  // ---- Operator speech (typewriter unless reduced motion) ----
  const opText = $("#op-text"), go = $("#go");
  let typer = null;
  // ---- Margery's real voice (browser speech synthesis, no audio files) ----
  let interacted = false, voice = null;
  const LANGTAG = { en: "en", hi: "hi", es: "es" };
  function pickVoice() {
    const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    const mine = vs.filter((v) => v.lang && v.lang.toLowerCase().startsWith(LANGTAG[lang]));
    voice = mine.find((v) => /female|zira|samantha|susan|hazel|heera|kalpana|helena|sabina|google uk english female|google/i.test(v.name)) || mine[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(msg, o = {}) {
    if (!soundOn || !interacted || !window.speechSynthesis) return;
    try {
      if (!o.queue) speechSynthesis.cancel();
      const spoken = msg.replace(/^Margery:\s*/, "").replace(/…/g, ", ").replace(/\//g, " slash ");
      const u = new SpeechSynthesisUtterance(spoken);
      pickVoice(); if (voice) u.voice = voice;
      u.lang = { en: "en-GB", hi: "hi-IN", es: "es-ES" }[lang];
      u.rate = o.rate || 1.02; u.pitch = o.pitch != null ? o.pitch : 1.15; u.volume = 1;
      if (o.forceEn) { u.lang = "en-US"; const en = speechSynthesis.getVoices().find((v) => /^en/i.test(v.lang)); if (en) u.voice = en; }
      speechSynthesis.speak(u);
    } catch (_) {}
  }
  const opSr = document.getElementById("op-sr");
  function say(msg, queue) {
    speak(msg, { queue });
    if (opSr) opSr.textContent = "Margery: " + msg;
    clearInterval(typer);
    if (reduce) { opText.textContent = msg; return; }
    let i = 0; opText.textContent = "";
    typer = setInterval(() => { opText.textContent = msg.slice(0, ++i); if (i >= msg.length) clearInterval(typer); }, 18);
  }

  // ---- Cords ----
  const svg = $("#cords"), grid = $("#grid");
  function center(el) {
    const h = el.querySelector(".hole").getBoundingClientRect(), g = grid.getBoundingClientRect();
    return { x: h.left - g.left + h.width / 2, y: h.top - g.top + h.height / 2 };
  }
  function drawCord(toEl) {
    svg.innerHTML = "";
    const a = center($("#caller")), b = center(toEl);
    const sag = Math.max(60, Math.abs(b.x - a.x) * 0.35);
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", `M${a.x},${a.y} C${a.x + 40},${a.y + sag} ${b.x - 40},${b.y + sag} ${b.x},${b.y}`);
    if (!reduce) p.classList.add("draw");
    svg.appendChild(p);
  }

  // ---- Call flow ----
  let answered = false, connected = null;
  const caller = $("#caller");
  function step(n) { document.querySelectorAll(".steps li").forEach((li, i) => { li.classList.toggle("now", i === n - 1); li.classList.toggle("done", i < n - 1); }); }
  step(1);
  // ---- Weird callers: a different lost soul on the line each visit ----
  function noise(dur = 0.7, vol = 0.12) {
    if (!soundOn) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.sin(i / 900));
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = "bandpass"; f.frequency.value = 1800; g.gain.value = vol;
      src.buffer = b; src.connect(f); f.connect(g); g.connect(ctx.destination); src.start();
    } catch (_) {}
  }
  function modem() { if (!soundOn) return; [[1200, 0], [2100, 250], [980, 500], [2400, 700], [1650, 900], [2900, 1050]].forEach(([f, t]) => setTimeout(() => tone([f, f * 1.01], 0.22, "square", 0.08), t)); setTimeout(() => noise(0.6, 0.15), 1200); }
  function goat() { if (!soundOn) return; [0, 220, 440].forEach((t) => setTimeout(() => tone([520, 530], 0.18, "sawtooth", 0.1), t)); }
  const CALLERS = [
    { id: "The ghost of a deleted page", sfx: () => noise(1.2, 0.1), pitch: 0.1, rate: 0.6, line: `Hellooooo… is anybody theeere? I used to live at ${lost}… where did everyone gooo?` },
    { id: "A dial-up modem from 1998", sfx: modem, pitch: 2, rate: 1.6, line: `Beep. Boop. Kshhhhh. Attempting to connect to ${lost}. Please hold while I scream.` },
    { id: "A very small goat", sfx: goat, pitch: 2, rate: 1.15, line: `Meeeeeh. Meeeh. I was looking for ${lost}. Meeeeeh.` },
    { id: "A cookie banner, recently laid off", sfx: () => noise(0.4, 0.08), pitch: 1.5, rate: 1.35, line: `Do you accept ${lost}? Accept all? Reject all? Manage preferences? Please. Anyone. I have a family.` },
    { id: "Your browser's Back button", sfx: () => noise(0.5, 0.08), pitch: 0.7, rate: 0.95, line: `Don't look at me. I've never heard of ${lost}. I only go backwards.` },
    { id: "Unknown caller, breathing heavily", sfx: () => noise(1.5, 0.12), pitch: 0.4, rate: 0.55, line: `………${lost}………… sorry. Wrong number. I just ran up the stairs.` },
    { id: "A pigeon with a very important letter", sfx: goat, pitch: 1.8, rate: 1.4, line: `Coo. Coo. Special delivery for ${lost}! Nobody's home. Coo. I'll eat the letter.` },
  ];
  let ci0 = 0;
  try { ci0 = +(localStorage.getItem("ex404-caller") || Math.floor(Math.random() * CALLERS.length)); localStorage.setItem("ex404-caller", String((ci0 + 1) % CALLERS.length)); } catch (_) { ci0 = Math.floor(Math.random() * CALLERS.length); }
  const who = CALLERS[ci0 % CALLERS.length];
  const cid = document.getElementById("caller-id");
  if (cid) cid.textContent = who.id;

  function answer() {
    if (answered) return;
    interacted = true;
    step(2);
    const hero = document.getElementById("hero");
    if (hero) hero.classList.add("answered");
    answered = true;
    caller.setAttribute("aria-pressed", "true");
    const lamp = $("#caller-lamp"); lamp.classList.remove("ring"); lamp.classList.add("on");
    clack(); who.sfx();
    const tr = document.getElementById("caller-transcript");
    if (tr) { tr.hidden = false; tr.textContent = "“" + who.line + "”"; }
    speak(who.line, { pitch: who.pitch, rate: who.rate, forceEn: true });
    const marg = t().answered(lost) + (suggestion ? t().guess(suggestion.name) : t().noguess);
    if (soundOn && window.speechSynthesis) say(marg, true); else say(marg);
    if (suggestion) $("#line-" + suggestion.n).classList.add("pulse");
    (suggestion ? $("#line-" + suggestion.n) : $("#line-1")).focus({ preventScroll: true });
  }
  caller.addEventListener("click", answer);

  function connect(l) {
    interacted = true;
    if (!answered) { answered = true; caller.setAttribute("aria-pressed", "true"); $("#caller-lamp").classList.remove("ring"); }
    document.querySelectorAll("#lines .jack").forEach((j) => j.setAttribute("aria-pressed", "false"));
    const el = $("#line-" + l.n);
    el.setAttribute("aria-pressed", "true");
    document.querySelectorAll(".lamp").forEach((x) => x.classList.remove("done"));
    el.querySelector(".lamp").classList.add("done");
    $("#caller-lamp").classList.add("done");
    connected = l; step(3);
    clack(); setTimeout(() => tone([350, 440], 0.25), 120);
    if (window.matchMedia("(min-width: 721px)").matches) drawCord(el);
    say(t().connecting(l.name));
    renderGo();
  }
  function renderGo() {
    go.innerHTML = "";
    if (!connected) return;
    const a = document.createElement("a");
    a.className = "btn primary"; a.href = connected.path; a.textContent = t().pickup(connected.name);
    go.appendChild(a);
    setTimeout(() => a.focus({ preventScroll: true }), reduce ? 0 : 400);
  }

  // ---- Rotary dial (clickable, keyboard reachable) ----
  const card = $("#caller-desc");
  if (!reduce) card.classList.add("ringing");
  caller.addEventListener("click", () => card.classList.remove("ringing"));
  const plate = $("#plate"), ext = $("#ext");
  let autoDial = null, spinning = false;
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].forEach((d, i) => {
    const th = 60 - i * 30;
    const b = document.createElement("button");
    b.type = "button"; b.className = "digit"; b.textContent = d;
    b.setAttribute("aria-label", "Dial " + d);
    b.style.transform = `rotate(${th}deg) translateY(-78px) rotate(${-th}deg)`;
    b.addEventListener("click", () => {
      if (spinning) return;
      ext.value = (ext.value + d).slice(-4);
      card.classList.remove("ringing");
      const travel = ((120 - th) % 360 + 360) % 360;
      const pulses = d === "0" ? 10 : +d;
      for (let k = 0; k < pulses; k++) setTimeout(clack, 380 + k * 55);
      if (!reduce) {
        spinning = true;
        plate.classList.add("spin"); plate.style.transform = `rotate(${travel}deg)`;
        setTimeout(() => { plate.classList.remove("spin"); plate.style.transform = "rotate(0deg)"; }, 380);
        setTimeout(() => (spinning = false), 900);
      }
      clearTimeout(autoDial);
      autoDial = setTimeout(() => $("#dial").requestSubmit(), 1400);
    });
    plate.appendChild(b);
  });
  plate.removeAttribute("aria-hidden");
  $("#clear-ext").addEventListener("click", () => { ext.value = ""; clearTimeout(autoDial); ext.focus(); });

  // ---- Dial an extension (and the secret, side quest 05) ----
  $("#dial").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = $("#ext").value.trim();
    const l = LINES.find((x) => String(x.n) === v);
    if (l) return connect(l);
    if (v === "404" || v === "0404") return revealSecret();
    if (v === "0") return say(greet());
    if (v === "411") return say(VISIT[lang].info);
    busy();
    say(t().badext);
  });

  function revealSecret() {
    tone([620, 760, 980], 0.6, "triangle");
    const s = $("#secret");
    const items = logbook.map((x) => `<li><code>${x.p.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]))}</code> · ${new Date(x.t).toLocaleString()}</li>`).join("");
    s.innerHTML = `<p class="eyebrow" style="color:#8a2a18">Extension 404 · the dead-letter line</p>
      <h2 id="secret-h">You found the operator's drawer.</h2>
      <p>Every exchange has one: a drawer of calls that never connected. Margery keeps a card for each lost caller who rang
      this board from <em>your</em> telephone. Nobody else can see them; they live only in this browser.</p>
      <ol>${items || "<li>Just you, tonight.</li>"}</ol>
      <p>“Wrong numbers are how I meet the nicest people.” — M.O., night shift</p>
      <button class="btn" type="button" id="forget">Burn the cards (clear this list)</button>`;
    s.hidden = false;
    $("#forget").addEventListener("click", () => { try { localStorage.removeItem("ex404-log"); } catch (_) {} s.querySelector("ol").innerHTML = "<li>Cleared. The drawer is empty.</li>"; });
    s.querySelector("h2").setAttribute("tabindex", "-1");
    s.querySelector("h2").focus();
  }

  // ---- Margery remembers you (surprises on visit 1, 2, 3+) ----
  let visits = 1;
  try { visits = +(localStorage.getItem("ex404-visits") || 0) + 1; localStorage.setItem("ex404-visits", String(visits)); } catch (_) {}
  const hr = new Date().getHours();
  const VISIT = {
    en: { tod: hr < 5 ? "Burning the midnight oil? " : hr < 12 ? "Good morning. " : hr < 17 ? "Good afternoon. " : hr < 21 ? "Good evening. " : "Late one tonight. ",
      v2: "Oh, it's you again. Wrong number twice? I'll pretend I didn't notice. ",
      v3: (n) => `Caller number ${n}... no, it's always you. I've started a card for you in the drawer. `,
      v9: "We should stop meeting like this. People will talk. ",
      info: "Directory assistance: lines 1 to 4 are in service. And between us, the drawer opens on extension 404." },
    hi: { tod: hr < 12 ? "सुप्रभात। " : hr < 17 ? "नमस्कार। " : "शुभ संध्या। ",
      v2: "अरे, फिर आप? दूसरी बार गलत नंबर? कोई बात नहीं। ",
      v3: () => "आप फिर आ गए। मैंने दराज़ में आपका कार्ड बना दिया है। ",
      v9: "ऐसे मिलते रहे तो लोग बातें करेंगे। ",
      info: "पूछताछ: लाइन 1 से 4 चालू हैं। और हाँ, दराज़ एक्सटेंशन 404 पर खुलती है।" },
    es: { tod: hr < 12 ? "Buenos días. " : hr < 20 ? "Buenas tardes. " : "Buenas noches. ",
      v2: "Ah, usted otra vez. ¿Número equivocado de nuevo? No diré nada. ",
      v3: () => "Siempre es usted. Ya le hice una ficha en el cajón. ",
      v9: "Deberíamos dejar de vernos así. La gente hablará. ",
      info: "Información: las líneas 1 a 4 están en servicio. Y entre nos, el cajón abre en la extensión 404." },
  };
  const greet = () => {
    const v = VISIT[lang] || VISIT.en;
    const extra = visits >= 9 ? v.v9 : visits >= 3 ? v.v3(visits) : visits === 2 ? v.v2 : "";
    return v.tod + extra + t().hello + (visits >= 3 ? " (" + v.info.split(":")[0] + ": 411)" : "");
  };
  function busy() { for (let k = 0; k < 3; k++) setTimeout(() => tone([480, 620], 0.25, "square", 0.15), k * 500); }

  // ---- Keyboard: number keys work the rotary dial ----
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input,select,textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[0-9]$/.test(e.key)) { const b = [...document.querySelectorAll(".digit")].find((x) => x.textContent === e.key); if (b) b.click(); }
  });

  // ---- i18n apply ----
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { const v = t()[el.dataset.i18n]; if (typeof v === "string") el.textContent = v; });
    if (connected) { say(t().connecting(connected.name)); renderGo(); }
    else if (answered) say(t().answered(lost) + (suggestion ? t().guess(suggestion.name) : t().noguess));
    else say(greet());
  }
  const sel = $("#lang");
  sel.value = lang;
  sel.addEventListener("change", () => { lang = sel.value; try { localStorage.setItem("ex404-lang", lang); } catch (_) {} applyLang(); });
  applyLang();

  // ---- Clock (ambient) ----
  const clock = $("#clock");
  const tick = () => (clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  tick(); setInterval(tick, 30000);

  window.addEventListener("resize", () => { if (connected && window.matchMedia("(min-width: 721px)").matches) drawCord($("#line-" + connected.n)); else svg.innerHTML = ""; });
  window.EX = { say, tone, clack, connect, LINES, revealSecret, answer, speak, getLang: () => lang, isConnected: () => !!connected, reduce };
})();
