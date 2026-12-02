/* ==========================================================
   NEW PRATIBHA DIGITAL STUDIO
   OPEN GOLD LOGO REVEAL — NO CAMERA ASSEMBLY / NO BADGE
   5-second sequence; original logo artwork is not altered.
========================================================== */
(() => {
  "use strict";

  const canvas = document.getElementById("camera-scene");
  const stage = document.getElementById("camera-stage");
  const brand = document.querySelector(".brand-lockup");
  const logo = brand && brand.querySelector(".brand-logo");
  if (!canvas || !stage || !brand || !logo) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = reduced ? 900 : 4800;
  let width = 0, height = 0, dpr = 1, points = [], imageReady = false;
  let raf = 0, startTime = 0, finished = false;

  function resize() {
    const rect = stage.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildContour();
  }

  function logoRect() {
    const r = logo.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  }

  function buildContour() {
    points = [];
    if (!imageReady || reduced) return;
    const sample = document.createElement("canvas");
    const size = 180;
    sample.width = size;
    sample.height = size;
    const sc = sample.getContext("2d", { willReadFrequently: true });
    sc.drawImage(logo, 0, 0, size, size);
    const data = sc.getImageData(0, 0, size, size).data;
    const bright = (x, y) => {
      if (x < 0 || y < 0 || x >= size || y >= size) return false;
      const i = (y * size + x) * 4;
      return data[i + 3] > 30 && (data[i] + data[i + 1] + data[i + 2]) / 3 > 58;
    };
    let cx = 0, cy = 0, count = 0;
    for (let y = 1; y < size - 1; y += 1) {
      for (let x = 1; x < size - 1; x += 1) {
        if (!bright(x, y)) continue;
        if (!bright(x - 1, y) || !bright(x + 1, y) || !bright(x, y - 1) || !bright(x, y + 1)) {
          points.push({ x, y });
          cx += x; cy += y; count++;
        }
      }
    }
    if (!count) return;
    cx /= count; cy /= count;
    points.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
    // Keep the original artwork untouched; this is only a light-trace sampling map.
  }

  function draw(progress, now) {
    ctx.clearRect(0, 0, width, height);
    const r = logoRect();
    if (!imageReady || !r.w || !r.h) return;

    const reveal = Math.max(0, Math.min(1, (progress - 0.58) / 0.25));
    if (reveal > 0) {
      ctx.save();
      ctx.globalAlpha = reveal;
      ctx.shadowColor = "rgba(232,190,94,.48)";
      ctx.shadowBlur = 22;
      ctx.drawImage(logo, r.x, r.y, r.w, r.h);
      ctx.restore();
    }

    if (points.length && progress < 0.88) {
      const trace = Math.min(1, progress / 0.72);
      const total = Math.floor(points.length * trace);
      const sx = r.w / 180, sy = r.h / 180;
      ctx.save();
      ctx.fillStyle = "rgba(255,248,220,.98)";
      ctx.shadowColor = "rgba(255,190,74,.98)";
      ctx.shadowBlur = 12;
      for (let i = 0; i < total; i += 2) {
        const p = points[i];
        const x = r.x + p.x * sx, y = r.y + p.y * sy;
        ctx.beginPath();
        ctx.arc(x, y, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (progress > 0.58 && progress < 0.96) {
      const sweep = (progress - 0.58) / 0.38;
      const x = r.x - r.w * 0.7 + (r.w * 2.4 * sweep);
      const grad = ctx.createLinearGradient(x - 26, 0, x + 26, 0);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(.5, "rgba(255,245,210,.75)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = grad;
      ctx.fillRect(x - 26, r.y - 20, 52, r.h + 40);
      ctx.restore();
    }

    if (progress > 0.22 && progress < 0.82) {
      const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      const fade = Math.sin(Math.PI * (progress - 0.22) / 0.60);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i / 10) + .12;
        const reach = Math.max(width, height) * .85;
        const spread = .055;
        const grad = ctx.createLinearGradient(cx, cy, cx + Math.cos(angle) * reach, cy + Math.sin(angle) * reach);
        grad.addColorStop(0, "rgba(255,213,130," + (.12 * fade) + ")");
        grad.addColorStop(.45, "rgba(218,168,82," + (.035 * fade) + ")");
        grad.addColorStop(1, "rgba(218,168,82,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle - spread) * reach, cy + Math.sin(angle - spread) * reach);
        ctx.lineTo(cx + Math.cos(angle + spread) * reach, cy + Math.sin(angle + spread) * reach);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    if (progress > 0.18 && progress < 0.82) {
      const pulse = .08 + .13 * (0.5 + 0.5 * Math.sin(now / 190));
      const glow = ctx.createRadialGradient(r.x + r.w/2, r.y + r.h/2, 2, r.x + r.w/2, r.y + r.h/2, r.w * 1.2);
      glow.addColorStop(0, "rgba(230,178,75," + pulse + ")");
      glow.addColorStop(1, "rgba(230,178,75,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
    }
  }

  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(raf);
    brand.classList.add("reveal");
    canvas.style.opacity = "0";
    window.__npdLoaderComplete = true;
    window.dispatchEvent(new Event("npd-loader-complete"));
  }

  function frame(now) {
    if (!startTime) startTime = now;
    const elapsed = now - startTime;
    const p = Math.min(1, elapsed / duration);
    draw(p, now);
    if (p < 1) raf = requestAnimationFrame(frame);
    else finish();
  }

  function start() {
    resize();
    if (reduced) {
      brand.classList.add("reveal");
      finish();
      return;
    }
    brand.classList.add("logo-sequence");
    raf = requestAnimationFrame(frame);
  }

  logo.addEventListener("load", () => { imageReady = true; resize(); }, { once: true });
  if (logo.complete && logo.naturalWidth) imageReady = true;

  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener("resize", resize, { passive: true });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();