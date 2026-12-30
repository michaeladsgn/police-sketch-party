applyText();
const TURN_SECONDS = 180, FINAL_SECONDS = 5;

/* ============ Helpers ============ */
function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.classList.add("on");
  clearTimeout(toast.id); toast.id = setTimeout(() => el.classList.remove("on"), 3200);
}
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (k.includes("-")) el.setAttribute(k, v);
    else el[k] = v;
  }
  el.append(...kids);
  return el;
}
const rand = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;

/* ============ Photos are kept in this browser (IndexedDB) ============ */
const dbp = new Promise((res, rej) => {
  const r = indexedDB.open("police-sketch-party", 1);
  r.onupgradeneeded = () => {
    r.result.createObjectStore("deck", { keyPath: "id", autoIncrement: true });
    r.result.createObjectStore("gallery", { keyPath: "id", autoIncrement: true });
    r.result.createObjectStore("misc");
  };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
dbp.catch(() => toast(t("noStore")));
async function db(name, mode, fn) {
  const d = await dbp;
  return new Promise((res, rej) => {
    const tx = d.transaction(name, mode), req = fn(tx.objectStore(name));
    tx.oncomplete = () => res(req && req.result); tx.onerror = tx.onabort = () => rej(tx.error);
  });
}
/* Phone photos are 5–10 MB: shrink to 1600px so the deck stays fast */
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const g = c.getContext("2d"); g.fillStyle = "#fffaf0"; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.86));
    if (!blob) throw new Error("encode");
    return blob;
  } finally { URL.revokeObjectURL(url); }
}
/* Camera names like IMG_1234 are not character names */
const nameFor = (f) => { const n = fromFileName(f.name); return n.film || !/\d{3,}|^(img|image|photo|screenshot|download|unnamed)/i.test(n.name) ? n : { name: "", film: "" }; };
async function addFiles(name, files, extra) {
  for (const f of files) {
    let blob;
    try { blob = await shrink(f); } catch (e) { toast(t("badImg", { n: f.name })); continue; }
    try { await db(name, "readwrite", (s) => s.add({ blob, name: "", ...extra, ...(extra.film === undefined ? {} : nameFor(f)) })); } catch (e) { toast(t("noStore")); return; }
  }
}
const saveItem = (name, d) => { const { url, ...rest } = d; return db(name, "readwrite", (s) => s.put(rest)); };

