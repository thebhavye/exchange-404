/* Exchange 404: things to find (achievements) + the Australia transfer. */
(() => {
  "use strict";
  const EX = window.EX; if (!EX) return;
  const $ = (s) => document.querySelector(s);
  const Q = [
    ["answer", "📞 Answer the call"],
    ["connect", "🔌 Patch a cord into a line"],
    ["talk", "💬 Talk to Margery"],
    ["eaves", "🎧 Eavesdrop on line 9"],
    ["hold", "🎵 Get put on hold"],
    ["lang", "🌍 Hear her in another language"],
    ["info", "☎️ Call directory assistance (dial 411)"],
    ["idle", "😤 Make Margery impatient (just wait…)"],
    ["aus", "🦘 Get transferred to Australia (hint: +61)"],
    ["note", "📌 Pin a note for the next lost caller"],
    ["secret", "🗄️ Find Margery's secret drawer (hint: what number is this page?)"],
  ];
  let got = {};
  try { got = JSON.parse(localStorage.getItem("ex404-quests") || "{}"); } catch (_) {}
  const list = $("#q-list"), count = $("#q-count"), toast = $("#toast");
  function render() {
    list.innerHTML = Q.map(([id, label]) => `<li class="${got[id] ? "got" : ""}"><span aria-hidden="true">${got[id] ? "✅" : "⬜"}</span> ${label}<span class="vh">${got[id] ? " (found)" : " (not found yet)"}</span></li>`).join("");
    const n = Object.keys(got).filter((k) => Q.some((q) => q[0] === k)).length;
    count.textContent = n + "/" + Q.length;
    if (n === Q.length) count.textContent += " · 🏆 Honorary operator!";
  }
  let toastT = null;
  function unlock(id) {
    if (got[id]) return;
    got[id] = 1;
    try { localStorage.setItem("ex404-quests", JSON.stringify(got)); } catch (_) {}
    render();
    const label = (Q.find((q) => q[0] === id) || [, id])[1];
    toast.textContent = "🏆 Found: " + label.replace(/\s*\(.*\)$/, "");
    toast.classList.add("show");
    EX.tone([784, 1047], 0.25, "triangle", 0.15);
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("show"), 2600);
    if (Object.keys(got).length === Q.length) setTimeout(() => EX.say("Well I never. You found everything. Pull up a chair, dear. You're an honorary operator now."), 1200);
  }
  render();

  // Watchers (DOM-based, so the core switchboard code stays independent)
  const watch = (el, fn) => el && new MutationObserver(fn).observe(el, { attributes: true, childList: true, subtree: false });
  watch($("#caller"), () => $("#caller").getAttribute("aria-pressed") === "true" && unlock("answer"));
  watch($("#go"), () => $("#go").children.length && unlock("connect"));
  watch($("#secret"), () => !$("#secret").hidden && unlock("secret"));
  $("#eavesdrop").addEventListener("click", () => unlock("eaves"));
  $("#hold").addEventListener("click", () => unlock("hold"));
  $("#say-form").addEventListener("submit", () => unlock("talk"));
  $("#mic").addEventListener("click", () => unlock("talk"));
  $("#lang").addEventListener("change", (e) => e.target.value !== "en" && unlock("lang"));
  // idle: Margery's idle lines mention breathing / nails / novel
  watch($("#op-text"), () => { if (/breathing|nails|novel|respirando|सांस/i.test($("#op-text").textContent)) unlock("idle"); });
  new MutationObserver(() => { if (/breathing|file my nails/i.test($("#op-text").textContent)) unlock("idle"); }).observe($("#op-text"), { childList: true, characterData: true, subtree: true });

  // ---- Corkboard of the lost (guestbook, stored on this device) ----
  const SEED = [
    { t: "Was looking for /pricing. Found Margery instead. Better deal honestly.", w: "a caller from 1987" },
    { t: "If you hear the goat, don't answer. Actually do. It's very polite.", w: "line 9 regular" },
    { t: "Dial 61. Trust me. Bring snacks.", w: "upside-down Dave" },
  ];
  let notes = [];
  try { notes = JSON.parse(localStorage.getItem("ex404-notes") || "[]"); } catch (_) {}
  const esc = (s) => s.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
  const COLORS = ["#fff1a8", "#ffd1dc", "#c9f2d6", "#cfe3ff"];
  function renderNotes() {
    $("#notes").innerHTML = SEED.concat(notes).slice(-9).map((n, i) =>
      `<li style="--c:${COLORS[i % 4]};--r:${((i * 37) % 7) - 3}deg"><p>${esc(n.t)}</p><span>— ${esc(n.w)}</span></li>`).join("");
  }
  renderNotes();
  const BAD = /fuck|shit|bitch|cunt|nigg|fag|rape|kill yourself|kys/i;
  $("#cork-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const i = $("#note"), v = i.value.trim().slice(0, 120);
    if (!v) { i.focus(); return; }
    if (BAD.test(v)) { EX.say("Language, dear! This is a family switchboard. Try something kinder."); return; }
    notes.push({ t: v, w: "a lost caller, " + new Date().toLocaleDateString() });
    notes = notes.slice(-6);
    try { localStorage.setItem("ex404-notes", JSON.stringify(notes)); } catch (_) {}
    i.value = ""; renderNotes(); unlock("note");
    EX.say("Pinned! The next poor soul who wanders in will read that. Very thoughtful of you.");
  });

  // ---- Helpful escapes: Back (only if there is history) + site search ----
  const back = $("#go-back");
  const cameFromHere = document.referrer && new URL(document.referrer).origin === location.origin;
  if (history.length > 1 || cameFromHere) { back.hidden = false; back.addEventListener("click", () => history.back()); }
  $("#esc-search").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = $("#q").value.trim().toLowerCase();
    const hit = EX.LINES.find((l) => l.keys.some((k) => v.includes(k) || (k.length > 3 && k.includes(v) && v.length > 2)));
    if (hit) { EX.answer(); EX.connect(hit); document.querySelector("#go").scrollIntoView({ block: "center" }); }
    else EX.say("Nothing on this exchange matches “" + v + "”, dear. Our lines are Home, About, Directory and the Operator's log.");
  });

  // ---- The tab misses you ----
  const realTitle = document.title;
  const AWAY = ["📞 Margery is still holding…", "📞 Hello? Caller?", "📞 Your call is important to us", "🦘 G'day from line 61"];
  let ai = 0, awayT = null;
  document.addEventListener("visibilitychange", () => {
    clearInterval(awayT);
    if (document.hidden) { document.title = AWAY[0]; awayT = setInterval(() => (document.title = AWAY[++ai % AWAY.length]), 3000); }
    else { document.title = realTitle; if (ai > 0) EX.say("Oh, you're back! I kept the line warm for you."); ai = 0; }
  });

  // Dial intercepts: 411 and 61 (runs before the main dial handler)
  const dial = $("#dial");
  dial.addEventListener("submit", (e) => {
    const v = $("#ext").value.trim();
    if (v === "411") unlock("info");
    if (v === "61" || v === "0061") {
      e.preventDefault(); e.stopImmediatePropagation();
      $("#ext").value = "";
      const b = document.querySelector(".board");
      const down = b.classList.toggle("aus");
      EX.tone([330, 262, 196], 0.6, "triangle", 0.2);
      EX.say(down
        ? "G'day! You've been transferred to the Exchange 404 Sydney office. Everything's upside down here, mate. Dial 61 again to come back up."
        : "Welcome back to the right way up. Mind the blood rushing to your head, dear.");
      unlock("aus");
    }
  }, true);
})();
