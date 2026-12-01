/* ==========================================================
   LANGUAGE SWITCH
========================================================== */

function changeLanguage(lang) {

    const routes = {
        en: "/en/",
        hi: "/hi/",
        mr: "/mr/"
    };

    if (routes[lang]) {
        window.location.href = routes[lang];
    }

}