/* ============ Tabs ============ */
const tabs = [...document.querySelectorAll('[role="tab"]')];
function openTab(id, focus) {
  const tab = document.getElementById("tab-" + id) || tabs[0];
  tabs.forEach((x) => {
    const on = x === tab;
    x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1;
    document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
  });
  try { history.replaceState(null, "", "#" + tab.id.slice(4)); } catch (e) { /* opened as a file */ }
  turn.onTab(tab.id.slice(4));
  if (focus) tab.focus();
}
tabs.forEach((x, i) => {
  x.addEventListener("click", () => openTab(x.id.slice(4)));
  x.addEventListener("keydown", (e) => {
    const n = { ArrowRight: i + 1, ArrowLeft: i - 1 + tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (n !== undefined) { e.preventDefault(); openTab(tabs[n % tabs.length].id.slice(4), true); }
  });
});

const full = $("#full");
if (!document.documentElement.requestFullscreen) full.hidden = true;
full.addEventListener("click", () => {
  const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  p.catch(() => {});
});

/* ============ Licence (Gumroad) ============ */
const isFull = CONFIG.edition === "full";
const unlocked = () => isFull || store.get("unlocked", false) === true;
$("#keyBox").hidden = !CONFIG.gumroadProductId;
$("#demoBar").hidden = isFull; // only the online demo has a website to go back to
if (CONFIG.gumroadUrl) $("#demoBuy").href = CONFIG.gumroadUrl; else $("#demoBuy").hidden = true;
if (CONFIG.gumroadUrl) $("#buy").href = CONFIG.gumroadUrl; else $("#buy").hidden = true;
$("#unlock").addEventListener("submit", async (e) => {
  e.preventDefault();
  const key = $("#key").value.trim(), msg = $("#keyMsg"), btn = $("#keyBtn");
  if (!key) { $("#key").focus(); return; }
  btn.disabled = true; msg.textContent = t("keyWait");
  try {
    const r = await fetch("https://api.gumroad.com/v2/licenses/verify", {
      method: "POST", body: new URLSearchParams({ product_id: CONFIG.gumroadProductId, license_key: key })
    });
    if (r.status >= 500) throw new Error("server");
    const j = await r.json(), p = j.purchase || {};
    if (j.success && !p.refunded && !p.chargebacked) { store.set("unlocked", true); msg.textContent = ""; toast(t("keyOk")); renderDeck(); }
    else msg.textContent = t("keyBad");
  } catch (err) { msg.textContent = t("keyNet"); }
  btn.disabled = false;
});

/* ============ Deck ============ */
let deck = [];
let used = store.get("used", []);
const ready = STARTERS.map((x) => { const i = LANG === "bg" ? 1 : 0; return { id: x.id, url: "characters/" + x.id + ".svg", name: x.name[i], film: "", notes: { no: x.no[i], yes: x.yes[i] } }; });
let useReady = store.get("starters", true);
const all = () => (useReady ? ready : []).concat(folder, deck);

/* "Character - Film.jpg" → name and film */
function fromFileName(file) {
  const parts = file.replace(/^.*\//, "").replace(/\.[^.]+$/, "").normalize("NFC").split(/\s+[-–—]\s+/);
  return { name: parts[0].trim(), film: parts.slice(1).join(" - ").trim() };
}
/* Characters from the my-characters folder: one per line in list.js, works without internet or a server */
let folder = [], example = null;
const missing = [];
for (const line of (typeof MY_CHARACTERS === "string" ? MY_CHARACTERS : "").split("\n")) {
  if (!line.trim() || line.trim().startsWith("#")) continue;
  let [file, ban = "", can = ""] = line.split("|").map((x) => x.trim());
  const isEx = /^(example|пример)\s*:/i.test(file); file = file.replace(/^(example|пример)\s*:\s*/i, "");
  const cut = (x) => x.split(";").map((y) => y.trim()).filter(Boolean);
  const d = { id: "f:" + file, url: "my-characters/" + encodeURIComponent(file), ...fromFileName(file), ban, can: cut(can), bans: cut(ban) };
  if (isEx) example = d; else folder.push(d);
  const probe = new Image();
  probe.onerror = () => { // a missing picture is skipped, the game goes on
    folder = folder.filter((x) => x !== d); if (example === d) example = null;
    missing.push(file); renderDeck();
  };
  probe.src = d.url;
}
if (!isFull) { folder = []; example = null; }
const pool = () => all().filter((d) => !used.includes(d.id));

async function loadDeck() {
  deck.forEach((d) => URL.revokeObjectURL(d.url));
  try { deck = await db("deck", "readonly", (s) => s.getAll()); } catch (e) { deck = []; }
  deck.forEach((d) => { d.url = URL.createObjectURL(d.blob); });
  renderDeck();
}
function renderInfo() {
  const unnamed = deck.filter((d) => !d.name).length;
  $("#deckInfo").textContent = t("deckCount", { n: deck.length + folder.length }) + (unnamed ? t("deckNoName", { n: unnamed }) : "") + (unlocked() ? "" : t("deckFree", { n: CONFIG.freePhotos })) + (isFull && missing.length ? " · " + t("missing", { n: missing.join(", ") }) : "");
  $("#left").textContent = !all().length ? t("emptyDeck") : pool().length ? t("left", { n: pool().length }) : t("allPlayed");
  $("#refill").hidden = !used.length || !all().length;
  $("#deckClear").hidden = !deck.length;
  $("#unlock").hidden = unlocked();
}
function renderDeck() {
  renderInfo();
  const tile = (tag) => (d) => h("figure", { class: "drawing" }, h("img", { src: d.url, alt: "" }), h("figcaption", {}, h("span", { textContent: d.name }), h("span", { class: "tagline-s", textContent: t(tag) })));
  const shown = [...(useReady ? ready.map(tile("ready")) : []), ...folder.map(tile("fromFolder"))];
  $("#deck").replaceChildren(...shown, ...deck.map((d, i) => h("figure", { class: "drawing" },
    h("img", { src: d.url, alt: d.name || "" }),
    h("input", { type: "text", class: "nm", value: d.name, placeholder: t("namePh"), "aria-label": t("namePh") + " " + (i + 1), autocomplete: "off",
      onchange: (e) => { d.name = e.target.value.trim(); saveItem("deck", d); renderInfo(); } }),
    h("input", { type: "text", value: d.film || "", placeholder: t("filmPh"), "aria-label": t("filmPh") + " " + (i + 1), autocomplete: "off",
      onchange: (e) => { d.film = e.target.value.trim(); saveItem("deck", d); } }),
    h("input", { type: "text", value: d.ban || "", placeholder: t("banPh"), "aria-label": t("banPh") + " " + (i + 1), autocomplete: "off",
      onchange: (e) => { d.ban = e.target.value.trim(); saveItem("deck", d); } }),
    h("figcaption", {}, h("button", { type: "button", class: "btn ghost small", textContent: t("del"), "aria-label": t("del") + " " + (d.name || i + 1),
      onclick: async () => { if (!confirm(t("delOne"))) return; await db("deck", "readwrite", (s) => s.delete(d.id)); await loadDeck(); ($("#deck").querySelectorAll("button")[Math.min(i, deck.length - 1)] || $("#deckFiles")).focus(); } }))
  )));
}
if (!("webkitdirectory" in document.createElement("input")) || matchMedia("(pointer: coarse)").matches) $("#folderBtn").hidden = true;
for (const id of ["#deckFiles", "#deckFolder"]) $(id).addEventListener("change", async (e) => {
  let files = [...e.target.files].filter((f) => /\.(jpe?g|png|webp|avif|gif|svg|heic)$/i.test(f.name) || f.type.startsWith("image/")); e.target.value = "";
  if (!unlocked()) {
    const room = Math.max(0, CONFIG.freePhotos - deck.length);
    if (files.length > room) { files = files.slice(0, room); toast(t("overLimit", { n: CONFIG.freePhotos })); }
  }
  await addFiles("deck", files, { ban: "", film: "" }); loadDeck();
});
$("#deckClear").addEventListener("click", async () => {
  if (!confirm(t("delAll"))) return;
  await db("deck", "readwrite", (s) => s.clear()); used = []; store.set("used", used); await loadDeck(); $("#deckFiles").focus();
});
$("#refill").addEventListener("click", () => { used = []; store.set("used", used); renderInfo(); $("#start").focus(); });

$("#starters").checked = useReady;
$("#startersL").textContent = t("starters", { n: STARTERS.length });
$("#starters").addEventListener("change", (e) => { useReady = e.target.checked; store.set("starters", useReady); renderDeck(); });

/* ============ Example: our animation, or a local video file, or TikTok's own player ============ */
(() => {
  const m = /^https:\/\/www\.tiktok\.com\/(@[\w.]+)\/video\/(\d+)/.exec(CONFIG.tiktokUrl || "");
  if (!CONFIG.exampleVideo && !m) { playDemo($(".clip-frame")); $("#clipBy").hidden = true; $("#clip").hidden = false; $("#p-rules").classList.add("with-clip"); return; }
  let el;
  if (CONFIG.exampleVideo) {
    el = h("video", { src: CONFIG.exampleVideo, muted: true, autoplay: true, loop: true, controls: true, "playsinline": "", "aria-label": t("vidH") });
    el.setAttribute("playsinline", "");
    el.addEventListener("error", () => { $("#clip").hidden = true; $("#p-rules").classList.remove("with-clip"); });
    new IntersectionObserver(([x]) => { if (x.isIntersecting) el.play().catch(() => {}); else el.pause(); }).observe(el); // pauses on the other tabs
  } else el = h("iframe", { src: "https://www.tiktok.com/player/v1/" + m[2] + "?autoplay=1&loop=1", title: t("vidH"), allow: "autoplay; fullscreen; encrypted-media" });
  $(".clip-frame").replaceChildren(el);
  const who = CONFIG.exampleVideo ? CONFIG.exampleCredit : m[1], by = $("#clipBy");
  by.hidden = !who; by.textContent = t("vidBy", { who });
  const link = CONFIG.exampleVideo ? CONFIG.exampleCreditUrl : m[0];
  if (/^https:\/\//.test(link)) by.href = link;
  $("#clip").hidden = false; $("#p-rules").classList.add("with-clip");
})();

/* ============ Sound ============ */
const sound = (() => {
  let ctx = null;
  const ensure = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); } catch (e) { ctx = null; } return ctx; };
  function tone(f, dur, when = 0, type = "square", vol = .25) {
    const c = ensure(); if (!c) return;
    const at = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .02); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    o.connect(g).connect(c.destination); o.start(at); o.stop(at + dur + .05);
  }
  return {
    unlock: ensure, tick: () => tone(660, .12, 0, "sine", .3),
    siren: () => [880, 660, 880, 660].forEach((f, i) => tone(f, .35, i * .38)),
    end: () => { tone(520, .25, 0, "sawtooth"); tone(390, .7, .28, "sawtooth"); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, i * .12, "triangle", .3))
  };
})();

