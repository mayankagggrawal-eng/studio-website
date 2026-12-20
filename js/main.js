/* ===========================================================
   NEW PRATIBHA DIGITAL STUDIO
   MAIN SCRIPT
   PJAX COMPATIBLE VERSION
=========================================================== */


/* ===============================
   WHATSAPP BOOKING
================================ */

function sendWhatsApp() {

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const eventType = document.getElementById("event").value;
    const date = document.getElementById("date").value;
    const location = document.getElementById("location").value.trim();
    const message = document.getElementById("message").value.trim();

    if (!name || !phone || !eventType || !date || !location) {
        alert("Please fill all required fields.");
        return;
    }

    const phoneDigits = phone.replace(/\D/g, "");

    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
        alert("Please enter a valid phone number.");
        return;
    }

    const text = encodeURIComponent(
`📸 NEW SHOOT BOOKING

👤 Name: ${name}
📞 Phone: ${phone}
📷 Shoot Type: ${eventType}
📅 Date: ${date}
📍 Location: ${location}
📝 Details: ${message || "N/A"}`
    );

    // Record a lead event without sending personal form values.
    if (typeof window.gtag === "function") {
        try {
            window.gtag("event", "generate_lead", {
                method: "WhatsApp",
                shoot_type: eventType
            });
        } catch (error) {
            console.warn("Analytics event could not be recorded:", error);
        }
    }

    window.open(
        `https://wa.me/919834532026?text=${text}`,
        "_blank",
        "noopener,noreferrer"
    );

}


/* ===============================
   CONTACT LINK CONVERSION TRACKING
================================ */

document.addEventListener("click", function (event) {

    const link = event.target.closest(
        'a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me/"]'
    );

    if (!link || typeof window.gtag !== "function") return;

    const href = link.getAttribute("href") || "";
    const method = href.startsWith("tel:")
        ? "Phone"
        : href.startsWith("mailto:")
            ? "Email"
            : "WhatsApp";

    try {
        window.gtag("event", "contact_click", {
            method: method
        });
    } catch (error) {
        console.warn("Contact click could not be recorded:", error);
    }

});


/* ===============================
   MOBILE MENU
================================ */

function toggleMenu() {

    const navbar = document.querySelector(".navbar");
    const menu = document.querySelector(".menu-toggle");

    if (!navbar || !menu) return;

    const isOpen = navbar.classList.toggle("active");

    menu.classList.toggle("is-open", isOpen);
    document.querySelector(".header .menu-overlay")?.classList.toggle("active", isOpen);
    menu.setAttribute(
        "aria-expanded",
        isOpen ? "true" : "false"
    );

}


/* ===========================================================
   PJAX PAGE REINITIALIZATION
=========================================================== */

