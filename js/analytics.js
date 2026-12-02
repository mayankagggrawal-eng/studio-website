/* Google Analytics 4 bootstrap — external script, compatible with strict script-src CSP. */
(function () {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
        window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", "G-NJ88F62QZF");

    var analyticsScript = document.createElement("script");
    analyticsScript.async = true;
    analyticsScript.src = "https://www.googletagmanager.com/gtag/js?id=G-NJ88F62QZF";
    document.head.appendChild(analyticsScript);
})();