/* ============ The turn ============ */
const turn = (() => {
  const stage = $("#stage"), digits = $("#digits"), label = $("#label"), photo = $("#photo"), btns = $("#btns");
  // example | main | final | done | guessed
  let shownPhase = null, phase = null, running = false, left = 0, endAt = 0, tid = 0, lastSec = null, cur = null, lock = null;
  const fmt = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  const list = (el, items) => el.replaceChildren(...items.map((x) => h("li", { textContent: x })));

  async function awake(on) { // keep the phone or TV from going to sleep
    try { if (on && !lock) lock = await navigator.wakeLock.request("screen"); else if (!on && lock) { await lock.release(); lock = null; } } catch (e) { lock = null; }
  }
  document.addEventListener("visibilitychange", () => { // a call or a locked phone doesn't eat the team's time
    if (document.hidden && running) { pause(); toast(t("awayPause")); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && phase === "example" && !stage.hidden) close(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && phase && !stage.hidden) { lock = null; awake(true); } });

  function showSuspect(d) {
    cur = d;
    if (d) {
      photo.replaceChildren(h("img", { src: d.url, alt: t("picAlt") }));
      list($("#notesNo"), d.notes ? d.notes.no : [...(d.bans || (d.ban ? [d.ban] : [])), ...t("no").split("|")]);
      list($("#notesYes"), d.notes ? d.notes.yes : d.can && d.can.length ? d.can : t("yes").split("|"));
    } else {
      photo.innerHTML = SUSPECT_PHOTO; photo.append(h("span", { class: "st-tag", textContent: t("example") }));
      list($("#notesNo"), t("exNo").split("|")); list($("#notesYes"), t("exYes").split("|"));
    }
  }
  function draw() {
    let p = pool(); if (!p.length) return false;
    const fresh = p.filter((d) => !/pinocchio/.test(d.id)); // everyone has seen him in the example, so he comes last
    if (fresh.length) p = fresh;
    const d = p[rand(p.length)]; used.push(d.id); store.set("used", used);
    showSuspect(d); renderInfo(); return true;
  }
  const reveal = () => photo.append(h("div", { class: "st-name", textContent: (cur.name || t("unnamed")) + (cur.film ? " · " + cur.film : "") }));

  const B = (key, cls, fn, vars) => h("button", { type: "button", class: "btn " + cls, textContent: t(key, vars), onclick: fn });
  function buttons() {
    let b;
    if (phase === "example") b = [B("close", "main red", close)];
    else if (phase === "done" || phase === "guessed") {
      const tm = board.current(), give = (n) => () => { board.award(n); close(); };
      b = tm ? [B("giveChar", "main red", give(2), { team: tm.name }), ...(phase === "done" ? [B("giveFilm", "", give(1))] : []), B("zero", "ghost", give(0))]
             : [B("close", "main red", close)];
    } else {
      b = [B("got", "main red", guessed)];
      b.push(running ? B("pause", "", pause) : B("resume", "", resume));
      if (phase === "main" && pool().length) b.push(B("another", "ghost", draw));
      b.push(B("foul", "ghost", () => { board.award(0); close(); }), B("stop", "ghost", close));
    }
    const was = [...btns.children].indexOf(document.activeElement), same = shownPhase === phase; shownPhase = phase;
    btns.replaceChildren(...b); (same && b[was] || b[0]).focus({ preventScroll: true });
  }
  function clock() {
    const s = Math.ceil(left / 1000);
    digits.classList.toggle("hot", phase !== "example" && (phase !== "main" || s <= 10));
    if (phase === "done") digits.textContent = t("end");
    else if (phase === "final") digits.textContent = Math.max(1, Math.min(FINAL_SECONDS, s));
    else if (phase !== "guessed") digits.textContent = fmt(s);
    const L = { example: "exLabel", done: "doneL", guessed: "gotL" }[phase] || (!running ? "paused" : phase === "final" ? "finalL" : "describing");
    if (label.textContent !== t(L)) label.textContent = t(L);
  }
  function loop() {
    left = Math.max(0, endAt - performance.now());
    const s = Math.ceil(left / 1000);
    if (s !== lastSec) { if (s > 0 && s <= 5) sound.tick(); lastSec = s; }
    if (left <= 0) {
      if (phase === "main") {
        sound.siren(); phase = "final"; left = FINAL_SECONDS * 1000 + 1500; endAt = performance.now() + left; lastSec = null; buttons();
      } else { sound.end(); phase = "done"; running = false; clearInterval(tid); reveal(); clock(); buttons(); return; }
    }
    clock();
  }
  function resume() { running = true; endAt = performance.now() + left; lastSec = Math.ceil(left / 1000); buttons(); clock(); clearInterval(tid); tid = setInterval(loop, 100); }
  function halt() { if (running) left = Math.max(0, endAt - performance.now()); running = false; clearInterval(tid); }
  function pause() { halt(); clock(); buttons(); }
  function guessed() { halt(); phase = "guessed"; reveal(); sound.win(); clock(); buttons(); }
  // The header and menu never change. The turn takes the place of the Start card in the Play tab.
  // Another tab pauses the turn, "Play" brings it back.
  const fit = () => { if (!stage.hidden) stage.style.setProperty("--top", Math.round(stage.getBoundingClientRect().top + scrollY) + "px"); };
  addEventListener("resize", fit);
  function show(on) {
    stage.hidden = !on; $("#ready").hidden = on;
    $("#tab-play").classList.toggle("waiting", !on && !!phase); awake(on);
    if (on) { fit(); if (innerHeight < 480) stage.scrollIntoView(); else scrollTo(0, 0); }
  }
  function open() { show(true); }
  function end() { halt(); try { sessionStorage.removeItem("psp.turn"); } catch (e) { /* private mode */ } phase = shownPhase = null; show(false); photo.replaceChildren(); }
  function close() { end(); $("#start").focus(); }

  return {
    start() {
      sound.unlock();
      if (!all().length) { toast(t("emptyDeck")); openTab("deck"); return; }
      if (!draw()) { toast(t("allPlayed")); return; }
      phase = "main"; left = TURN_SECONDS * 1000; open(); resume();
    },
    // Changing the language reloads the page: the turn comes back paused, with the same character and time
    save() { try { if (phase && phase !== "example") { halt(); sessionStorage.setItem("psp.turn", JSON.stringify({ phase, left, id: cur.id })); } } catch (e) { /* private mode */ } },
    restore() {
      let s = null; try { s = JSON.parse(sessionStorage.getItem("psp.turn")); sessionStorage.removeItem("psp.turn"); } catch (e) { /* private mode */ }
      const d = s && !phase && all().find((x) => x.id === s.id); if (!d) return;
      phase = s.phase; left = s.left; digits.textContent = fmt(Math.ceil(left / 1000)); showSuspect(d);
      if (phase === "done" || phase === "guessed") reveal();
      clock(); show(!$("#p-play").hidden); if (!stage.hidden) buttons();
    },
    onTab(id) {
      if (!phase) return;
      if (id === "play") { $("#toast").classList.remove("on"); show(true); clock(); buttons(); }
      else if (phase === "example") end();
      else if (!stage.hidden) { halt(); show(false); toast(t("turnWaits")); }
    },
    example() { phase = "example"; left = TURN_SECONDS * 1000; showSuspect(example); open(); clock(); buttons();
      if (example) { photo.append(h("span", { class: "st-tag", textContent: t("example") })); reveal(); } else photo.append(h("div", { class: "st-name", textContent: t("exName") })); }
  };
})();
$("#start").addEventListener("click", turn.start);
$("#example").addEventListener("click", turn.example);
addEventListener("pagehide", turn.save);