(function () {

    let revealObserver = null;
    let stopActivePortfolioSlider = null;
    let portfolioVisibilityHandler = null;


    /* ===============================
       INITIALIZE PAGE FEATURES
    ================================ */

    window.initMainPageFeatures = function () {

        if (typeof window.refreshNpdCardShineObserver === "function") {
            window.refreshNpdCardShineObserver();
        }


        /* ===============================
           SCROLL REVEAL
        ================================ */

        // Reuse one observer and release detached page sections.
        if (revealObserver) {
            revealObserver.disconnect();
        } else if ("IntersectionObserver" in window) {

            revealObserver = new IntersectionObserver(
                function (entries) {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) {
                            entry.target.classList.add("active");
                            revealObserver.unobserve(entry.target);
                        }

                    });

                },
                {
                    threshold: 0.15
                }
            );

        }

        const revealElements = document.querySelectorAll(
            ".gallery-section, .hero, .stats, .about, .owner, .services, .services__grid > *, .why-us, .portfolio, .testimonials, .faq, .booking, .contact, .contact-box, .location-section, .footer"
        );

        revealElements.forEach(section => {

            section.classList.add("reveal");

            if (revealObserver) {
                revealObserver.observe(section);
            } else {
                section.classList.add("active");
            }

        });


        /* ===============================
           PORTFOLIO IMAGE LOAD EFFECT
        ================================ */

        document.querySelectorAll(".portfolio-item img").forEach(img => {

            if (img.dataset.pjaxImageBound) return;

            if (img.complete) {

                img.parentElement.classList.add("loaded");

            } else {

                img.addEventListener("load", function () {

                    img.parentElement.classList.add("loaded");

                }, { once: true });

            }

            img.dataset.pjaxImageBound = "true";

        });


        /* ===============================
           PREMIUM PORTFOLIO SLIDER
        ================================ */

        // Remove the previous page's visibility listener.
        if (portfolioVisibilityHandler) {
            document.removeEventListener(
                "visibilitychange",
                portfolioVisibilityHandler
            );
            portfolioVisibilityHandler = null;
        }

        // Stop the previous slider before initializing a new one.
        if (stopActivePortfolioSlider) {
            stopActivePortfolioSlider();
            stopActivePortfolioSlider = null;
        }

        const track = document.querySelector(".portfolio-track");

        if (track) {

            // Ignore existing clones during PJAX reinitialization.
            const originalItems = Array.from(track.children).filter(function (item) {
                return !item.hasAttribute("data-portfolio-clone");
            });

            let loopClonesAdded =
                track.querySelector('[data-portfolio-clone="true"]') !== null;

            function ensurePortfolioLoop() {

                if (loopClonesAdded || !originalItems.length) return;

                const fragment = document.createDocumentFragment();

                originalItems.forEach(function (item) {

                    const clone = item.cloneNode(true);

                    clone.setAttribute("aria-hidden", "true");
                    clone.setAttribute("data-portfolio-clone", "true");

                    clone.querySelectorAll("img").forEach(function (img) {

                        img.loading = "lazy";
                        img.decoding = "async";
                        img.setAttribute("fetchpriority", "low");

                        const card = img.parentElement;

                        if (img.complete) {

                            card.classList.add("loaded");

                        } else {

                            img.addEventListener("load", function () {
                                card.classList.add("loaded");
                            }, { once: true });

                        }

                    });

                    fragment.appendChild(clone);

                });

                track.appendChild(fragment);
                loopClonesAdded = true;

            }

            ensurePortfolioLoop();

            // CSS handles the smooth 40-second animation.
            track.classList.add("npd-portfolio-running");

            track.style.animationPlayState =
                document.hidden ? "paused" : "running";

            stopActivePortfolioSlider = function () {

                track.classList.remove("npd-portfolio-running");
                track.style.removeProperty("animation-play-state");

            };

            // Pause animation only when the browser tab is hidden.
            portfolioVisibilityHandler = function () {

                if (!track.isConnected) return;

                track.style.animationPlayState =
                    document.hidden ? "paused" : "running";

            };

            document.addEventListener(
                "visibilitychange",
                portfolioVisibilityHandler
            );

        }

    };


})();

/* ===========================================================
   GLOBAL EVENT HANDLERS
=========================================================== */


/* ===============================
   MOBILE MENU CLOSE
================================ */

document.addEventListener("click", function (event) {

    const navbar = document.querySelector(".navbar");
    const menu = document.querySelector(".menu-toggle");

    // Close the drawer after an in-menu navigation choice as well as outside clicks.
    const navigationLink = event.target.closest("#primary-navigation a");
    if (navigationLink && navbar && navbar.classList.contains("active")) {
        navbar.classList.remove("active");
        menu?.classList.remove("is-open");
        document.querySelector(".header .menu-overlay")?.classList.remove("active");
        menu?.setAttribute("aria-expanded", "false");
        return;
    }

    if (
        navbar &&
        menu &&
        navbar.classList.contains("active") &&
        !navbar.contains(event.target) &&
        !menu.contains(event.target)
    ) {

        navbar.classList.remove("active");
        menu.classList.remove("is-open");
        document.querySelector(".header .menu-overlay")?.classList.remove("active");

        menu.setAttribute("aria-expanded", "false");

    }

});


/* ===============================
   MOBILE MENU KEYBOARD SUPPORT
================================ */

document.addEventListener("keydown", function (event) {

    const menu = event.target.closest(".menu-toggle");

    if (!menu) return;

    if (event.key === "Enter" || event.key === " ") {

        event.preventDefault();

        toggleMenu();

    }

});


/* ===============================
   MOBILE MENU ESCAPE SUPPORT
================================ */

document.addEventListener("keydown", function (event) {

    if (event.key !== "Escape") return;

    const navbar = document.querySelector(".navbar");
    const menu = document.querySelector(".menu-toggle");

    if (!navbar || !menu || !navbar.classList.contains("active")) return;

    navbar.classList.remove("active");
    menu.classList.remove("is-open");
    document.querySelector(".header .menu-overlay")?.classList.remove("active");

    menu.setAttribute("aria-expanded", "false");

    menu.focus();

});


