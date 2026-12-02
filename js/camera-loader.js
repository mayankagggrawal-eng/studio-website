/* ==========================================================
   AGRAWAL STUDIOS — CINEMATIC GOLD REVEAL
   Original logo image only. Black stage. No shapes, frames or rings.
========================================================== */
(() => {
  "use strict";
  const canvas=document.getElementById("camera-scene");
  const stage=document.getElementById("camera-stage");
  const lockup=document.querySelector(".brand-lockup");
  const logo=lockup && lockup.querySelector(".brand-logo");
  if(!canvas||!stage||!logo)return;

  const ctx=canvas.getContext("2d",{alpha:true});
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DURATION=reduced?650:3600;
  let W=1,H=1,DPR=1,start=0,raf=0,finished=false,ready=false;
  let edgePoints=[],dust=[],sparkles=[];

  const rand=(min,max)=>min+Math.random()*(max-min);
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const ease=v=>{v=clamp(v);return v*v*(3-2*v);};

  function resize(){
    const r=stage.getBoundingClientRect();
    W=Math.max(1,r.width); H=Math.max(1,r.height);
    DPR=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(W*DPR); canvas.height=Math.round(H*DPR);
    canvas.style.width=W+"px"; canvas.style.height=H+"px";
    ctx.setTransform(DPR,0,0,DPR,0,0);
    makeDust();
  }
  function logoBox(){
    const a=stage.getBoundingClientRect(),b=logo.getBoundingClientRect();
    return{x:b.left-a.left,y:b.top-a.top,w:b.width,h:b.height};
  }
  function makeDust(){
    dust=Array.from({length:Math.max(34,Math.min(76,Math.round(W*H/19000)))},()=>({
      x:rand(0,W),y:rand(0,H),r:rand(.35,1.25),v:rand(3,12),phase:rand(0,Math.PI*2),alpha:rand(.12,.48)
    }));
  }
  function analyseLogo(){
    edgePoints=[];sparkles=[];
    try{
      const sample=document.createElement("canvas"),S=220;
      sample.width=S;sample.height=S;
      const sc=sample.getContext("2d",{willReadFrequently:true});
      sc.drawImage(logo,0,0,S,S);
      const px=sc.getImageData(0,0,S,S).data;
      const lum=(x,y)=>{
        if(x<0||y<0||x>=S||y>=S)return 0;
        const i=(y*S+x)*4;
        return px[i+3]<24?0:(px[i]*.25+px[i+1]*.55+px[i+2]*.2);
      };
      for(let y=2;y<S-2;y+=1)for(let x=2;x<S-2;x+=1){
        const v=lum(x,y);
        if(v>66&&(lum(x-1,y)<v*.55||lum(x+1,y)<v*.55||lum(x,y-1)<v*.55||lum(x,y+1)<v*.55)){
          if(Math.random()<.56)edgePoints.push({x:x/S,y:y/S,phase:rand(0,Math.PI*2)});
        }
      }
      if(edgePoints.length){
        const sorted=[...edgePoints].sort((a,b)=>a.x-b.x);
        sparkles.push(sorted[Math.floor(sorted.length*.08)],sorted[Math.floor(sorted.length*.52)],sorted[Math.floor(sorted.length*.91)]);
      }
    }catch(_){edgePoints=[];}
  }
  function drawDust(t,amount){
    ctx.save();
    ctx.globalCompositeOperation="screen";
    for(const p of dust){
      p.y-=p.v/60;
      p.x+=Math.sin(t*.00035+p.phase)*.13;
      if(p.y<-4){p.y=H+4;p.x=rand(0,W);}
      const twinkle=.45+.55*Math.sin(t*.0012+p.phase);
      ctx.globalAlpha=p.alpha*amount*twinkle;
      ctx.fillStyle="#e6bd70";
      ctx.shadowColor="#dba84e";ctx.shadowBlur=5;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  function drawRays(box,amount){
    if(amount<=0)return;
    const cx=box.x+box.w*.5,cy=box.y+box.h*.48,reach=Math.max(W,H)*.72;
    ctx.save();ctx.globalCompositeOperation="screen";
    for(let i=0;i<9;i++){
      const a=-Math.PI*.92+i*.23;
      const g=ctx.createLinearGradient(cx,cy,cx+Math.cos(a)*reach,cy+Math.sin(a)*reach);
      g.addColorStop(0,"rgba(244,195,103,"+(.075*amount)+")");
      g.addColorStop(.45,"rgba(202,151,65,"+(.022*amount)+")");
      g.addColorStop(1,"rgba(202,151,65,0)");
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(cx,cy);
      ctx.lineTo(cx+Math.cos(a-.035)*reach,cy+Math.sin(a-.035)*reach);
      ctx.lineTo(cx+Math.cos(a+.035)*reach,cy+Math.sin(a+.035)*reach);
      ctx.closePath();ctx.fill();
    }
    const bloom=ctx.createRadialGradient(cx,cy,1,cx,cy,box.w*.85);
    bloom.addColorStop(0,"rgba(218,168,80,"+(.18*amount)+")");
    bloom.addColorStop(1,"rgba(218,168,80,0)");
    ctx.fillStyle=bloom;ctx.fillRect(0,0,W,H);
    ctx.restore();
  }
  function drawLogo(box,p,t){
    const reveal=ease((p-.12)/.55);
    if(reveal<=0)return;
    ctx.save();
    ctx.globalCompositeOperation="screen";
    ctx.globalAlpha=reveal;
    ctx.shadowColor="rgba(235,184,85,.38)";
    ctx.shadowBlur=16+Math.sin(t*.002)*3;
    ctx.drawImage(logo,box.x,box.y,box.w,box.h);
    ctx.restore();

    // Bright edge glint runs around detected gold artwork contours.
    if(edgePoints.length&&p<.88){
      const count=Math.floor(edgePoints.length*ease(p/.65));
      ctx.save();ctx.globalCompositeOperation="screen";
      ctx.fillStyle="rgba(255,225,155,.9)";
      ctx.shadowColor="rgba(255,190,80,.95)";ctx.shadowBlur=9;
      for(let i=0;i<count;i+=3){
        const q=edgePoints[i];
        ctx.globalAlpha=.25+.65*(.5+.5*Math.sin(t*.006+q.phase));
        ctx.beginPath();ctx.arc(box.x+q.x*box.w,box.y+q.y*box.h,.7,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }

    // One restrained diagonal specular reflection across the logo face.
    if(p>.26&&p<.91){
      const k=(p-.26)/.65,beamX=box.x-box.w*.35+k*box.w*1.7;
      const g=ctx.createLinearGradient(beamX-box.w*.12,box.y,beamX+box.w*.12,box.y+box.h);
      g.addColorStop(0,"rgba(255,255,255,0)");
      g.addColorStop(.43,"rgba(255,232,176,0)");
      g.addColorStop(.5,"rgba(255,248,220,.64)");
      g.addColorStop(.57,"rgba(255,216,139,.12)");
      g.addColorStop(1,"rgba(255,255,255,0)");
      ctx.save();ctx.globalCompositeOperation="screen";
      ctx.beginPath();ctx.rect(box.x,box.y,box.w,box.h);ctx.clip();
      ctx.fillStyle=g;ctx.fillRect(box.x,box.y,box.w,box.h);ctx.restore();
    }
  }
  function drawSparkles(box,p,t){
    if(p<.68||!sparkles.length)return;
    ctx.save();ctx.globalCompositeOperation="screen";
    sparkles.forEach((q,i)=>{
      if(!q)return;
      const pulse=.35+.65*(.5+.5*Math.sin(t*.004+i*2.1));
      const x=box.x+q.x*box.w,y=box.y+q.y*box.h,s=1.5+pulse*2.1;
      ctx.globalAlpha=pulse*.82;ctx.strokeStyle="#fff0c7";
      ctx.shadowColor="#f0bd63";ctx.shadowBlur=12;
      ctx.lineWidth=.8;ctx.beginPath();
      ctx.moveTo(x-s*2.6,y);ctx.lineTo(x+s*2.6,y);
      ctx.moveTo(x,y-s*2.6);ctx.lineTo(x,y+s*2.6);
      ctx.stroke();
      ctx.beginPath();ctx.arc(x,y,s*.7,0,Math.PI*2);ctx.fillStyle="#fff8e6";ctx.fill();
    });
    ctx.restore();
  }
  function finish(){
    if(finished)return;finished=true;cancelAnimationFrame(raf);
    lockup.classList.add("reveal");
    canvas.style.opacity="0";
    window.__npdLoaderComplete=true;
    window.dispatchEvent(new Event("npd-loader-complete"));
  }
  function frame(now){
    if(!start)start=now;
    const p=clamp((now-start)/DURATION),box=logoBox();
    ctx.clearRect(0,0,W,H);
    drawDust(now,1-p*.35);
    drawRays(box,ease((p-.12)/.48)*(1-ease((p-.78)/.18)));
    if(ready)drawLogo(box,p,now);
    drawSparkles(box,p,now);
    if(p<1)raf=requestAnimationFrame(frame);else finish();
  }
  function startAnimation(){
    resize();
    if(reduced){finish();return;}
    lockup.classList.add("logo-sequence");
    raf=requestAnimationFrame(frame);
  }
  logo.addEventListener("load",()=>{ready=true;analyseLogo();resize();},{once:true});
  if(logo.complete&&logo.naturalWidth){ready=true;analyseLogo();}
  if("ResizeObserver"in window)new ResizeObserver(resize).observe(stage);
  else window.addEventListener("resize",resize,{passive:true});
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",startAnimation,{once:true});
  else startAnimation();
})();