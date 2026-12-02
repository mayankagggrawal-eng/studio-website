/* ==========================================================
   NEW PRATIBHA DIGITAL STUDIO
   FIVE-SECOND GOLD LOGO REVEAL — NO CAMERA ASSEMBLY
========================================================== */
(() => {
  "use strict";
  const canvas = document.querySelector("#camera-scene");
  const brand = document.querySelector(".brand-lockup");
  if (!brand) return;

  if (canvas) {
    canvas.style.display = "none";
    canvas.setAttribute("aria-hidden", "true");
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = () => {
    brand.classList.add("logo-sequence");
    if (reduceMotion) brand.classList.add("reveal");
    else {
      window.setTimeout(() => brand.classList.add("reveal"), 4200);
    }
    window.setTimeout(() => {
      window.__npdLoaderComplete = true;
      window.dispatchEvent(new Event("npd-loader-complete"));
    }, 5000);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
