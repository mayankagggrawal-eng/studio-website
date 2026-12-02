/* ==========================================================
   NEW PRATIBHA DIGITAL STUDIO — SIGNATURE INTRO
   Lightweight CSS-timed reveal with a safe completion fallback.
========================================================== */
(() => {
  "use strict";
  const stage=document.getElementById("camera-stage");
  const logo=document.querySelector(".npd-logo");
  if(!stage){window.__npdLoaderComplete=true;window.dispatchEvent(new Event("npd-loader-complete"));return;}
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let completed=false;
  let timer=0;
  function complete(){
    if(completed)return;
    completed=true;
    if(timer)window.clearTimeout(timer);
    window.__npdLoaderComplete=true;
    window.dispatchEvent(new Event("npd-loader-complete"));
  }
  function begin(){
    stage.classList.add("is-playing");
    timer=window.setTimeout(complete,reduced?120:3350);
  }
  if(logo && !logo.complete){
    logo.addEventListener("load",begin,{once:true});
    logo.addEventListener("error",begin,{once:true});
    window.setTimeout(()=>{if(!completed&&!stage.classList.contains("is-playing"))begin();},700);
  }else{
    begin();
  }
})();