/* ===============================
   STICKY HEADER
================================ */

let stickyHeaderFrame = 0;

window.addEventListener("scroll", function () {

    // Coalesce high-frequency scroll events into one update per frame.
    if (stickyHeaderFrame) return;

    stickyHeaderFrame = window.requestAnimationFrame(function () {

        stickyHeaderFrame = 0;

        const header = document.querySelector(".header");

        if (!header) return;

        header.classList.toggle("sticky", window.scrollY > 50);

    });

}, { passive: true });


// Pause decorative card shine while scrolling.
// Resume after scrolling settles.

let npdScrollIdleTimer = 0;

window.addEventListener("scroll", function () {

    document.body.classList.add("npd-is-scrolling");

    window.clearTimeout(npdScrollIdleTimer);

    npdScrollIdleTimer = window.setTimeout(function () {

        document.body.classList.remove("npd-is-scrolling");

    }, 160);

}, { passive: true });


// Suppress decorative shine while a touch/pen contact is active.
let npdTouchShineTimer = 0;

function pauseNpdShineForTouch(event) {
    if (event.pointerType !== "touch" && event.pointerType !== "pen") return;

    document.body.classList.add("npd-is-touching");

    window.clearTimeout(npdTouchShineTimer);
    npdTouchShineTimer = window.setTimeout(function () {
        document.body.classList.remove("npd-is-touching");
    }, 1200);
}

function resumeNpdShineAfterTouch(event) {
    if (event.pointerType !== "touch" && event.pointerType !== "pen") return;

    window.clearTimeout(npdTouchShineTimer);
    npdTouchShineTimer = window.setTimeout(function () {
        document.body.classList.remove("npd-is-touching");
    }, 120);
}

window.addEventListener("pointerdown", pauseNpdShineForTouch, { passive: true });
window.addEventListener("pointerup", resumeNpdShineAfterTouch, { passive: true });
window.addEventListener("pointercancel", resumeNpdShineAfterTouch, { passive: true });


/* ===============================
   GALLERY CARD NAVIGATION
   SINGLE GLOBAL HANDLER
================================ */

document.addEventListener("click", function (event) {

    // Gallery category cards and service cards use one identical navigation path.
    const card = event.target.closest(".gallery-card, .service[data-category]");

    if (!card) return;

    const target = card.dataset.category;

    // Service cards are anchors, unlike Gallery's non-focusable card divs.
    // A mouse click focuses the anchor; removing that focused node during PJAX
    // can make the browser scroll the destination page to restore focus.
    // Blur it before swapping the page so Services navigation behaves exactly
    // like Gallery navigation and does not trigger an unwanted scroll.
    if (card.matches(".service")) {
        event.preventDefault();
        card.blur();
    }

    let page = "";

    switch (target) {

        case "wedding":
            page = "wedding.html";
            break;

        case "prewedding":
            page = "prewedding.html";
            break;

        case "events":
            page = "events.html";
            break;

        case "album":
            page = "album.html";
            break;

    }

    if (!page) return;

    if (typeof window.navigateToPage === "function") {

        window.navigateToPage(page);

    } else {

        window.location.href = page;

    }

});


/* Loader rendering and dismissal are handled by camera-loader.js and page-loader.js. */


/* ===============================
   SITE CONTENT PROTECTION
   Retain existing deterrent protections.
================================ */

// Right-click block.
document.addEventListener("contextmenu", function (event) {

    event.preventDefault();

});


// Copy, cut and paste remain blocked site-wide.
// Exception: allow clipboard actions only inside the AI assistant input.
["copy", "cut", "paste"].forEach(function (type) {

    document.addEventListener(type, function (event) {

        const target = event.target;
        const aiInput = target && target.closest
            ? target.closest(".npd-ai-panel input, .npd-ai-panel textarea")
            : null;

        if (aiInput) return;

        event.preventDefault();

    }, true);

});


// Drag-start block.
document.addEventListener("dragstart", function (event) {

    event.preventDefault();

}, true);


// Keyboard shortcut protections.
document.addEventListener("keydown", function (event) {

    const key = (event.key || "").toLowerCase();

    const mod = event.ctrlKey || event.metaKey;

    const aiInput = event.target && event.target.closest
        ? event.target.closest(".npd-ai-panel input, .npd-ai-panel textarea")
        : null;
    const allowedAiClipboardShortcut =
        aiInput && mod && !event.altKey && !event.shiftKey &&
        ["a", "c", "x", "v"].includes(key);

    if (
        !allowedAiClipboardShortcut &&
        (
            (mod && ["a", "c", "x", "v", "s", "u", "p"].includes(key)) ||
            key === "f12" ||
            (mod && event.shiftKey && ["i", "j", "c"].includes(key))
        )
    ) {

        event.preventDefault();

        event.stopPropagation();

    }

}, true);