/* ============ Scoreboard ============ */
const board = (() => {
  let st = store.get("board", { teams: [], turn: 0 });
  const save = () => { store.set("board", st); render(); };
  function render() {
    if (st.turn >= st.teams.length) st.turn = 0;
    const now = st.teams[st.turn];
    $("#whoseTurn").textContent = now ? t("whose", { team: now.name }) : t("readyQ");
    const ctl = () => [...$("#teams").querySelectorAll("button, input")], had = ctl().indexOf(document.activeElement);
    $("#teams").replaceChildren(...(st.teams.length ? st.teams.map((tm, i) => {
      const pt = (d, txt, cls) => h("button", { type: "button", class: "btn small " + cls, textContent: txt, "aria-label": txt + " " + tm.name, onclick: () => { tm.score += d; save(); } });
      return h("li", { class: "team" + (i === st.turn ? " current" : ""), "aria-current": String(i === st.turn) },
        h("span", { class: "pos", textContent: i === st.turn ? "▶" : i + 1 }),
        h("input", { type: "text", value: tm.name, "aria-label": t("teamName"), onchange: (e) => { tm.name = e.target.value.trim() || t("team", { n: i + 1 }); save(); } }),
        h("span", { class: "score", textContent: tm.score }),
        h("span", { class: "row" }, pt(2, "+2", "red"), pt(1, "+1", ""), pt(-1, "−1", "ghost"),
          h("button", { type: "button", class: "btn small ghost", textContent: "▶", "aria-label": t("setTurn", { team: tm.name }), onclick: () => { st.turn = i; save(); } }),
          h("button", { type: "button", class: "btn small ghost", textContent: "✕", "aria-label": t("remove") + " " + tm.name,
            onclick: () => { if (!confirm(t("removeQ", { team: tm.name }))) return; st.teams.splice(i, 1); if (st.turn > i) st.turn--; save(); } })));
    }) : [h("li", { class: "empty", textContent: t("noBoard") })]));
    if (had >= 0) { const c = ctl(); (c[had] || c.at(-1) || $("#newTeam")).focus(); }
    const sorted = [...st.teams].sort((a, b) => b.score - a.score);
    $("#ranking").replaceChildren(...sorted.map((x) => h("li", { textContent: x.name + ": " + t("pts", { n: x.score }) })));
  }
  const next = () => { if (st.teams.length) st.turn = (st.turn + 1) % st.teams.length; };
  $("#addTeam").addEventListener("submit", (e) => {
    e.preventDefault(); const inp = $("#newTeam"), name = inp.value.trim();
    if (name) { st.teams.push({ name, score: 0 }); inp.value = ""; save(); } inp.focus();
  });
  $("#nextTurn").addEventListener("click", () => { next(); save(); });
  $("#newGame").addEventListener("click", () => { if (!confirm(t("newQ"))) return; st.teams.forEach((x) => { x.score = 0; }); st.turn = 0; save(); });
  render();
  return {
    current: () => st.teams[st.turn] || null,
    award(n) { if (!st.teams.length) return; st.teams[st.turn].score += n; next(); save(); },
    set(names) { st = { teams: names.map((name) => ({ name, score: 0 })), turn: 0 }; save(); },
    any: () => st.teams.length > 0
  };
})();

