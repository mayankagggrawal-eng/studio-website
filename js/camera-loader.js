(() => {
  "use strict";

  const canvas = document.querySelector("#camera-scene");
  const stage = document.querySelector("#camera-stage");
  const brand = document.querySelector(".brand-lockup");
  const status = document.querySelector("#sequence-status");
  if (!canvas || !stage || !brand || !status) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) {
    brand.classList.add("reveal");
    status.textContent = "CAPTURING TIMELESS MEMORIES";
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const logo = new Image();
  logo.src = "/assets/logo/logo.webp";
  let width = 0, height = 0, dpr = 1, raf = 0, start = 0;
  const duration = 6.2;
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => { v = clamp(v); return 1 - Math.pow(1 - v, 3); };
  const gold = "#d9b66e";
  const bright = "#f5e4b5";

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resize, { passive: true });
  resize();

  function strokePath(points, progress, lineWidth = 1.35, alpha = 1) {
    const total = points.length - 1;
    const scaled = clamp(progress) * total;
    const full = Math.floor(scaled);
    const partial = scaled - full;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = gold;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.shadowColor = gold;
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i <= full; i++) ctx.lineTo(points[i][0], points[i][1]);
    if (full < total) {
      const a = points[full], b = points[full + 1];
      ctx.lineTo(a[0] + (b[0] - a[0]) * partial, a[1] + (b[1] - a[1]) * partial);
    }
    ctx.stroke();
    ctx.restore();
  }

  function ring(x, y, radius, progress, alpha = 1, lineWidth = 1.4) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = gold;
    ctx.lineWidth = lineWidth;
    ctx.shadowColor = gold;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(progress));
    ctx.stroke();
    ctx.restore();
  }

  function render(now) {
    if (!start) start = now;
    const elapsed = (now - start) / 1000;
    const t = clamp(elapsed / duration);
    const mobile = width < 700;
    const cx = width / 2;
    const cy = height * (mobile ? .405 : .43);
    const scale = Math.min(width / 760, height / 540, 1) * (mobile ? .83 : 1);
    const draw = (x, y, w, h, p) => {
      const pts = [[x,y],[x+w*.78,y],[x+w,y+h*.18],[x+w,y+h*.82],[x+w*.78,y+h],[x,y+h],[x,y]];
      strokePath(pts,p,1.6);
    };

    ctx.clearRect(0, 0, width, height);
    const lineProgress = ease(elapsed / 1.45);
    const assembly = ease((elapsed - 1.35) / 1.45);
    const zoom = ease((elapsed - 2.85) / 1.35);
    const aperture = ease((elapsed - 4.15) / .85);
    const reveal = ease((elapsed - 5.05) / .85);

    if (elapsed < 4.35) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale * (1 + zoom * 1.55), scale * (1 + zoom * 1.55));
      ctx.translate(-cx, -cy);
      const x = cx - 220, y = cy - 105, w = 440, h = 210;
      draw(x, y, w, h, lineProgress);
      strokePath([[x+44,y+12],[x+44,y+h-12],[x+4,y+h-12],[x+4,y+12],[x+44,y+12]],lineProgress,1.2,.85);
      strokePath([[cx-72,y],[cx-60,y-34],[cx-25,y-47],[cx+48,y-47],[cx+68,y-22],[cx+68,y]],lineProgress,1.3);
      strokePath([[cx-28,y-46],[cx-28,y-63],[cx+34,y-63],[cx+34,y-46]],lineProgress,1.1);
      strokePath([[x+w-28,y+22],[x+w-18,y+38],[x+w-18,y+h-38],[x+w-28,y+h-22]],lineProgress,1.1);
      const lensR = 78;
      ring(cx,cy,lensR, lineProgress, .95, 1.8);
      ring(cx,cy,lensR-9, assembly, .75, 1);
      ring(cx,cy,lensR+12, assembly, .55, 1);
      ring(cx,cy,lensR+25, assembly, .7, 1.2);
      if (assembly > 0) {
        for(let i=0;i<3;i++) {
          const p=clamp((assembly-i*.16)*1.4);
          ring(cx,cy,lensR+35+i*13,p,.65,1);
        }
      }
      ctx.restore();
    }

    if (elapsed >= 3.0 && elapsed < 5.25) {
      const r = Math.min(width,height) * (.12 + zoom * .46);
      const alpha = clamp((elapsed-3)/.35);
      ctx.save();
      ctx.globalAlpha = alpha;
      const glow = ctx.createRadialGradient(cx,cy,2,cx,cy,r*1.25);
      glow.addColorStop(0,"rgba(220,190,125,.12)");
      glow.addColorStop(.7,"rgba(160,120,60,.035)");
      glow.addColorStop(1,"rgba(0,0,0,0)");
      ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(cx,cy,r*1.25,0,Math.PI*2); ctx.fill();
      ring(cx,cy,r,1, .9, 2);
      ring(cx,cy,r*.88,1,.42,1);
      ctx.save();
      ctx.translate(cx,cy);
      ctx.rotate(-.25);
      ctx.strokeStyle=bright; ctx.lineWidth=1.3; ctx.globalAlpha=.6;
      ctx.beginPath(); ctx.ellipse(0,0,r*.48,r*.19,0,0,Math.PI*2); ctx.stroke();
      ctx.restore();

      // Six overlapping iris blades retract radially as the aperture opens.
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3 + (1-aperture)*.18;
        const inner=r*(.13+aperture*.48);
        const outer=r*.78;
        ctx.save(); ctx.translate(cx,cy); ctx.rotate(a);
        ctx.globalAlpha=.75; ctx.fillStyle="rgba(15,14,12,.88)";
        ctx.strokeStyle=gold; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(inner,-r*.13); ctx.lineTo(outer,-r*.31); ctx.lineTo(outer,r*.17); ctx.lineTo(inner,r*.13); ctx.closePath();
        ctx.fill(); ctx.stroke(); ctx.restore();
      }
      ctx.restore();
    }

    if (elapsed >= 4.95) {
      const r = Math.min(width,height) * .18;
      ctx.save();
      ctx.globalAlpha = reveal;
      if (logo.complete && logo.naturalWidth) {
        const size = Math.min(width,height) * .17;
        ctx.shadowColor = "rgba(226,190,111,.65)";
        ctx.shadowBlur = 24;
        ctx.drawImage(logo,cx-size/2,cy-size/2,size,size);
      } else {
        ctx.fillStyle=bright; ctx.font="600 22px Georgia"; ctx.textAlign="center"; ctx.fillText("NPD",cx,cy+8);
      }
      const sweep = ((elapsed-5.05)/.9);
      ctx.globalAlpha = reveal * (1-clamp(Math.abs(sweep-.55)*3));
      const grad=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r);
      grad.addColorStop(0,"rgba(255,255,255,0)");
      grad.addColorStop(.5,"rgba(255,239,190,.9)");
      grad.addColorStop(1,"rgba(255,255,255,0)");
      ctx.strokeStyle=grad; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx-r,cy-r); ctx.lineTo(cx+r,cy+r); ctx.stroke();
      ctx.restore();
    }

    if (elapsed > 4.95 && !brand.classList.contains("reveal")) {
      brand.classList.add("reveal");
      status.textContent = "NEW PRATIBHA DIGITAL STUDIO";
    }
    if (elapsed > 5.55) status.textContent = "CAPTURING TIMELESS MEMORIES";
    if (elapsed < duration) raf = requestAnimationFrame(render);
    else {
      brand.classList.add("reveal");
      status.textContent = "CAPTURING TIMELESS MEMORIES";
      ctx.clearRect(0,0,width,height);
    }
  }

  if (reducedMotion) {
    brand.classList.add("reveal");
    status.textContent = "CAPTURING TIMELESS MEMORIES";
    return;
  }
  raf = requestAnimationFrame(render);
  window.addEventListener("pagehide", () => cancelAnimationFrame(raf), { once: true });
})();