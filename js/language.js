/* ==========================================================
   LANGUAGE SWITCH
========================================================== */

function changeLanguage(lang) {

    const routes = {
        en: "/pages/en/home.html",
        hi: "/pages/hi/home.html",
        mr: "/pages/mr/home.html"
    };

    if (routes[lang]) {
        // A deliberate language selection starts the destination soundtrack at 0.
        try {
            sessionStorage.setItem("npdRestartMusicAfterLanguageSelect", "1");
            sessionStorage.setItem("studioMusicState", "on");
            localStorage.removeItem("studioMusicTime");
        } catch (error) {}
        window.location.href = routes[lang];
    }

}

/* CSP-safe language selection (no inline event handlers). */
document.addEventListener("click", function (event) {
    const button = event.target.closest("[data-language]");
    if (!button) return;
    changeLanguage(button.dataset.language);
});