/* ============ Making teams ============ */
(() => {
  const ta = $("#names"), out = $("#pairs"), go = $("#toBoard");
  let groups = [];
  const say = (k) => out.replaceChildren(h("li", { class: "empty", textContent: t(k), style: "list-style:none" }));
  const title = (g) => g.length === 3 ? g[0] + ", " + g[1] + t("and") + g[2] : g.join(t("and"));
  ta.value = store.get("names", ""); ta.addEventListener("input", () => store.set("names", ta.value)); say("noTeams");
  $("#shuffle").addEventListener("click", () => {
    const n = ta.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    groups = []; go.disabled = n.length < 2;
    if (n.length < 2) { say("need2"); return; }
    for (let i = n.length - 1; i > 0; i--) { const j = rand(i + 1); [n[i], n[j]] = [n[j], n[i]]; }
    for (let i = 0; i < n.length; i += 2) groups.push(n.slice(i, i + 2));
    if (groups.length > 1 && groups.at(-1).length === 1) groups.at(-2).push(groups.pop()[0]);
    out.replaceChildren(...groups.map((g) => h("li", { textContent: title(g) })));
  });
  go.addEventListener("click", () => {
    if (board.any() && !confirm(t("replaceQ"))) return;
    board.set(groups.map(title)); openTab("play");
  });
})();

