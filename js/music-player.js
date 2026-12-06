/* ==========================================
   NEW PRATIBHA DIGITAL STUDIO
   PERSISTENT BACKGROUND MUSIC PLAYER
   POSITION MEMORY + PJAX SUPPORT
========================================== */

(function () {

    const STORAGE_KEY = "studioMusicState";
    const TIME_KEY = "studioMusicTime";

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


    /* ==========================================
       SINGLE AUDIO INSTANCE
    ========================================== */

    if (!window.studioAudio) {

        window.studioAudio = new Audio(
            "/assets/music/studio%20instrumental.mpeg"
        );

        window.studioAudio.loop = true;
        window.studioAudio.volume = 0.50;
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
    audio.addEventListener("loadedmetadata", restoreMusicTime, { once: true });
    restoreMusicTime();


    /* ==========================================
       UPDATE MUSIC BUTTON
    ========================================== */

    function updateMusicButton() {

        const button =
            document.getElementById("musicToggle");

        if (!button) return;

        const playing = !audio.paused;
        const enabled = playing || readStorage(STORAGE_KEY) === "on";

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

        if (readStorage(STORAGE_KEY) === "on") {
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
window.studioResumeMusic = async function () {

    if (readStorage(STORAGE_KEY) !== "on") {
        updateMusicButton();
        return;
    }

    audio.preload = "auto";
    restoreMusicTime();

    if (audio.paused) {
        try {
            await audio.play();
        } catch (error) {
            // Autoplay may be blocked until the visitor interacts with the page.
        }
    }

    updateMusicButton();
};


// Keep retrying when the browser finishes preparing the audio resource.
["loadedmetadata", "loadeddata", "canplay", "canplaythrough"].forEach(function (eventName) {
    audio.addEventListener(eventName, function () {
        restoreMusicTime();
        if (readStorage(STORAGE_KEY) === "on" && audio.paused) {
            window.studioResumeMusic();
        }
    });
});

function resumeAfterHistoryNavigation() {
    if (readStorage(STORAGE_KEY) !== "on") {
        updateMusicButton();
        return;
    }

    [0, 150, 400, 900, 1600].forEach(function (delay) {
        window.setTimeout(function () {
            if (
                readStorage(STORAGE_KEY) === "on" &&
                audio.paused &&
                document.visibilityState !== "hidden"
            ) {
                window.studioResumeMusic();
            }
        }, delay);
    });
}

window.addEventListener("popstate", resumeAfterHistoryNavigation);
window.addEventListener("pageshow", resumeAfterHistoryNavigation);
window.addEventListener("focus", resumeAfterHistoryNavigation);

// If autoplay was blocked on a full reload, use the first ordinary user gesture
// to resume the soundtrack. Do not intercept the Music button's own toggle gesture.
function resumeOnUserGesture(event) {
    if (readStorage(STORAGE_KEY) !== "on") return;

    const target = event.target;
    if (target instanceof Element && target.closest("#musicToggle")) return;

    window.studioResumeMusic();
}

document.addEventListener("pointerdown", resumeOnUserGesture, true);
document.addEventListener("keydown", resumeOnUserGesture, true);
})();