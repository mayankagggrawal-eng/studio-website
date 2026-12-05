/* ==========================================================
   NEW PRATIBHA DIGITAL STUDIO
   PREMIUM SMART PAGE LOADER
   3D sequence sync + first-screen priority + back navigation
========================================================== */

(function () {
    "use strict";

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const MINIMUM_LOADER_TIME = prefersReducedMotion ? 700 : 3350;
    const MAXIMUM_LOADER_WAIT = 14000;

    // Site-wide, single-direction Back control. Added here so it survives PJAX swaps
    // and is available on the language screen and every page using this loader.
    (function installSiteBackControl() {
        if (window.__npdBackControlInstalled) return;
        window.__npdBackControlInstalled = true;

        const style = document.createElement("style");
        style.id = "npd-site-back-style";
        style.textContent = `
            #npd-site-back {
                position: fixed;
                z-index: 10050;
                left: max(14px, env(safe-area-inset-left));
                top: max(14px, env(safe-area-inset-top));
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
                min-height: 40px;
                padding: 0 14px;
                border: 1px solid rgba(212,175,55,.48);
                border-radius: 999px;
                background: rgba(10,10,10,.88);
                color: #f2d778;
                font: 500 13px/1.1 system-ui, -apple-system, "Segoe UI", sans-serif;
                letter-spacing: .02em;
                box-shadow: 0 5px 18px rgba(0,0,0,.22);
                backdrop-filter: blur(10px);
                -webkit-backdrop-filter: blur(10px);
                cursor: pointer;
                -webkit-tap-highlight-color: transparent;
                transition: background .18s ease, border-color .18s ease, transform .18s ease;
            }
            #npd-site-back .npd-back-arrow {
                font-size: 19px;
                line-height: 1;
                font-weight: 400;
            }
            #npd-site-back:hover {
                background: rgba(25,22,15,.96);
                border-color: rgba(242,215,120,.78);
            }
            #npd-site-back:active { transform: scale(.97); }
            #npd-site-back:focus-visible {
                outline: 2px solid #f2d778;
                outline-offset: 3px;
            }
            @media (max-width: 480px) {
                #npd-site-back {
                    min-height: 36px;
                    gap: 6px;
                    padding: 0 11px;
                    font-size: 12px;
                    left: max(10px, env(safe-area-inset-left));
                    top: max(10px, env(safe-area-inset-top));
                }
                #npd-site-back .npd-back-arrow { font-size: 18px; }
            }
            @media (prefers-reduced-motion: reduce) {
                #npd-site-back { transition: none; }
            }
        `;
        document.head.appendChild(style);

        function languageFromPath(pathname) {
            const match = pathname.match(/\/(?:pages\/)?(en|hi|mr)(?:\/|$)/i);
            return match ? match[1].toLowerCase() : null;
        }

        function isLanguageSelection() {
            return window.location.pathname === "/" ||
                window.location.pathname === "/index.html";
        }

        function syncControlVisibility() {
            const button = document.getElementById("npd-site-back");
            if (button) button.hidden = isLanguageSelection();
        }

        function ensureButton() {
            if (!document.body || document.getElementById("npd-site-back")) {
                syncControlVisibility();
                return;
            }
            const button = document.createElement("button");
            button.type = "button";
            button.id = "npd-site-back";
            button.setAttribute("aria-label", "Go back to home or language selection");
            button.innerHTML = '<span class="npd-back-arrow" aria-hidden="true">←</span><span>Back</span>';
            button.addEventListener("click", function () {
                const language = languageFromPath(window.location.pathname);
                if (!language) {
                    if (!isLanguageSelection()) window.location.assign("/");
                    return;
                }

                const homeURL = new URL("/pages/" + language + "/home.html", window.location.origin);
                const currentPath = window.location.pathname.replace(/\/$/, "");
                const homePaths = [
                    "/" + language,
                    "/pages/" + language + "/home.html"
                ];

                if (homePaths.includes(currentPath)) {
                    // A full document transition intentionally runs the existing
                    // camera/logo intro before showing the language chooser.
                    window.location.assign("/");
                    return;
                }

                // Return straight to the language home, never to intermediate
                // browser-history entries and never forward.
                if (typeof window.navigateToPage === "function") {
                    window.navigateToPage(homeURL.href, true, true);
                } else {
                    window.location.assign(homeURL.href);
                }
            });
            document.body.appendChild(button);
            syncControlVisibility();
        }

        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", ensureButton, { once: true });
        } else {
            ensureButton();
        }
        // PJAX replaces body children; recreate the control after each swap.
        const observer = new MutationObserver(() => {
            if (!document.getElementById("npd-site-back")) ensureButton();
            else syncControlVisibility();
        });
        observer.observe(document.body, { childList: true });
    })();

    const startTime = performance.now();
    const loader = document.getElementById("loader");

    if (!loader) return;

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
