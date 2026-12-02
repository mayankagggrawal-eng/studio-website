/* ===========================================================
   NEW PRATIBHA DIGITAL STUDIO
   MAIN SCRIPT
   PJAX COMPATIBLE VERSION
=========================================================== */


/* ===============================
   GALLERY DATA
================================ */

const galleries = {

    wedding: {
        title: "Wedding Photography",
        images: [
            "../../assets/services/wedding/cover.webp",
            "../../assets/services/wedding/01.webp",
            "../../assets/services/wedding/s.webp",
            "../../assets/services/wedding/bride/A (1).webp"
        ]
    },

    prewedding: {
        title: "Pre-Wedding Shoot",
        images: [
            "../../assets/services/pre-wedding/cover.webp",
            "../../assets/services/pre-wedding/01.webp",
            "../../assets/services/pre-wedding/Engagement/A (1).webp",
            "../../assets/services/pre-wedding/Portraits/A (1).webp"
        ]
    },

    events: {
        title: "Event Coverage",
        images: [
            "../../assets/services/events/cover.webp",
            "../../assets/services/events/01.webp",
            "../../assets/services/events/IMG1.webp",
            "../../assets/services/events/meternity/01 (1).webp"
        ]
    }

};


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

    // Record a lead event without sending any personal form values to analytics.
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

    menu.setAttribute(
        "aria-expanded",
        isOpen ? "true" : "false"
    );

}


/* ===============================
   GALLERY LIGHTBOX
================================ */

let lastOpenGalleryTrigger = null;

function openGallery(key) {

    const gallery = galleries[key];
    const lightbox = document.getElementById("gallery-lightbox");

    if (!gallery || !lightbox) return;

    lastOpenGalleryTrigger = document.activeElement;

    lightbox.innerHTML = `
        <div class="lightbox-content">
            <button type="button" class="lightbox-close" aria-label="Close gallery">
                &times;
            </button>
            <h3>${gallery.title}</h3>
            <div class="gallery-grid">
                ${gallery.images.map((image, index) => `
                    <img
                        src="${image}"
                        alt="${gallery.title} photo ${index + 1}"
                        loading="lazy"
                        decoding="async"
                        draggable="false">
                `).join("")}
            </div>
        </div>
    `;

    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", gallery.title);
    lightbox.setAttribute("aria-hidden", "false");
    lightbox.style.display = "flex";

    const closeBtn = lightbox.querySelector(".lightbox-close");

    function closeAccessibleGallery() {
        lightbox.style.display = "none";
        lightbox.setAttribute("aria-hidden", "true");
        lightbox.removeAttribute("aria-modal");
        if (lastOpenGalleryTrigger && lastOpenGalleryTrigger.isConnected) {
            lastOpenGalleryTrigger.focus();
        }
        lastOpenGalleryTrigger = null;
    }

    closeBtn.addEventListener("click", closeAccessibleGallery);

    lightbox.onclick = (event) => {
        if (event.target === lightbox) closeAccessibleGallery();
    };

    lightbox.onkeydown = (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            closeAccessibleGallery();
            return;
        }

        if (event.key !== "Tab") return;
        const focusable = Array.from(lightbox.querySelectorAll("button:not([disabled]), a[href], img[tabindex]"));
        if (!focusable.length) {
            event.preventDefault();
            return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    };

    closeBtn.focus();
}


/* ===========================================================
   PJAX PAGE REINITIALIZATION
=========================================================== */

