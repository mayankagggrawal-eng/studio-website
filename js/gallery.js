/* ==========================================
   NEW PRATIBHA DIGITAL STUDIO
   ACCESSIBLE UNIVERSAL GALLERY SYSTEM
   PJAX COMPATIBLE
========================================== */
(function () {
    "use strict";

    let currentImages = [];
    let currentCategories = [];
    let currentIndex = 0;
    let galleryInitialized = false;
    let lastGalleryTrigger = null;
    let previousBodyOverflow = "";

    function labels() {
        const lang = (document.documentElement.lang || "en").toLowerCase().slice(0, 2);
        return {
            en: { open: "Open", photo: "photo", close: "Close gallery", previous: "Previous photo", next: "Next photo", dialog: "Photo gallery" },
            hi: { open: "खोलें", photo: "फोटो", close: "गैलरी बंद करें", previous: "पिछली फोटो", next: "अगली फोटो", dialog: "फोटो गैलरी" },
            mr: { open: "उघडा", photo: "फोटो", close: "गॅलरी बंद करा", previous: "मागील फोटो", next: "पुढील फोटो", dialog: "फोटो गॅलरी" }
        }[lang] || { open: "Open", photo: "photo", close: "Close gallery", previous: "Previous photo", next: "Next photo", dialog: "Photo gallery" };
    }

    const GALLERY_BATCH_SIZE = 18;
    let galleryRenderObserver = null;

    function createGalleryButton(item, index) {
        const button = document.createElement("button");
        button.className = "gallery-item";
        button.type = "button";
        button.dataset.index = String(index);
        button.setAttribute("aria-label", `${labels().open} ${item.category || labels().dialog} ${labels().photo} ${index + 1}`);

        const img = document.createElement("img");
        img.alt = `${item.category || labels().dialog} ${labels().photo}`;
        img.loading = "lazy";
        img.decoding = "async";
        img.draggable = false;
        // Apply loading hints before src so the browser can use them on the first request.
        img.src = item.image;
        img.onerror = function () {
            this.onerror = null;
            this.style.visibility = "hidden";
        };

        button.appendChild(img);
        return button;
    }

    function renderGallery(filter = "all") {
        const galleryGrid = document.querySelector(".gallery-grid");
        if (!galleryGrid || !Array.isArray(window.galleryData)) {
            console.warn("Gallery grid or gallery data missing.");
            return;
        }

        if (galleryRenderObserver) {
            galleryRenderObserver.disconnect();
            galleryRenderObserver = null;
        }

        const safeFilter = filter || "all";
        const filtered = window.galleryData.filter(item =>
            safeFilter === "all" || item.category === safeFilter
        );

        currentImages = filtered.map(item => item.image);
        currentCategories = filtered.map(item => item.category || labels().dialog);
        currentIndex = 0;

        let renderCursor = 0;
        const fragment = document.createDocumentFragment();
        const progressive = "IntersectionObserver" in window && filtered.length > GALLERY_BATCH_SIZE;
        const firstBatchEnd = progressive ? GALLERY_BATCH_SIZE : filtered.length;

        for (; renderCursor < firstBatchEnd; renderCursor++) {
            fragment.appendChild(createGalleryButton(filtered[renderCursor], renderCursor));
        }
        galleryGrid.replaceChildren(fragment);

        if (progressive) {
            const sentinel = document.createElement("div");
            sentinel.className = "gallery-load-sentinel";
            sentinel.setAttribute("aria-hidden", "true");
            galleryGrid.appendChild(sentinel);

            galleryRenderObserver = new IntersectionObserver(function (entries) {
                if (!entries.some(entry => entry.isIntersecting)) return;

                const nextFragment = document.createDocumentFragment();
                const nextEnd = Math.min(renderCursor + GALLERY_BATCH_SIZE, filtered.length);
                for (; renderCursor < nextEnd; renderCursor++) {
                    nextFragment.appendChild(createGalleryButton(filtered[renderCursor], renderCursor));
                }
                galleryGrid.insertBefore(nextFragment, sentinel);

                if (renderCursor >= filtered.length) {
                    galleryRenderObserver.disconnect();
                    galleryRenderObserver = null;
                    sentinel.remove();
                }
            }, { rootMargin: "700px 0px" });

            galleryRenderObserver.observe(sentinel);
        }

        document.querySelectorAll(".category-btn").forEach(button => {
            const isActive = button.classList.contains("active");
            button.setAttribute("aria-pressed", isActive ? "true" : "false");
        });
    }
    function openLightbox(trigger) {
        const lightbox = document.getElementById("gallery-lightbox");
        if (!lightbox || !currentImages.length) return;

        lastGalleryTrigger = trigger || document.activeElement;
        const closeButton = document.createElement("button");
        closeButton.type = "button";
        closeButton.className = "close-btn";
        closeButton.setAttribute("aria-label", labels().close);
        closeButton.textContent = "×";

        const previousButton = document.createElement("button");
        previousButton.type = "button";
        previousButton.className = "prev-btn";
        previousButton.setAttribute("aria-label", labels().previous);
        previousButton.textContent = "❮";

        const galleryImage = document.createElement("img");
        galleryImage.src = currentImages[currentIndex];
        galleryImage.alt = `${currentCategories[currentIndex] || labels().dialog} ${labels().photo} ${currentIndex + 1}`;
        galleryImage.loading = "eager";
        galleryImage.decoding = "async";
        galleryImage.draggable = false;

        const nextButton = document.createElement("button");
        nextButton.type = "button";
        nextButton.className = "next-btn";
        nextButton.setAttribute("aria-label", labels().next);
        nextButton.textContent = "❯";

        const status = document.createElement("span");
        status.className = "gallery-sr-status";
        status.setAttribute("aria-live", "polite");
        status.setAttribute("aria-atomic", "true");

        lightbox.replaceChildren(closeButton, previousButton, galleryImage, nextButton, status);

        lightbox.setAttribute("role", "dialog");
        lightbox.setAttribute("aria-modal", "true");
        lightbox.setAttribute("aria-label", labels().dialog);
        lightbox.setAttribute("aria-hidden", "false");
        lightbox.classList.add("active");

        previousBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        lightbox.querySelector(".close-btn").addEventListener("click", closeLightbox);
        lightbox.querySelector(".prev-btn").addEventListener("click", prevImage);
        lightbox.querySelector(".next-btn").addEventListener("click", nextImage);
        updateLightboxStatus();
        lightbox.querySelector(".close-btn").focus();
    }

    function closeLightbox() {
        const lightbox = document.getElementById("gallery-lightbox");
        if (!lightbox) return;

        lightbox.classList.remove("active");
        lightbox.setAttribute("aria-hidden", "true");
        lightbox.removeAttribute("aria-modal");
        document.body.style.overflow = previousBodyOverflow;

        if (lastGalleryTrigger && lastGalleryTrigger.isConnected) {
            lastGalleryTrigger.focus();
        }
        lastGalleryTrigger = null;
    }

    // PJAX can replace the page while a lightbox is open (for example, browser
    // Back/Forward). Expose cleanup so the body scroll lock is always released.
    window.closeServiceGalleryLightbox = closeLightbox;

    function updateLightboxStatus() {
        const lightbox = document.getElementById("gallery-lightbox");
        if (!lightbox) return;
        const image = lightbox.querySelector("img");
        const status = lightbox.querySelector(".gallery-sr-status");
        if (image) {
            image.src = currentImages[currentIndex];
            image.alt = `${currentCategories[currentIndex] || labels().dialog} ${labels().photo} ${currentIndex + 1}`;
        }
        if (status) {
            status.textContent = `${currentCategories[currentIndex] || labels().dialog}, ${currentIndex + 1} / ${currentImages.length}`;
        }
    }

    function nextImage() {
        if (!currentImages.length) return;
        currentIndex = (currentIndex + 1) % currentImages.length;
        updateLightboxStatus();
    }

    function prevImage() {
        if (!currentImages.length) return;
        currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
        updateLightboxStatus();
    }

    function initServiceGallery() {
        if (galleryRenderObserver) {
            galleryRenderObserver.disconnect();
            galleryRenderObserver = null;
        }
        const galleryGrid = document.querySelector(".gallery-grid");
        if (!galleryGrid || !Array.isArray(window.galleryData)) return;
        currentImages = [];
        currentCategories = [];
        currentIndex = 0;
        renderGallery("all");
    }

    if (!galleryInitialized) {
        document.addEventListener("click", function (event) {
            const item = event.target.closest(".gallery-item");
            if (item) {
                const index = Number(item.dataset.index);
                if (!Number.isInteger(index) || index < 0 || index >= currentImages.length) return;
                currentIndex = index;
                openLightbox(item);
                return;
            }

            const categoryButton = event.target.closest(".category-btn");
            if (categoryButton) {
                document.querySelectorAll(".category-btn").forEach(button => {
                    const active = button === categoryButton;
                    button.classList.toggle("active", active);
                    button.setAttribute("aria-pressed", active ? "true" : "false");
                });
                renderGallery(categoryButton.dataset.filter || "all");
            }
        });

        document.addEventListener("click", function (event) {
            const lightbox = document.getElementById("gallery-lightbox");
            if (lightbox && event.target === lightbox && lightbox.classList.contains("active")) {
                closeLightbox();
            }
        });

        document.addEventListener("keydown", function (event) {
            const lightbox = document.getElementById("gallery-lightbox");
            if (!lightbox || !lightbox.classList.contains("active")) return;

            if (event.key === "Escape") {
                event.preventDefault();
                closeLightbox();
            } else if (event.key === "ArrowRight") {
                event.preventDefault();
                nextImage();
            } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                prevImage();
            } else if (event.key === "Tab") {
                const focusable = Array.from(lightbox.querySelectorAll("button:not([disabled])"));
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
            }
        });

        galleryInitialized = true;
    }

    window.initServiceGallery = initServiceGallery;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initServiceGallery, { once: true });
    } else {
        initServiceGallery();
    }
})();