/* Homepage booking contact-choice modal. Loaded after main.js so the existing
   booking validation and lead tracking are preserved. */
(function () {
  "use strict";
  const originalSendWhatsApp = window.sendWhatsApp;
  if (typeof originalSendWhatsApp !== "function") return;

  const dialog = document.createElement("dialog");
  dialog.className = "npd-booking-enquiry-modal";
  dialog.setAttribute("aria-labelledby", "npd-booking-enquiry-title");
  dialog.innerHTML = `
    <div class="npd-booking-enquiry-shell">
      <div class="npd-booking-enquiry-top">
        <span>NEW PRATIBHA DIGITAL STUDIO</span>
        <button class="npd-booking-enquiry-close" type="button" aria-label="Close">×</button>
      </div>
      <div class="npd-booking-enquiry-intro">
        <span class="npd-booking-enquiry-kicker">PERSONAL ENQUIRY DESK</span>
        <h2 id="npd-booking-enquiry-title">How would you like to contact us?</h2>
        <p>Your booking details are ready. Choose your preferred way to connect with our studio.</p>
        <span class="npd-booking-enquiry-rule"></span>
      </div>
      <div class="npd-booking-enquiry-options">
        <section class="npd-booking-enquiry-option">
          <span class="npd-booking-enquiry-icon" aria-hidden="true">☎</span>
          <span class="npd-booking-enquiry-option-kicker">SPEAK TO OUR TEAM</span>
          <h3>Call</h3>
          <p>Talk directly with our studio on either number.</p>
          <a href="tel:+919834532026">+91 98345 32026 <span>↗</span></a>
          <a href="tel:+919518338106">+91 95183 38106 <span>↗</span></a>
        </section>
        <section class="npd-booking-enquiry-option">
          <span class="npd-booking-enquiry-icon" aria-hidden="true">◉</span>
          <span class="npd-booking-enquiry-option-kicker">SEND US A MESSAGE</span>
          <h3>Message on WhatsApp</h3>
          <p>Send your booking details directly to our studio.</p>
          <a data-booking-whatsapp="919834532026" href="#" target="_blank" rel="noopener noreferrer">+91 98345 32026 <span>↗</span></a>
          <a data-booking-whatsapp="919518338106" href="#" target="_blank" rel="noopener noreferrer">+91 95183 38106 <span>↗</span></a>
        </section>
      </div>
      <div class="npd-booking-enquiry-foot"><span>WE LOOK FORWARD TO HEARING FROM YOU</span><span>BOISAR · MAHARASHTRA</span></div>
    </div>`;
  document.body.append(dialog);

  const close = () => dialog.close();
  dialog.querySelector(".npd-booking-enquiry-close").addEventListener("click", close);
  dialog.addEventListener("click", event => { if (event.target === dialog) close(); });

  window.sendWhatsApp = function () {
    const name = document.getElementById("name")?.value.trim() || "";
    const phone = document.getElementById("phone")?.value.trim() || "";
    const eventType = document.getElementById("event")?.value || "";
    const date = document.getElementById("date")?.value || "";
    const location = document.getElementById("location")?.value.trim() || "";
    const message = document.getElementById("message")?.value.trim() || "";

    if (!name || !phone || !eventType || !date || !location) {
      alert("Please fill all required fields.");
      return;
    }
    const digits = phone.replace(/\\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      alert("Please enter a valid phone number.");
      return;
    }

    const bookingText = [
      "📸 NEW SHOOT BOOKING", "",
      "👤 Name: " + name,
      "📞 Phone: " + phone,
      "📷 Shoot Type: " + eventType,
      "📅 Date: " + date,
      "📍 Location: " + location,
      "📝 Details: " + (message || "N/A")
    ].join("\\n");

    if (typeof window.gtag === "function") {
      try { window.gtag("event", "generate_lead", { method: "WhatsApp", shoot_type: eventType }); }
      catch (error) { console.warn("Analytics event could not be recorded:", error); }
    }
    const encoded = encodeURIComponent(bookingText);
    dialog.querySelectorAll("[data-booking-whatsapp]").forEach(link => {
      link.href = "https://wa.me/" + link.dataset.bookingWhatsapp + "?text=" + encoded;
    });
    if (!dialog.open) dialog.showModal();
  };
})();