(function () {

    let revealObserver = null;


    /* ===============================
       INITIALIZE PAGE FEATURES
    ================================ */

    window.initMainPageFeatures = function () {


        /* ===============================
           IMAGE DRAG PROTECTION
        ================================ */

        document.querySelectorAll("img").forEach(img => {

            img.draggable = false;
            img.setAttribute("draggable", "false");

        });


        /* ===============================
           SCROLL REVEAL
        ================================ */

        // Reuse one observer, but release detached page sections after PJAX swaps.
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
            ".about, .owner, .services, .why-us, .portfolio, .testimonials, .faq, .booking, .contact, .location-section, .footer"
        );

        revealElements.forEach(section => {

            section.classList.add("reveal");

            if (revealObserver) {
                revealObserver.observe(section);
            } else {
                // Older browsers without IntersectionObserver must not leave content hidden.
                section.classList.add("active");
            }

            section.dataset.pjaxRevealBound = "true";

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

                });

            }

            img.dataset.pjaxImageBound = "true";

        });


        /* ===============================
           PREMIUM PORTFOLIO SLIDER
        ================================ */

        const track = document.querySelector(".portfolio-track");

        if (track && !track.dataset.pjaxSliderBound) {

            let position = 0;
            const duration = 40000;
            const distance = track.scrollWidth / 2;
            let animationFrame;
            let lastFrameTime = 0;

            function animateSlider(timestamp) {

                if (!document.body.contains(track)) {

                    cancelAnimationFrame(animationFrame);
                    return;

                }

                if (!lastFrameTime) {
                    lastFrameTime = timestamp;
                }

                if (distance > 0) {

                    const elapsed = Math.min(timestamp - lastFrameTime, 100);

                    position += (distance / duration) * elapsed;

                    if (position >= distance) {
                        position %= distance;
                    }

                    track.style.transform = `translateX(-${position}px)`;

                }

                lastFrameTime = timestamp;
                animationFrame = requestAnimationFrame(animateSlider);

            }

            animationFrame = requestAnimationFrame(animateSlider);

            track.dataset.pjaxSliderBound = "true";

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

    if (
        navbar &&
        menu &&
        navbar.classList.contains("active") &&
        !navbar.contains(event.target) &&
        !menu.contains(event.target)
    ) {

        navbar.classList.remove("active");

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
    menu.setAttribute("aria-expanded", "false");
    menu.focus();
});


/* ===============================
   STICKY HEADER
================================ */

window.addEventListener("scroll", function () {

    const header = document.querySelector(".header");

    if (!header) return;

    if (window.scrollY > 50) {

        header.classList.add("sticky");

    } else {

        header.classList.remove("sticky");

    }

});


/* ===============================
   GALLERY CARD NAVIGATION
   SINGLE GLOBAL HANDLER
================================ */

document.addEventListener("click", function (event) {

    const card = event.target.closest(".gallery-card");

    if (!card) return;

    const target = card.dataset.category;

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
   CONTENT PROTECTION — DETERRENCE
================================ */

(function () {

    if (window.studioContentProtectionBound) return;
    window.studioContentProtectionBound = true;

    const isEditable = function (target) {
        return !!target.closest(
            "input, textarea, select, [contenteditable='true'], [contenteditable=''], [role='textbox']"
        );
    };

    document.addEventListener("contextmenu", function (event) {
        if (!isEditable(event.target)) event.preventDefault();
    }, true);

    document.addEventListener("dragstart", function (event) {
        if (!isEditable(event.target)) event.preventDefault();
    }, true);

    document.addEventListener("drop", function (event) {
        if (!isEditable(event.target)) event.preventDefault();
    }, true);

    document.addEventListener("copy", function (event) {
        if (!isEditable(event.target)) event.preventDefault();
    }, true);

    document.addEventListener("cut", function (event) {
        if (!isEditable(event.target)) event.preventDefault();
    }, true);

    document.addEventListener("selectstart", function (event) {
        if (!isEditable(event.target)) event.preventDefault();
    }, true);

    // Common browser and DevTools shortcuts: deterrence only, not real security.
    document.addEventListener("keydown", function (event) {
        const key = (event.key || "").toLowerCase();
        const modifier = event.ctrlKey || event.metaKey;
        const devtoolsCombo = modifier && event.shiftKey &&
            ["i", "j", "c", "k", "m", "p", "s"].includes(key);
        const viewSourceCombo = modifier && !event.shiftKey && key === "u";
        const commonActionCombo = modifier && !event.shiftKey &&
            ["a", "c", "x", "s", "p"].includes(key);

        if (key === "f12" || devtoolsCombo || viewSourceCombo || commonActionCombo) {
            event.preventDefault();
            event.stopPropagation();
        }
    }, true);

})();
 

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

    const whatsappButton = event.target.closest('[data-action="send-whatsapp"]');
    if (whatsappButton) {
        sendWhatsApp();
    }
});

/* ===========================================================
   END OF MAIN SCRIPT
=========================================================== */