/* ===============================
   INITIAL PAGE SETUP
================================ */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        function () {

            window.initMainPageFeatures();

        },
        { once: true }
    );

} else {

    window.initMainPageFeatures();

}


/* ===============================
   CSP-SAFE INLINE ACTION REPLACEMENTS
================================ */

document.addEventListener("click", function (event) {

    const menu = event.target.closest(".menu-toggle");

    if (menu) {

        toggleMenu();

        return;

    }

    const whatsappButton = event.target.closest(
        '[data-action="send-whatsapp"]'
    );

    if (whatsappButton) {

        sendWhatsApp();

    }

});
/* ===============================
   NPD SITE-WIDE CARD SHINE
   Dedicated overlay avoids collisions
   with existing ::before/::after effects.
================================ */

(function initNpdSiteWideCardShine() {

    const shineTargets = [
        ".stat-box",
        ".card",
        ".service",
        ".service__content",
        ".portfolio-item",
        ".gallery-card",
        ".gallery-item",
        ".masonry-item",
        ".faq-item",
        ".contact-box",
        ".booking-box",
        ".testimonial-card",
        ".review-card",
        ".feature-card",
        ".info-card",
        ".language-box",
        ".owner-info",
        ".footer-column"
    ].join(",");


    let observerRoot = null;

    let pendingShineRoots = new Set();

    let shineObserverFrame = 0;


    function applyCardShine(root) {

        if (!root || !root.querySelectorAll) return;

        // Touch-first devices have no hover interaction; avoid creating
        // decorative overlay nodes and their animation workload entirely.
        if (
            window.matchMedia &&
            window.matchMedia("(hover: none) and (pointer: coarse)").matches
        ) {
            return;
        }

        const candidates = [];

        if (
            root.nodeType === 1 &&
            root.matches(shineTargets)
        ) {

            candidates.push(root);

        }

        candidates.push(...root.querySelectorAll(shineTargets));


        candidates.forEach(function (element) {

            if (
                element.matches(
                    "button, .music-toggle, .lightbox, [data-no-shine], .npd-card-shine"
                ) ||

                element.closest(
                    ".npd-card-shine, .lightbox, #gallery-lightbox, .music-toggle, [data-no-shine], .owner-image-box, .portfolio-item"
                ) ||

                element.querySelector(":scope > .npd-card-shine")
            ) {

                return;

            }


            const shine = document.createElement("span");

            shine.className = "npd-card-shine";

            shine.setAttribute("aria-hidden", "true");

            element.appendChild(shine);

        });

    }


    function scheduleCardShine(root) {

        if (
            !root ||
            root.nodeType !== 1 ||
            !root.isConnected ||
            root.matches(".npd-card-shine") ||
            root.closest(".npd-card-shine")
        ) {

            return;

        }


        pendingShineRoots.add(root);

        if (shineObserverFrame) return;


        shineObserverFrame = window.requestAnimationFrame(function () {

            shineObserverFrame = 0;

            const roots = Array.from(pendingShineRoots);

            pendingShineRoots.clear();

            roots.forEach(applyCardShine);

        });

    }


    function refreshObserverRoot() {

        const root =
            document.getElementById("main-content") ||
            document.body;

        if (!root) return;


        if (
            observerRoot === root &&
            window.npdCardShineObserver
        ) {

            return;

        }


        if (window.npdCardShineObserver) {

            window.npdCardShineObserver.disconnect();

        }


        observerRoot = root;

        applyCardShine(root);


        window.npdCardShineObserver = new MutationObserver(
            function (records) {

                records.forEach(function (record) {

                    record.addedNodes.forEach(scheduleCardShine);

                });

            }
        );


        window.npdCardShineObserver.observe(
            root,
            {
                childList: true,
                subtree: true
            }
        );

    }


    // Expose refresh function for PJAX page initialization.
    window.refreshNpdCardShineObserver = refreshObserverRoot;


    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            refreshObserverRoot,
            { once: true }
        );

    } else {

        refreshObserverRoot();

    }

})();


/* ===========================================================
   END OF MAIN SCRIPT
=========================================================== */