/* ============ Gallery, votes, slideshow ============ */
let gal = [];
async function loadGallery() {
  gal.forEach((d) => URL.revokeObjectURL(d.url));
  try { gal = await db("gallery", "readonly", (s) => s.getAll()); } catch (e) { gal = []; }
  gal.forEach((d) => { d.url = URL.createObjectURL(d.blob); });
  renderGallery();
}
const galTitle = (d) => "№" + (gal.indexOf(d) + 1) + (d.name ? " " + d.name : "");
function galInfo() {
  const top = Math.max(0, ...gal.map((d) => d.votes));
  $("#galInfo").textContent = !gal.length ? t("galEmpty") : top ? t("galLead", { n: gal.filter((d) => d.votes === top).map(galTitle).join(", ") }) : "";
  $("#slideshow").disabled = !gal.length; $("#galClear").hidden = !gal.length;
}
function renderGallery() {
  galInfo();
  $("#gallery").replaceChildren(...gal.map((d, i) => {
    const count = h("b", { textContent: d.votes, "aria-live": "polite" });
    const vote = (k) => { d.votes = Math.max(0, d.votes + k); count.textContent = d.votes; saveItem("gallery", d); galInfo(); };
    const n = i + 1;
    return h("figure", { class: "drawing" }, h("span", { class: "num", textContent: n }),
      h("button", { type: "button", class: "pic", "aria-label": t("drawing", { n }), onclick: () => slide(i) }, h("img", { src: d.url, alt: "" })),
      h("input", { type: "text", class: "nm", value: d.name, placeholder: t("whoPh"), "aria-label": t("whoPh") + " " + n, autocomplete: "off", onchange: (e) => { d.name = e.target.value.trim(); saveItem("gallery", d); galInfo(); } }),
      h("figcaption", {},
        h("span", { class: "votes", role: "group", "aria-label": t("votesL", { n }) },
          h("button", { type: "button", class: "btn small ghost", textContent: "−", "aria-label": "−1", onclick: () => vote(-1) }), count,
          h("button", { type: "button", class: "btn small red", textContent: "+", "aria-label": "+1", onclick: () => vote(1) })),
        h("button", { type: "button", class: "btn ghost small", textContent: "✕", "aria-label": t("del") + " " + t("drawing", { n }),
          onclick: async () => { if (!confirm(t("delOne"))) return; await db("gallery", "readwrite", (s) => s.delete(d.id)); await loadGallery(); ($("#gallery").querySelectorAll(".pic")[Math.min(i, gal.length - 1)] || $("#galFiles")).focus(); } })));
  }));
}
$("#galFiles").addEventListener("change", async (e) => {
  const files = [...e.target.files].sort((a, b) => a.lastModified - b.lastModified); e.target.value = "";
  await addFiles("gallery", files, { votes: 0 }); loadGallery();
});
$("#galClear").addEventListener("click", async () => { if (!confirm(t("delAll"))) return; await db("gallery", "readwrite", (s) => s.clear()); await loadGallery(); $("#galFiles").focus(); });

