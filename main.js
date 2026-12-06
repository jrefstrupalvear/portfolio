/* Joshua Refstrup Alvear — portfolio. Every motion is a card move. */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined";
  const RED = "#b81f2d", BLUE = "#1e3c9e";
  const SUITS = { spade: false, club: false, heart: true, diamond: true }; // true = red

  /* ── Card factory ─────────────────────────────────────────── */
  function cardHTML({ rank, suit, back = "red", body = "", bodyClass = "" }) {
    const red = SUITS[suit] ? " pcard__face--red" : "";
    const idx = `<b>${rank}</b><svg><use href="#s-${suit}"/></svg>`;
    return `<div class="pcard" data-back="${back}"><div class="pcard__inner">
      <div class="pcard__face${red}">
        <span class="idx idx--tl">${idx}</span><span class="idx idx--br">${idx}</span>
        <div class="pcard__body ${bodyClass}">${body}</div>
      </div>
      <div class="pcard__back" aria-hidden="true"></div>
    </div></div>`;
  }
  const inner = (el) => el.querySelector(".pcard__inner");

  /* ── Smooth scroll ────────────────────────────────────────── */
  let lenis = null;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  if (!reduce && typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ lerp: 0.095, wheelMultiplier: 1 });
    window.__lenis = lenis;
    if (hasGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = id === "#top" ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
      else if (target === 0) scrollTo({ top: 0, behavior: "smooth" });
      else target.scrollIntoView({ behavior: "smooth" });
    });
  });

  /* ── Nav state ────────────────────────────────────────────── */
  const nav = $(".nav");
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    nav.classList.toggle("is-hidden", y > lastY + 4 && y > 600);
    if (y < lastY - 4) nav.classList.remove("is-hidden");
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });

  /* ── ACT I: the fan ───────────────────────────────────────── */
  const hero = $("[data-hero]");
  const table = $("[data-fan]");
  const SKILLS = [
    ["A", "spade", "Python"], ["K", "heart", "React"], ["Q", "diamond", "TypeScript"],
    ["J", "club", "PyTorch"], ["10", "spade", "C"], ["9", "heart", "Swift"],
    ["8", "club", "FastAPI"], ["7", "diamond", "Next.js"], ["6", "spade", "Nmap"],
  ];
  const isNarrow = () => innerWidth < 860;
  const fanCount = isNarrow() ? 7 : 9;
  const fanCards = SKILLS.slice(0, fanCount).map(([rank, suit, label], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "fan-card";
    b.setAttribute("aria-label", `Card ${i + 1}, face down. Turn it over.`);
    b.innerHTML = `<div class="fan-card__lift">${cardHTML({
      rank, suit, back: "red", bodyClass: "skillface",
      body: `<svg aria-hidden="true"><use href="#s-${suit}"/></svg><span>${label}</span>`,
    })}</div>`;
    b.dataset.label = label;
    table.appendChild(b);
    return b;
  });
  const fanAngle = (i, n) => {
    const spread = isNarrow() ? 56 : 64;
    return -spread / 2 + (i * spread) / (n - 1);
  };

  // The drawn card
  const drawn = $("[data-drawn]");
  drawn.innerHTML = cardHTML({
    rank: "A", suit: "diamond", back: "red", bodyClass: "drawnface",
    body: `<svg aria-hidden="true"><use href="#s-diamond"/></svg><p>Your card is the work.</p><small>Keep scrolling</small>`,
  });

  // Split the name into letters for the vanish
  const nameEl = $("[data-vanish]");
  $$(".hero__line", nameEl).forEach((line) => {
    line.innerHTML = line.textContent.split(" ")
      .map((w) => `<span class="w">${[...w].map((c) => `<span class="ch">${c}</span>`).join("")}</span>`).join(" ");
  });
  const chars = $$(".ch", nameEl);

  function flipFan(card, faceUp) {
    card.dataset.up = faceUp ? "1" : "";
    card.setAttribute("aria-label", faceUp ? `${card.dataset.label}. Turn it back over.` : "Face-down card. Turn it over.");
    if (!hasGsap || reduce) { inner(card).style.transform = `rotateY(${faceUp ? 0 : 180}deg)`; return; }
    gsap.to(inner(card), { rotationY: faceUp ? 0 : 180, duration: 0.9, ease: "power3.out", overwrite: true });
  }
  fanCards.forEach((c) => c.addEventListener("click", () => flipFan(c, !c.dataset.up)));

  if (hasGsap) {
    fanCards.forEach((c) => gsap.set(inner(c), { rotationY: 180, transformPerspective: 1200 }));
    gsap.set(inner(drawn), { rotationY: 180, transformPerspective: 1400 });
  } else {
    fanCards.forEach((c) => (inner(c).style.transform = "rotateY(180deg)"));
  }

  if (hasGsap && !reduce) {
    // Opening: the deck rises and ribbons into a fan
    const intro = gsap.timeline({ delay: 0.15 });
    intro
      .from(chars, { yPercent: 110, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.022 })
      .from("[data-hero-foot] > *", { y: 24, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, 0.35)
      .fromTo(fanCards, { y: "60vh", rotation: 0 }, { y: 0, duration: 1.1, ease: "expo.out", stagger: 0.03 }, 0.2)
      .to(fanCards, { rotation: (i) => fanAngle(i, fanCount), duration: 1.4, ease: "expo.out", stagger: 0.035 }, 0.95)
      .from("[data-hint]", { opacity: 0, duration: 0.8 }, 1.8);

    // Scrolling: square the deck, vanish the name, draw a card
    const deckCenter = () => {
      const tr = table.getBoundingClientRect();
      const hr = hero.getBoundingClientRect();
      const c = fanCards[0];
      const w = c.offsetWidth, h = w * 1.4;
      const b = parseFloat(getComputedStyle(c).bottom) || 0;
      return { x: tr.left - hr.left, y: hr.height - b - h / 2, w };
    };
    const top = fanCards[fanCards.length - 1];
    const act1 = gsap.timeline({
      scrollTrigger: {
        trigger: hero, start: "top top", end: () => "+=" + innerHeight * 1.5,
        pin: true, scrub: 0.9, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: (st) => {
          if (st.progress > 0.02) fanCards.forEach((c) => c.dataset.up && flipFan(c, false));
        },
      },
    });
    act1
      .to(fanCards, { rotation: 0, duration: 0.3, ease: "power2.inOut", stagger: { each: 0.012, from: "edges" } }, 0)
      .to("[data-hint]", { opacity: 0, duration: 0.1 }, 0)
      .to(chars, {
        opacity: 0, filter: "blur(14px)", yPercent: -40, scale: 1.15,
        duration: 0.32, ease: "power2.in", stagger: { each: 0.006, from: "random" },
      }, 0.12)
      .to("[data-hero-foot]", { opacity: 0, y: -20, duration: 0.25 }, 0.12)
      .set(drawn, { visibility: "visible" }, 0.3)
      .set(top, { opacity: 0 }, 0.3)
      .fromTo(drawn, {
        x: () => deckCenter().x - hero.offsetWidth / 2,
        y: () => deckCenter().y - hero.offsetHeight / 2,
        scale: () => deckCenter().w / drawn.offsetWidth,
        rotation: 0,
      }, { x: 0, y: () => -innerHeight * 0.03, scale: 1, rotation: -3, duration: 0.42, ease: "power3.inOut", immediateRender: false }, 0.3)
      .to(inner(drawn), { rotationY: 0, duration: 0.3, ease: "power2.inOut" }, 0.5)
      .to(fanCards.slice(0, -1), { y: "55vh", duration: 0.4, ease: "power2.in", stagger: 0.01 }, 0.42)
      .to(drawn, { rotation: 0, scale: 1.06, duration: 0.18 }, 0.82);
  } else {
    fanCards.forEach((c, i) => (c.style.transform = `rotate(${fanAngle(i, fanCount)}deg)`));
  }

  /* ── ACT II: deal and flip the features ───────────────────── */
  $$("[data-deal]").forEach((card) => {
    const side = card.dataset.deal === "left" ? -1 : 1;
    const inn = inner(card);
    if (!hasGsap || reduce) return;
    gsap.set(inn, { rotationY: 180, transformPerspective: 1600 });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: card, start: "top 98%", end: "center 58%", scrub: 1 },
    });
    tl.fromTo(card,
      { x: () => side * innerWidth * 0.45, y: 120, rotation: side * -24 },
      { x: 0, y: 0, rotation: side * 2, ease: "power3.out", duration: 1 }, 0)
      .to(inn, { rotationY: 0, ease: "power2.inOut", duration: 0.55 }, 0.42);
  });

  /* ── ACT III: the deal (experience) ───────────────────────── */
  const spread = $(".exp__spread");
  const jobCards = $$(".pcard--job");
  if (hasGsap && !reduce) {
    jobCards.forEach((c) => gsap.set(inner(c), { rotationY: 180, transformPerspective: 1200 }));
    // Measure from the untransformed <li>, so a mid-flight card never skews the math.
    const dealFrom = (job) => {
      const sr = spread.getBoundingClientRect(), jr = job.getBoundingClientRect();
      const w = job.querySelector(".pcard").offsetWidth;
      return { x: sr.left + sr.width / 2 - (jr.left + w / 2), y: Math.min(-180, sr.top - jr.top - 180) };
    };
    $$(".job").forEach((job) => {
      const c = $(".pcard", job), pts = $(".job__points", job);
      const sameRow = $$(".job").filter((j) => Math.abs(j.offsetTop - job.offsetTop) < 4);
      const delay = sameRow.indexOf(job) * 0.16;
      const tl = gsap.timeline({ paused: true, delay, defaults: { ease: "expo.out" } });
      tl.fromTo(c,
        { x: () => dealFrom(job).x, y: () => dealFrom(job).y, rotation: () => gsap.utils.random(-16, 16), opacity: 0 },
        { x: 0, y: 0, rotation: () => gsap.utils.random(-2.2, 2.2), opacity: 1, duration: 1.1 }, 0)
        .to(inner(c), { rotationY: 0, duration: 0.9, ease: "power3.inOut" }, 0.55)
        .fromTo(pts, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8 }, 0.85);
      ScrollTrigger.create({
        trigger: job, start: "top 82%",
        onEnter: () => tl.invalidate().restart(true),
        onLeaveBack: () => tl.pause(0),
      });
    });
  }

  /* ── ACT IV: the color change ─────────────────────────────── */
  const helloCard = $("[data-hello-card]");
  if (helloCard) {
    const HELLO = [
      { w: "Hello.", l: "English", r: "A", s: "heart" },
      { w: "Hola.", l: "Español", r: "A", s: "spade" },
      { w: "Bonjour.", l: "Français", r: "A", s: "diamond" },
      { w: "Hej.", l: "Dansk", r: "A", s: "club" },
    ];
    const face = $(".pcard__face", helloCard);
    const back = $("[data-hello-back]", helloCard);
    const sheen = document.createElement("span");
    sheen.className = "pcard__sheen";
    back.appendChild(sheen);
    let step = 0, backBlue = false;
    const setFace = ({ w, l, r, s }) => {
      $("[data-hello-word]", helloCard).textContent = w;
      $("[data-hello-lang]", helloCard).textContent = l;
      $$("[data-hello-rank]", helloCard).forEach((b) => (b.textContent = r));
      $$("[data-hello-suit]", helloCard).forEach((u) => u.setAttribute("href", `#s-${s}`));
      face.classList.toggle("pcard__face--red", SUITS[s]);
    };
    if (hasGsap && !reduce) {
      gsap.set(inner(helloCard), { transformPerspective: 1300 });
      const loop = gsap.timeline({ repeat: -1, paused: true, repeatDelay: 0 });
      HELLO.forEach((_, i) => {
        loop
          .to(inner(helloCard), { rotationY: 180, duration: 0.85, ease: "power3.inOut" }, "+=1.7")
          .fromTo(sheen, { xPercent: -120 }, { xPercent: 120, duration: 0.75, ease: "power2.inOut" }, ">-0.05")
          .call(() => {
            backBlue = !backBlue;
            gsap.to(back, { "--back": backBlue ? BLUE : RED, duration: 0.45, ease: "power1.inOut" });
          }, null, "<0.22")
          .call(() => { step = (i + 1) % HELLO.length; setFace(HELLO[step]); }, null, ">-0.1")
          .to(inner(helloCard), { rotationY: 360, duration: 0.85, ease: "power3.inOut" }, ">0.2")
          .set(inner(helloCard), { rotationY: 0 });
      });
      ScrollTrigger.create({
        trigger: helloCard, start: "top 85%", end: "bottom 10%",
        onToggle: (st) => (st.isActive ? loop.play() : loop.pause()),
      });
    } else {
      let i = 0;
      setInterval(() => { i = (i + 1) % HELLO.length; setFace(HELLO[i]); }, 2600);
    }
  }

  /* ── ACT V: the force ─────────────────────────────────────── */
  const force = $("[data-force]");
  const forceSub = $("[data-force-sub]");
  const FORCE_N = innerWidth < 560 ? 4 : 5;
  const forceFace = `
    <div class="forceface__top">
      <span class="forceface__name">Joshua Refstrup Alvear</span>
      <span class="forceface__note">Résumé · December 2026</span>
    </div>
    <svg class="heart" aria-hidden="true"><use href="#s-heart"/></svg>
    <a href="assets/Joshua_Refstrup_Alvear_Resume.pdf" download="Joshua_Refstrup_Alvear_Resume.pdf" tabindex="-1"><svg aria-hidden="true"><use href="#i-down"/></svg>Download PDF</a>`;
  const forceCards = Array.from({ length: FORCE_N }, (_, i) => {
    const d = document.createElement("div");
    d.className = "force-card";
    d.innerHTML = `<div class="force-card__lift">${cardHTML({ rank: "J", suit: "heart", back: "blue", bodyClass: "forceface", body: forceFace })}</div>
      <button type="button" class="force-card__hit" aria-label="Pick card ${i + 1} of ${FORCE_N}"></button>`;
    force.appendChild(d);
    return d;
  });
  const forceAngle = (i) => (FORCE_N === 1 ? 0 : -26 + (i * 52) / (FORCE_N - 1));
  const forceX = (i) => (i - (FORCE_N - 1) / 2) * Math.min(innerWidth * 0.07, 70);
  const setForceFan = (instant) => {
    forceCards.forEach((c, i) => {
      const props = { rotation: forceAngle(i), x: forceX(i), y: Math.abs(i - (FORCE_N - 1) / 2) * 14, scale: 1, opacity: 1, filter: "blur(0px)" };
      if (hasGsap) {
        gsap.set(inner(c), { rotationY: 180, transformPerspective: 1300 });
        instant || reduce ? gsap.set(c, props) : gsap.to(c, { ...props, duration: 1, ease: "expo.out", delay: i * 0.04 });
      } else {
        c.style.transform = `translateX(${props.x}px) translateY(${props.y}px) rotate(${props.rotation}deg)`;
        inner(c).style.transform = "rotateY(180deg)";
      }
      c.classList.remove("is-picked", "is-gone");
      $(".force-card__hit", c).hidden = false;
      $("a", c).tabIndex = -1;
    });
  };
  setForceFan(true);
  let resetBtn = null;
  const pick = (chosen) => {
    forceCards.forEach((c) => ($(".force-card__hit", c).hidden = true));
    const others = forceCards.filter((c) => c !== chosen);
    const link = $("a", chosen);
    chosen.classList.add("is-picked");
    others.forEach((c) => c.classList.add("is-gone"));
    if (hasGsap && !reduce) {
      const tl = gsap.timeline();
      tl.to(others, {
        opacity: 0, scale: 0.55, y: "-=50", filter: "blur(12px)", rotation: "+=" + gsap.utils.random(-30, 30),
        duration: 0.7, ease: "power2.in", stagger: { each: 0.06, from: "center" },
      }, 0)
        .to(chosen, { x: 0, y: -10, rotation: 0, scale: 1.22, duration: 0.9, ease: "expo.out" }, 0.25)
        .to(inner(chosen), { rotationY: 0, duration: 0.9, ease: "power3.inOut" }, 0.55)
        .call(() => link.focus({ preventScroll: true }), null, 1.45);
    } else {
      others.forEach((c) => (c.style.opacity = 0));
      chosen.style.transform = "scale(1.2)";
      inner(chosen).style.transform = "rotateY(0deg)";
      link.focus({ preventScroll: true });
    }
    link.tabIndex = 0;
    forceSub.innerHTML = `The Jack of Hearts. Joshua. Every card in that spread was this one; magicians call it a force. `;
    resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "btn btn--chip";
    resetBtn.textContent = "Shuffle and try again";
    resetBtn.style.marginTop = "10px";
    resetBtn.addEventListener("click", () => {
      forceSub.textContent = "Any card. Go on.";
      setForceFan(false);
    });
    forceSub.appendChild(document.createElement("br"));
    forceSub.appendChild(resetBtn);
  };
  forceCards.forEach((c) => $(".force-card__hit", c).addEventListener("click", () => pick(c)));
  if (hasGsap && !reduce) {
    gsap.from(forceCards, {
      rotation: 0, x: 0, y: 40, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.05,
      scrollTrigger: { trigger: force, start: "top 80%" },
    });
  }

  /* ── Index rows: accordion ────────────────────────────────── */
  $$(".row__head").forEach((btn) => {
    btn.addEventListener("click", () => {
      const row = btn.closest(".row");
      const open = !row.classList.contains("is-open");
      row.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* ── Copy email ───────────────────────────────────────────── */
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    const label = $("[data-copy-label]", b);
    try { await navigator.clipboard.writeText(b.dataset.copy); label.textContent = "Copied"; }
    catch { label.textContent = "Press ⌘C"; }
    setTimeout(() => (label.textContent = "Copy"), 1800);
  }));

  /* ── Demo: BotHunterX pipeline ────────────────────────────── */
  (function pipeline() {
    const canvas = $("[data-pipe-canvas]");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const counts = { seen: 0, cleared: 0, flagged: 0 };
    const out = Object.fromEntries(Object.keys(counts).map((k) => [k, $(`[data-count="${k}"]`)]));
    let W = 0, H = 0, dpr = 1, running = false, last = 0, spawnT = 0;
    const hosts = [], sparks = [];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const size = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const lane = (y) => Math.min(3, Math.floor((y / H) * 4));
    const spawn = () => {
      hosts.push({ x: 18 + rnd() * (W - 36), y: -6, vy: 72 + rnd() * 34, vx: 0, state: "new", suspect: rnd() < 0.34, a: 1, r: 4.2, t: 0 });
      counts.seen++;
    };
    const step = (dt) => {
      spawnT -= dt;
      if (spawnT <= 0) { spawn(); spawnT = 0.22 + rnd() * 0.26; }
      for (const h of hosts) {
        h.t += dt;
        const L = lane(h.y);
        if (h.state === "new" && L >= 1) {
          if (h.suspect) h.state = "suspect";
          else { h.state = "cleared"; h.vx = (h.x < W / 2 ? -1 : 1) * (40 + rnd() * 30); counts.cleared++; }
        }
        if (h.state === "suspect" && L === 2) { h.vx = Math.sin(h.t * 18) * 30; h.vy = 46; }
        if (h.state === "suspect" && L === 3) h.vx *= 0.9;
        if (h.state === "suspect" && L === 3 && h.y > H * 0.86) {
          h.state = "dead"; counts.flagged++;
          for (let k = 0; k < 9; k++) {
            const a = (k / 9) * Math.PI * 2;
            sparks.push({ x: h.x, y: h.y, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, life: 0.5 });
          }
        }
        if (h.state === "cleared") { h.a -= dt * 0.9; h.vy *= 0.985; }
        h.x += h.vx * dt; h.y += h.vy * dt;
      }
      for (let i = hosts.length - 1; i >= 0; i--) if (hosts[i].state === "dead" || hosts[i].a <= 0 || hosts[i].y > H + 10) hosts.splice(i, 1);
      for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.92; s.vy *= 0.92; s.life -= dt; }
      for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].life <= 0) sparks.splice(i, 1);
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const h of hosts) {
        ctx.globalAlpha = Math.max(0, h.a);
        ctx.beginPath();
        if (h.state === "suspect") {
          ctx.fillStyle = RED;
          ctx.arc(h.x, h.y, h.r + 0.6, 0, Math.PI * 2); ctx.fill();
          if (lane(h.y) === 2) {
            ctx.globalAlpha = 0.35; ctx.strokeStyle = RED; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(h.x, h.y, 8 + (h.t * 20) % 10, 0, Math.PI * 2); ctx.stroke();
          }
        } else if (h.state === "cleared") {
          ctx.strokeStyle = "#17171b"; ctx.lineWidth = 1.6;
          ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.stroke();
        } else {
          ctx.fillStyle = "#17171b";
          ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.fillStyle = RED;
      for (const s of sparks) { ctx.globalAlpha = Math.max(0, s.life * 2); ctx.fillRect(s.x - 1.2, s.y - 1.2, 2.4, 2.4); }
      ctx.globalAlpha = 1;
      for (const k in counts) out[k].textContent = counts[k];
    };
    const loop = (t) => {
      if (!running) return;
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      step(dt); draw();
      requestAnimationFrame(loop);
    };
    size();
    addEventListener("resize", size);
    if (reduce) { for (let i = 0; i < 260; i++) step(0.03); draw(); return; }
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; size(); last = performance.now(); requestAnimationFrame(loop); }
      else if (!e.isIntersecting) running = false;
    }, { threshold: 0.1 }).observe(canvas);
  })();

  /* ── Demo: AILO dot ring ──────────────────────────────────── */
  (function ring() {
    const svg = $("[data-ring]");
    if (!svg) return;
    const qEl = $("[data-ring-q]"), aEl = $("[data-ring-answers]");
    const NS = "http://www.w3.org/2000/svg";
    const C = 150, R = 92, N = 10;
    const Q = [
      ["Where does most of your data live today?", ["Spreadsheets", "A few apps", "One warehouse"]],
      ["How do teams find the numbers they need?", ["Ask someone", "Shared reports", "Dashboards"]],
      ["Is your data structured the same way everywhere?", ["Not really", "Mostly", "Yes"]],
      ["Have you trained a predictive model?", ["Not yet", "Pilots", "In production"]],
      ["Who owns data quality?", ["Nobody yet", "IT", "A data team"]],
    ];
    const track = document.createElementNS(NS, "circle");
    Object.entries({ cx: C, cy: C, r: R, fill: "none", stroke: "rgba(23,23,27,.18)", "stroke-width": 1.2, "stroke-dasharray": "2 5" })
      .forEach(([k, v]) => track.setAttribute(k, v));
    svg.appendChild(track);
    const rr = (a, b) => a + Math.random() * (b - a);
    const dots = Array.from({ length: N }, (_, i) => {
      const el = document.createElementNS(NS, "circle");
      el.setAttribute("r", 9);
      el.setAttribute("fill", i % 3 === 0 ? RED : "#17171b");
      svg.appendChild(el);
      const ang = rr(0, Math.PI * 2), rad = rr(0, 62);
      return { el, bx: C + Math.cos(ang) * rad, by: C + Math.sin(ang) * rad, dx: 0, dy: 0, px: 0, py: 0,
        ph: rr(0, 6.28), sp: rr(0.4, 0.9), amp: rr(8, 16), mig: 0, r: 9,
        rx: C + Math.cos(-Math.PI / 2 + (i / N) * Math.PI * 2) * R, ry: C + Math.sin(-Math.PI / 2 + (i / N) * Math.PI * 2) * R };
    });
    let mx = -999, my = -999, filled = 0, qi = 0;
    const toSvg = (e) => {
      const r = svg.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width) * 300; my = ((e.clientY - r.top) / r.height) * 300;
    };
    svg.addEventListener("pointermove", toSvg);
    svg.addEventListener("pointerleave", () => { mx = my = -999; });
    // One write path: every behaviour feeds into this tick.
    const tick = (t) => {
      const s = t / 1000;
      for (const d of dots) {
        const idleX = d.bx + Math.cos(s * d.sp + d.ph) * d.amp;
        const idleY = d.by + Math.sin(s * d.sp * 1.3 + d.ph) * d.amp;
        let x = idleX + (d.rx - idleX) * d.mig, y = idleY + (d.ry - idleY) * d.mig;
        const dx = x - mx, dy = y - my, dist = Math.hypot(dx, dy), RAD = 70;
        if (dist < RAD && d.mig < 0.5) {
          const f = Math.pow(1 - dist / RAD, 2) * 46;
          d.px += ((dx / (dist || 1)) * f - d.px) * 0.18; d.py += ((dy / (dist || 1)) * f - d.py) * 0.18;
        } else { d.px *= 0.9; d.py *= 0.9; }
        x += d.px * (1 - d.mig); y += d.py * (1 - d.mig);
        d.el.setAttribute("cx", x.toFixed(2)); d.el.setAttribute("cy", y.toFixed(2));
        d.el.setAttribute("r", d.r.toFixed(2));
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const migrate = (d, i) => {
      if (hasGsap && !reduce) gsap.to(d, { mig: 1, r: 6.5, duration: 1.4, ease: "power2.inOut", delay: i * 0.1 });
      else { d.mig = 1; d.r = 6.5; }
    };
    const render = () => {
      aEl.innerHTML = "";
      if (filled >= N) {
        qEl.textContent = "Ring complete. In the real survey, the ranked read-out appears here.";
        const b = document.createElement("button");
        b.type = "button"; b.textContent = "Run it again";
        b.addEventListener("click", () => {
          filled = 0; qi = 0;
          dots.forEach((d) => (hasGsap && !reduce ? gsap.to(d, { mig: 0, r: 9, duration: 1.1, ease: "power2.inOut" }) : (d.mig = 0, d.r = 9)));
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
          if (hasGsap && !reduce) gsap.fromTo(qEl, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
          render();
        });
        aEl.appendChild(b);
      });
    };
    render();
  })();

  /* ── Demo: spell checker (trie + edit distance + bigrams) ─── */
  (function spell() {
    const input = $("[data-spell-input]");
    if (!input) return;
    const renderEl = $("[data-spell-render]"), list = $("[data-spell-cands]");
    let lex = null;
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

    function build(data) {
      const root = { c: {}, w: null };
      const freq = new Map(), bigram = new Map();
      data.w.forEach((w, i) => {
        freq.set(w, data.f[i]);
        let n = root;
        for (const ch of w) n = n.c[ch] || (n.c[ch] = { c: {}, w: null });
        n.w = w;
      });
      data.b.forEach(([a, b, n]) => bigram.set(data.w[a] + " " + data.w[b], n));
      return { root, freq, bigram };
    }

    // Trie traversal with an optimal-string-alignment DP row (edit distance ≤ 2, transpositions count once)
    function candidates(word, max = 2) {
      const out = [];
      const first = Array.from({ length: word.length + 1 }, (_, i) => i);
      const walk = (node, ch, prevCh, row, prevRow) => {
        const cur = [row[0] + 1];
        for (let i = 1; i <= word.length; i++) {
          let v = Math.min(cur[i - 1] + 1, row[i] + 1, row[i - 1] + (word[i - 1] === ch ? 0 : 1));
          if (prevRow && i > 1 && word[i - 1] === prevCh && word[i - 2] === ch) v = Math.min(v, prevRow[i - 2] + 1);
          cur.push(v);
        }
        if (node.w && cur[word.length] <= max) out.push([node.w, cur[word.length]]);
        if (Math.min(...cur) <= max) for (const k in node.c) walk(node.c[k], k, ch, cur, row);
      };
      for (const k in lex.root.c) walk(lex.root.c[k], k, null, first, null);
      return out;
    }

    function rank(word, prev) {
      return candidates(word).map(([w, d]) => {
        const f = Math.log(1 + (lex.freq.get(w) || 0));
        const b = prev ? Math.log(1 + (lex.bigram.get(prev + " " + w) || 0)) : 0;
        return { w, d, score: f + 2.4 * b - 2.6 * d };
      }).sort((a, b) => b.score - a.score).slice(0, 4);
    }

    function update() {
      if (!lex) return;
      const words = input.value.toLowerCase().match(/[a-z']+/g) || [];
      let focus = -1, best = null;
      const shown = words.map((w, i) => {
        const clean = w.replace(/'/g, "");
        if (lex.freq.has(clean) || clean.length < 2) return esc(w);
        const prev = i > 0 ? words[i - 1] : null;
        const r = rank(clean, prev);
        focus = i; best = { word: w, prev, r };
        return r.length ? `<span class="fix">${esc(r[0].w)}</span>` : `<span class="bad">${esc(w)}</span>`;
      });
      renderEl.innerHTML = shown.join(" ") || "&nbsp;";
      list.innerHTML = "";
      if (!best) {
        list.innerHTML = `<li class="spell__empty">Every word checks out. Try misspelling one.</li>`;
        return;
      }
      if (!best.r.length) {
        list.innerHTML = `<li class="spell__empty">No candidates within two edits of “${esc(best.word)}” in this vocabulary.</li>`;
        return;
      }
      const top = best.r[0].score, low = Math.min(...best.r.map((c) => c.score));
      best.r.forEach((c) => {
        const pct = top === low ? 1 : 0.18 + 0.82 * ((c.score - low) / (top - low));
        const li = document.createElement("li");
        li.innerHTML = `<span>${esc(c.w)} <small style="color:var(--ink-dim)">· ${c.d} edit${c.d > 1 ? "s" : ""}</small></span><span class="spell__bar"><i style="transform:scaleX(${pct.toFixed(3)})"></i></span>`;
        list.appendChild(li);
      });
      const ctxNote = document.createElement("li");
      ctxNote.className = "spell__empty";
      ctxNote.textContent = best.prev ? `Ranked for “${best.word}” after “${best.prev}”.` : `Ranked for “${best.word}”.`;
      list.appendChild(ctxNote);
    }

    renderEl.textContent = "Loading the vocabulary…";
    fetch("assets/lexicon.json")
      .then((r) => r.json())
      .then((d) => { lex = build(d); update(); })
      .catch(() => { renderEl.textContent = "The vocabulary didn’t load. Serve this folder over HTTP to try the demo."; });
    input.addEventListener("input", update);
  })();

  /* ── Late layout: refresh once fonts settle ───────────────── */
  if (hasGsap) {
    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
    addEventListener("load", () => ScrollTrigger.refresh());
  }
})();
