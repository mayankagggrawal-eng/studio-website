/* ==========================================================
   NEW PRATIBHA DIGITAL STUDIO
   OPEN GOLD LOGO REVEAL — CLEAN BLACK / SURFACE SHINE
   Original logo asset is used unchanged. No camera, badge or frame.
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
  const duration = reduced ? 700 : 4800;
  let w = 1, h = 1, dpr = 1, raf = 0, started = 0, done = false, ready = false;

  function size() {
    const box = stage.getBoundingClientRect();
    w = Math.max(1, box.width); h = Math.max(1, box.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function bounds() {
    const s = stage.getBoundingClientRect(), r = logo.getBoundingClientRect();
    return { x:r.left-s.left, y:r.top-s.top, w:r.width, h:r.height };
  }
  function ease(v) { return 1 - Math.pow(1-v, 3); }

  function render(now) {
    if (done) return;
    if (!started) started = now;
    const p = Math.min(1, (now-started)/duration);
    ctx.clearRect(0,0,w,h);
    const r = bounds();
    if (ready && r.w && r.h) {
      // Restrained ambient gold illumination, with no enclosing geometry.
      const cx = r.x+r.w/2, cy = r.y+r.h/2;
      const glow = ctx.createRadialGradient(cx,cy,2,cx,cy,r.w*.9);
      glow.addColorStop(0, "rgba(194,145,54,"+(0.11*(1-p*.55))+")");
      glow.addColorStop(1, "rgba(194,145,54,0)");
      ctx.fillStyle=glow; ctx.fillRect(0,0,w,h);

      // Reveal the actual supplied logo progressively; no redraw or redesign.
      const reveal = ease(Math.min(1,Math.max(0,(p-.08)/.57)));
      const revealWidth = r.w*reveal;
      ctx.save();
      ctx.beginPath(); ctx.rect(r.x-2,r.y-2,revealWidth+2,r.h+4); ctx.clip();
      ctx.globalAlpha = .18 + .82*reveal;
      ctx.shadowColor = "rgba(235,190,95,.42)";
      ctx.shadowBlur = 17;
      ctx.drawImage(logo,r.x,r.y,r.w,r.h);
      ctx.restore();

      // A narrow, soft metallic reflection travels over the logo surface.
      if (p>.30 && p<.91) {
        const t=(p-.30)/.61;
        const shineX=r.x-r.w*.42+t*r.w*1.85;
        ctx.save();
        ctx.beginPath(); ctx.rect(r.x,r.y,r.w,r.h); ctx.clip();
        const beam=ctx.createLinearGradient(shineX-r.w*.13,r.y,shineX+r.w*.13,r.y+r.h);
        beam.addColorStop(0,"rgba(255,255,255,0)");
        beam.addColorStop(.42,"rgba(255,236,180,0)");
        beam.addColorStop(.50,"rgba(255,250,225,.72)");
        beam.addColorStop(.58,"rgba(255,224,151,.18)");
        beam.addColorStop(1,"rgba(255,255,255,0)");
        ctx.globalCompositeOperation="screen";
        ctx.fillStyle=beam; ctx.fillRect(r.x,r.y,r.w,r.h);
        ctx.restore();
      }

      // Soft rays behind the logo only; they do not form a ring or frame.
      if (p>.12 && p<.82) {
        const a=(1-Math.abs(p-.48)/.48)*.12;
        ctx.save(); ctx.globalCompositeOperation="screen";
        for(let n=0;n<7;n++){
          const angle=(-1.05+n*.35);
          const reach=Math.max(w,h)*.62;
          const g=ctx.createLinearGradient(cx,cy,cx+Math.cos(angle)*reach,cy+Math.sin(angle)*reach);
          g.addColorStop(0,"rgba(226,181,96,"+a+")");
          g.addColorStop(1,"rgba(226,181,96,0)");
          ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(cx,cy);
          ctx.lineTo(cx+Math.cos(angle-.025)*reach,cy+Math.sin(angle-.025)*reach);
          ctx.lineTo(cx+Math.cos(angle+.025)*reach,cy+Math.sin(angle+.025)*reach);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
    }
    if(p<1) raf=requestAnimationFrame(render);
    else finish();
  }
  function finish(){
    if(done)return; done=true; cancelAnimationFrame(raf);
    brand.classList.add("reveal");
    canvas.style.opacity="0";
    window.__npdLoaderComplete=true;
    window.dispatchEvent(new Event("npd-loader-complete"));
  }
  function start(){
    size();
    if(reduced){finish();return;}
    brand.classList.add("logo-sequence");
    raf=requestAnimationFrame(render);
  }
  logo.addEventListener("load",()=>{ready=true;size();},{once:true});
  if(logo.complete && logo.naturalWidth) ready=true;
  if("ResizeObserver" in window) new ResizeObserver(size).observe(stage);
  else window.addEventListener("resize",size,{passive:true});
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();