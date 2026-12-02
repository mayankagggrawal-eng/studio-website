(() => {
  "use strict";
  const canvas=document.querySelector("#camera-scene"),stage=document.querySelector("#camera-stage");
  const brand=document.querySelector(".brand-lockup"),status=document.querySelector("#sequence-status");
  if(!canvas||!stage||!brand||!status)return;
  const ctx=canvas.getContext("2d",{alpha:true});
  if(!ctx){brand.classList.add("reveal");status.textContent="CAPTURING TIMELESS MEMORIES";return;}
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const logo=new Image();logo.src="/assets/logo/logo.webp";
  let W=0,H=0,DPR=1,raf=0,start=0,revealed=false;
  const DURATION=6.2,GOLD="#c9a866",HI="#f5e6bd";
  const clamp=n=>Math.max(0,Math.min(1,n));
  const smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
  const ease=n=>{n=clamp(n);return 1-Math.pow(1-n,3);};
  function resize(){W=Math.max(1,innerWidth);H=Math.max(1,innerHeight);DPR=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);canvas.style.width=W+"px";canvas.style.height=H+"px";ctx.setTransform(DPR,0,0,DPR,0,0);}
  resize();addEventListener("resize",resize,{passive:true});
  function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function metal(x,y,w,h,r,stops){const g=ctx.createLinearGradient(x,y,x+w*.2,y+h);stops.forEach(s=>g.addColorStop(s[0],s[1]));ctx.fillStyle=g;rr(x,y,w,h,r);ctx.fill();}
  function screw(x,y,r=2,a=1){ctx.save();ctx.globalAlpha=a;const g=ctx.createRadialGradient(x-r*.35,y-r*.4,.2,x,y,r*1.5);g.addColorStop(0,"#f2e5c9");g.addColorStop(.35,"#9d8c6d");g.addColorStop(1,"#242322");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle="rgba(0,0,0,.8)";ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x-r*.55,y);ctx.lineTo(x+r*.55,y);ctx.stroke();ctx.restore();}
  function grip(x,y,w,h,a){ctx.save();ctx.globalAlpha=a;const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,"#353638");g.addColorStop(.3,"#151719");g.addColorStop(1,"#08090a");ctx.fillStyle=g;rr(x,y,w,h,17);ctx.fill();ctx.strokeStyle="rgba(190,166,117,.22)";ctx.stroke();ctx.save();rr(x+5,y+9,w-10,h-18,11);ctx.clip();for(let i=0;i<23;i++){const yy=y+13+i*(h-26)/22;ctx.strokeStyle=i%2?"rgba(0,0,0,.55)":"rgba(190,190,190,.10)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+8,yy);ctx.lineTo(x+w-8,yy-1);ctx.stroke();}ctx.restore();ctx.restore();}
  function drawLens(cx,cy,r,phase,alpha=1){
    ctx.save();ctx.globalAlpha=alpha;
    const rings=[["#08090b","#45494b","#090a0c"],["#111316","#77736a","#101113"],["#050608","#3b4147","#08090b"],["#101317","#777d80","#090b0e"]];
    rings.forEach((v,i)=>{const rad=r*[1.08,.91,.78,.65][i],g=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r);g.addColorStop(0,v[0]);g.addColorStop(.28,v[1]);g.addColorStop(.53,v[2]);g.addColorStop(.78,"#56534a");g.addColorStop(1,"#090a0c");ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,rad,0,Math.PI*2);ctx.fill();ctx.strokeStyle=i%2?"rgba(236,225,203,.68)":"rgba(0,0,0,.95)";ctx.lineWidth=Math.max(1,r*[.017,.012,.01,.013][i]);ctx.beginPath();ctx.arc(cx,cy,rad,0,Math.PI*2);ctx.stroke();ctx.strokeStyle="rgba(235,222,190,.24)";ctx.lineWidth=Math.max(.7,r*.004);ctx.beginPath();ctx.arc(cx,cy,rad-r*.018,-.9,2.25);ctx.stroke();});
    ctx.save();ctx.translate(cx,cy);for(let i=0;i<84;i++){const a=i*Math.PI*2/84,r1=r*.99,r2=r*1.035;ctx.strokeStyle=i%4===0?"rgba(224,205,166,.72)":"rgba(0,0,0,.75)";ctx.lineWidth=i%4===0?1.2:.8;ctx.beginPath();ctx.moveTo(Math.cos(a)*r1,Math.sin(a)*r1);ctx.lineTo(Math.cos(a)*r2,Math.sin(a)*r2);ctx.stroke();}ctx.restore();
    const gr=r*.57,glass=ctx.createRadialGradient(cx-gr*.3,cy-gr*.38,gr*.05,cx,cy,gr);glass.addColorStop(0,"#8d9ca0");glass.addColorStop(.17,"#263b4a");glass.addColorStop(.48,"#0b1720");glass.addColorStop(.76,"#03070b");glass.addColorStop(1,"#000204");ctx.fillStyle=glass;ctx.beginPath();ctx.arc(cx,cy,gr,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,gr-1,0,Math.PI*2);ctx.clip();const refl=ctx.createLinearGradient(cx-gr,cy-gr,cx+gr,cy+gr);refl.addColorStop(0,"rgba(226,238,231,0)");refl.addColorStop(.34,"rgba(184,211,215,.25)");refl.addColorStop(.47,"rgba(225,199,150,.12)");refl.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=refl;ctx.fillRect(cx-gr,cy-gr,gr*2,gr*2);ctx.strokeStyle="rgba(225,237,232,.3)";ctx.lineWidth=Math.max(1,r*.018);ctx.beginPath();ctx.ellipse(cx-gr*.16,cy-gr*.2,gr*.65,gr*.22,-.62,Math.PI,Math.PI*1.9);ctx.stroke();ctx.restore();
    const open=smooth((phase-3.75)/.82),outer=gr*.78,inner=gr*(.1+open*.58);ctx.save();ctx.translate(cx,cy);
    for(let i=0;i<7;i++){ctx.save();ctx.rotate(i*Math.PI*2/7+(1-open)*.22);ctx.fillStyle="rgba(7,10,13,.94)";ctx.strokeStyle="rgba(198,169,111,.75)";ctx.lineWidth=Math.max(.8,r*.012);ctx.beginPath();ctx.moveTo(inner,-gr*.13);ctx.lineTo(outer,-gr*.42);ctx.lineTo(outer*.98,gr*.24);ctx.lineTo(inner*.84,gr*.17);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}ctx.restore();
    const pupil=gr*(.12+open*.28),pg=ctx.createRadialGradient(cx,cy,0,cx,cy,pupil*2.8);pg.addColorStop(0,"rgba(244,222,177,.62)");pg.addColorStop(.25,"rgba(123,151,160,.18)");pg.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=pg;ctx.beginPath();ctx.arc(cx,cy,pupil*2.8,0,Math.PI*2);ctx.fill();ctx.fillStyle="#020407";ctx.beginPath();ctx.arc(cx,cy,Math.max(2,pupil*.55),0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="rgba(225,207,169,.58)";ctx.lineWidth=Math.max(.8,r*.009);ctx.beginPath();ctx.arc(cx,cy,r*1.115,-.45,1.05);ctx.stroke();ctx.restore();
  }
  function drawCamera(cx,cy,s,t){
    const build=ease(t/1.35),detail=ease((t-.55)/1.05),offset=(1-build)*42,left=cx-240,top=cy-133;
    ctx.save();ctx.translate(cx,cy);ctx.scale(s,s);ctx.translate(-cx,-cy);
    ctx.save();ctx.globalAlpha=.3*build;ctx.filter="blur(18px)";const sh=ctx.createRadialGradient(cx+12,cy+154,8,cx+12,cy+154,260);sh.addColorStop(0,"rgba(0,0,0,.95)");sh.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=sh;ctx.beginPath();ctx.ellipse(cx+12,cy+154,260,35,0,0,Math.PI*2);ctx.fill();ctx.restore();
    ctx.save();ctx.globalAlpha=build;ctx.translate(0,offset);
    ctx.beginPath();ctx.moveTo(left+30,top+46);ctx.quadraticCurveTo(left+30,top+22,left+58,top+22);ctx.lineTo(left+158,top+22);ctx.lineTo(left+183,top-2);ctx.quadraticCurveTo(left+196,top-17,left+222,top-17);ctx.lineTo(left+305,top-17);ctx.quadraticCurveTo(left+324,top-17,left+337,top+5);ctx.lineTo(left+357,top+22);ctx.lineTo(left+423,top+22);ctx.quadraticCurveTo(left+451,top+22,left+451,top+49);ctx.lineTo(left+451,top+220);ctx.quadraticCurveTo(left+451,top+249,left+421,top+249);ctx.lineTo(left+57,top+249);ctx.quadraticCurveTo(left+27,top+249,left+27,top+220);ctx.closePath();
    const body=ctx.createLinearGradient(left,top,left+480,top+278);body.addColorStop(0,"#55585a");body.addColorStop(.12,"#222629");body.addColorStop(.35,"#111416");body.addColorStop(.62,"#282b2d");body.addColorStop(.86,"#0b0d0f");body.addColorStop(1,"#4b4c4b");ctx.fillStyle=body;ctx.shadowColor="rgba(0,0,0,.9)";ctx.shadowBlur=24;ctx.shadowOffsetY=16;ctx.fill();ctx.shadowColor="transparent";ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle="rgba(202,183,147,.72)";ctx.lineWidth=1.5;ctx.stroke();
    ctx.strokeStyle="rgba(244,234,211,.27)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left+48,top+33);ctx.lineTo(left+158,top+33);ctx.lineTo(left+185,top+7);ctx.quadraticCurveTo(left+196,top-5,left+218,top-5);ctx.lineTo(left+303,top-5);ctx.quadraticCurveTo(left+320,top-5,left+333,top+17);ctx.lineTo(left+430,top+34);ctx.stroke();
    metal(left+181,top-24,142,19,5,[[0,"#111315"],[.22,"#77756f"],[.48,"#242629"],[1,"#090a0b"]]);rr(left+181,top-24,142,19,5);ctx.strokeStyle="rgba(231,214,180,.65)";ctx.stroke();
    metal(left+220,top-51,72,29,6,[[0,"#777b7c"],[.18,"#202326"],[.7,"#090b0d"],[1,"#414344"]]);rr(left+220,top-51,72,29,6);ctx.strokeStyle="rgba(219,204,177,.6)";ctx.stroke();rr(left+232,top-45,48,15,3);ctx.fillStyle="#050709";ctx.fill();ctx.strokeStyle="rgba(202,177,125,.45)";ctx.stroke();
    grip(left+365,top+57,72,177,build);
    ctx.globalAlpha=detail;rr(left+54,top+72,94,128,9);const inset=ctx.createLinearGradient(left+54,top+72,left+148,top+200);inset.addColorStop(0,"#25292b");inset.addColorStop(.5,"#111416");inset.addColorStop(1,"#07090a");ctx.fillStyle=inset;ctx.fill();ctx.strokeStyle="rgba(197,174,132,.28)";ctx.stroke();
    for(let i=0;i<7;i++){ctx.strokeStyle="rgba(230,220,200,.09)";ctx.beginPath();ctx.moveTo(left+65,top+86+i*15);ctx.lineTo(left+137,top+86+i*15);ctx.stroke();}
    function dial(x,y,r,rot=0){const g=ctx.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,"#b1aaa0");g.addColorStop(.22,"#282b2e");g.addColorStop(.55,"#090b0d");g.addColorStop(.8,"#68645a");g.addColorStop(1,"#111315");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle="rgba(234,219,187,.65)";ctx.lineWidth=1;ctx.stroke();ctx.save();ctx.translate(x,y);ctx.rotate(rot);for(let k=0;k<20;k++){const a=k*Math.PI/10;ctx.strokeStyle=k%5===0?"#d5c39e":"rgba(225,225,220,.32)";ctx.lineWidth=k%5===0?1.4:.7;ctx.beginPath();ctx.moveTo(Math.cos(a)*(r-2),Math.sin(a)*(r-2));ctx.lineTo(Math.cos(a)*(r-5),Math.sin(a)*(r-5));ctx.stroke();}ctx.restore();ctx.fillStyle="#0b0d0f";ctx.beginPath();ctx.arc(x,y,r*.43,0,Math.PI*2);ctx.fill();}
    dial(left+346,top+10,18,.2);dial(left+397,top+9,14,-.25);
    rr(left+306,top-1,25,10,4);ctx.fillStyle="#171a1c";ctx.fill();ctx.strokeStyle="rgba(220,203,167,.45)";ctx.stroke();ctx.fillStyle="#c6a96e";ctx.beginPath();ctx.arc(left+318,top+4,2,0,Math.PI*2);ctx.fill();
    function button(x,y,r){const g=ctx.createRadialGradient(x-r*.3,y-r*.35,1,x,y,r);g.addColorStop(0,"#b8b2a6");g.addColorStop(.3,"#333638");g.addColorStop(1,"#080a0b");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle="rgba(222,204,166,.6)";ctx.lineWidth=.8;ctx.stroke();}
    button(left+342,top+42,8);button(left+333,top+68,5);button(left+350,top+68,5);button(left+76,top+215,6);button(left+96,top+215,6);
    const lx=cx+48,ly=cy+18,lr=111,mount=ctx.createRadialGradient(lx-20,ly-28,12,lx,ly,lr+27);mount.addColorStop(0,"#77736a");mount.addColorStop(.28,"#16191b");mount.addColorStop(.72,"#07090a");mount.addColorStop(1,"#6a6253");ctx.fillStyle=mount;ctx.beginPath();ctx.arc(lx,ly,lr+27,0,Math.PI*2);ctx.fill();ctx.strokeStyle="rgba(224,205,164,.8)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(lx,ly,lr+27,0,Math.PI*2);ctx.stroke();ctx.strokeStyle="rgba(0,0,0,.95)";ctx.lineWidth=5;ctx.beginPath();ctx.arc(lx,ly,lr+20,0,Math.PI*2);ctx.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;screw(lx+Math.cos(a)*(lr+19),ly+Math.sin(a)*(lr+19),2.4,detail);}
    drawLens(lx,ly,lr,t,detail);
    ctx.save();ctx.globalAlpha=detail*.88;ctx.fillStyle="rgba(228,211,175,.72)";ctx.font="600 7px Arial";ctx.textAlign="center";ctx.fillText("FULL FRAME  •  1:1.4",lx,ly-lr-7);ctx.fillText("35  50  85  135",lx,ly+lr+17);ctx.restore();
    [[left+48,top+51],[left+151,top+48],[left+348,top+48],[left+435,top+55],[left+48,top+220],[left+351,top+225],[left+433,top+220]].forEach(p=>screw(p[0],p[1],2.1,detail));
    ctx.strokeStyle="rgba(216,198,160,.32)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left+158,top+50);ctx.lineTo(left+158,top+230);ctx.stroke();ctx.beginPath();ctx.moveTo(left+355,top+48);ctx.lineTo(left+355,top+232);ctx.stroke();
    rr(left+68,top+48,54,15,3);ctx.fillStyle="#080b0d";ctx.fill();ctx.strokeStyle="rgba(218,196,154,.38)";ctx.stroke();ctx.fillStyle="#d4bd8c";ctx.font="6px Arial";ctx.fillText("4K  •  RAW",left+95,top+58);
    ctx.restore();
    if(t<1.35){const k=ease(t/1.35);ctx.save();ctx.globalAlpha=1-k;ctx.strokeStyle="rgba(218,185,119,.7)";ctx.lineWidth=1;[[left+245,top-75,0,-22],[left+475,top+80,25,0],[lx+145,ly,-24,0],[left+90,top+260,0,20]].forEach(p=>{ctx.beginPath();ctx.moveTo(p[0]+p[2]*(1-k),p[1]+p[3]*(1-k));ctx.lineTo(p[0],p[1]);ctx.stroke();});ctx.restore();}
    ctx.restore();
  }
  function render(now){
    if(!start)start=now;const t=(now-start)/1000,mobile=W<680,cx=W/2,cy=H*(mobile?.405:.425);
    const scale=Math.min(W/(mobile?590:850),H/650)*(mobile?.96:1),zoom=ease((t-2.55)/1.35);
    ctx.clearRect(0,0,W,H);
    const bg=ctx.createRadialGradient(cx,cy,Math.min(W,H)*.05,cx,cy,Math.max(W,H)*.72);bg.addColorStop(0,"rgba(31,30,27,.24)");bg.addColorStop(.42,"rgba(12,13,14,.18)");bg.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    if(t<4.05){ctx.save();if(zoom>0){const z=1+zoom*3.4;ctx.translate(cx,cy);ctx.scale(z,z);ctx.translate(-(cx+48*scale),-(cy+18*scale));}drawCamera(cx,cy,scale,t);ctx.restore();}
    if(t>=3.25&&t<5.55){const macro=ease((t-3.25)/.55),r=Math.min(W,H)*(.10+macro*.42),alpha=ease((t-3.25)/.22)*(1-ease((t-5.22)/.3));ctx.save();ctx.globalAlpha=alpha;const glow=ctx.createRadialGradient(cx,cy,2,cx,cy,r*1.55);glow.addColorStop(0,"rgba(189,164,117,.19)");glow.addColorStop(.45,"rgba(80,94,99,.08)");glow.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=glow;ctx.beginPath();ctx.arc(cx,cy,r*1.55,0,Math.PI*2);ctx.fill();drawLens(cx,cy,r,t,alpha);ctx.save();ctx.globalAlpha=alpha*.5;ctx.translate(cx,cy);ctx.rotate(-.58+t*.12);const gl=ctx.createLinearGradient(-r,-r,r,r);gl.addColorStop(0,"rgba(255,255,255,0)");gl.addColorStop(.52,"rgba(255,241,207,.68)");gl.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=gl;ctx.fillRect(-r*1.4,-r*1.4,r*2.8,r*2.8);ctx.restore();ctx.restore();}
    if(t>=4.85){const a=ease((t-4.85)/.8)*(1-ease((t-5.85)/.32));ctx.save();ctx.globalAlpha=a;const size=Math.min(W,H)*.19;if(logo.complete&&logo.naturalWidth){ctx.shadowColor="rgba(219,185,118,.42)";ctx.shadowBlur=22;ctx.drawImage(logo,cx-size/2,cy-size/2,size,size);}else{ctx.fillStyle=HI;ctx.font="600 28px Georgia";ctx.textAlign="center";ctx.fillText("NPD",cx,cy+10);}const sweep=ease((t-5.05)/.85);ctx.globalAlpha=a*(1-Math.abs(sweep-.56)*1.8);const beam=ctx.createLinearGradient(cx-size,cy-size,cx+size,cy+size);beam.addColorStop(0,"rgba(255,255,255,0)");beam.addColorStop(.52,"rgba(255,239,197,.9)");beam.addColorStop(1,"rgba(255,255,255,0)");ctx.strokeStyle=beam;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(cx-size,cy-size);ctx.lineTo(cx+size,cy+size);ctx.stroke();ctx.restore();}
    if(t>=5.05&&!revealed){revealed=true;brand.classList.add("reveal");status.textContent="NEW PRATIBHA DIGITAL STUDIO";}
    if(t>=5.65)status.textContent="CAPTURING TIMELESS MEMORIES";
    if(t<DURATION)raf=requestAnimationFrame(render);else{brand.classList.add("reveal");status.textContent="CAPTURING TIMELESS MEMORIES";ctx.clearRect(0,0,W,H);}
  }
  if(reduced){brand.classList.add("reveal");status.textContent="CAPTURING TIMELESS MEMORIES";return;}
  raf=requestAnimationFrame(render);addEventListener("pagehide",()=>cancelAnimationFrame(raf),{once:true});
})();