/* ==========================================
   NEW PRATIBHA DIGITAL STUDIO
   PERSISTENT BACKGROUND MUSIC PLAYER
   POSITION MEMORY + PJAX SUPPORT
========================================== */

(function () {

    const STORAGE_KEY = "studioMusicState";
    const TIME_KEY = "studioMusicTime";

    // Language selection is a deliberate user action. Start the selected site's
    // soundtrack from the beginning instead of restoring an earlier session offset.
    let restartAfterLanguageSelect = false;
    try {
        restartAfterLanguageSelect =
            sessionStorage.getItem("npdRestartMusicAfterLanguageSelect") === "1";
        if (restartAfterLanguageSelect) {
            sessionStorage.removeItem("npdRestartMusicAfterLanguageSelect");
            localStorage.removeItem(TIME_KEY);
        }
    } catch (error) {}

    // Keep the ON/OFF choice for this website tab session only.
    // A fresh website session starts with music ON again. Playback position
    // remains in localStorage so the track can resume from its saved position.
    function getStorage(key) {
        return key === STORAGE_KEY ? window.sessionStorage : window.localStorage;
    }

    // Storage can be unavailable in strict privacy modes or restricted contexts.
    // Treat it as optional persistence so the player never breaks page scripts.
    function readStorage(key) {
        try {
            return getStorage(key).getItem(key);
        } catch (error) {
            return null;
        }
    }

    function writeStorage(key, value) {
        try {
            getStorage(key).setItem(key, value);
        } catch (error) {
            // Audio playback remains usable even when persistence is blocked.
        }
    }

    // Every fresh website session defaults to ON. An OFF choice applies only
    // until this tab's website session ends.
    if (readStorage(STORAGE_KEY) === null) {
        writeStorage(STORAGE_KEY, "on");
    }

    // Prevent duplicate initialization.
    if (window.studioMusicControllerInitialized) {
        return;
    }

    window.studioMusicControllerInitialized = true;

    // Remember the external entry destination for the selector's explicit Exit action.
    const EXTERNAL_ENTRY_KEY = "npdExternalEntryUrl";
    try {
        const referrer = document.referrer ? new URL(document.referrer) : null;
        const returningFromSite = sessionStorage.getItem("npdSelectorReturnFromSite") === "1";
        if (referrer && /^https?:$/.test(referrer.protocol) && !returningFromSite &&
            (referrer.origin !== location.origin || referrer.pathname !== "/") &&
            !sessionStorage.getItem(EXTERNAL_ENTRY_KEY)) {
            sessionStorage.setItem(EXTERNAL_ENTRY_KEY, referrer.href);
        }
    } catch (error) {}

    // Site-wide icon-only Back arrow. Route-aware action is installed below;
    // the button itself is preserved during PJAX swaps (no body MutationObserver).
    (function installSiteBackArrow() {
        if (window.__npdBackControlInstalled) return;
        window.__npdBackControlInstalled = true;

        const style = document.createElement("style");
        style.id = "npd-site-back-style";
        style.textContent = `
            #npd-site-back {
                position: fixed;
                z-index: 10050;
                top: max(7px, calc(env(safe-area-inset-top) + 2px));
                left: max(7px, calc(env(safe-area-inset-left) + 2px));
                width: 44px;
                height: 44px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 0;
                border: 0;
                border-radius: 0;
                background: transparent;
                color: #f2d778;
                cursor: pointer;
                -webkit-tap-highlight-color: transparent;
                transition: color .18s ease, transform .18s ease;
                opacity: 1;
            }
            #npd-site-back svg {
                display: block;
                width: 34px;
                height: 34px;
                overflow: visible;
                fill: none;
                stroke: currentColor;
                stroke-width: 2.9;
                stroke-linecap: square;
                stroke-linejoin: miter;
                filter: drop-shadow(0 1px 2px rgba(0,0,0,.65));
            }
            #npd-site-back:hover {
                color: #ffe99a;
                transform: translateX(-3px);
            }
            #npd-site-back:active { transform: translateX(-5px) scale(.96); }
            #npd-site-back:focus-visible {
                outline: 2px solid currentColor;
                outline-offset: 3px;
            }
            @media (max-width: 768px) {
                #npd-site-back {
                    top: max(7px, calc(env(safe-area-inset-top) + 2px));
                    left: max(7px, calc(env(safe-area-inset-left) + 2px));
                    right: auto;
                    width: 36px;
                    height: 36px;
                    padding: 0;
                }
                body.npd-service-back-right #npd-site-back {
                    left: auto;
                    right: max(7px, calc(env(safe-area-inset-right) + 2px));
                }
                #npd-site-back svg { width: 28px; height: 28px; }
            }
            @media (prefers-reduced-motion: reduce) {
                #npd-site-back { transition: none; }
            }
        `;
        (document.head || document.documentElement).appendChild(style);

        function addBackArrow() {
            if (!document.body || document.getElementById("npd-site-back")) return;

            // Do not inject the global Back arrow on EN/HI/MR language homepages.
            // Keep it on the language selector and service pages.
            const currentPath = location.pathname.toLowerCase();
            const isLanguageHomepage =
                /^\/pages\/(en|hi|mr)\/home\.html$/.test(currentPath) ||
                /^\/(en|hi|mr)\/?$/.test(currentPath);
            // Hide only on mobile; desktop keeps the Back arrow.
            if (isLanguageHomepage && window.matchMedia("(max-width: 768px)").matches) {
                return;
            }
            // Only the four service pages in EN/HI/MR move the mobile arrow to the right.
            const servicePagePath = location.pathname.toLowerCase();
            if (/^\/(?:pages\/)?(en|hi|mr)\/(wedding|prewedding|events|album)(?:\.html|\/index\.html|\/)?$/.test(servicePagePath)) {
                document.body.classList.add("npd-service-back-right");
            } else if (/^\/pages\/(en|hi|mr)\/home\.html$/.test(servicePagePath) ||
                       /^\/(en|hi|mr)\/?$/.test(servicePagePath)) {
                document.body.classList.add("npd-language-home-back-near-menu");
            }
            const button = document.createElement("button");
            button.type = "button";
            button.id = "npd-site-back";
            button.setAttribute("aria-label", "Go to previous page");
            button.title = "Back";
            button.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M17 9 10 16 17 23M10 16H28"/></svg>';
            button.addEventListener("click", function () {
                // Ignore rapid repeat taps while a route transition is underway.
                // Repeated location/history calls can race PJAX and leave stale pages.
                if (button.disabled) return;
                button.disabled = true;
                button.setAttribute("aria-busy", "true");

                const startingURL = window.location.href;
                window.setTimeout(function () {
                    // If navigation did not happen (for example, no browser history),
                    // restore the control instead of leaving it permanently disabled.
                    if (window.location.href === startingURL && button.isConnected) {
                        button.disabled = false;
                        button.removeAttribute("aria-busy");
                    }
                }, 10000);

                if (typeof window.npdHandleBackArrow === "function") {
                    window.npdHandleBackArrow();
                } else {
                    window.history.back();
                }
            });
            document.body.appendChild(button);

            // On language homepages, anchor the arrow to the actual menu button.
            // This avoids guessing a fixed right offset that can miss on different
            // mobile widths, safe-area insets, and header layouts.
            function positionHomeArrowBesideMenu() {
                if (!document.body.classList.contains("npd-language-home-back-near-menu")) return;
                if (window.matchMedia("(min-width: 769px)").matches) {
                    button.style.left = "";
                    button.style.right = "";
                    button.style.top = "";
                    return;
                }

                const menu = document.querySelector(".menu-toggle");
                if (!menu) return;

                const menuRect = menu.getBoundingClientRect();
                const buttonWidth = button.getBoundingClientRect().width || 36;
                const gap = 2;
                const left = Math.max(4, menuRect.left - buttonWidth - gap);
                const top = menuRect.top + (menuRect.height - 36) / 2;

                button.style.left = left + "px";
                button.style.right = "auto";
                button.style.top = Math.max(4, top) + "px";
            }

            positionHomeArrowBesideMenu();
            window.addEventListener("resize", positionHomeArrowBesideMenu, { passive: true });
            window.addEventListener("orientationchange", positionHomeArrowBesideMenu, { passive: true });

            // Reposition after PJAX replaces the header/menu in the document.
            if (document.body && !window.__npdHomeArrowMenuObserver) {
                window.__npdHomeArrowMenuObserver = new MutationObserver(function (records) {
                    const menuChanged = records.some(function (record) {
                        return Array.from(record.addedNodes).some(function (node) {
                            return node.nodeType === 1 &&
                                (node.matches(".menu-toggle") || node.querySelector(".menu-toggle"));
                        });
                    });
                    if (menuChanged) requestAnimationFrame(positionHomeArrowBesideMenu);
                });
                window.__npdHomeArrowMenuObserver.observe(document.body, {
                    childList: true,
                    subtree: true
                });
            }
        }

        // Reconcile the persistent arrow after PJAX changes the displayed route.
        // The node is retained across swaps, so the initial route guard alone is insufficient.
        window.npdRefreshBackArrow = function () {
            const path = location.pathname.toLowerCase();
            const isLanguageHomepage =
                /^\/pages\/(en|hi|mr)\/home\.html$/.test(path) ||
                /^\/(en|hi|mr)\/?$/.test(path);
            const hideOnMobile = isLanguageHomepage &&
                window.matchMedia("(max-width: 768px)").matches;
            const existingButton = document.getElementById("npd-site-back");

            if (hideOnMobile) {
                if (existingButton) existingButton.style.display = "none";
                return;
            }

            if (existingButton) {
                existingButton.style.display = "";
            } else {
                addBackArrow();
            }
        };
        // Also enforce the rule when a device rotates or the viewport crosses
        // the mobile breakpoint without a full page navigation.
        window.addEventListener("resize", window.npdRefreshBackArrow, { passive: true });
        window.addEventListener("orientationchange", window.npdRefreshBackArrow, { passive: true });

        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", addBackArrow, { once: true });
        } else {
            addBackArrow();
        }
    })();


    /* ==========================================
       SINGLE AUDIO INSTANCE
    ========================================== */

    if (!window.studioAudio) {

        window.studioAudio = new Audio(
            "/assets/music/studio%20instrumental.mpeg"
        );

        window.studioAudio.loop = true;
        window.studioAudio.volume = 0.75;
        // Do not download the soundtrack while music is switched off.
        // Playback will trigger loading when the visitor presses the music button.
        window.studioAudio.preload = readStorage(STORAGE_KEY) === "on" ? "auto" : "none";

    }

    const audio = window.studioAudio;


    /* ==========================================
       SAVE EXACT PLAYBACK POSITION
    ========================================== */

    function saveMusicTime() {

        if (
            Number.isFinite(audio.currentTime) &&
            audio.currentTime > 0
        ) {

            writeStorage(
                TIME_KEY,
                String(audio.currentTime)
            );

        }

    }


    /* ==========================================
       RESTORE PREVIOUS PLAYBACK POSITION
    ========================================== */

    function restoreMusicTime() {

        if (audio.readyState < 1 || audio.currentTime > 0) {
            return;
        }

        const savedTime =
            Number(readStorage(TIME_KEY)) || 0;

        if (
            savedTime > 0 &&
            Number.isFinite(audio.duration) &&
            audio.duration > 0
        ) {
            audio.currentTime = savedTime % audio.duration;
        }

    }

    // Restore as soon as metadata is available. Do not await this
    // inside the click handler, so browser user activation is preserved.
    restoreMusicTime();


    /* ==========================================
       UPDATE MUSIC BUTTON
    ========================================== */

    function updateMusicButton() {

        const button =
            document.getElementById("musicToggle");

        if (!button) return;

        // Reflect actual playback, not the saved preference. Browsers can
        // reject audible autoplay until a real user gesture is received.
        const playing = !audio.paused;
        const enabled = playing;

        const label =
            button.querySelector(".music-label");

        const icon =
            button.querySelector(".music-icon");

        button.classList.toggle(
            "is-playing",
            playing
        );

        button.setAttribute(
            "aria-pressed",
            String(enabled)
        );

        const language = (document.documentElement.lang || "en").toLowerCase().slice(0, 2);
        const musicLabels = {
            en: { on: "Background music enabled", off: "Play background music" },
            hi: { on: "बैकग्राउंड संगीत चालू है", off: "बैकग्राउंड संगीत चलाएँ" },
            mr: { on: "पार्श्वसंगीत सुरू आहे", off: "पार्श्वसंगीत सुरू करा" }
        };
        const localizedLabels = musicLabels[language] || musicLabels.en;

        button.setAttribute(
            "aria-label",
            enabled ? localizedLabels.on : localizedLabels.off
        );

        if (label) {

            label.textContent =
                enabled ? "Music On" : "Music Off";

        }

        if (icon) {
            icon.textContent = "♫";
        }

    }


    /* ==========================================
       PLAY MUSIC
    ========================================== */

    async function playMusic() {

        try {

            // Persist the visitor preference before attempting playback.
            // This remains ON even if the browser blocks audible autoplay.
            writeStorage(STORAGE_KEY, "on");
            audio.preload = "auto";
            restoreMusicTime();
            await audio.play();

            updateMusicButton();

        } catch (error) {

            console.error(
                "Music playback error:",
                error
            );

            updateMusicButton();

        }

    }


    /* ==========================================
       STOP MUSIC WITHOUT DELETING POSITION
    ========================================== */

    function stopMusic() {

        // Save position BEFORE pausing.

        saveMusicTime();

        audio.pause();

        // Do not reset currentTime.
        // Do not delete TIME_KEY.

        writeStorage(
            STORAGE_KEY,
            "off"
        );

        updateMusicButton();

    }


    /* ==========================================
       MUSIC BUTTON CLICK
    ========================================== */

    document.addEventListener("click", function (event) {

        const button =
            event.target.closest("#musicToggle");

        if (!button) return;

        // If autoplay was blocked while the preference is ON, a click on
        // this control must retry playback rather than turn the preference OFF.
        if (!audio.paused) {
            stopMusic();
        } else {
            playMusic();
        }

    });


    /* ==========================================
       CONTINUOUS POSITION SAVING
    ========================================== */

    audio.addEventListener(
        "timeupdate",
        saveMusicTime
    );

    audio.addEventListener(
        "pause",
        saveMusicTime
    );

    window.addEventListener(
        "pagehide",
        saveMusicTime
    );

    window.addEventListener(
        "beforeunload",
        saveMusicTime
    );

    document.addEventListener(
        "visibilitychange",
        function () {

            if (document.visibilityState === "hidden") {
                saveMusicTime();
                return;
            }

            // Mobile browsers may suspend media while the tab is backgrounded.
            // Resume only if the visitor's saved preference is still ON.
            if (readStorage(STORAGE_KEY) === "on") {
                window.studioResumeMusic();
            }

        }
    );


    /* ==========================================
       AUDIO STATE EVENTS
    ========================================== */

    audio.addEventListener(
        "play",
        updateMusicButton
    );

    audio.addEventListener(
        "pause",
        updateMusicButton
    );


    /* ==========================================
       RESTORE BUTTON STATE ON PAGE LOAD
    ========================================== */

    if (
        readStorage(STORAGE_KEY) === "on"
    ) {

        // Start automatically when permitted. If audible autoplay is blocked,
        // the first ordinary user gesture resumes playback without a button click.

        playMusic();

    } else {

        updateMusicButton();

    }


    /* ==========================================
       PJAX NAVIGATION SUPPORT
    ========================================== */
// One guarded resume path: PJAX calls this after its swap; BFCache pageshow
// and the first permitted user gesture cover native restoration/autoplay policy.
let musicResumePromise = null;
window.studioResumeMusic = async function () {
    if (readStorage(STORAGE_KEY) !== "on") {
        updateMusicButton();
        return;
    }

    audio.preload = "auto";
    restoreMusicTime();

    if (!audio.paused) {
        updateMusicButton();
        return;
    }

    if (!musicResumePromise) {
        musicResumePromise = (async function () {
            try {
                await audio.play();
            } catch (error) {
                // Browser audible-autoplay policy may require a user gesture.
            }
        })();
    }

    await musicResumePromise;
    musicResumePromise = null;
    updateMusicButton();
};

// Metadata restores position; a single canplay hook handles a deferred resource.
audio.addEventListener("loadedmetadata", restoreMusicTime);
audio.addEventListener("canplay", function () {
    restoreMusicTime();
    if (readStorage(STORAGE_KEY) === "on" && audio.paused) {
        window.studioResumeMusic();
    }
}, { once: true });

window.addEventListener("pageshow", function (event) {
    if (event.persisted) window.studioResumeMusic();
});

// Route-aware Back semantics:
// selector -> external entry (exit); language home -> selector with intro;
// service/detail HTML -> prior history entry (normally language home, no intro).
window.npdHandleBackArrow = function () {
    if (document.body.classList.contains("language-page")) {
        let externalEntry = "";
        try { externalEntry = sessionStorage.getItem(EXTERNAL_ENTRY_KEY) || ""; } catch (error) {}
        if (externalEntry) {
            try {
                const parsed = new URL(externalEntry);
                if (/^https?:$/.test(parsed.protocol) && parsed.origin !== location.origin) {
                    location.replace(parsed.href);
                    return;
                }
            } catch (error) {}
        }
        // Selector arrow means EXIT, not returning to the site's home/selector.
        // Browsers only allow window.close() for script-opened tabs. If that
        // restriction applies, navigate to the original external entry when known;
        // otherwise use browser history, with about:blank as a last-resort exit.
        try {
            sessionStorage.removeItem("npdSelectorReturnFromSite");
            window.close();
        } catch (error) {}
        if (externalEntry) {
            try {
                const parsedEntry = new URL(externalEntry);
                if (/^https?:$/.test(parsedEntry.protocol) && parsedEntry.origin !== location.origin) {
                    location.replace(parsedEntry.href);
                    return;
                }
            } catch (error) {}
        }
        if (history.length > 1) {
            history.back();
        } else {
            location.replace("about:blank");
        }
        return;
    }

    const rawPath = location.pathname.toLowerCase();
    const path = rawPath.endsWith("/") ? rawPath.slice(0, -1) : rawPath;
    const isLanguageHome = [
        "/pages/en/home.html", "/pages/hi/home.html", "/pages/mr/home.html",
        "/en", "/hi", "/mr"
    ].includes(path);
    if (isLanguageHome) {
        try { sessionStorage.setItem("npdSelectorReturnFromSite", "1"); } catch (error) {}
        // Full navigation intentionally restarts the camera/logo intro on selector.
        location.assign("/");
        return;
    }

    // Service/detail pages return directly to their language home.
    // A one-use flag skips only the camera/page loader on this full navigation.
    const languageMatch = rawPath.match(/^\/(?:pages\/)?(en|hi|mr)(?:\/|$)/i);
    if (languageMatch) {
        const language = languageMatch[1].toLowerCase();
        const homeURL = new URL("/pages/" + language + "/home.html", location.origin);

        try {
            sessionStorage.setItem("npdSkipIntroOnce", "1");
        } catch (error) {}

        location.assign(homeURL.href);
        return;
    }

    // Unknown routes retain the browser's normal Back behavior.
    history.back();
};

// Retry only on a genuine first user gesture if autoplay was denied.
function resumeOnUserGesture(event) {
    if (readStorage(STORAGE_KEY) !== "on") return;
    const target = event.target;
    if (target instanceof Element && target.closest("#musicToggle")) return;
    window.studioResumeMusic();
}
document.addEventListener("pointerdown", resumeOnUserGesture, true);
document.addEventListener("keydown", resumeOnUserGesture, true);
})();