/* ==========================================================
   LANGUAGE SWITCH
========================================================== */

function changeLanguage(lang) {

    const routes = {
        en: "/pages/en/home.html",
        hi: "/pages/hi/home.html",
        mr: "/pages/mr/home.html"
    };

    if (!routes[lang]) return;

    // Start music only after deliberate language selection.
    try {
        sessionStorage.setItem("npdRestartMusicAfterLanguageSelect", "1");
        sessionStorage.setItem("studioMusicState", "on");
        localStorage.removeItem("studioMusicTime");
    } catch (error) {}

    window.location.href = routes[lang];
}

// Register language button clicks.
document.addEventListener("click", function (event) {

    if (!(event.target instanceof Element)) return;

    const button = event.target.closest("[data-language]");

    if (!button) return;

    event.preventDefault();

    changeLanguage(button.dataset.language);

});