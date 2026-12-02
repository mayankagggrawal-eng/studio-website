(() => {
  "use strict";
  const canvas = document.querySelector("#camera-scene");
  const stage = document.querySelector("#camera-stage");
  const brand = document.querySelector(".brand-lockup");
  const status = document.querySelector("#sequence-status");
  if (!canvas || !stage || !brand || !status) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) { brand.classList.add("reveal"); return; }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W=0,H=0,DPR=1,raf=0,start=0,revealed=false;
  const DURATION=6.2;
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=v=>{v=clamp(v);return 1-Math.pow(1-v,3);};
  const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};

  function resize(){
    W=Math.max(1,innerWidth); H=Math.max(1,innerHeight);
    DPR=Math.min(devicePixelRatio||1,1.5);
    canvas.width=Math.round(W*DPR); canvas.height=Math.round(H*DPR);
    canvas.style.width=W+"px"; canvas.style.height=H+"px";
    ctx.setTransform(DPR,0,0,DPR,0,0);
  }
  resize(); addEventListener("resize",resize,{passive:true});

  function roundRect(x,y,w,h,r){
    r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);
    ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
  }
  function gradientRect(x,y,w,h,r,stops){
    const g=ctx.createLinearGradient(x,y,x+w*.12,y+h);
    stops.forEach(s=>g.addColorStop(s[0],s[1]));
    ctx.fillStyle=g;roundRect(x,y,w,h,r);ctx.fill();
  }
  function screw(x,y,r=2){
    const g=ctx.createRadialGradient(x-r*.3,y-r*.4,.2,x,y,r);
    g.addColorStop(0,"#d8d0bf");g.addColorStop(.4,"#77736c");g.addColorStop(1,"#111315");
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="rgba(0,0,0,.85)";ctx.lineWidth=.7;
    ctx.beginPath();ctx.moveTo(x-r*.5,y);ctx.lineTo(x+r*.5,y);ctx.stroke();
  }
  function drawGlass(cx,cy,r){
    // Single uninterrupted optical element: no aperture blades or inner moving parts.
    const g=ctx.createRadialGradient(cx-r*.34,cy-r*.42,r*.03,cx,cy,r);
    g.addColorStop(0,"#b5c3c5");g.addColorStop(.12,"#526a77");
    g.addColorStop(.29,"#1d3443");g.addColorStop(.55,"#0b1924");
    g.addColorStop(.82,"#030a11");g.addColorStop(1,"#000306");
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
    // Broad, restrained studio reflections on the glass surface.
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,r-1,0,Math.PI*2);ctx.clip();
    ctx.save();ctx.translate(cx,cy);ctx.rotate(-.62);
    const sheen=ctx.createLinearGradient(-r,-r,r,r);
    sheen.addColorStop(0,"rgba(255,255,255,0)");
    sheen.addColorStop(.34,"rgba(225,239,239,.02)");
    sheen.addColorStop(.47,"rgba(225,239,239,.38)");
    sheen.addColorStop(.53,"rgba(178,207,217,.10)");
    sheen.addColorStop(1,"rgba(255,255,255,0)");
    ctx.fillStyle=sheen;ctx.fillRect(-r*1.5,-r*1.5,r*3,r*3);
    ctx.restore();
    const arc=ctx.createRadialGradient(cx-r*.35,cy-r*.4,1,cx-r*.2,cy-r*.2,r*.72);
    arc.addColorStop(0,"rgba(255,255,255,.16)");arc.addColorStop(1,"rgba(255,255,255,0)");
    ctx.fillStyle=arc;ctx.fillRect(cx-r,cy-r,r*2,r*2);
    ctx.restore();
    ctx.strokeStyle="rgba(224,235,232,.42)";ctx.lineWidth=Math.max(1,r*.012);
    ctx.beginPath();ctx.ellipse(cx-r*.18,cy-r*.2,r*.67,r*.22,-.62,Math.PI,Math.PI*1.9);ctx.stroke();
    ctx.strokeStyle="rgba(0,0,0,.9)";ctx.lineWidth=Math.max(2,r*.035);
    ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();
  }
  function drawLens(cx,cy,r){
    const rings=[
      [1.10,"#050607","#77736b","#080a0c"],
      [.96,"#080a0c","#42474a","#080a0c"],
      [.82,"#030507","#8b8980","#080a0c"],
      [.70,"#090c0f","#333b40","#020405"]
    ];
    rings.forEach((q,i)=>{
      const g=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r);
      g.addColorStop(0,q[1]);g.addColorStop(.24,q[2]);g.addColorStop(.52,q[3]);g.addColorStop(.8,"#55534d");g.addColorStop(1,"#050607");
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r*q[0],0,Math.PI*2);ctx.fill();
      ctx.strokeStyle=i%2?"rgba(220,215,201,.58)":"rgba(0,0,0,.95)";
      ctx.lineWidth=Math.max(1,r*.014);ctx.stroke();
    });
    // Fine mechanical grip grooves, with no printed numbers or lettering.
    for(let i=0;i<96;i++){
      const a=i*Math.PI*2/96;
      ctx.strokeStyle=i%4===0?"rgba(211,199,174,.62)":"rgba(0,0,0,.78)";
      ctx.lineWidth=i%4===0?1.1:.7;
      ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*r*1.01,cy+Math.sin(a)*r*1.01);
      ctx.lineTo(cx+Math.cos(a)*r*1.055,cy+Math.sin(a)*r*1.055);ctx.stroke();
    }
    drawGlass(cx,cy,r*.66);
    ctx.strokeStyle="rgba(230,221,204,.34)";ctx.lineWidth=Math.max(1,r*.008);
    ctx.beginPath();ctx.arc(cx,cy,r*1.12,-.5,1.15);ctx.stroke();
  }

  function drawCamera(cx,cy,s,t){
    const assembly=ease(t/1.5),detail=ease((t-.45)/.9);
    const x=cx-240,y=cy-128;
    ctx.save();ctx.translate(cx,cy);ctx.scale(s,s);ctx.translate(-cx,-cy);
    // Ground contact shadow.
    ctx.save();ctx.globalAlpha=.42;ctx.filter="blur(17px)";
    const sh=ctx.createRadialGradient(cx,cy+150,5,cx,cy+150,250);
    sh.addColorStop(0,"rgba(0,0,0,.9)");sh.addColorStop(1,"rgba(0,0,0,0)");
    ctx.fillStyle=sh;ctx.beginPath();ctx.ellipse(cx,cy+150,250,32,0,0,Math.PI*2);ctx.fill();ctx.restore();

    // Main chassis, sliding into its final assembled position.
    ctx.save();ctx.globalAlpha=assembly;ctx.translate(0,(1-assembly)*62);
    ctx.beginPath();ctx.moveTo(x+30,y+45);ctx.quadraticCurveTo(x+30,y+22,x+58,y+22);
    ctx.lineTo(x+158,y+22);ctx.lineTo(x+184,y-3);ctx.quadraticCurveTo(x+197,y-17,x+222,y-17);
    ctx.lineTo(x+305,y-17);ctx.quadraticCurveTo(x+325,y-17,x+338,y+5);
    ctx.lineTo(x+358,y+22);ctx.lineTo(x+423,y+22);ctx.quadraticCurveTo(x+451,y+22,x+451,y+50);
    ctx.lineTo(x+451,y+219);ctx.quadraticCurveTo(x+451,y+249,x+421,y+249);
    ctx.lineTo(x+57,y+249);ctx.quadraticCurveTo(x+27,y+249,x+27,y+220);ctx.closePath();
    const body=ctx.createLinearGradient(x,y,x+470,y+270);
    body.addColorStop(0,"#8b8d8e");body.addColorStop(.08,"#44484b");body.addColorStop(.2,"#171b1e");body.addColorStop(.42,"#080b0e");
    body.addColorStop(.66,"#252a2e");body.addColorStop(.84,"#090c0f");body.addColorStop(.94,"#55595a");body.addColorStop(1,"#171a1c");
    ctx.fillStyle=body;ctx.shadowColor="rgba(0,0,0,.9)";ctx.shadowBlur=24;ctx.shadowOffsetY=14;ctx.fill();
    ctx.shadowColor="transparent";ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    ctx.strokeStyle="rgba(210,214,214,.78)";ctx.lineWidth=1.7;ctx.stroke();
    ctx.strokeStyle="rgba(235,240,240,.28)";ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(x+48,y+33);ctx.lineTo(x+158,y+33);ctx.lineTo(x+185,y+7);
    ctx.quadraticCurveTo(x+197,y-5,x+218,y-5);ctx.lineTo(x+303,y-5);
    ctx.quadraticCurveTo(x+320,y-5,x+333,y+17);ctx.lineTo(x+430,y+34);ctx.stroke();

    // Top plate and viewfinder assemble from above.
    ctx.save();ctx.globalAlpha=assembly;ctx.translate(0,-(1-assembly)*125);ctx.rotate(-(1-assembly)*.09);
    gradientRect(x+181,y-24,142,19,5,[[0,"#0c0e10"],[.25,"#89857b"],[.5,"#24272a"],[1,"#090a0b"]]);
    ctx.strokeStyle="rgba(221,210,187,.7)";roundRect(x+181,y-24,142,19,5);ctx.stroke();
    gradientRect(x+220,y-51,72,29,6,[[0,"#777b7c"],[.2,"#202326"],[.72,"#090b0d"],[1,"#414344"]]);
    roundRect(x+220,y-51,72,29,6);ctx.strokeStyle="rgba(215,205,184,.55)";ctx.stroke();
    roundRect(x+232,y-45,48,15,3);ctx.fillStyle="#050709";ctx.fill();
    ctx.strokeStyle="rgba(190,183,167,.4)";ctx.stroke();ctx.restore();

    // Grip module assembles from the right.
    ctx.save();ctx.globalAlpha=assembly;ctx.translate((1-assembly)*145,0);ctx.rotate((1-assembly)*.055);
    const gx=x+365,gy=y+57,gw=72,gh=177;
    const gg=ctx.createLinearGradient(gx,gy,gx+gw,gy+gh);
    gg.addColorStop(0,"#3c4042");gg.addColorStop(.35,"#171a1c");gg.addColorStop(1,"#070809");
    ctx.fillStyle=gg;roundRect(gx,gy,gw,gh,17);ctx.fill();
    ctx.strokeStyle="rgba(198,188,165,.28)";ctx.stroke();
    ctx.save();roundRect(gx+5,gy+9,gw-10,gh-18,11);ctx.clip();
    for(let i=0;i<24;i++){const yy=gy+13+i*(gh-26)/23;ctx.strokeStyle=i%2?"rgba(0,0,0,.65)":"rgba(220,220,210,.12)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(gx+8,yy);ctx.lineTo(gx+gw-8,yy-1);ctx.stroke();}
    ctx.restore();ctx.restore();

    // Controls and tactile details fade in after the main assembly.
    ctx.globalAlpha=detail;
    function dial(dx,dy,r){
      const g=ctx.createLinearGradient(dx-r,dy-r,dx+r,dy+r);
      g.addColorStop(0,"#b5b0a5");g.addColorStop(.22,"#282c2f");g.addColorStop(.58,"#080a0c");g.addColorStop(.84,"#68645b");g.addColorStop(1,"#101214");
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(dx,dy,r,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle="rgba(226,215,192,.58)";ctx.lineWidth=1;ctx.stroke();
      for(let k=0;k<24;k++){const a=k*Math.PI/12;ctx.strokeStyle=k%6===0?"#c8bda6":"rgba(225,225,220,.3)";ctx.lineWidth=k%6===0?1.2:.7;ctx.beginPath();ctx.moveTo(dx+Math.cos(a)*(r-2),dy+Math.sin(a)*(r-2));ctx.lineTo(dx+Math.cos(a)*(r-5),dy+Math.sin(a)*(r-5));ctx.stroke();}
      ctx.fillStyle="#0b0d0f";ctx.beginPath();ctx.arc(dx,dy,r*.42,0,Math.PI*2);ctx.fill();
    }
    dial(x+346,y+10,18);dial(x+397,y+9,14);
    function button(bx,by,r){const g=ctx.createRadialGradient(bx-r*.3,by-r*.35,1,bx,by,r);g.addColorStop(0,"#b8b2a6");g.addColorStop(.3,"#333638");g.addColorStop(1,"#080a0b");ctx.fillStyle=g;ctx.beginPath();ctx.arc(bx,by,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle="rgba(222,211,190,.55)";ctx.stroke();}
    button(x+342,y+42,8);button(x+333,y+68,5);button(x+350,y+68,5);button(x+76,y+215,6);button(x+96,y+215,6);
    roundRect(x+54,y+72,94,128,9);const inset=ctx.createLinearGradient(x+54,y+72,x+148,y+200);inset.addColorStop(0,"#292d30");inset.addColorStop(.5,"#111416");inset.addColorStop(1,"#07090a");ctx.fillStyle=inset;ctx.fill();ctx.strokeStyle="rgba(197,185,162,.25)";ctx.stroke();
    for(let i=0;i<7;i++){ctx.strokeStyle="rgba(230,220,200,.08)";ctx.beginPath();ctx.moveTo(x+65,y+86+i*15);ctx.lineTo(x+137,y+86+i*15);ctx.stroke();}

    // Lens mount arrives from the front and locks onto the body.
    const lx=cx+48,ly=cy+18,lr=111;
    ctx.save();ctx.globalAlpha=assembly;ctx.translate(0,(1-assembly)*185);ctx.rotate((1-assembly)*.035);
    const mount=ctx.createRadialGradient(lx-20,ly-28,12,lx,ly,lr+28);
    mount.addColorStop(0,"#88847a");mount.addColorStop(.28,"#171a1c");mount.addColorStop(.72,"#050708");mount.addColorStop(1,"#777064");
    ctx.fillStyle=mount;ctx.beginPath();ctx.arc(lx,ly,lr+27,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="rgba(219,211,193,.8)";ctx.lineWidth=2;ctx.stroke();
    ctx.strokeStyle="rgba(0,0,0,.95)";ctx.lineWidth=5;ctx.beginPath();ctx.arc(lx,ly,lr+20,0,Math.PI*2);ctx.stroke();
    for(let i=0;i<8;i++){const a=i*Math.PI/4;screw(lx+Math.cos(a)*(lr+19),ly+Math.sin(a)*(lr+19),2.4);}
    drawLens(lx,ly,lr);ctx.restore();

    // Fine body seams and fasteners; all printed camera labels are intentionally omitted.
    [[x+48,y+51],[x+151,y+48],[x+348,y+48],[x+435,y+55],[x+48,y+220],[x+351,y+225],[x+433,y+220]].forEach(p=>screw(p[0],p[1],2.1));
    ctx.strokeStyle="rgba(216,207,188,.25)";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(x+158,y+50);ctx.lineTo(x+158,y+230);ctx.moveTo(x+355,y+48);ctx.lineTo(x+355,y+232);ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function render(now){
    if(!start)start=now;
    const t=(now-start)/1000,mobile=W<680,cx=W/2,cy=H*(mobile?.40:.405);
    const scale=Math.min(W/(mobile?590:850),H/650)*(mobile?.96:1);
    const zoom=ease((t-2.65)/1.75);
    ctx.clearRect(0,0,W,H);
    // Lens-centred push-in: the camera fills the entire frame, then dissolves to pure black.
    if(t<4.72){
      const lensX=cx+48*scale, lensY=cy+18*scale;
      const z=1+zoom*15.5;
      const fade=1-smooth((t-4.05)/.62);
      ctx.save();
      ctx.translate(lensX,lensY);
      ctx.scale(z,z);
      ctx.translate(-lensX,-lensY);
      ctx.globalAlpha=fade;
      drawCamera(cx,cy,scale,t);
      ctx.restore();
    }
    // Camera has fully disappeared before the centered brand lockup appears.
    if(t>=4.68&&!revealed){
      revealed=true;
      brand.classList.add("reveal");
      status.textContent="NEW PRATIBHA DIGITAL STUDIO";
    }
    if(t>=5.35)status.textContent="CAPTURING TIMELESS MEMORIES";
    if(t<DURATION)raf=requestAnimationFrame(render);
    else{
      brand.classList.add("reveal");
      status.textContent="CAPTURING TIMELESS MEMORIES";
      ctx.clearRect(0,0,W,H);
    }
  }
  if(reduced){
    brand.classList.add("reveal");
    status.textContent="CAPTURING TIMELESS MEMORIES";
    return;
  }
  raf=requestAnimationFrame(render);
  addEventListener("pagehide",()=>cancelAnimationFrame(raf),{once:true});
})();