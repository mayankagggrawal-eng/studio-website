/* ==========================================================
   NEW PRATIBHA DIGITAL STUDIO — SHARED CAMERA + LOGO SEQUENCE
   Same SVG camera-to-logo animation on root and all language pages.
========================================================== */
(() => {
  "use strict";

  // Internal detail-page Back navigation uses a full document load but must not
  // replay the camera intro. The page loader reads the same one-use flag.
  let skipIntroOnce = false;
  try {
    skipIntroOnce = sessionStorage.getItem("npdSkipIntroOnce") === "1";
    if (skipIntroOnce) sessionStorage.removeItem("npdSkipIntroOnce");
  } catch (error) {}

  if (skipIntroOnce) {
    window.__npdLoaderComplete = true;
    window.dispatchEvent(new Event("npd-loader-complete"));
    return;
  }

  const stage = document.getElementById("camera-stage");
  const logo = document.querySelector(".npd-logo");
  if (!stage) {
    window.__npdLoaderComplete = true;
    window.dispatchEvent(new Event("npd-loader-complete"));
    return;
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CAMERA_DRAW_DURATION = reduced ? 0 : 2800;
  const CAMERA_EXIT_DURATION = reduced ? 0 : 250;
  const LOGO_REVEAL_DURATION = reduced ? 120 : 1950;
  let completed = false, timer = 0, cameraTimer = 0;
  function clearTimers() {
    if (timer) window.clearTimeout(timer);
    if (cameraTimer) window.clearTimeout(cameraTimer);
    timer = 0; cameraTimer = 0;
  }
  function complete() {
    if (completed) return;
    completed = true; clearTimers();
    window.__npdLoaderComplete = true;
    window.dispatchEvent(new Event("npd-loader-complete"));
  }
  function beginLogoReveal() {
    if (completed || stage.classList.contains("is-playing")) return;
    stage.classList.remove("is-camera-drawing");
    stage.classList.add("is-playing");
    timer = window.setTimeout(complete, LOGO_REVEAL_DURATION);
  }
  function startCameraExit() {
    if (completed) return;
    stage.classList.add("is-shutter-fired", "is-camera-exiting", "is-playing");
    cameraTimer = window.setTimeout(complete, LOGO_REVEAL_DURATION);
  }
  function beginCameraExit() {
    if (completed) return;
    stage.classList.add("is-shutter-pressed");
    cameraTimer = window.setTimeout(startCameraExit, CAMERA_EXIT_DURATION);
  }
  function beginSequence() {
    if (reduced) { beginLogoReveal(); return; }
    stage.classList.add("is-camera-drawing");
    cameraTimer = window.setTimeout(beginCameraExit, CAMERA_DRAW_DURATION);
  }
  function restartSequence() {
    clearTimers();
    completed = false;
    window.__npdLoaderComplete = false;

    // CSS SVG animations retain their finished timeline in a BFCache restore.
    // Reset each camera part before restarting so the drawing plays from frame 0.
    const cameraParts = stage.querySelectorAll(".loader-camera *");
    cameraParts.forEach(part => {
      part.style.animation = "none";
    });

    stage.classList.remove(
      "is-camera-drawing",
      "is-shutter-pressed",
      "is-shutter-fired",
      "is-camera-exiting",
      "is-playing"
    );

    void stage.offsetWidth;

    cameraParts.forEach(part => {
      part.style.removeProperty("animation");
    });

    void stage.offsetWidth;
    beginSequence();
  }
  window.restartNpdLoaderSequence = restartSequence;
  if (logo && !logo.complete) {
    logo.addEventListener("load", beginSequence, { once: true });
    logo.addEventListener("error", beginSequence, { once: true });
    window.setTimeout(() => {
      if (!completed && !stage.classList.contains("is-camera-drawing") && !stage.classList.contains("is-playing")) beginSequence();
    }, 900);
  } else beginSequence();
})();