const show = $("#show");
let at = 0, opener = null;
function slide(i) {
  if (!gal.length) return;
  at = (i + gal.length) % gal.length; const d = gal[at];
  $("img", show).src = d.url; $("img", show).alt = d.name || t("drawing", { n: at + 1 }); $(".num", show).textContent = at + 1;
  $(".cap", show).replaceChildren(d.name || "", h("small", { textContent: t("of", { n: at + 1, m: gal.length }) }));
  if (show.hidden) { opener = document.activeElement; show.hidden = false; $(".app").inert = true; document.body.style.overflow = "hidden"; $(".next", show).focus(); }
}
function closeShow() { show.hidden = true; $(".app").inert = false; document.body.style.overflow = ""; (opener && opener.isConnected ? opener : $("#slideshow")).focus(); }
$("#slideshow").addEventListener("click", () => slide(0));
$(".prev", show).addEventListener("click", () => slide(at - 1));
$(".next", show).addEventListener("click", () => slide(at + 1));
$("#showClose").addEventListener("click", closeShow);
document.addEventListener("keydown", (e) => {
  if (show.hidden) return;
  if (e.key === "Escape") closeShow();
  if (e.key === "ArrowRight") slide(at + 1);
  if (e.key === "ArrowLeft") slide(at - 1);
});
let sx = null; // swipe on phones
show.addEventListener("touchstart", (e) => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
show.addEventListener("touchend", (e) => { if (sx === null) return; const d = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(d) > 50) slide(at + (d < 0 ? 1 : -1)); });

