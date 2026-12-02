/* ==========================================================
   NEW PRATIBHA DIGITAL STUDIO — CAMERA DRAWING + SIGNATURE LOGO
   Draw the camera first, then run the existing logo reveal.
========================================================== */
(() => {
  "use strict";

  const stage = document.getElementById("camera-stage");
  const logo = document.querySelector(".npd-logo");

  if (!stage) {
    window.__npdLoaderComplete = true;
    window.dispatchEvent(new Event("npd-loader-complete"));
    return;
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CAMERA_DRAW_DURATION = reduced ? 0 : 3300;
  const CAMERA_EXIT_DURATION = reduced ? 0 : 950;
  const LOGO_REVEAL_DURATION = reduced ? 120 : 3350;
  let completed = false;
  let timer = 0;
  let cameraTimer = 0;

  function complete() {
    if (completed) return;
    completed = true;
    if (timer) window.clearTimeout(timer);
    if (cameraTimer) window.clearTimeout(cameraTimer);
    window.__npdLoaderComplete = true;
    window.dispatchEvent(new Event("npd-loader-complete"));
  }

  function beginLogoReveal() {
    if (completed || stage.classList.contains("is-playing")) return;
    stage.classList.remove("is-camera-drawing");
    stage.classList.add("is-playing");
    timer = window.setTimeout(complete, LOGO_REVEAL_DURATION);
  }

  function beginCameraExit() {
    if (completed) return;

    // Physically depress the SVG shutter before the flash and camera exit.
    stage.classList.add("is-shutter-pressed");
    cameraTimer = window.setTimeout(startCameraExit, 850);
  }

  function startCameraExit() {
    if (completed) return;

    // Fire the flash and begin the camera exit as the shutter releases.
    stage.classList.add("is-shutter-fired", "is-camera-exiting", "is-playing");

    cameraTimer = window.setTimeout(() => {
      stage.classList.remove("is-camera-drawing");
      timer = window.setTimeout(complete, LOGO_REVEAL_DURATION);
    }, CAMERA_EXIT_DURATION);
  }

  function beginSequence() {
    if (reduced) {
      beginLogoReveal();
      return;
    }

    stage.classList.add("is-camera-drawing");
    cameraTimer = window.setTimeout(beginCameraExit, CAMERA_DRAW_DURATION);
  }

  if (logo && !logo.complete) {
    logo.addEventListener("load", beginSequence, { once: true });
    logo.addEventListener("error", beginSequence, { once: true });
    window.setTimeout(() => {
      if (!completed && !stage.classList.contains("is-camera-drawing") &&
          !stage.classList.contains("is-playing")) {
        beginSequence();
      }
    }, 900);
  } else {
    beginSequence();
  }
})();
