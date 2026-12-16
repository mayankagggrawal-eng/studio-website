/* ==========================================================
   NEW PRATIBHA DIGITAL STUDIO
   PREMIUM SMART PAGE LOADER
   3D sequence sync + first-screen priority + back navigation
========================================================== */

(function () {
    "use strict";

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let skipIntroOnce = false;
    try {
        skipIntroOnce = sessionStorage.getItem("npdSkipIntroOnce") === "1";
        if (skipIntroOnce) sessionStorage.removeItem("npdSkipIntroOnce");
    } catch (error) {}
    window.__npdSkipIntro = skipIntroOnce;
    const MINIMUM_LOADER_TIME = skipIntroOnce ? 0 : (prefersReducedMotion ? 700 : 3350);
    const MAXIMUM_LOADER_WAIT = 14000;

    const startTime = performance.now();
    const loader = document.getElementById("loader");

    if (!loader) return;

    // A return from the catalogue must never display the camera overlay.
    if (skipIntroOnce) {
        loader.classList.add("hide");
        loader.style.display = "none";
        window.__npdLoaderComplete = true;
        return;
    }

    let loaderHidden = false;

    let loaderSequence = createLoaderSequence();

    function createLoaderSequence() {
        return window.__npdLoaderComplete
            ? Promise.resolve()
            : new Promise(resolve => {
                window.addEventListener("npd-loader-complete", resolve, { once: true });
            });
    }

    const navigationEntry = performance.getEntriesByType("navigation")[0];

    if (navigationEntry && navigationEntry.type === "back_forward") {
        document.body.classList.add("back-navigation");
    }

    function isVisibleInFirstScreen(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.width > 0 &&
            rect.height > 0 &&
            rect.top < window.innerHeight &&
            rect.bottom > 0 &&
            rect.left < window.innerWidth &&
            rect.right > 0
        );
    }

    function waitForImage(img) {
        if (!img) return Promise.resolve();
        img.loading = "eager";
        if (img.complete) return Promise.resolve();

        return new Promise(resolve => {
            img.addEventListener("load", resolve, { once: true });
            img.addEventListener("error", resolve, { once: true });
        });
    }

    function waitForVisibleBackgrounds() {
        const elements = document.querySelectorAll(".hero, .wedding-hero, .pre-wedding-hero, .wedding-top, .pre-wedding-top, .events-top");
        const promises = [];

        elements.forEach(element => {
            if (!isVisibleInFirstScreen(element)) return;

            const background = getComputedStyle(element).backgroundImage;
            if (!background || background === "none") return;

            const matches = background.match(/url\(["']?(.*?)["']?\)/g);
            if (!matches) return;

            matches.forEach(item => {
                const url = item.replace(/^url\(["']?/, "").replace(/["']?\)$/, "");
                if (!url || url.startsWith("data:")) return;

                promises.push(new Promise(resolve => {
                    const image = new Image();
                    image.onload = resolve;
                    image.onerror = resolve;
                    image.src = url;
                    if (image.complete) resolve();
                }));
            });
        });

        return Promise.all(promises);
    }

    function waitForFirstScreen() {
        const visibleImages = Array.from(document.querySelectorAll("img")).filter(isVisibleInFirstScreen);
        const imagePromises = visibleImages.map(waitForImage);
        return Promise.all([...imagePromises, waitForVisibleBackgrounds()]);
    }

    function hideLoader() {
        if (loaderHidden) return;
        loaderHidden = true;

        loader.classList.add("hide");

        const languageBox = document.querySelector(".language-box");
        if (languageBox) languageBox.classList.add("show");

        window.setTimeout(() => {
            loader.style.display = "none";
        }, 760);
    }

    function startLoader() {
        const minimumTime = new Promise(resolve => {
            let settled = false;
            let timer = 0;

            const settle = () => {
                if (settled) return;
                settled = true;
                if (timer) window.clearTimeout(timer);
                window.removeEventListener("npd-loader-fallback", settle);
                resolve();
            };

            if (window.__npdLoaderFallback) {
                settle();
                return;
            }

            const remaining = Math.max(
                0,
                MINIMUM_LOADER_TIME - (performance.now() - startTime)
            );

            window.addEventListener("npd-loader-fallback", settle, { once: true });
            timer = window.setTimeout(settle, remaining);
        });

        const firstScreenReady = waitForFirstScreen();

        const safetyTimeout = new Promise(resolve => {
            window.setTimeout(resolve, MAXIMUM_LOADER_WAIT);
        });

        Promise.race([
            Promise.all([minimumTime, firstScreenReady, loaderSequence]),
            safetyTimeout
        ]).then(hideLoader);
    }

    window.addEventListener("pageshow", function (event) {
        if (!event.persisted) return;

        let skipRestoredIntro = false;
        try {
            skipRestoredIntro = sessionStorage.getItem("npdSkipIntroOnce") === "1";
            if (skipRestoredIntro) sessionStorage.removeItem("npdSkipIntroOnce");
        } catch (error) {}

        if (skipRestoredIntro) {
            loaderHidden = true;
            loader.classList.add("hide");
            loader.style.display = "none";
            return;
        }

        const languageBox = document.querySelector(".language-box");
        if (!languageBox || !document.body.classList.contains("language-page")) return;

        document.body.classList.add("back-navigation");
        languageBox.classList.remove("show");
        loaderHidden = false;
        loader.style.display = "";
        loader.classList.remove("hide");
        window.__npdLoaderComplete = false;
        loaderSequence = createLoaderSequence();

        requestAnimationFrame(() => {
            if (typeof window.restartNpdLoaderSequence === "function") {
                window.restartNpdLoaderSequence();
            }
            startLoader();
        });
    });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", startLoader, { once: true });
    } else {
        startLoader();
    }
})();