/* ============ Poll QR code: from a link or an uploaded picture ============ */
let qrUrl = null;
async function renderQr() {
  const box = $("#qr"), link = store.get("poll", "");
  let blob = null; try { blob = await db("misc", "readonly", (s) => s.get("qr")); } catch (e) { /* no storage */ }
  if (qrUrl) { URL.revokeObjectURL(qrUrl); qrUrl = null; }
  $("#poll").value = link; $("#qrRemove").hidden = !blob && !link; box.hidden = true;
  if (blob) { qrUrl = URL.createObjectURL(blob); box.replaceChildren(h("img", { src: qrUrl, alt: t("qrAlt") })); box.hidden = false; }
  else if (link) { try { box.innerHTML = qrSvg(link); box.hidden = false; } catch (e) { toast(t("qrLong")); } }
}
$("#pollForm").addEventListener("submit", async (e) => {
  e.preventDefault(); let u = $("#poll").value.trim();
  if (u && !/^https?:\/\//i.test(u)) u = "https://" + u;
  store.set("poll", u); await db("misc", "readwrite", (s) => s.delete("qr")).catch(() => {}); renderQr();
});
$("#qrFile").addEventListener("change", async (e) => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { const b = await shrink(f); await db("misc", "readwrite", (s) => s.put(b, "qr")); } catch (err) { toast(t("badImg", { n: f.name })); }
  renderQr();
});
$("#qrRemove").addEventListener("click", async () => { store.set("poll", ""); await db("misc", "readwrite", (s) => s.delete("qr")).catch(() => {}); renderQr(); });

openTab(location.hash.slice(1) || "rules");
loadDeck().then(turn.restore); loadGallery(); renderQr();
