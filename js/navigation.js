/* ==========================================
   NEW PRATIBHA DIGITAL STUDIO
   PJAX NAVIGATION SYSTEM
   ENGLISH WEBSITE
========================================== */

(function () {

    if (window.studioNavigationInitialized) return;

    window.studioNavigationInitialized = true;

    let navigationInProgress = false;
    let queuedNavigation = null;

    // Track the page currently displayed.
    let currentPageURL = new URL(window.location.href);

    // PJAX page changes must land at the top immediately. The site-wide
    // html { scroll-behavior: smooth } rule otherwise animates window.scrollTo,
    // making service-card navigation look like an unwanted upward auto-scroll.
    function scrollToImmediately(left, top) {
        const root = document.documentElement;
        const previousBehavior = root.style.scrollBehavior;
        root.style.scrollBehavior = "auto";
        window.scrollTo(left, top);
        root.style.scrollBehavior = previousBehavior;
    }

    // Browser scroll will be handled by this system.
    history.scrollRestoration = "manual";


    /* ==========================================
       LOAD PAGE DATA SCRIPT
    ========================================== */

    function loadScript(src, pageDataScript = false) {

        return new Promise((resolve, reject) => {

            const script = document.createElement("script");
            const scriptURL = new URL(src, window.location.href);

            // PJAX may load only first-party scripts. This prevents a page response
            // from introducing an unexpected cross-origin executable script.
            if (scriptURL.origin !== window.location.origin) {
                reject(new Error("Blocked cross-origin page script: " + scriptURL.origin));
                return;
            }

            script.src = scriptURL.href;
            script.async = false;
            if (pageDataScript) script.dataset.npdPageData = "true";

            script.onload = resolve;

            script.onerror = function () {

                reject(
                    new Error("Script failed to load: " + src)
                );

            };

            document.body.appendChild(script);

        });

    }


    /* ==========================================
       UPDATE PAGE HEAD INFORMATION
    ========================================== */

    /* ==========================================
       PAGE-SCOPED GALLERY STYLESHEET FOR PJAX
    ========================================== */

    async function preparePageStyles(newDocument, targetURL) {

        const selector = 'link[rel="stylesheet"][href*="gallery-experience.css"]';
        const incomingStylesheet = newDocument.querySelector(selector);

        // Non-gallery destinations do not need the gallery-only stylesheet.
        if (!incomingStylesheet) return;

        const stylesheetURL = new URL(
            incomingStylesheet.getAttribute("href"),
            targetURL.href
        ).href;

        const alreadyLoaded = Array.from(
            document.querySelectorAll(selector)
        ).some(link => link.href === stylesheetURL);

        if (alreadyLoaded) return;

        // Load the destination stylesheet before replacing the visible page.
        // This prevents the old/global layout from appearing during PJAX swaps.
        await new Promise((resolve, reject) => {

            const link = document.createElement("link");
            link.rel = "stylesheet";
            link.href = stylesheetURL;
            link.dataset.npdPjaxStylesheet = "gallery-experience";

            link.onload = resolve;

            link.onerror = () => {
                link.remove();
                reject(new Error("Gallery stylesheet failed to load: " + stylesheetURL));
            };

            document.head.appendChild(link);

        });

    }


    function updatePageHead(newDocument, targetURL) {

        // Keep the gallery-only stylesheet aligned with the destination page.
        // The next page's stylesheet has already loaded before the body swap.
        const galleryStylesheet = newDocument.querySelector(
            'link[rel="stylesheet"][href*="gallery-experience.css"]'
        );

        const destinationStylesheetURL = galleryStylesheet
            ? new URL(galleryStylesheet.getAttribute("href"), targetURL.href).href
            : null;

        document.querySelectorAll(
            'link[rel="stylesheet"][href*="gallery-experience.css"]'
        ).forEach(link => {
            if (!destinationStylesheetURL || link.href !== destinationStylesheetURL) {
                link.remove();
            }
        });

        document.title = newDocument.title;

        document.documentElement.lang =
            newDocument.documentElement.lang || "en";


        // Update canonical URL.

        const newCanonical = newDocument.querySelector(
            'link[rel="canonical"]'
        );

        let currentCanonical = document.querySelector(
            'link[rel="canonical"]'
        );

        if (newCanonical) {

            if (!currentCanonical) {

                currentCanonical = document.createElement("link");

                currentCanonical.rel = "canonical";

                document.head.appendChild(currentCanonical);

            }

            currentCanonical.href = newCanonical.href;

        } else if (currentCanonical) {

            currentCanonical.remove();

        }


        // Keep language alternates in sync during PJAX navigation.
        document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(link => {
            link.remove();
        });

        newDocument.querySelectorAll('link[rel="alternate"][hreflang]').forEach(link => {
            document.head.appendChild(link.cloneNode(true));
        });


        // Update meta description.

        const newDescription = newDocument.querySelector(
            'meta[name="description"]'
        );

        let currentDescription = document.querySelector(
            'meta[name="description"]'
        );

        if (newDescription) {

            if (!currentDescription) {

                currentDescription = document.createElement("meta");

                currentDescription.name = "description";

                document.head.appendChild(currentDescription);

            }

            currentDescription.content =
                newDescription.content;

        }

    }


    /* ==========================================
       LOAD DESTINATION PAGE DATA
    ========================================== */

    async function loadPageData(newDocument, targetURL) {

        // Clear previous gallery data and remove old page-specific data script
        // nodes. Repeated PJAX visits must not accumulate executable script tags.
        window.galleryData = undefined;
        document.querySelectorAll(
            'script[data-npd-page-data], script[src*="weddingData.js"], ' +
            'script[src*="prewedding.js"], script[src*="eventsData.js"], ' +
            'script[src*="album.js"]'
        ).forEach(script => script.remove());

        const dataScripts = Array.from(
            newDocument.querySelectorAll("script[src]")
        ).filter(script => {

            const src = script.getAttribute("src") || "";

            return (
                src.includes("weddingData.js") ||
                src.includes("prewedding.js") ||
                src.includes("eventsData.js") ||
                src.includes("album.js")
            );

        });


        // Load destination page data.

        const loadedDataURLs = new Set();
        for (const oldScript of dataScripts) {

            const scriptURL = new URL(
                oldScript.getAttribute("src"),
                targetURL.href
            ).href;
            if (loadedDataURLs.has(scriptURL)) continue;
            loadedDataURLs.add(scriptURL);

            await loadScript(scriptURL, true);

        }


        // Load gallery.js if not already available.

        if (typeof window.initServiceGallery !== "function") {

            const galleryScriptURL = new URL(
                "../../js/gallery.js",
                targetURL.href
            ).href;

            await loadScript(galleryScriptURL);

        }

    }


    /* ==========================================
       NAVIGATE TO PAGE
    ========================================== */

    async function navigateToPage(
        url,
        addHistory = true,
        forceNavigation = false
    ) {

        // Resolve and validate the destination before any fallback navigation.
        let targetURL;

        try {
            targetURL = new URL(url, window.location.href);
        } catch (error) {
            console.warn("Rejected invalid navigation URL:", url);
            return;
        }

        const supportedLanguagePage =
            /^\/(?:pages\/)?(en|hi|mr)(\/|$)/i.test(targetURL.pathname);

        if (
            targetURL.origin !== window.location.origin ||
            !supportedLanguagePage
        ) {
            window.location.href = targetURL.href;
            return;
        }

        // Serialize rapid clicks and browser Back/Forward events.
        // Keep only the latest requested destination.
        if (navigationInProgress) {
            queuedNavigation = { url, addHistory, forceNavigation };
            return;
        }




        // Handle same-page navigation without fetching and rebuilding the page.
        // Native anchor clicks are also tracked by the hashchange listener below.
        if (
            targetURL.pathname === currentPageURL.pathname &&
            targetURL.search === currentPageURL.search
        ) {

            if (targetURL.hash !== currentPageURL.hash) {

                if (addHistory) {
                    history.pushState(
                        { ...history.state, scrollY: window.scrollY },
                        "",
                        targetURL.href
                    );
                }

                currentPageURL = targetURL;

                if (targetURL.hash) {
                    let targetElement = null;

                    try {
                        targetElement = document.querySelector(
                            decodeURIComponent(targetURL.hash)
                        );
                    } catch (error) {
                        console.warn("Invalid navigation hash:", targetURL.hash);
                    }

                    if (targetElement) {
                        targetElement.scrollIntoView();
                    }
                } else {
                    window.scrollTo(
                        0,
                        addHistory ? 0 : (history.state?.scrollY || 0)
                    );
                }

                return;

            } else if (!forceNavigation) {

                return;

            }

        }


        navigationInProgress = true;


        try {

            // Fetch destination page.

            const response = await fetch(targetURL.href);

            if (!response.ok) {

                throw new Error(
                    "Page could not be loaded: " + response.status
                );

            }


            const html = await response.text();


            const newDocument = new DOMParser().parseFromString(
                html,
                "text/html"
            );

            // Ensure destination gallery CSS is ready before any new page content
            // becomes visible. If it fails, the existing fallback performs a full load.
            await preparePageStyles(newDocument, targetURL);


            // Preserve the existing music button.

            const currentMusicButton =
                document.getElementById("musicToggle");
            // Do not carry the persistent Back control into any language homepage.
            // The old node must not be re-appended after a homepage navigation.
            const isLanguageHomepageDestination =
                /^\/(?:pages\/(?:en|hi|mr)\/home\.html|(?:en|hi|mr)\/?)$/i.test(targetURL.pathname);

            const currentBackArrow = isLanguageHomepageDestination
                ? null
                : document.getElementById("npd-site-back");

            const incomingMusicButton =
                newDocument.getElementById("musicToggle");


            // Remove incoming music button from new document.

            if (incomingMusicButton) {
                incomingMusicButton.remove();
            }


            // Keep the original loader shell out of PJAX page swaps.
            // The camera intro belongs only to language selection <-> language site
            // transitions, never to navigation between pages inside a language site.

            const currentLoader = document.getElementById("loader");
            const currentLanguageBox = document.querySelector(".language-box");

            const newBodyElements = Array.from(
                newDocument.body.children
            ).filter(element => {

                return (
                    element.tagName !== "SCRIPT" &&
                    !element.matches("#loader, .language-box, #musicToggle, #npd-site-back")
                );

            });


            const shouldKeepBackNavigationClass = document.body.classList.contains("back-navigation");
            // Release any gallery modal scroll lock before removing its DOM.
            if (typeof window.closeServiceGalleryLightbox === "function") {
                window.closeServiceGalleryLightbox();
            }

            // Capture the outgoing page position before resetting. The old
            // position is needed later for the Back button's history entry.
            const outgoingScrollY = window.scrollY;

            // Reset before replacing the body, not after destination scripts load.
            // Otherwise the new page can remain at the old (deep) homepage offset
            // while its gallery initializes, then visibly scroll to the top later.
            // Popstate navigations retain their separate saved-position restoration.
            if (addHistory) {
                scrollToImmediately(0, 0);
            }

            document.body.replaceChildren(
                ...[currentLoader, currentLanguageBox].filter(Boolean),
                ...newBodyElements
            );

            // Apply destination body classes as well as its content. Without this,
            // home-page language/theme classes can leak or disappear after PJAX.
            document.body.className = newDocument.body.className || "";
            if (shouldKeepBackNavigationClass) document.body.classList.add("back-navigation");

            // Recalculate the mobile Back-arrow route class after every PJAX swap.
            // The arrow node is intentionally preserved, so its body class must be
            // refreshed independently of addBackArrow()'s duplicate-node guard.
            const isServicePageForBackArrow =
                /^\/(?:pages\/)?(en|hi|mr)\/(wedding|prewedding|events|album)(?:\.html|\/index\.html|\/)?$/i.test(targetURL.pathname);
            document.body.classList.toggle(
                "npd-service-back-right",
                isServicePageForBackArrow
            );


            // Restore existing music button.

            const musicButton =
                currentMusicButton || incomingMusicButton;

            if (musicButton) {
                document.body.appendChild(musicButton);
            }

                        // Preserve the Back control only on non-homepage routes.
            // Language homepages must never receive the old node during a PJAX swap.
            if (isLanguageHomepageDestination) {
                document.getElementById("npd-site-back")?.remove();
            } else if (currentBackArrow) {
                document.body.appendChild(currentBackArrow);
            }

            // Update page title and metadata.

            updatePageHead(newDocument, targetURL);


            // Load destination page scripts.

            await loadPageData(
                newDocument,
                targetURL
            );


            // Initialize only when the destination is a data-driven service gallery.

            const hasGalleryData = newDocument.querySelector(
                'script[src*="weddingData.js"], ' +
                'script[src*="prewedding.js"], ' +
                'script[src*="eventsData.js"], ' +
                'script[src*="album.js"]'
            );

            if (
                hasGalleryData &&
                typeof window.initServiceGallery === "function"
            ) {

                window.initServiceGallery();

            }


            // Initialize destination page features.

            if (
                typeof window.initMainPageFeatures === "function"
            ) {

                window.initMainPageFeatures();

            }

            // Resume background music after PJAX navigation.

if (typeof window.studioResumeMusic === "function") {

    window.studioResumeMusic();

}


            // Update browser history only when no newer destination is queued.
            // Otherwise an older in-flight PJAX request could overwrite the URL
            // selected by a newer click or by the browser Back/Forward controls.
            if (addHistory && (!queuedNavigation || queuedNavigation.addHistory)) {

                history.replaceState(
                    {
                        ...history.state,
                        scrollY: outgoingScrollY
                    },
                    "",
                    window.location.href
                );

                history.pushState(
                    {
                        scrollY: 0
                    },
                    "",
                    targetURL.href
                );

            }


            // Track currently displayed page.

            currentPageURL = targetURL;

            // The Back arrow node is preserved across PJAX swaps. Reconcile its
            // visibility/creation after the URL changes so it never leaks onto
            // mobile EN/HI/MR homepages and remains available on service pages.
            if (typeof window.npdRefreshBackArrow === "function") {
                window.npdRefreshBackArrow();
            }


            // Handle scrolling.

            if (targetURL.hash) {

                setTimeout(() => {

                    document.querySelector(targetURL.hash)
                        ?.scrollIntoView();

                }, 100);

            } else if (!addHistory) {

                // Restore previous scroll position on Back/Forward.

                scrollToImmediately(
                    0,
                    history.state?.scrollY || 0
                );

            } else {

                // Match Gallery-card navigation: show the destination immediately,
                // without a visible smooth scroll from the previous page position.
                scrollToImmediately(0, 0);

            }

            // Move keyboard/screen-reader focus to the newly loaded main region.
            // This announces the new page context without changing its visual layout.
            if (!targetURL.hash) {
                const mainLandmark = document.querySelector('main, [role="main"]');
                if (mainLandmark) {
                    if (!mainLandmark.hasAttribute("tabindex")) {
                        mainLandmark.setAttribute("tabindex", "-1");
                    }
                    mainLandmark.focus({ preventScroll: true });
                }
            }


        } catch (error) {

            console.error(
                "PJAX Navigation Error:",
                error
            );

            // If a newer destination is already queued, let it run instead
            // of redirecting the browser to this stale request's destination.
            if (!queuedNavigation) {
                window.location.href = targetURL.href;
            }


        } finally {

            navigationInProgress = false;

            if (queuedNavigation) {
                const nextNavigation = queuedNavigation;
                queuedNavigation = null;
                window.setTimeout(() => {
                    navigateToPage(
                        nextNavigation.url,
                        nextNavigation.addHistory,
                        nextNavigation.forceNavigation
                    );
                }, 0);
            } else {
                // The Back control is preserved across PJAX swaps, so explicitly
                // release its busy state when the final queued transition settles.
                const backButton = document.getElementById("npd-site-back");
                if (backButton) {
                    backButton.disabled = false;
                    backButton.removeAttribute("aria-busy");
                }
            }

        }

    }


    // Make navigation available to main.js.

    window.navigateToPage = navigateToPage;


    /* ==========================================
       INTERCEPT INTERNAL ENGLISH PAGE LINKS
    ========================================== */

    document.addEventListener("click", function (event) {

        if (!(event.target instanceof Element)) return;


        const link = event.target.closest("a[href]");

        if (!link) return;


        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            event.metaKey ||
            link.target === "_blank" ||
            link.hasAttribute("download")
        ) {

            return;

        }


        const targetURL = new URL(
            link.href,
            window.location.href
        );


   const supportedLanguagePage =
    /^\/(?:pages\/)?(en|hi|mr)(\/|$)/i.test(targetURL.pathname);

if (
    targetURL.origin !== window.location.origin ||
    !supportedLanguagePage ||
    /\/packages\.html$/i.test(targetURL.pathname)
) {
    // Package pages load page-specific stylesheets from <head>. Let the browser
    // perform a full document navigation so those stylesheets and scripts load
    // normally instead of swapping only the body through PJAX.
    return;
}


        // Let same-page anchor links work normally.

        if (
            targetURL.pathname === currentPageURL.pathname &&
            targetURL.search === currentPageURL.search &&
            targetURL.hash
        ) {

            // Save the current scroll position before the browser creates
            // the next same-page hash history entry.
            history.replaceState(
                {
                    ...history.state,
                    scrollY: window.scrollY
                },
                "",
                window.location.href
            );

            return;

        }


        event.preventDefault();


        navigateToPage(targetURL.href);

    });


    /* ==========================================
       BROWSER BACK AND FORWARD SUPPORT
    ========================================== */

    // Keep the internal URL tracker synchronized with native in-page anchors.
    window.addEventListener("hashchange", function () {
        currentPageURL = new URL(window.location.href);
    });


    window.addEventListener("popstate", function () {

        navigateToPage(
            window.location.href,
            false,
            true
        );

    });


})();