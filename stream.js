(() => {
  "use strict";

  if (window.__RA_HAD_LOADED__) return;
  window.__RA_HAD_LOADED__ = true;

  const doc = document;
  const host = doc.documentElement || doc.body;
  if (!host) return;

  const state = { busy: false, dragMoves: 0, lastDirection: 0, streak: 0 };
  const root = doc.createElement("div");
  root.id = "ra-had-root";
  root.style.cssText = [
    "position:fixed", "inset:0", "z-index:2147483647",
    "pointer-events:none", "transform:translateZ(0)"
  ].join(";");
  host.appendChild(root);

  const style = doc.createElement("style");
  style.textContent = `
    #ra-had-root * { box-sizing:border-box; }
    .rahad-fixed { position:fixed; pointer-events:auto; transform:translateZ(0); }
    .rahad-orb {
      left:68vw; top:52vh; width:78px; height:78px;
      border-radius:50%; touch-action:none; cursor:grab;
      display:grid; place-items:center;
      filter:drop-shadow(0 0 12px rgba(220,0,255,.6));
      user-select:none; -webkit-user-select:none; will-change:left,top;
    }
    .rahad-orb:active { cursor:grabbing; }
    .rahad-glow {
      position:absolute; inset:-13px; border-radius:50%;
      background:conic-gradient(#ff00e5,#ffe600,#00ff88,#00e5ff,#8c00ff,#ff00e5);
      filter:blur(13px) saturate(1.8); opacity:.9; pointer-events:none;
      animation:rahad-spin 6s linear infinite, rahad-pulse 2.2s ease-in-out infinite;
    }
    .rahad-logo {
      position:absolute; inset:0; width:100%; height:100%;
      object-fit:cover; border-radius:50%; border:2px solid #f0a5ff;
      pointer-events:none;
    }
    .rahad-ring {
      position:absolute; inset:-4px; border-radius:50%; pointer-events:none;
      border:2px solid transparent;
      background:conic-gradient(#00f5ff,#fff 10%,transparent 20%,#ff2a4b 38%,#ffe600 46%,transparent 56%,#ff00e5 74%,#00ff88 90%) border-box;
      -webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);
      -webkit-mask-composite:xor; mask-composite:exclude;
      animation:rahad-spin 4s linear infinite;
    }
    .rahad-name {
      position:absolute; left:50%; bottom:calc(100% + 12px);
      transform:translateX(-50%); padding:5px 10px; border-radius:20px;
      color:#fff; font:900 10px/1.1 Arial,sans-serif; letter-spacing:1.7px;
      white-space:nowrap; background:rgba(12,5,20,.88);
      border:1px solid rgba(235,90,255,.9);
      box-shadow:0 0 14px rgba(220,0,255,.55);
      text-shadow:0 0 8px #ff42f5; pointer-events:none;
    }

    /* Visible only while the RA HAD script is active. */
    .rahad-active-frame {
      position:fixed; inset:5px; z-index:1; pointer-events:none;
      border:4px solid #FFD700; border-radius:5px;
      box-shadow:0 0 14px #FFD700, 0 0 30px rgba(255,215,0,.98),
        0 0 58px rgba(255,215,0,.72), 0 0 86px rgba(255,190,0,.35),
        inset 0 0 22px rgba(255,215,0,.42);
      animation:rahad-border-glow 1.8s ease-in-out infinite alternate;
    }
    @keyframes rahad-border-glow {
      from { box-shadow:0 0 12px #FFD700,0 0 26px rgba(255,215,0,.82),0 0 46px rgba(255,190,0,.4),inset 0 0 14px rgba(255,215,0,.28); }
      to { box-shadow:0 0 22px #FFD700,0 0 48px rgba(255,215,0,1),0 0 78px rgba(255,190,0,.72),inset 0 0 28px rgba(255,215,0,.5); }
    }

    .rahad-analysis { position:fixed; inset:0; pointer-events:none; overflow:hidden; z-index:5; }
    .rahad-scan-horizontal {
      position:absolute; left:0; width:100%; height:12px;
      opacity:0; pointer-events:none;
    }
    .rahad-scan-vertical {
      position:absolute; top:0; height:100%; width:12px;
      opacity:0; pointer-events:none;
    }
    .rahad-scan-green {
      background:#00D957;
      box-shadow:0 0 14px #00D957,0 0 32px #00D957,0 0 54px rgba(0,217,87,.88);
    }
    .rahad-scan-red {
      background:#E0002B;
      box-shadow:0 0 14px #E0002B,0 0 32px #E0002B,0 0 54px rgba(224,0,43,.88);
    }
    .rahad-scan-yellow {
      background:#E6B800;
      box-shadow:0 0 14px #E6B800,0 0 34px #E6B800,0 0 56px rgba(230,184,0,.9);
    }

    /* Candle only: transparent surroundings, no card, label or panel. */
    .rahad-signal-candle {
      position:fixed; left:50%; top:56%;
      transform:translate(-50%,-50%);
      width:30px; height:115px;
      display:flex; align-items:center; justify-content:center;
      pointer-events:none; z-index:10;
      animation:rahad-candle-appear .3s ease-out both;
    }
    .rahad-signal-wick {
      position:absolute; width:4px; height:100%;
      border-radius:5px; background:var(--c);
      box-shadow:0 0 12px var(--c),0 0 25px var(--glow);
    }
    .rahad-signal-body {
      position:relative; width:29px; height:65px;
      border-radius:4px; background:var(--c);
      box-shadow:0 0 15px var(--c),0 0 35px var(--glow),
        inset 0 0 7px rgba(255,255,255,.4);
    }
    @keyframes rahad-candle-appear {
      from { opacity:0; transform:translate(-50%,-40%) scale(.7); }
      to { opacity:1; transform:translate(-50%,-50%) scale(1); }
    }
    @keyframes rahad-spin { to { transform:rotate(360deg); } }
    @keyframes rahad-pulse { 50% { opacity:.55; transform:scale(1.13) rotate(180deg); } }
    @media (prefers-reduced-motion:reduce) {
      .rahad-glow,.rahad-ring,.rahad-active-frame { animation:none !important; }
    }
  `;
  host.appendChild(style);

  // The yellow screen frame exists only while this injected bot is active.
  const activeFrame = doc.createElement("div");
  activeFrame.className = "rahad-active-frame";
  root.appendChild(activeFrame);

  const orb = doc.createElement("div");
  orb.className = "rahad-fixed rahad-orb";
  orb.innerHTML = `
    <div class="rahad-glow"></div>
    <div class="rahad-name">RA HAD</div>
    <img class="rahad-logo" alt="RA HAD logo">
    <div class="rahad-ring"></div>
  `;
  const logo = orb.querySelector(".rahad-logo");
  const scriptUrl = document.currentScript?.src || location.href;
  logo.src = new URL("./ra-had-logo.jpg", scriptUrl).href;
  root.appendChild(orb);


  function animate(el, keyframes, duration, delay = 0) {
    return el.animate(keyframes, {
      duration, delay, easing:"ease-in-out", fill:"forwards"
    });
  }

  function runAnalysis() {
    if (state.busy) return;
    state.busy = true;

    const ANALYSIS_DURATION = 4000;
    const PASS_DURATION = 1000;
    const overlay = doc.createElement("div");
    overlay.className = "rahad-analysis";
    root.appendChild(overlay);

    // Four full-screen scanning passes, exactly one second each.
    const passes = [
      { cls:"rahad-scan-horizontal rahad-scan-green", frames:[
        {top:"-12px",opacity:0}, {top:"0px",opacity:1},
        {top:"calc(100% - 12px)",opacity:1}, {top:"100%",opacity:0}
      ]},
      { cls:"rahad-scan-horizontal rahad-scan-red", frames:[
        {top:"100%",opacity:0}, {top:"calc(100% - 12px)",opacity:1},
        {top:"0px",opacity:1}, {top:"-12px",opacity:0}
      ]},
      { cls:"rahad-scan-vertical rahad-scan-yellow", frames:[
        {left:"-12px",opacity:0}, {left:"0px",opacity:1},
        {left:"calc(100% - 12px)",opacity:1}, {left:"100%",opacity:0}
      ]},
      { cls:"rahad-scan-vertical rahad-scan-yellow", frames:[
        {left:"100%",opacity:0}, {left:"calc(100% - 12px)",opacity:1},
        {left:"0px",opacity:1}, {left:"-12px",opacity:0}
      ]}
    ];

    passes.forEach((pass, index) => {
      const line = doc.createElement("div");
      line.className = pass.cls;
      overlay.appendChild(line);
      animate(line, pass.frames, PASS_DURATION, index * PASS_DURATION);
    });

    window.setTimeout(() => {
      overlay.remove();

      // Existing random direction behavior is retained; it is not market analysis.
      let direction = Math.random() < .5 ? 1 : -1;
      if (direction === state.lastDirection && state.streak >= 2) {
        direction = -direction;
      }
      state.streak = direction === state.lastDirection ? state.streak + 1 : 1;
      state.lastDirection = direction;

      const isUp = direction > 0;
      const color = isUp ? "#00ff88" : "#ff1744";
      const glow = isUp ? "rgba(0,255,136,.8)" : "rgba(255,23,68,.8)";

      const candle = doc.createElement("div");
      candle.className = "rahad-signal-candle";
      candle.style.setProperty("--c", color);
      candle.style.setProperty("--glow", glow);
      candle.innerHTML = `
        <div class="rahad-signal-wick"></div>
        <div class="rahad-signal-body"></div>
      `;
      root.appendChild(candle);

      window.setTimeout(() => {
        candle.remove();
        state.busy = false;
      }, 4000);
    }, ANALYSIS_DURATION);
  }

  let pointerStart = null;
  let dragFrame = 0;
  let pendingPosition = null;
  let suppressNextClick = false;

  orb.addEventListener("pointerdown", event => {
    if (event.button !== undefined && event.button !== 0) return;
    const rect = orb.getBoundingClientRect();
    pointerStart = {
      x:event.clientX, y:event.clientY,
      left:rect.left, top:rect.top, id:event.pointerId,
      moved:false
    };
    pendingPosition = null;
    suppressNextClick = false;
    try { orb.setPointerCapture(event.pointerId); } catch (_) {}
    event.preventDefault();
  });

  orb.addEventListener("pointermove", event => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    if (!pointerStart.moved && Math.hypot(dx, dy) < 5) return;

    pointerStart.moved = true;
    suppressNextClick = true;
    const rect = orb.getBoundingClientRect();
    const maxX = Math.max(0, window.innerWidth - rect.width);
    const maxY = Math.max(0, window.innerHeight - rect.height);
    pendingPosition = {
      left:Math.max(0, Math.min(maxX, pointerStart.left + dx)),
      top:Math.max(0, Math.min(maxY, pointerStart.top + dy))
    };

    if (!dragFrame) {
      dragFrame = window.requestAnimationFrame(() => {
        dragFrame = 0;
        if (!pendingPosition) return;
        orb.style.left = pendingPosition.left + "px";
        orb.style.top = pendingPosition.top + "px";
        pendingPosition = null;
      });
    }
  });

  const finishPointer = event => {
    if (!pointerStart || (event && pointerStart.id !== event.pointerId)) return;
    if (dragFrame) {
      window.cancelAnimationFrame(dragFrame);
      dragFrame = 0;
    }
    if (pendingPosition) {
      orb.style.left = pendingPosition.left + "px";
      orb.style.top = pendingPosition.top + "px";
      pendingPosition = null;
    }
    if (pointerStart.moved) suppressNextClick = true;
    pointerStart = null;
  };
  orb.addEventListener("pointerup", finishPointer);
  orb.addEventListener("pointercancel", finishPointer);
  window.addEventListener("resize", () => {
    const rect = orb.getBoundingClientRect();
    const x = Math.max(0, Math.min(window.innerWidth - rect.width, rect.left));
    const y = Math.max(0, Math.min(window.innerHeight - rect.height, rect.top));
    orb.style.left = x + "px";
    orb.style.top = y + "px";
  }, {passive:true});

  orb.addEventListener("click", () => {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    runAnalysis();
  });
})();
