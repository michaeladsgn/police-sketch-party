/* Animated example of one turn. Our own drawings, no video file, no internet. */
function playDemo(box) {
  // [from second, text key, who speaks, sketch strokes drawn in this step]
  const STEPS = [
    [0, "demo0", "", []], [3, "demo1", "w", [0, 11]], [6.4, "demo2", "w", [3, 1, 2]], [10, "demo3", "w", [4, 5, 6, 7]],
    [13.4, "demo4", "w", [8, 9, 12, 13]], [17.2, "demo5", "w", [10]], [20.4, "demo6", "a", []], [22.8, "demo7", "end", []]
  ];
  const END = 26.5, I = 'stroke="#1b1612" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
  const TV = SUSPECT_PHOTO.replace("<svg ", '<svg x="98" y="34" width="164" height="150" ').replace("xMidYMid meet", "xMidYMin slice");
  box.classList.add("demo"); box.setAttribute("role", "group"); box.setAttribute("aria-label", t("demoL"));
  box.innerHTML = `
  <svg viewBox="0 0 360 640" aria-hidden="true">
    <rect width="360" height="640" fill="#b9cbd3"/><rect y="520" width="360" height="120" fill="#a9764a"/><path d="M0 520h360" ${I}/>
    <path d="M0 500h360" stroke="#9fb4bd" stroke-width="4"/>
    <rect x="86" y="22" width="188" height="174" fill="#1b1612"/>${TV}<path d="M150 196v14h60v-14" fill="#1b1612" ${I}/>
    <g transform="translate(282 30)"><rect width="66" height="34" fill="#f4ead2" ${I}/><text id="demoClock" x="33" y="25" text-anchor="middle" font-family="Oswald, Arial Narrow, sans-serif" font-weight="700" font-size="22" fill="#1b1612">3:00</text></g>

    <!-- witness: stands, looks at the screen -->
    <g id="demoW">
      <path d="M14 640V486c0-34 22-50 52-50s52 16 52 50v154z" fill="#d4a52f" ${I}/><path d="M36 640v-120M96 640v-120" fill="none" ${I}/>
      <path d="M56 414h22v28c-6 8-16 8-22 0z" fill="#9a6240" ${I}/>
      <path d="M26 372c-8-44 18-62 42-62s48 20 40 62c-2 14-2 30 4 44H22c6-14 6-30 4-44z" fill="#2c1d18" ${I}/>
      <path d="M68 326c24 0 34 18 34 42 0 28-14 50-34 50s-34-22-34-50c0-24 10-42 34-42z" fill="#b47a52" ${I}/>
      <path d="M34 362c4-24 20-30 36-30 14 0 28 6 32 30-12-2-26-6-32-16-8 10-22 16-36 16z" fill="#2c1d18"/>
      <circle cx="60" cy="370" r="4" fill="#1b1612"/><circle cx="88" cy="370" r="4" fill="#1b1612"/><path d="M53 360c4-4 9-4 13-1M81 359c4-3 9-3 13 1M76 374l5 11h-7" fill="none" stroke="#1b1612" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path id="demoWM" fill="#6b2338" stroke="#1b1612" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <!-- artist: back to the screen, draws -->
    <g id="demoA">
      <path d="M138 640c0-150 28-196 100-196s100 46 100 196z" fill="#4f8a72" ${I}/>
      <path d="M226 420h26v30c-8 8-18 8-26 0z" fill="#e0a884" ${I}/>
      <path d="M239 324c30 0 40 22 40 48 0 32-18 56-40 56s-40-24-40-56c0-26 10-48 40-48z" fill="#f3c4a0" ${I}/>
      <path d="M196 372c-10-40 14-62 44-62 32 0 52 24 42 62-4-12-8-20-14-26-18 6-42 4-54-6-10 8-14 18-18 32z" fill="#b5512c" ${I}/>
      <circle cx="222" cy="382" r="13" fill="none" stroke="#1b1612" stroke-width="3.5"/><circle cx="256" cy="382" r="13" fill="none" stroke="#1b1612" stroke-width="3.5"/><path d="M235 380h8" stroke="#1b1612" stroke-width="3.5"/>
      <g id="demoAE"><circle cx="222" cy="386" r="3.6" fill="#1b1612"/><circle cx="256" cy="386" r="3.6" fill="#1b1612"/></g>
      <path id="demoAM" fill="#6b2338" stroke="#1b1612" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <g transform="rotate(-2 238 534)">
      <rect x="140" y="436" width="196" height="196" fill="#fffdf6" ${I}/><rect x="212" y="426" width="52" height="18" fill="#8b8f92" ${I}/>
      <g transform="translate(152 446) scale(.425)" fill="none" stroke="#1b1612" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
        ${SUSPECT_SKETCH.map((d) => `<path class="dk" pathLength="1" stroke-dasharray="1" d="${d}"/>`).join("")}
        <g id="demoPen"><path d="M60-60C190-40 420 160 760 620" stroke-width="78" stroke="#1b1612"/><path d="M60-60C190-40 420 160 760 620" stroke-width="62" stroke="#4f8a72"/><path d="M0 0l12-32 24 11z" fill="#1b1612"/><path d="M12-32L66-150l30 14-60 115z" fill="#d4242c"/><path d="M34-62c-10-34 20-58 52-48 34 10 52 40 40 66-14 28-78 22-92-18z" fill="#f3c4a0"/><path d="M40-70c14-4 30 0 40 10M44-50c12-4 24 0 32 8"/></g>
      </g>
    </g>
  </svg>
  <p class="demo-say" aria-live="off"></p>
  <button type="button" class="demo-btn"></button>`;

  const q = (s) => box.querySelector(s), strokes = [...box.querySelectorAll(".dk")], len = strokes.map((p) => p.getTotalLength());
  const say = q(".demo-say"), btn = q(".demo-btn"), pen = q("#demoPen");
  let at = 0, last = 0, raf = 0, wanted = !matchMedia("(prefers-reduced-motion: reduce)").matches, seen = false, shown = -1;

  function frame(s) {
    let k = STEPS.length - 1; while (STEPS[k][0] > s) k--;
    const [from, key, who, own] = STEPS[k], to = k + 1 < STEPS.length ? STEPS[k + 1][0] : END;
    if (k !== shown) { shown = k; say.textContent = t(key); say.className = "demo-say " + (who ? "by-" + who : "by-none"); }
    const done = new Set(STEPS.slice(0, k).flatMap((x) => x[3])), total = own.reduce((n, i) => n + len[i], 0);
    let drawn = Math.max(0, Math.min(1, (s - from - .7) / (to - from - 1.1))) * total, tip = null;
    strokes.forEach((p, i) => { p.style.opacity = done.has(i) ? 1 : 0; p.style.strokeDashoffset = 0; });
    for (const i of own) {
      const part = Math.min(1, drawn / len[i]);
      strokes[i].style.opacity = part > 0 ? 1 : 0; strokes[i].style.strokeDashoffset = 1 - part;
      if (part > 0) tip = strokes[i].getPointAtLength(part * len[i]);
      drawn -= len[i]; if (drawn <= 0) break;
    }
    if (tip) pen.setAttribute("transform", `translate(${tip.x} ${tip.y})`); else if (!own.length) pen.setAttribute("transform", "translate(330 400)");
    const talk = (w) => who === w && s - from < 2.2 && Math.floor(s * 7) % 2;
    q("#demoWM").setAttribute("d", talk("w") ? "M64 396c8-3 16-3 22 0-2 12-19 12-22 0z" : who === "end" ? "M60 394c8 12 22 12 29 0z" : "M66 398c6 4 12 4 18 0");
    q("#demoAM").setAttribute("d", talk("a") || who === "end" ? "M226 404c8-2 18-2 26 0-2 15-23 15-26 0z" : "M231 408c5 3 11 3 16 0");
    q("#demoAE").setAttribute("transform", who === "a" || who === "end" ? "translate(0 -5)" : "");
    q("#demoW").setAttribute("transform", who === "end" ? `translate(0 ${-Math.abs(Math.sin(s * 7)) * 8})` : "");
    const c = Math.max(0, 180 - Math.floor(Math.min(s, 21) * 5)); // the clock runs faster than real time
    q("#demoClock").textContent = Math.floor(c / 60) + ":" + String(c % 60).padStart(2, "0");
  }
  function tick(now) { at += Math.max(0, Math.min(.1, (now - last) / 1000)); last = now; if (at >= END) at = 0; frame(at); raf = requestAnimationFrame(tick); }
  function sync() {
    cancelAnimationFrame(raf);
    if (wanted && seen) { last = performance.now(); raf = requestAnimationFrame(tick); }
    btn.textContent = wanted ? "❚❚" : "▶"; btn.setAttribute("aria-label", t(wanted ? "demoPause" : "demoPlay"));
  }
  btn.addEventListener("click", () => { wanted = !wanted; sync(); });
  new IntersectionObserver(([x]) => { seen = x.isIntersecting; sync(); }).observe(box); // stops on the other tabs
  box.demoFrame = frame;
  frame(wanted ? 0 : END - 1); sync();
}
