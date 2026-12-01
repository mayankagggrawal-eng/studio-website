/* ==========================================================
   NEW PRATIBHA DIGITAL STUDIO
   PREMIUM SMART PAGE LOADER
   First-screen priority + Back navigation support
========================================================== */

(function () {
    "use strict";

    const MINIMUM_LOADER_TIME = 4006;
    const MAXIMUM_LOADER_WAIT = 12000;

    const startTime = performance.now();

    const loader = document.getElementById("loader");

    if (!loader) return;

    let loaderHidden = false;

    /* ==========================================
       DETECT BROWSER BACK / FORWARD NAVIGATION
    ========================================== */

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

        if (img.complete) {
            return Promise.resolve();
        }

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
                const url = item
                    .replace(/^url\(["']?/, "")
                    .replace(/["']?\)$/, "");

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
        const visibleImages = Array.from(
            document.querySelectorAll("img")
        ).filter(isVisibleInFirstScreen);

        const imagePromises = visibleImages.map(waitForImage);

        const backgroundPromise = waitForVisibleBackgrounds();

        return Promise.all([
            ...imagePromises,
            backgroundPromise
        ]);
    }

    function hideLoader() {
        if (loaderHidden) return;

        loaderHidden = true;

        loader.classList.add("hide");

        const languageBox = document.querySelector(".language-box");

        if (languageBox) {
            languageBox.classList.add("show");
        }

        setTimeout(() => {
            loader.style.display = "none";
        }, 250);
    }

    function startLoader() {
        const minimumTime = new Promise(resolve => {
            const remaining = Math.max(
                0,
                MINIMUM_LOADER_TIME - (performance.now() - startTime)
            );

            setTimeout(resolve, remaining);
        });

        const firstScreenReady = waitForFirstScreen();

        const safetyTimeout = new Promise(resolve => {
            setTimeout(resolve, MAXIMUM_LOADER_WAIT);
        });

        Promise.race([
            Promise.all([minimumTime, firstScreenReady]),
            safetyTimeout
        ]).then(hideLoader);
    }

    /* ==========================================
       HANDLE BACK-FORWARD CACHE RESTORATION
    ========================================== */

    window.addEventListener("pageshow", function (event) {

        if (!event.persisted) return;

        const languageBox = document.querySelector(".language-box");

        if (!languageBox) return;

        document.body.classList.add("back-navigation");

        languageBox.classList.remove("show");

        void languageBox.offsetWidth;

        requestAnimationFrame(() => {
            languageBox.classList.add("show");
        });

    });

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            startLoader,
            { once: true }
        );
    } else {
        startLoader();
    }

})();