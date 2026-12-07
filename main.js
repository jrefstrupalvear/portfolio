/* Joshua Refstrup Alvear — the routine.
   The page never scrolls. Every scroll, swipe or key press performs one move
   on a single GSAP timeline, and each move ends on a resting pose (a "stop"). */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const SHOW = document.documentElement.classList.contains("show") && typeof window.gsap !== "undefined";
  if (!SHOW) document.documentElement.className = "read";
  const RED = "#b81f2d", BLUE = "#1e3c9e";
  const SUITS = { spade: false, club: false, heart: true, diamond: true }; // true = red
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  /* ── Cards ─────────────────────────────────────────────────── */
  const idxHTML = (rank, suit) => `<b>${rank}</b><svg><use href="#s-${suit}"/></svg>`;
  function cardHTML({ rank, suit, back = "red", body = "", bodyClass = "", extra = "" }) {
    const red = SUITS[suit] ? " pcard__face--red" : "";
    return `<div class="pcard__inner">
      <div class="pcard__face${red}">
        <span class="idx idx--tl">${idxHTML(rank, suit)}</span><span class="idx idx--br">${idxHTML(rank, suit)}</span>
        ${extra}<div class="pcard__body ${bodyClass}">${body}</div>
      </div>
      <div class="pcard__back" aria-hidden="true"></div>
    </div>`;
  }
  function makeCard(opts, cls = "pcard t") {
    const d = document.createElement("div");
    d.className = cls;
    d.dataset.back = opts.back || "red";
    d.innerHTML = cardHTML(opts);
    return d;
  }
  const inner = (el) => el.querySelector(".pcard__inner");

  // Turn the <article class="tcard"> entries into real cards (both modes).
  $$("article.tcard").forEach((a) => {
    const { rank, suit } = a.dataset;
    const kids = [...a.childNodes];
    a.classList.add("pcard", "t");
    a.dataset.back = a.classList.contains("tcard--job") ? "red" : "blue";
    a.innerHTML = cardHTML({ rank, suit, bodyClass: "tface" });
    const body = $(".tface", a);
    kids.forEach((k) => body.appendChild(k));
  });

  /* ── The acts ──────────────────────────────────────────────── */
  const ACTS = [
    { id: "bothunterx", scene: "oil", name: "Out of This World", proj: "BotHunterX", rank: "A", suit: "spade", roman: "I" },
    { id: "triumph", scene: "triumph", name: "Triumph", proj: "AILO Data Maturity Assessment", rank: "Q", suit: "heart", roman: "II" },
    { id: "spelling", scene: "spell", name: "The Spelling Trick", proj: "Context-Aware Spell Checker", rank: "J", suit: "diamond", roman: "III" },
    { id: "deck", scene: "ribbon", name: "Ribbon Spread", proj: "Coursework", rank: "10", suit: "club", roman: "IV" },
    { id: "experience", scene: "deal", name: "The Deal", proj: "Experience", rank: "K", suit: "spade", roman: "V" },
    { id: "about", scene: "color", name: "Color Change", proj: "About me", rank: "A", suit: "heart", roman: "VI" },
    { id: "contact", scene: "force", name: "The Force", proj: "Contact", rank: "J", suit: "heart", roman: "VII" },
  ];
  const sceneOf = (a) => $(`[data-scene="${a.scene}"]`);
  const tableOf = (a) => $(`[data-table="${a.scene}"]`);

  /* ── Name: split into letters for the vanish ───────────────── */
  $$(".hero__line").forEach((line) => {
    line.innerHTML = line.textContent.split(" ")
      .map((w) => `<span class="w">${[...w].map((c) => `<span class="ch">${c}</span>`).join("")}</span>`).join(" ");
  });

  /* ── Hello card: four stacked faces ────────────────────────── */
  const HELLO = [
    { w: "Hello.", l: "English", s: "heart" },
    { w: "Hola.", l: "Español", s: "spade" },
    { w: "Bonjour.", l: "Français", s: "diamond" },
    { w: "Hej.", l: "Dansk", s: "club" },
  ];
  const helloFace = $("[data-hello-face]");
  helloFace.innerHTML = HELLO.map((h, i) => {
    const col = SUITS[h.s] ? "var(--red)" : "var(--ink)";
    return `<div class="hlayer" style="--suit:${col};position:absolute;inset:0;${i ? "opacity:0;visibility:hidden" : ""}">
      <span class="idx idx--tl">${idxHTML("A", h.s)}</span><span class="idx idx--br">${idxHTML("A", h.s)}</span>
      <div class="pcard__body hello"><span class="hello__word" style="font-size:${h.w.length > 6 ? 14.5 : h.w.length > 5 ? 17 : 19}cqw">${h.w}</span><span class="hello__lang">${h.l}</span></div></div>`;
  }).join("");

  /* ── The force ─────────────────────────────────────────────── */
  const force = $("[data-force]");
  const forceSub = $("[data-force-sub]");
  const FORCE_N = innerWidth < 560 ? 4 : 5;
  const forceFace = `
    <div class="forceface__top"><span class="forceface__name">Joshua Refstrup Alvear</span><span class="forceface__note">Résumé · December 2026</span></div>
    <svg class="heart" aria-hidden="true"><use href="#s-heart"/></svg>
    <a href="assets/Joshua_Refstrup_Alvear_Resume.pdf" download="Joshua_Refstrup_Alvear_Resume.pdf" tabindex="-1"><svg aria-hidden="true"><use href="#i-down"/></svg>Download PDF</a>`;
  const forceCards = Array.from({ length: FORCE_N }, (_, i) => {
    const d = document.createElement("div");
    d.className = "force-card";
    d.innerHTML = `<div class="force-card__lift"><div class="pcard" data-back="blue">${cardHTML({ rank: "J", suit: "heart", bodyClass: "forceface", body: forceFace })}</div></div>
      <button type="button" class="force-card__hit" aria-label="Pick card ${i + 1} of ${FORCE_N}"></button>`;
    force.appendChild(d);
    return d;
  });
  const forcePose = (i) => {
    const mid = (FORCE_N - 1) / 2, spread = Math.min(innerWidth * 0.06, 64);
    return { x: (i - mid) * spread, y: Math.abs(i - mid) * 14, rotation: -24 + (i * 48) / (FORCE_N - 1), scale: 1, autoAlpha: 1, filter: "blur(0px)" };
  };
  const setForceFan = (animate) => {
    forceCards.forEach((c, i) => {
      gsap.set(inner(c), { rotationY: 180, transformPerspective: 1300 });
      animate ? gsap.to(c, { ...forcePose(i), duration: 0.9, ease: "expo.out", delay: i * 0.04 }) : gsap.set(c, forcePose(i));
      c.classList.remove("is-picked", "is-gone");
      $(".force-card__hit", c).hidden = false;
      $("a", c).tabIndex = -1;
    });
  };
  const pick = (chosen) => {
    forceCards.forEach((c) => ($(".force-card__hit", c).hidden = true));
    const others = forceCards.filter((c) => c !== chosen);
    const link = $("a", chosen);
    chosen.classList.add("is-picked");
    others.forEach((c) => c.classList.add("is-gone"));
    gsap.timeline()
      .to(others, { autoAlpha: 0, scale: 0.55, y: "-=50", filter: "blur(12px)", rotation: () => "+=" + gsap.utils.random(-30, 30), duration: SHOW ? 0.7 : 0.01, ease: "power2.in", stagger: { each: 0.06, from: "center" } }, 0)
      .to(chosen, { x: 0, y: -10, rotation: 0, scale: 1.25, duration: SHOW ? 0.9 : 0.01, ease: "expo.out" }, SHOW ? 0.25 : 0)
      .to(inner(chosen), { rotationY: 0, duration: SHOW ? 0.9 : 0.01, ease: "power3.inOut" }, SHOW ? 0.55 : 0)
      .call(() => link.focus({ preventScroll: true }));
    link.tabIndex = 0;
    forceSub.textContent = "The Jack of Hearts. And that’s me. Every card in that spread was this one: magicians call it a force. Now that you’ve picked me, let’s talk. ";
    const again = document.createElement("button");
    again.type = "button";
    again.className = "btn btn--chip force__again";
    again.textContent = "Shuffle and try again";
    again.addEventListener("click", () => { forceSub.textContent = "A last trick. Pick a card. Any card."; setForceFan(true); });
    forceSub.appendChild(document.createElement("br"));
    forceSub.appendChild(again);
  };
  forceCards.forEach((c) => $(".force-card__hit", c).addEventListener("click", () => pick(c)));
  if (typeof gsap !== "undefined") setForceFan(false);

  /* ── Copy email ────────────────────────────────────────────── */
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    const label = $("[data-copy-label]", b);
    try { await navigator.clipboard.writeText(b.dataset.copy); label.textContent = "Copied"; }
    catch { label.textContent = "Press ⌘C"; }
    setTimeout(() => (label.textContent = "Copy"), 1800);
  }));

  /* ── Demo: AILO dot ring ───────────────────────────────────── */
  (function ring() {
    const svg = $("[data-ring]");
    const qEl = $("[data-ring-q]"), aEl = $("[data-ring-answers]");
    const NS = "http://www.w3.org/2000/svg";
    const C = 150, R = 92, N = 10;
    const Q = [
      ["Where does most of your data live today?", ["Spreadsheets", "A few apps", "One hub"]],
      ["How much do you trust your data?", ["Not a lot", "Mostly", "Fully"]],
      ["How do you get a number for a decision?", ["Ask around", "A report", "A dashboard"]],
      ["What do you rely on to plan ahead?", ["Gut feeling", "Forecasts", "AI models"]],
      ["Who owns your data?", ["Nobody yet", "One person", "A team"]],
    ];
    const track = document.createElementNS(NS, "circle");
    Object.entries({ cx: C, cy: C, r: R, fill: "none", stroke: "rgba(23,23,27,.18)", "stroke-width": 1.2, "stroke-dasharray": "2 5" })
      .forEach(([k, v]) => track.setAttribute(k, v));
    svg.appendChild(track);
    const rr = (a, b) => a + Math.random() * (b - a);
    const dots = Array.from({ length: N }, (_, i) => {
      const el = document.createElementNS(NS, "circle");
      el.setAttribute("fill", i % 3 === 0 ? RED : "#17171b");
      svg.appendChild(el);
      const ang = rr(0, Math.PI * 2), rad = rr(0, 62);
      const a2 = -Math.PI / 2 + (i / N) * Math.PI * 2;
      return { el, bx: C + Math.cos(ang) * rad, by: C + Math.sin(ang) * rad, px: 0, py: 0, ph: rr(0, 6.28), sp: rr(0.4, 0.9), amp: rr(8, 16), mig: 0, r: 9, rx: C + Math.cos(a2) * R, ry: C + Math.sin(a2) * R };
    });
    let mx = -999, my = -999, filled = 0, qi = 0;
    svg.addEventListener("pointermove", (e) => {
      const r = svg.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width) * 300; my = ((e.clientY - r.top) / r.height) * 300;
    });
    svg.addEventListener("pointerleave", () => { mx = my = -999; });
    // One write path: drift, repulsion and migration all resolve here.
    const tick = (t) => {
      const s = t / 1000;
      for (const d of dots) {
        const ix = d.bx + Math.cos(s * d.sp + d.ph) * d.amp, iy = d.by + Math.sin(s * d.sp * 1.3 + d.ph) * d.amp;
        let x = ix + (d.rx - ix) * d.mig, y = iy + (d.ry - iy) * d.mig;
        const dx = x - mx, dy = y - my, dist = Math.hypot(dx, dy), RAD = 70;
        if (dist < RAD && d.mig < 0.5) {
          const f = Math.pow(1 - dist / RAD, 2) * 46;
          d.px += ((dx / (dist || 1)) * f - d.px) * 0.18; d.py += ((dy / (dist || 1)) * f - d.py) * 0.18;
        } else { d.px *= 0.9; d.py *= 0.9; }
        x += d.px * (1 - d.mig); y += d.py * (1 - d.mig);
        d.el.setAttribute("cx", x.toFixed(2)); d.el.setAttribute("cy", y.toFixed(2)); d.el.setAttribute("r", d.r.toFixed(2));
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const migrate = (d, i) => SHOW ? gsap.to(d, { mig: 1, r: 6.5, duration: 1.4, ease: "power2.inOut", delay: i * 0.1 }) : ((d.mig = 1), (d.r = 6.5));
    const render = () => {
      aEl.innerHTML = "";
      if (filled >= N) {
        qEl.textContent = "Ring complete. In the real survey, your result shows up here.";
        const b = document.createElement("button");
        b.type = "button"; b.textContent = "Run it again";
        b.addEventListener("click", () => {
          filled = 0; qi = 0;
          dots.forEach((d) => (SHOW ? gsap.to(d, { mig: 0, r: 9, duration: 1.1, ease: "power2.inOut" }) : ((d.mig = 0), (d.r = 9))));
          render();
        });
        aEl.appendChild(b);
        return;
      }
      const [q, answers] = Q[qi % Q.length];
      qEl.textContent = q;
      answers.forEach((a) => {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = a;
        b.addEventListener("click", () => {
          migrate(dots[filled], 0); migrate(dots[filled + 1], 1);
          filled += 2; qi++;
          render();
        });
        aEl.appendChild(b);
      });
    };
    render();
  })();

  if (!SHOW) {
    const ml = $("[data-mode-link]");
    ml.textContent = "Watch the show";
    ml.href = "?show" + location.hash;
    $(".skip").remove();
    return;
  } // ─────────── Read mode ends here. Everything below is the show. ───────────

  const stage = $("[data-stage]");
  const deckEl = $("[data-deck]");
  const hud = $("[data-hud]");
  const hudAct = $("[data-hud-act]"), hudCount = $("[data-hud-count]");
  const cue = $("[data-cue-text]");
  const modeLink = $("[data-mode-link]");

  // The act cards
  const actCards = ACTS.map((a, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "actcard";
    b.setAttribute("aria-label", `Act ${a.roman}, ${a.name}: ${a.proj}`);
    b.innerHTML = `<div class="actcard__lift"><div class="pcard" data-back="${i % 2 ? "blue" : "red"}">${cardHTML({
      rank: a.rank, suit: a.suit, bodyClass: "titleface",
      body: `<span class="titleface__act">Act ${a.roman}</span><svg aria-hidden="true"><use href="#s-${a.suit}"/></svg><span class="titleface__name">${a.name}</span><span class="titleface__proj">${a.proj}</span>`,
    })}</div></div>`;
    b.addEventListener("mouseenter", () => { if (idx === 0) { cue.textContent = `Act ${a.roman} · ${a.name}`; cue.parentElement.classList.add("is-hot"); } });
    b.addEventListener("mouseleave", () => { cue.textContent = "Pick a card, or scroll and I’ll choose for you"; cue.parentElement.classList.remove("is-hot"); });
    b.addEventListener("click", () => {
      const title = stops.findIndex((s) => s.label === a.id);
      if (idx === title) go(idx + 1); else go(title);
    });
    deckEl.appendChild(b);
    return b;
  });

  let master = null, stops = [], idx = 0, playing = null, actStarts = [];
  const arriveHooks = {}, leaveHooks = {}; // per-stop hooks for the interactive moments

  /* ── Geometry ──────────────────────────────────────────────── */
  function geom() {
    const W = innerWidth, H = innerHeight, mobile = W < 760;
    const aw = actCards[0].offsetWidth, ah = aw * 1.4;
    const arc = (i, n, { cx, cy, R, spread, s }) => {
      const th = (-spread / 2 + (i * spread) / (n - 1)) * (Math.PI / 180);
      return { x: cx + R * Math.sin(th), y: cy + R - R * Math.cos(th), rotation: (th * 180) / Math.PI, scale: s };
    };
    const fan = (i) => arc(i, ACTS.length, { cx: mobile ? 0 : W * 0.17, cy: H / 2 - ah * 0.52 - (mobile ? 64 : 0), R: ah * 1.6, spread: mobile ? 54 : 62, s: 1 });
    const ds = mobile ? 0.34 : 0.3;
    const dock = (i) => arc(i, ACTS.length, { cx: W / 2 - (mobile ? 46 : 100), cy: H / 2 - ah * ds * 0.5 - (mobile ? 14 : 26), R: ah * ds * 1.7, spread: mobile ? 30 : 44, s: ds });
    const ts = Math.min(300, W * 0.62, (H - 210) / 1.4) / aw;
    const title = { x: 0, y: -H * 0.02, rotation: 0, scale: ts };
    return { W, H, mobile, aw, ah, fan, dock, title };
  }
  const tableSize = (t) => ({ w: t.clientWidth, h: t.clientHeight });
  // Phones: the y offset that moves something centred in a table to the middle of the free screen
  const toScreenCentre = (table, G) => {
    const r = table.getBoundingClientRect();
    return (64 + (G.H - 92)) / 2 - (r.top + r.height / 2);
  };

  /* ── Build the routine ─────────────────────────────────────── */
  function build() {
    const G = geom();
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.inOut" }, onUpdate: syncLive });
    stops = [{ label: "prologue", act: -1, beat: 0, n: 1 }];
    actStarts = [];
    tl.addLabel("prologue", 0);

    // Resting state at time zero
    actCards.forEach((c, i) => {
      gsap.set(c, { ...G.fan(i), autoAlpha: 1, zIndex: i + 1, xPercent: 0, yPercent: 0 });
      gsap.set(inner(c), { rotationY: 180, transformPerspective: 1400 });
    });
    ACTS.forEach((a) => gsap.set(sceneOf(a), { autoAlpha: 0, scale: 1 }));

    ACTS.forEach((a, k) => {
      const card = actCards[k], scene = sceneOf(a), table = tableOf(a);
      const t0 = tl.duration();
      actStarts.push(t0);

      // Clear the previous act
      if (k === 0) {
        tl.to(".ch", { autoAlpha: 0, filter: "blur(12px)", yPercent: -40, scale: 1.12, duration: 0.6, ease: "power2.in", stagger: { each: 0.008, from: "random" } }, t0)
          .to(["[data-pro-foot]", "[data-cue]"], { autoAlpha: 0, y: -16, duration: 0.45, ease: "power2.in" }, t0);
        actCards.forEach((c, i) => { if (i !== k) tl.to(c, { ...G.dock(i), duration: 1, ease: "power3.inOut" }, t0 + 0.1 + i * 0.03); });
      } else {
        const prevScene = sceneOf(ACTS[k - 1]), prevCard = actCards[k - 1];
        tl.to(prevScene, { autoAlpha: 0, scale: 0.96, duration: 0.5, ease: "power2.in" }, t0)
          .set(prevCard, { ...G.dock(k - 1), zIndex: k }, t0 + 0.5)
          .set(inner(prevCard), { rotationY: 0 }, t0 + 0.5)
          .to(prevCard, { autoAlpha: 1, duration: 0.45, ease: "power1.out" }, t0 + 0.5);
      }

      // Draw the act card: to the centre, turned over
      // z comes up mid-flight, once the card has left the fan, so rewinding it back never pops at the fan
      tl.set(card, { zIndex: 40 }, t0 + 0.95)
        .to(card, { ...G.title, duration: 1.15 }, t0 + 0.2)
        .to(inner(card), { rotationY: 0, duration: 0.9 }, t0 + 0.55);
      tl.addLabel(a.id);
      stops.push({ label: a.id, act: k, beat: -1 });

      // It keeps coming, past you, into the act
      const t1 = tl.duration();
      tl.to(card, { scale: G.title.scale * 7, rotation: 8, autoAlpha: 0, duration: 0.9, ease: "power2.in" }, t1)
        .fromTo(scene, { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: "power2.out", immediateRender: false }, t1 + 0.45);

      // Beats
      const beatEls = $$(".beat", scene).filter((b) => !b.classList.contains("beat--m") || G.mobile);
      if (beatEls.length) { gsap.set(beatEls, { autoAlpha: 0, y: 0 }); gsap.set(beatEls[0], { autoAlpha: 1 }); }
      const beat = (i, fn) => {
        const pos = i === 0 ? t1 + 0.4 : tl.duration();
        if (i > 0 && beatEls[i]) {
          tl.to(beatEls[i - 1], { autoAlpha: 0, y: -10, duration: 0.3, ease: "power1.in" }, pos)
            .fromTo(beatEls[i], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, pos + 0.25);
        }
        if (fn) fn(pos);
        const label = `${a.id}-${i}`;
        tl.addLabel(label, tl.duration());
        stops.push({ label, act: k, beat: i, n: Math.max(1, beatEls.length) });
      };
      ROUTINES[a.scene](tl, beat, { G, table, scene, T: tableSize(table) });
    });
    return tl;
  }

  /* ── The tricks ────────────────────────────────────────────── */
  const ROUTINES = {
    /* Act I: Out of This World — BotHunterX */
    oil(tl, beat, { table, T, G }) {
      table.innerHTML = "";
      const n = 8, r = rng(11);
      const cw = Math.min(T.h * 0.3, T.w / (G.mobile ? 4.6 : 5.2), 128);
      table.style.setProperty("--cw", cw + "px");
      const hosts = Array.from({ length: n }, (_, i) => {
        const bad = [1, 2, 5, 7].includes(i);
        const suit = bad ? (i % 2 ? "heart" : "diamond") : (i % 2 ? "club" : "spade");
        const ip = `10.0.${4 + i}.${(i * 37) % 200 + 12}`;
        const c = makeCard({
          rank: String(i + 2), suit, back: "blue", bodyClass: "hostface",
          body: `<svg class="suit" aria-hidden="true"><use href="#s-${suit}"/></svg><span class="mono">${ip}</span><small>:11434</small>`,
          extra: `<span class="stamp stamp--${bad ? "bad" : "ok"}"><svg><use href="#i-${bad ? "cross" : "check"}"/></svg></span>`,
        });
        c.dataset.bad = bad ? "1" : "";
        table.appendChild(c);
        return c;
      });
      const good = hosts.filter((c) => !c.dataset.bad), bad = hosts.filter((c) => c.dataset.bad);
      const gap = Math.min(cw * 1.1, (T.w - cw) / (n - 1));
      const row = (i) => ({ x: (i - (n - 1) / 2) * gap, y: 0 });
      // A fixed shuffle: the order the deck is mixed into, and the order it is dealt from.
      const order = [5, 0, 3, 7, 2, 6, 1, 4];
      const depth = (c) => order.indexOf(hosts.indexOf(c));
      const sideX = Math.min(T.w * 0.27, cw * 1.95);
      hosts.forEach((c, i) => {
        gsap.set(c, { ...row(i), rotation: 0, autoAlpha: 1, scale: 1, filter: "blur(0px)", zIndex: i + 1 });
        gsap.set(inner(c), { rotationY: 0, transformPerspective: 1100 });
      });
      gsap.set($$(".stamp", table), { autoAlpha: 0, scale: 0.4 });

      beat(0); // face up: the possible adversaries
      beat(1, (p) => { // face down, mixed in
        tl.to(hosts.map(inner), { rotationY: 180, duration: 0.6, stagger: 0.05 }, p)
          .to(hosts, { x: () => (r() - 0.5) * T.w * 0.5, y: () => (r() - 0.5) * T.h * 0.3, rotation: () => r() * 40 - 20, duration: 0.8, stagger: { each: 0.04, from: "random" } }, p + 0.55)
          .set(hosts, { zIndex: (i, c) => n - depth(c) }, p + 1.3)
          .to(hosts, { x: (i, c) => depth(c) * 0.8 - 3, y: (i, c) => -(n - depth(c)) * 1.1, rotation: () => r() * 6 - 3, duration: 0.7, stagger: 0.03 }, p + 1.35);
      });
      beat(2, (p) => { // dealt into two face-down piles, one card at a time from the top
        const dealt = { good: 0, bad: 0 };
        order.forEach((hi, k) => {
          const c = hosts[hi], isBad = !!c.dataset.bad, m = isBad ? dealt.bad++ : dealt.good++;
          tl.set(c, { zIndex: 20 + m }, p + k * 0.28)
            .to(c, { x: (isBad ? 1 : -1) * sideX + (r() * 6 - 3), y: -m * 2.2, rotation: r() * 8 - 4, duration: 0.45, ease: "power2.out" }, p + k * 0.28);
        });
      });
      beat(3, (p) => { // the reveal: both piles spread face up, each card cascading over the one above
        tl.set(good, { zIndex: (i) => 30 + i }, p).set(bad, { zIndex: (i) => 30 + i }, p)
          .to(good, { x: -sideX, y: (i) => (i - (good.length - 1) / 2) * cw * 0.42, rotation: (i) => i * 2 - 3, duration: 0.8, stagger: 0.05 }, p)
          .to(bad, { x: sideX, y: (i) => (i - (bad.length - 1) / 2) * cw * 0.42, rotation: (i) => 3 - i * 2, duration: 0.8, stagger: 0.05 }, p)
          .to([...good, ...bad].map(inner), { rotationY: 0, duration: 0.7, stagger: 0.07 }, p + 0.45)
          .to($$(".stamp", table), { autoAlpha: 1, scale: 1, duration: 0.35, stagger: 0.05, ease: "back.out(2)" }, p + 1.2);
      });
      beat(4, (p) => { // eliminated
        tl.to(bad, { rotation: "+=7", duration: 0.09, repeat: 5, yoyo: true, ease: "sine.inOut", stagger: 0.04 }, p)
          .to(bad, { autoAlpha: 0, scale: 0.4, y: "-=40", filter: "blur(10px)", rotation: "+=25", duration: 0.7, ease: "power2.in", stagger: 0.08 }, p + 0.6)
          .to(good, { x: (i) => (i - 1.5) * cw * 0.16, y: (i) => -i * 2, rotation: (i) => i * 1.5 - 2, duration: 0.9 }, p + 1.15);
      });
    },

    /* Act II: Triumph — the AILO Data Maturity Assessment */
    triumph(tl, beat, { table, T, scene, G }) {
      table.innerHTML = "";
      const r = rng(5);
      const TRI = [
        { w: "Industry", s: "Profile", rank: "K", suit: "club" },
        { w: "Size", s: "Profile", rank: "Q", suit: "club" },
        { w: "Connect", s: "Rung 1", rank: "A", suit: "heart", score: 3 },
        { w: "Structure", s: "Rung 2", rank: "2", suit: "heart", score: 2 },
        { w: "Surface", s: "Rung 3", rank: "3", suit: "heart", score: 2 },
        { w: "Predict", s: "Rung 4", rank: "4", suit: "heart" },
        { w: "Deploy", s: "Rung 5", rank: "5", suit: "heart" },
        { w: "Team", s: "Follow-up", rank: "J", suit: "spade" },
        { w: "Ownership", s: "Follow-up", rank: "10", suit: "spade" },
        { w: "History", s: "Follow-up", rank: "9", suit: "spade" },
      ];
      const cw = Math.min(T.w / 5.9, (T.h * 0.42) / 1.4, 150);
      table.style.setProperty("--cw", cw + "px");
      const cards = TRI.map((d, i) => {
        const c = makeCard({
          rank: d.rank, suit: d.suit, back: "red", bodyClass: "wordface",
          body: `<svg class="suit" aria-hidden="true"><use href="#s-${d.suit}"/></svg><span class="wordface__w">${d.w}</span><span class="wordface__s">${d.s}</span>`,
          extra: (d.score ? `<span class="score">${d.score}</span>` : "") + (d.stop ? `<span class="stopmark">STOP</span>` : ""),
        });
        table.appendChild(c);
        return c;
      });
      const [industry, size, connect, structure, surface, predict, deploy, team, own, history] = cards;
      const ladder = [connect, structure, surface, predict, deploy];
      const aside = [industry, size, team, own, history];
      const span = T.w - cw - 8;
      const ribbon = (i) => ({ x: -span / 2 + (i * span) / 9, y: Math.pow(i - 4.5, 2) * cw * 0.012 - cw * 0.1, rotation: (i - 4.5) * 1.4, scale: 1, autoAlpha: 1 });
      const step = cw * 1.12, ladderY = -T.h * 0.08;
      // Classic arc: every card pivots about a point below the table
      const fanAt = (i) => {
        const sp = G.mobile ? 62 : 74, R = cw * (G.mobile ? 3.4 : 3.9), th = (-sp / 2 + (i * sp) / 9) * (Math.PI / 180);
        return { x: R * Math.sin(th), y: R * (1 - Math.cos(th)) - cw * 0.1, rotation: (th * 180) / Math.PI };
      };
      cards.forEach((c, i) => { gsap.set(c, { ...ribbon(i), zIndex: i + 1 }); gsap.set(inner(c), { rotationY: 0, transformPerspective: 1100 }); });
      gsap.set($$(".score, .stopmark", table), { autoAlpha: 0, scale: 0.6 });
      const demo = $('[data-demo="ring"]', scene);
      $(".pcard", demo).style.width = (G.mobile ? Math.min(G.W * 0.86, (G.H - 170) / 1.4) : Math.min(T.w * 0.9, (T.h * 0.96) / 1.4, 360)) + "px";
      const demoY = G.mobile ? toScreenCentre(table, G) : 0;
      const sceneText = $(".scene__text", scene);
      gsap.set(demo, { autoAlpha: 0, y: G.H * 0.4, rotation: -8 });
      gsap.set(inner($(".pcard", demo)), { rotationY: 180, transformPerspective: 1400 });
      const mess = cards.map(() => ({ x: (r() - 0.5) * T.w * 0.58, y: (r() - 0.5) * T.h * 0.36, rotation: r() * 70 - 35 + (r() < 0.3 ? 180 : 0), flip: r() < 0.5 ? 180 : 0 }));

      beat(0);
      beat(1, (p) => { // shuffled face up into face down
        tl.to(cards, { x: (i) => mess[i].x, y: (i) => mess[i].y, rotation: (i) => mess[i].rotation, duration: 1.1, stagger: { each: 0.035, from: "random" } }, p)
          .to(cards.map(inner), { rotationY: (i) => mess[i].flip, duration: 0.8, stagger: 0.04 }, p + 0.2);
      });
      beat(2, (p) => { // squared, still mixed
        tl.to(cards, { x: () => r() * 8 - 4, y: (i) => -i * 1.2, rotation: (i) => (mess[i].rotation > 90 ? 180 : 0) + (r() * 10 - 5), duration: 0.9, stagger: 0.03 }, p);
      });
      // Going back into the deck, every card lands every which way: face up, face down, upside down.
      // The top card (History) is face down, so righting the deck inside the square is invisible.
      const mixFlip = [180, 0, 0, 180, 0, 180, 0, 180, 0, 180], mixTurn = [0, 180, 0, 0, 180, 0, 0, 180, 0, 0];
      const slotX = (i) => (i - 2) * step;
      const chips = ["3", "2", "2", "not asked", "not asked"].map((t, i) => {
        const el = document.createElement("span");
        el.className = "tchip" + (i > 2 ? " tchip--dim" : "");
        el.textContent = t;
        table.appendChild(el);
        return el;
      });
      gsap.set(chips, { x: (i) => slotX(i), y: ladderY - cw * 0.7 - 20, xPercent: -50, yPercent: -50, autoAlpha: 0, scale: 0.6 });
      beat(3, (p) => {
        tl.to(ladder, { x: (i) => slotX(i), y: ladderY, rotation: () => r() * 4 - 2, duration: 1, stagger: 0.08 }, p)
          .to(ladder.map(inner), { rotationY: 0, duration: 0.7, stagger: 0.08 }, p + 0.3)
          .to(aside, { x: (i) => (i - 2) * cw * 0.34, y: T.h * 0.31, rotation: (i) => i * 3 - 6, scale: 0.72, duration: 1, stagger: 0.04 }, p + 0.1)
          .to(aside.map(inner), { rotationY: 180, duration: 0.6 }, p + 0.2);
      });
      beat(4, (p) => { // the answers arrive; the cards stay mixed
        tl.to(chips, { autoAlpha: 1, scale: 1, duration: 0.4, stagger: 0.22, ease: "back.out(2)" }, p)
          .to([predict, deploy], { y: ladderY + cw * 0.12, duration: 0.6, stagger: 0.1 }, p + 0.8);
      });
      beat(5, (p) => { // the sort: back into the deck, mixed
        tl.to(chips, { autoAlpha: 0, scale: 0.6, duration: 0.3, stagger: 0.03 }, p)
          // 1. They turn every which way as they're gathered
          .to(cards.map(inner), { rotationY: (i) => mixFlip[i], duration: 0.6, stagger: 0.04 }, p + 0.1)
          .to(cards, { rotation: (i) => mixTurn[i] + (r() * 10 - 5), scale: 1, autoAlpha: 1, duration: 0.6, stagger: 0.04 }, p + 0.1)
          // 2. Squared into the deck, still mixed
          .to(cards, { x: () => r() * 6 - 3, y: (i) => -i * 1.2, rotation: (i) => mixTurn[i] + (r() * 6 - 3), duration: 0.7, stagger: 0.03, ease: "power2.inOut" }, p + 0.85);
      });
      beat(6, (p) => { // the snap
        // A squeeze, and inside the square every card rights itself face down, except Structure,
        // which stays face up: nobody turns it over, it simply never went back
        tl.to(cards, { scale: 1.05, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.inOut" }, p + 0.2)
          .set(cards.map(inner), { rotationY: (i) => (cards[i] === structure ? 0 : 180) }, p + 0.27)
          .set(cards, { rotation: () => r() * 4 - 2 }, p + 0.27)
          // 4. The spread: a slow, classic arc, one card face up among the backs
          .to(cards, { x: (i) => fanAt(i).x, y: (i) => fanAt(i).y, rotation: (i) => fanAt(i).rotation, duration: 2.4, stagger: 0.09, ease: "power2.inOut" }, p + 0.55)
          // 5. Held a beat, then drawn straight out of the fan along its own axis, staying behind
          //    the cards that overlap it until it clears them; only then does it come forward and square up
          .to(structure, { x: fanAt(3).x + Math.sin((fanAt(3).rotation * Math.PI) / 180) * cw * 1.05, y: fanAt(3).y - Math.cos((fanAt(3).rotation * Math.PI) / 180) * cw * 1.05, duration: 1.5, ease: "power2.inOut" }, p + 3.45)
          .set(structure, { zIndex: 40 }, p + 4.75)
          .to(structure, { x: fanAt(3).x * 0.5, y: fanAt(3).y - cw * 1.0, rotation: 0, scale: G.mobile ? 1.3 : 1.25, duration: 0.9, ease: "power2.inOut" }, p + 4.75);
      });
      beat(7, (p) => { // why it had to be that card
        tl.to(structure, { x: 0, y: -T.h * 0.12, scale: G.mobile ? 1.7 : 1.55, rotation: 0, duration: 0.9 }, p)
          .to(cards.filter((c) => c !== structure), { autoAlpha: 0.22, y: "+=14", duration: 0.7 }, p);
      });
      beat(8, (p) => { // the visible half
        tl.to([...cards, ...chips], { y: T.h * 0.9, autoAlpha: 0, rotation: () => r() * 30 - 15, duration: 0.8, stagger: 0.03, ease: "power2.in" }, p)
          .to(demo, { autoAlpha: 1, y: demoY, rotation: 0, duration: 1, ease: "expo.out" }, p + 0.5)
          .to(inner($(".pcard", demo)), { rotationY: 0, duration: 0.9 }, p + 0.75);
        if (G.mobile) tl.to(sceneText, { autoAlpha: 0, duration: 0.4 }, p + 0.2); // the card gets the screen
      });
    },

    /* Act III: The Spelling Trick — context-aware spell checker */
    spell(tl, beat, { table, T, G, scene }) {
      table.innerHTML = "";
      const cw = Math.min(T.w / 6.2, T.h * 0.22, 112);
      const cwB = G.mobile ? Math.min(T.w / 2.9, (T.h - 56) / 1.85, 210) : Math.min(T.w / 2.9, (T.h * 0.56) / 1.4, 210);
      table.style.setProperty("--cw", cw + "px");
      const letter = (ch, fresh) => {
        const c = makeCard({ rank: ch.toUpperCase(), suit: fresh ? "diamond" : "spade", back: "blue", bodyClass: "letterface" + (fresh ? " letterface--new" : ""), body: `<span>${ch}</span>` });
        table.appendChild(c);
        return c;
      };
      const W_ = letter("w"), O_ = letter("o"), M_ = letter("m"), N_ = letter("n"),
        A_ = letter("a", true), NA = letter("n"), E_ = letter("e", true), NE = letter("n");
      const word = (w, note) => {
        const c = makeCard({ rank: "J", suit: "diamond", back: "blue", bodyClass: "bigword", body: `<span>${w}</span><small>${note}</small>` });
        c.style.setProperty("--cw", cwB + "px");
        table.appendChild(c);
        return c;
      };
      const woman = word("woman", "after “not a”"), women = word("women", "plural");
      const u = cw * 1.18, v = cw * 0.92;
      const at = { W: [-2 * u, 0], O: [-u, 0], M: [0, 0], A: [u, -v], NA: [2 * u, -v], E: [u, v], NE: [2 * u, v] };
      const NS = "http://www.w3.org/2000/svg";
      const lines = document.createElementNS(NS, "svg");
      lines.setAttribute("class", "trie-lines");
      const cx = T.w / 2, cy = T.h / 2;
      [["W", "O"], ["O", "M"], ["M", "A"], ["A", "NA"], ["M", "E"], ["E", "NE"]].forEach(([a, b]) => {
        const l = document.createElementNS(NS, "line");
        l.setAttribute("x1", cx + at[a][0]); l.setAttribute("y1", cy + at[a][1]);
        l.setAttribute("x2", cx + at[b][0]); l.setAttribute("y2", cy + at[b][1]);
        l.setAttribute("pathLength", "1");
        lines.appendChild(l);
      });
      table.prepend(lines);
      const ctx = document.createElement("p");
      ctx.className = "ctxline";
      ctx.innerHTML = "not a <em>&nbsp;</em> who";
      table.appendChild(ctx);

      const typo = [W_, O_, M_, N_];
      typo.forEach((c, i) => { gsap.set(c, { x: (i - 1.5) * cw * 1.15, y: 0, rotation: 0, autoAlpha: 1, scale: 1 }); gsap.set(inner(c), { rotationY: 0, transformPerspective: 1000 }); });
      [A_, NA, E_, NE].forEach((c) => { gsap.set(c, { x: 0, y: 0, autoAlpha: 0, scale: 0.8 }); gsap.set(inner(c), { rotationY: 180, transformPerspective: 1000 }); });
      const wordY = G.mobile ? -T.h / 2 + 50 + cwB * 0.98 : cwB * 0.12;
      [woman, women].forEach((c, i) => { gsap.set(c, { x: (i ? 1 : -1) * cwB * 0.6, y: wordY, autoAlpha: 0, scale: 0.9, rotation: i ? 4 : -4 }); gsap.set(inner(c), { rotationY: 180, transformPerspective: 1300 }); });
      gsap.set($$("line", lines), { strokeDashoffset: 1 });
      gsap.set(ctx, { autoAlpha: 0, y: 10 });

      beat(0);
      beat(1, (p) => {
        const put = (c, key) => ({ x: at[key][0], y: at[key][1] });
        tl.to(N_, { y: v * 1.9, autoAlpha: 0, rotation: 20, duration: 0.7, ease: "power2.in" }, p)
          .to([W_, O_, M_], { x: (i) => at["WOM"[i]][0], y: 0, duration: 0.8, stagger: 0.05 }, p + 0.2)
          .to($$("line", lines), { strokeDashoffset: 0, duration: 0.5, stagger: 0.12, ease: "power1.inOut" }, p + 0.7);
        [[A_, "A"], [NA, "NA"], [E_, "E"], [NE, "NE"]].forEach(([c, k], j) => {
          tl.to(c, { ...put(c, k), autoAlpha: 1, scale: 1, duration: 0.7, ease: "expo.out" }, p + 0.9 + j * 0.16)
            .to(inner(c), { rotationY: 0, duration: 0.6 }, p + 1 + j * 0.16);
        });
      });
      // Magician's choice: the visitor picks a face-down card (or scrolling picks one for them),
      // and the patter turns either pick into "woman".
      const choiceLines = $$("[data-choice]");
      const choiceDefault = choiceLines[0].textContent;
      let chosen = null;
      const choose = (card, auto) => {
        chosen = card;
        [woman, women].forEach((c) => c.classList.toggle("is-chosen", c === card));
        const left = card === woman;
        choiceLines.forEach((el) => (el.textContent = `${auto ? "I took" : "You took"} the ${left ? "left" : "right"} card, so ${left ? "that’s the one we keep." : "that one goes back in the deck, and we keep the other."}`));
      };
      [woman, women].forEach((card) => card.addEventListener("click", () => {
        if (stops[idx].label !== "spelling-2") return;
        choose(card, false);
        go(idx + 1);
      }));
      arriveHooks["spelling-2"] = () => {
        chosen = null;
        choiceLines.forEach((el) => (el.textContent = choiceDefault));
        [woman, women].forEach((c) => { c.classList.remove("is-chosen"); c.classList.add("is-pickable"); });
      };
      leaveHooks["spelling-2"] = () => {
        if (!chosen) choose(Math.random() < 0.5 ? woman : women, true);
      };
      arriveHooks["spelling-3"] = () => [woman, women].forEach((c) => c.classList.remove("is-pickable"));

      const sceneText = $(".scene__text", scene);
      const cwP = Math.min(G.W * 0.4, (G.H - 240) / 1.4);
      const pickS = cwP / cwB, pickY = G.mobile ? toScreenCentre(table, G) + cwP * 0.1 : 0;
      const ctxY = G.mobile ? pickY + T.h / 2 - cwP * 0.72 - 52 : 0; // the "not a ___ who" line sits just above them
      const pickAt = (side) => (G.mobile ? { x: side * cwP * 0.56, y: pickY, scale: pickS, rotation: side * 3 } : { scale: 1 });
      beat(2, (p) => { // two words left, face down: pick one
        tl.to($$("line", lines), { strokeDashoffset: 1, duration: 0.4 }, p)
          .to([W_, O_, M_, A_, NA], { x: -cwB * 0.6, y: wordY, scale: 0.6, autoAlpha: 0, duration: 0.7, stagger: 0.04, ease: "power2.in" }, p)
          .to([E_, NE], { x: cwB * 0.6, y: wordY, scale: 0.6, autoAlpha: 0, duration: 0.7, stagger: 0.04, ease: "power2.in" }, p)
          .to(woman, { autoAlpha: 1, ...pickAt(-1), duration: 0.6 }, p + 0.5)
          .to(women, { autoAlpha: 1, ...pickAt(1), duration: 0.6 }, p + 0.6)
          .to(ctx, { autoAlpha: 1, y: ctxY, duration: 0.5 }, p + 0.9);
        if (G.mobile) tl.to(sceneText, { autoAlpha: 0, duration: 0.4 }, p + 0.3);
      });
      beat(3, (p) => { // the reveal: whichever was picked, woman stays and turns over
        tl.set(woman, { zIndex: 30 }, p)
          .to(women, { x: cwB * 0.9, y: wordY + cwB * 0.12, rotation: 10, scale: 1, autoAlpha: 0.3, duration: 0.7, ease: "power2.inOut" }, p)
          .to(woman, { x: -cwB * 0.2, y: wordY - cwB * 0.18, rotation: -2, scale: 1.12, duration: 0.85 }, p + 0.25)
          .to(inner(woman), { rotationY: 0, duration: 0.85 }, p + 0.35);
        if (G.mobile) tl.to(ctx, { y: 0, duration: 0.7 }, p).to(sceneText, { autoAlpha: 1, duration: 0.5 }, p + 0.5);
      });
    },

    /* Act IV: Ribbon spread and turnover — everything else */
    ribbon(tl, beat, { table, T, G }) {
      const cards = $$(".t", table), n = cards.length;
      const g = 22;
      const per = G.mobile ? 4 : n;
      const pages = [];
      for (let i = 0; i < n; i += per) pages.push(cards.slice(i, i + per));
      const cols = G.mobile ? 2 : (n <= 4 ? n : Math.ceil(n / 2));
      const rows = Math.ceil(Math.min(per, n) / cols);
      const cw = Math.min((T.w - (cols - 1) * g) / cols, (T.h - (rows - 1) * g) / rows / 1.4, 260);
      table.style.setProperty("--cw", cw + "px");
      const span = Math.min(T.w - cw, cw * 0.5 * (n - 1));
      const slot = (k, count) => {
        const r = Math.floor(k / cols), c = k % cols;
        const inRow = Math.min(cols, count - r * cols), used = Math.ceil(count / cols);
        return { x: (c - (inRow - 1) / 2) * (cw + g), y: (r - (used - 1) / 2) * (cw * 1.4 + g) };
      };
      cards.forEach((c, i) => { gsap.set(c, { x: -span / 2 + (i * span) / Math.max(1, n - 1), y: 0, rotation: 0, scale: 1, autoAlpha: 1, zIndex: i + 1 }); gsap.set(inner(c), { rotationY: 180, transformPerspective: 1200 }); });

      beat(0);
      beat(1, (p) => {
        tl.to(cards.map(inner), { rotationY: 0, duration: 0.55, stagger: 0.08, ease: "power2.inOut" }, p)
          .to(cards, { y: -cw * 0.08, duration: 0.3, stagger: 0.08, yoyo: true, repeat: 1, ease: "sine.inOut" }, p);
      });
      pages.forEach((page, pi) => {
        beat(2 + pi, (p) => {
          if (pi > 0) tl.to(pages[pi - 1], { x: -T.w * 1.2, rotation: -8, duration: 0.8, stagger: 0.04, ease: "power2.in" }, p);
          tl.to(page, { x: (i) => slot(i, page.length).x, y: (i) => slot(i, page.length).y, rotation: 0, duration: 1, stagger: 0.06 }, p + (pi ? 0.3 : 0));
          pages.slice(pi + 1).forEach((later) => tl.to(later, { x: T.w * 1.25, y: 0, rotation: 6, duration: 0.8, stagger: 0.03 }, p));
        });
      });
    },

    /* Act V: The Deal — experience */
    deal(tl, beat, { table, T, G }) {
      const all = $$(".t", table);
      const kings = all.filter((c) => !c.classList.contains("tcard--side"));
      const side = all.filter((c) => c.classList.contains("tcard--side"));
      const g = 18, cols = G.mobile ? 2 : 4, rows = G.mobile ? 2 : 1;
      const cw = Math.min((T.w - (cols - 1) * g) / cols, (T.h - (rows - 1) * g) / rows / 1.4, 250);
      table.style.setProperty("--cw", cw + "px");
      const r = rng(3);
      all.forEach((c, i) => { gsap.set(c, { x: 0, y: -T.h * 0.05 - i, rotation: r() * 8 - 4, autoAlpha: 1, scale: 1, zIndex: i + 1 }); gsap.set(inner(c), { rotationY: 180, transformPerspective: 1200 }); });
      if (side.length) gsap.set(side, { autoAlpha: 0 });
      beat(0, (p) => {
        kings.forEach((c, i) => {
          const col = i % cols, row = Math.floor(i / cols);
          tl.to(c, { x: (col - (cols - 1) / 2) * (cw + g), y: (row - (rows - 1) / 2) * (cw * 1.4 + g), rotation: r() * 3 - 1.5, duration: 0.9, ease: "expo.out" }, p + 0.55 + i * 0.16)
            .to(inner(c), { rotationY: 0, duration: 0.75 }, p + 0.85 + i * 0.16);
        });
      });
    },

    /* Act VI: Color Change — about */
    color(tl, beat, { table, T }) {
      const card = $("[data-hello-card]"), inn = inner(card);
      card.style.width = Math.min(T.w * 0.62, (T.h * 0.94) / 1.4, 300) + "px";
      const back = $("[data-hello-back]"), sheen = $(".pcard__sheen", back);
      const layers = $$(".hlayer", card);
      gsap.set(inn, { rotationY: 0, transformPerspective: 1300 });
      gsap.set(back, { "--back": RED });
      gsap.set(layers, { autoAlpha: 0 }); gsap.set(layers[0], { autoAlpha: 1 });
      gsap.set(sheen, { xPercent: -120 });
      beat(0);
      for (let i = 1; i < 4; i++) {
        beat(i, (p) => {
          tl.to(inn, { rotationY: 360 * (i - 1) + 180, duration: 0.6, ease: "power2.in" }, p)
            .fromTo(sheen, { xPercent: -120 }, { xPercent: 120, duration: 0.6, ease: "power2.inOut", immediateRender: false }, p + 0.45)
            .set(back, { "--back": i % 2 ? BLUE : RED }, p + 0.75) // the change happens under the sheen, in one frame
            .set(layers[i - 1], { autoAlpha: 0 }, p + 0.9)
            .set(layers[i], { autoAlpha: 1 }, p + 0.9)
            .to(inn, { rotationY: 360 * i, duration: 0.7, ease: "power2.out" }, p + 1.05);
        });
      }
    },

    /* Act VII: The Force — contact */
    force(tl, beat) {
      forceCards.forEach((c) => gsap.set(c, { x: 0, y: 0, rotation: 0, autoAlpha: 1, scale: 1 }));
      beat(0, (p) => { tl.to(forceCards, { x: (i) => forcePose(i).x, y: (i) => forcePose(i).y, rotation: (i) => forcePose(i).rotation, duration: 1, ease: "expo.out", stagger: 0.05 }, p + 0.5); });
    },
  };

  /* ── HUD and live state ────────────────────────────────────── */
  let liveAct = -2;
  function syncLive() {
    const t = master.time();
    let k = -1;
    actStarts.forEach((s, i) => { if (t >= s + 0.15) k = i; });
    // Back in the prologue the fan must stack in order again (a rewound card can keep its on-top index)
    if (k === -1 && t < 0.05) actCards.forEach((c, i) => { if (c.style.zIndex !== String(i + 1)) c.style.zIndex = i + 1; });
    if (k === liveAct) return;
    liveAct = k;
    hud.classList.toggle("is-force", k === ACTS.length - 1 && t > master.labels[ACTS[k].id]);
  }
  // Phones: the docked cards are too small to tap one by one, so tapping the stack opens a list of acts
  const actsBtn = document.createElement("button");
  actsBtn.type = "button"; actsBtn.className = "acts-open"; actsBtn.setAttribute("aria-label", "Choose an act"); actsBtn.hidden = true;
  const actsSheet = document.createElement("div");
  actsSheet.className = "acts-sheet"; actsSheet.hidden = true;
  actsSheet.innerHTML = `<div class="acts-sheet__panel" role="dialog" aria-label="Acts"><p class="acts-sheet__title">Choose an act</p>${ACTS.map((a, i) => `<button type="button" data-act="${i}"><span class="mono">${a.roman}</span><span><b>${a.name}</b><i>${a.proj}</i></span></button>`).join("")}</div>`;
  document.body.append(actsBtn, actsSheet);
  const closeActs = () => { actsSheet.hidden = true; };
  actsBtn.addEventListener("click", () => { actsSheet.hidden = false; });
  actsSheet.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (b) { const i = +b.dataset.act; closeActs(); const to = stops.findIndex((x) => x.label === ACTS[i].id); if (to !== idx) go(to); }
    else if (!e.target.closest(".acts-sheet__panel") || e.target.closest(".acts-sheet__title")) closeActs();
  });
  function updateHUD() {
    const s = stops[idx];
    actsBtn.hidden = !(innerWidth < 760 && s.act >= 0);
    if (s.act < 0) { hudAct.textContent = "Prologue"; hudCount.textContent = "Pick a card to begin"; }
    else {
      const a = ACTS[s.act];
      hudAct.textContent = `Act ${a.roman} · ${a.name}`;
      hudCount.textContent = s.beat < 0 ? "The draw" : `Move ${s.beat + 1} of ${s.n}`;
    }
    $("[data-prev]").disabled = idx === 0;
    $("[data-next]").disabled = idx === stops.length - 1;
    hud.classList.toggle("is-force", s.act === ACTS.length - 1 && s.beat >= 0);
    const hash = s.act < 0 ? "" : "#" + ACTS[s.act].id;
    if (location.hash !== hash) history.replaceState(null, "", hash || location.pathname + location.search);
    modeLink.href = "?read" + (hash || "");
  }

  /* ── Navigation: one gesture, one move ─────────────────────── */
  let intro = null, busy = false, lastGo = 0;
  function go(i, instant) {
    i = clamp(i, 0, stops.length - 1);
    if (intro) { intro.progress(1); intro = null; }
    const from = idx;
    idx = i;
    updateHUD();
    if (arriveHooks[stops[i].label]) arriveHooks[stops[i].label]();
    if (playing) playing.kill();
    const target = stops[i].label;
    if (instant) { master.seek(target); return; }
    const tTo = master.labels[target], tNow = master.time();
    const far = Math.abs(i - from) > 1 && Math.abs(tTo - tNow) > 5;
    if (far) {
      // A long jump is a cut: blink, set the table, then perform only the last move.
      const before = stops[i > from ? i - 1 : Math.min(i + 1, stops.length - 1)].label;
      busy = true;
      gsap.to(stage, { autoAlpha: 0, duration: 0.22, ease: "power1.in", onComplete: () => {
        master.seek(before);
        gsap.to(stage, { autoAlpha: 1, duration: 0.3 });
        playing = master.tweenTo(target, { duration: Math.abs(tTo - master.labels[before]), ease: "none", onComplete: () => (busy = false) });
      } });
      return;
    }
    // Back-to-back moves play faster, so a quick run of gestures never feels like waiting.
    const now = performance.now(), rushed = now - lastGo < 900;
    lastGo = now;
    const d = Math.abs(tTo - tNow);
    playing = master.tweenTo(target, { duration: Math.max(0.3, Math.min(d, 3.6) / (rushed ? 1.8 : 1)), ease: "none" });
  }
  const step = (dir) => {
    const here = stops[idx] && stops[idx].label;
    if (dir > 0 && leaveHooks[here]) leaveHooks[here]();
    go(idx + dir);
  };
  if (new URLSearchParams(location.search).has("debug")) {
    window.__routine = { get idx() { return idx; }, get n() { return stops.length; }, get time() { return master.time(); },
      get playing() { return !!(playing && playing.isActive()); }, label: (i) => stops[i].label, at: (i) => master.labels[stops[i].label],
      jump: (label) => go(stops.findIndex((s) => s.label === label), true), seek: (t) => { if (playing) playing.kill(); master.pause(); master.time(t); } };
  }

  // Wheel and trackpad. A gesture is a burst of events: the first push performs one move and the
  // inertia tail is absorbed. A fresh, harder push inside the tail counts as a new gesture.
  let acc = 0, lastWheel = 0, lastStep = 0, lastAbs = 0, armed = true;
  addEventListener("wheel", (e) => {
    if (e.ctrlKey) return; // pinch zoom
    e.preventDefault();
    const now = performance.now(), gap = now - lastWheel;
    lastWheel = now;
    let d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (e.deltaMode === 1) d *= 16; else if (e.deltaMode === 2) d *= innerHeight;
    const a = Math.abs(d);
    if (gap > 240) { armed = true; acc = 0; }
    else if (!armed && now - lastStep > 420 && a > 14 && a > lastAbs * 1.6) { armed = true; acc = 0; }
    lastAbs = a;
    if (!armed) return;
    acc += d;
    if (Math.abs(acc) >= 24) { step(Math.sign(acc)); armed = false; acc = 0; lastStep = now; }
  }, { passive: false });

  // Touch: the move fires as soon as the swipe reads as a swipe, not when the finger lifts.
  let t0 = null;
  const swipeOK = (el) => !el.closest("input, textarea, .ring__svg");
  addEventListener("touchstart", (e) => {
    t0 = swipeOK(e.target) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now(), done: false } : null;
  }, { passive: true });
  addEventListener("touchmove", (e) => {
    if (!e.target.closest("input, textarea")) e.preventDefault();
    if (!t0 || t0.done) return;
    const dy = t0.y - e.touches[0].clientY, dx = t0.x - e.touches[0].clientX;
    if (Math.abs(dy) > 26 && Math.abs(dy) > Math.abs(dx) * 1.2) { t0.done = true; step(dy > 0 ? 1 : -1); }
  }, { passive: false });
  addEventListener("touchend", (e) => {
    if (!t0 || t0.done) { t0 = null; return; }
    const dy = t0.y - e.changedTouches[0].clientY, dx = t0.x - e.changedTouches[0].clientX;
    if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx) && performance.now() - t0.t < 200) step(dy > 0 ? 1 : -1); // a quick flick
    t0 = null;
  });

  // Keys
  addEventListener("keydown", (e) => {
    const el = e.target;
    const typing = el.closest && el.closest("input, textarea, select, [contenteditable]");
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    const onControl = el.closest && el.closest("button, a");
    if (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key) || (e.key === " " && !onControl)) { e.preventDefault(); step(e.shiftKey && e.key === " " ? -1 : 1); }
    else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); step(-1); }
    else if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === "End") { e.preventDefault(); go(stops.length - 1); }
  });
  $("[data-prev]").addEventListener("click", () => step(-1));
  $("[data-next]").addEventListener("click", () => step(1));
  $("[data-home]").addEventListener("click", (e) => { e.preventDefault(); go(0); });

  // Keyboard focus moving into a hidden act should bring that act on stage
  stage.addEventListener("focusin", (e) => {
    const sc = e.target.closest(".scene");
    if (!sc || sc.dataset.scene === "prologue") return;
    const k = ACTS.findIndex((a) => a.scene === sc.dataset.scene);
    if (k >= 0 && stops[idx].act !== k) go(stops.findIndex((s) => s.label === `${ACTS[k].id}-0`), true);
  });

  /* ── Start ─────────────────────────────────────────────────── */
  function start() {
    master = build();
    const hashAct = ACTS.findIndex((a) => "#" + a.id === location.hash);
    if (hashAct >= 0) {
      go(stops.findIndex((s) => s.label === `${ACTS[hashAct].id}-0`), true);
      return;
    }
    updateHUD();
    const G = geom();
    intro = gsap.timeline({ delay: 0.1, onComplete: () => (intro = null) });
    intro.from(".ch", { yPercent: 110, autoAlpha: 0, duration: 1.1, ease: "expo.out", stagger: 0.022 })
      .from("[data-pro-foot] > *", { y: 24, autoAlpha: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, 0.35)
      .from(actCards, { x: G.fan(3).x, y: G.H, rotation: 0, duration: 1.4, ease: "expo.out", stagger: 0.04 }, 0.2)
      .from("[data-cue]", { autoAlpha: 0, duration: 0.8 }, 1.6)
      .from(hud, { autoAlpha: 0, y: 12, duration: 0.8 }, 1.4);
  }

  let rw = innerWidth, rh = innerHeight, rt = null;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (Math.abs(innerWidth - rw) < 2 && Math.abs(innerHeight - rh) < 120) return;
      rw = innerWidth; rh = innerHeight;
      const label = stops[idx].label;
      if (intro) { intro.progress(1); intro = null; }
      if (playing) playing.kill();
      master.kill();
      gsap.set(".actcard, .actcard .pcard__inner, .scene, .beat, .t, .t .pcard__inner, .ch, [data-pro-foot], [data-cue], .demo, .demo .pcard__inner, .force-card, [data-hello-back], .hlayer", { clearProps: "transform,opacity,visibility,filter,zIndex" });
      master = build();
      idx = Math.max(0, stops.findIndex((s) => s.label === label));
      master.seek(stops[idx].label);
      updateHUD();
    }, 220);
  });

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
})();
