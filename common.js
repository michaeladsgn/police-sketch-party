/* Shared by the landing page and the game: language switch, helpers, the example suspect. */
const $ = (s, el = document) => el.querySelector(s);

const store = {
  get(k, d) { try { const v = localStorage.getItem("psp." + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("psp." + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
};

const LANG = (() => {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "bg" || q === "en") { store.set("lang", q); return q; }
  const s = store.get("lang", null);
  if (s === "bg" || s === "en") return s;
  return (navigator.language || "").toLowerCase().startsWith("bg") ? "bg" : "en";
})();

/* TEXT = { key: [english, bulgarian] }, defined by each page before applyText() */
function t(key, vars = {}) {
  const e = TEXT[key];
  if (!e) return key;
  return e[LANG === "bg" ? 1 : 0].replace(/\{(\w+)\}/g, (_, k) => vars[k]);
}

function applyText() {
  document.documentElement.lang = LANG;
  document.title = t("title");
  document.querySelectorAll("[data-t]").forEach((el) => { el.innerHTML = t(el.dataset.t, { price: CONFIG.price, free: CONFIG.freePhotos }); });
  document.querySelectorAll("[data-ph]").forEach((el) => { el.placeholder = t(el.dataset.ph); });
  document.querySelectorAll("[data-al]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.al)); });
  document.querySelectorAll(".lang button").forEach((b) => {
    b.setAttribute("aria-pressed", b.dataset.lang === LANG);
    b.addEventListener("click", () => {
      if (b.dataset.lang === LANG) return;
      store.set("lang", b.dataset.lang);
      const u = new URL(location.href); u.searchParams.delete("lang"); // hash (open tab) is kept
      try { history.replaceState(null, "", u); } catch (e) { /* opened as a file */ } location.reload();
    });
  });
}

/* The example: our own drawing of Pinocchio, from the 1883 book (same as characters/pinocchio.svg) */
const SUSPECT_PHOTO = `<svg viewBox="0 0 400 440" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet"><rect width="400" height="440" fill="#c9d8b6"/><path d="M0 70h400M0 150h400M0 230h400M0 310h400" stroke="#b4c69f" stroke-width="3"/><path d="M84 440C88 390 120 366 180 366C240 366 272 390 276 440z" fill="#e8e1c8" stroke="#1b1612" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M112 420l12 0M150 404l12 0M196 412l12 0M236 424l12 0M168 432l12 0" fill="none" stroke="#c2402f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M160 312h40v50h-40z" fill="#c98f4e" stroke="#1b1612" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M162 336h36" fill="none" stroke="#1b1612" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M92 372l22-26l22 22l22-26l22 24l22-24l22 26l22-22l22 26C240 398 120 398 92 372z" fill="#fffaf0" stroke="#1b1612" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="76" cy="214" r="21" fill="#d9a463" stroke="#1b1612" stroke-width="6"/><circle cx="76" cy="214" r="5" fill="#1b1612"/><circle cx="284" cy="178" r="15" fill="#d9a463" stroke="#1b1612" stroke-width="6"/><path d="M180 104C248 104 284 148 284 214C284 282 244 326 180 326C116 326 76 282 76 214C76 148 112 104 180 104z" fill="#e6b676" stroke="#1b1612" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M100 176C118 164 128 172 144 162M232 300C244 296 250 288 262 284" fill="none" stroke="#b9834a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M82 178C80 150 86 130 96 118L250 104C240 124 222 122 214 112C206 134 186 134 178 116C168 142 148 140 142 122C132 150 116 150 112 134C106 156 98 170 82 178z" fill="#5b3418" stroke="#1b1612" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M88 128C120 98 216 86 264 112L122 16C104 40 92 84 88 128z" fill="#efe3bd" stroke="#1b1612" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M84 130C124 98 220 88 268 114" fill="none" stroke="#1b1612" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M116 60l16 8M150 74l14 6M190 82l14 4M112 94l14 4" fill="none" stroke="#c9b67e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="136" cy="194" r="25" fill="#fffaf0" stroke="#1b1612" stroke-width="6"/><circle cx="216" cy="190" r="25" fill="#fffaf0" stroke="#1b1612" stroke-width="6"/><circle cx="143" cy="197" r="9" fill="#1b1612"/><circle cx="223" cy="193" r="9" fill="#1b1612"/><path d="M108 158C118 148 136 146 148 152M198 148C210 142 228 144 238 154" fill="none" stroke="#1b1612" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M176 212L366 188C382 188 384 212 368 214L180 244C160 244 158 214 176 212z" fill="#d9a463" stroke="#1b1612" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M226 220l6 14M276 214l6 14M322 207l5 13" fill="none" stroke="#a87236" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 262C146 282 206 282 232 258" fill="none" stroke="#1b1612" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M140 272L144 324M218 268L214 322" fill="none" stroke="#1b1612" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="106" cy="244" r="13" fill="#dc8f62"/><circle cx="256" cy="262" r="13" fill="#dc8f62"/></svg>`;

/* Marker sketch: face, hat, brim, hair, eyes, pupils, brows, smile, jaw, nose, ears, collar, shoulders */
const SUSPECT_SKETCH = [
 "M180 105C246 100 289 150 284 217C282 287 240 330 178 327C112 328 72 280 77 212C78 150 116 109 188 103",
 "M84 130C92 82 104 42 124 15L268 112",
 "M78 135C126 98 218 84 272 117M84 127C128 105 214 95 266 121",
 "M94 134C90 150 84 164 83 181C100 170 108 156 112 136C118 151 134 150 142 124C148 141 170 140 178 118C188 137 206 134 214 112C222 123 240 122 248 107",
 "M136 166a26 25 0 1 0 6 1",
 "M214 156a25 24 0 1 0 6 1",
 "M142 192a7 7 0 1 0 1 0M220 180a7 7 0 1 0 1 0",
 "M106 156C116 146 134 142 148 150M198 138C210 132 228 134 240 144",
 "M124 262C146 284 206 284 234 257",
 "M140 273L145 323M219 270L214 324",
 "M178 212L364 187C384 188 386 212 368 215L180 245C158 243 156 214 184 211",
 "M80 196C56 190 50 214 56 226C62 238 74 236 80 232M282 164C298 160 304 176 298 188C294 194 288 194 284 192",
 "M160 328L159 352M201 326L202 350M90 374L114 345L137 368L159 343L181 367L203 343L225 368L247 346L270 373C238 399 122 398 92 374",
 "M96 392C86 406 82 420 80 438M264 390C274 404 278 420 280 437"
];
