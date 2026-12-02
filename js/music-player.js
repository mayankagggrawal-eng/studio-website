/* ==========================================
   NEW PRATIBHA DIGITAL STUDIO
   PERSISTENT BACKGROUND MUSIC PLAYER
   POSITION MEMORY + PJAX SUPPORT
========================================== */

(function () {

    const STORAGE_KEY = "studioMusicState";
    const TIME_KEY = "studioMusicTime";

    // Storage can be unavailable in strict privacy modes or restricted contexts.
    // Treat it as optional persistence so the player never breaks page scripts.
    function readStorage(key) {
        try {
            return window.localStorage.getItem(key);
        } catch (error) {
            return null;
        }
    }

    function writeStorage(key, value) {
        try {
            window.localStorage.setItem(key, value);
        } catch (error) {
            // Audio playback remains usable even when persistence is blocked.
        }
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
        window.studioAudio.preload = "none";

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
            String(playing)
        );

        button.setAttribute(
            "aria-label",
            playing
                ? "Pause background music"
                : "Play background music"
        );

        if (label) {

            label.textContent =
                playing ? "Music On" : "Music Off";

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

            // Start playback directly within the user gesture.
            restoreMusicTime();
            await audio.play();

            writeStorage(
                STORAGE_KEY,
                "on"
            );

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

        if (audio.paused) {

            playMusic();

        } else {

            stopMusic();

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

        // Restore position and attempt playback.
        // Browser autoplay restrictions may block this.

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

    if (audio.paused) {

        try {

            await audio.play();

        } catch (error) {

            console.error("Music resume error:", error);

        }

    }

    updateMusicButton();

};


// Browser Back/Forward can restore a page before its media pipeline is ready.
    // Retry briefly after the history transition; never override the visitor's OFF choice.
    function resumeAfterHistoryNavigation() {

        if (readStorage(STORAGE_KEY) !== "on") {
            updateMusicButton();
            return;
        }

        [0, 120, 350, 800].forEach(function (delay) {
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

    window.addEventListener("pageshow", function () {
        updateMusicButton();
        resumeAfterHistoryNavigation();
    });

    // Some browsers dispatch focus after completing Back/Forward restoration.
    window.addEventListener("focus", resumeAfterHistoryNavigation);
})();