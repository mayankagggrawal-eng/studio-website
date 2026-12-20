/* Homepage booking contact-choice modal. Loaded after main.js. */
(function () {
  "use strict";
  if (typeof window.sendWhatsApp !== "function") return;

  const lang = document.documentElement.lang.toLowerCase().slice(0, 2);
  const copy = {
    en: {
      close: "Close", top: "NEW PRATIBHA DIGITAL STUDIO", kicker: "PERSONAL ENQUIRY DESK",
      title: "How would you like to contact us?",
      intro: "Your booking details are ready. Choose your preferred way to connect with our studio.",
      callKicker: "SPEAK TO OUR TEAM", call: "Call",
      callText: "Talk directly with our studio on either number.",
      waKicker: "SEND US A MESSAGE", whatsapp: "Message on WhatsApp",
      waText: "Send your booking details directly to our studio.",
      footer: "WE LOOK FORWARD TO HEARING FROM YOU", location: "BOISAR · MAHARASHTRA",
      required: "Please fill all required fields.", invalid: "Please enter a valid phone number.",
      booking: "NEW SHOOT BOOKING", name: "Name", phone: "Phone", type: "Shoot Type",
      date: "Date", place: "Location", details: "Details", none: "N/A"
    },
    hi: {
      close: "बंद करें", top: "NEW PRATIBHA DIGITAL STUDIO", kicker: "आपकी बुकिंग सहायता",
      title: "आप हमसे कैसे संपर्क करना चाहेंगे?",
      intro: "आपकी बुकिंग की जानकारी तैयार है। स्टूडियो से जुड़ने का पसंदीदा तरीका चुनें।",
      callKicker: "हमारी टीम से बात करें", call: "कॉल करें",
      callText: "नीचे दिए गए किसी भी नंबर पर सीधे बात करें।",
      waKicker: "हमें संदेश भेजें", whatsapp: "WhatsApp पर संदेश भेजें",
      waText: "अपनी बुकिंग की जानकारी सीधे हमारे स्टूडियो को भेजें।",
      footer: "हम आपसे बात करने की प्रतीक्षा कर रहे हैं", location: "बोईसर · महाराष्ट्र",
      required: "कृपया सभी जरूरी जानकारी भरें।", invalid: "कृपया सही मोबाइल नंबर दर्ज करें।",
      booking: "नई फोटोशूट बुकिंग", name: "नाम", phone: "मोबाइल नंबर", type: "शूट का प्रकार",
      date: "तारीख", place: "शूट की जगह", details: "अन्य जानकारी", none: "नहीं दिया गया"
    },
    mr: {
      close: "बंद करा", top: "NEW PRATIBHA DIGITAL STUDIO", kicker: "तुमच्या बुकिंगसाठी मदत",
      title: "तुम्हाला आमच्याशी कसा संपर्क साधायचा आहे?",
      intro: "तुमच्या बुकिंगची माहिती तयार आहे. स्टुडिओशी संपर्क साधण्याचा पसंतीचा मार्ग निवडा.",
      callKicker: "आमच्या टीमशी बोला", call: "कॉल करा",
      callText: "खालीलपैकी कोणत्याही क्रमांकावर थेट बोला.",
      waKicker: "आम्हाला संदेश पाठवा", whatsapp: "WhatsApp वर संदेश पाठवा",
      waText: "तुमच्या बुकिंगची माहिती थेट आमच्या स्टुडिओला पाठवा.",
      footer: "तुमच्याशी बोलण्यास आम्ही उत्सुक आहोत", location: "बोईसर · महाराष्ट्र",
      required: "कृपया सर्व आवश्यक माहिती भरा.", invalid: "कृपया योग्य मोबाईल क्रमांक टाका.",
      booking: "नवीन फोटोशूट बुकिंग", name: "नाव", phone: "मोबाईल क्रमांक", type: "शूटचा प्रकार",
      date: "तारीख", place: "शूटचे ठिकाण", details: "अधिक माहिती", none: "दिलेली नाही"
    }
  };
  const t = copy[lang] || copy.en;
  const dialog = document.createElement("dialog");
  dialog.className = "npd-booking-enquiry-modal";
  dialog.setAttribute("aria-labelledby", "npd-booking-enquiry-title");
  dialog.innerHTML = '<div class="npd-booking-enquiry-shell">' +
    '<div class="npd-booking-enquiry-top"><span>' + t.top + '</span><button class="npd-booking-enquiry-close" type="button" aria-label="' + t.close + '">×</button></div>' +
    '<div class="npd-booking-enquiry-intro"><span class="npd-booking-enquiry-kicker">' + t.kicker + '</span><h2 id="npd-booking-enquiry-title">' + t.title + '</h2><p>' + t.intro + '</p><span class="npd-booking-enquiry-rule"></span></div>' +
    '<div class="npd-booking-enquiry-options">' +
    '<section class="npd-booking-enquiry-option"><span class="npd-booking-enquiry-icon" aria-hidden="true">☎</span><span class="npd-booking-enquiry-option-kicker">' + t.callKicker + '</span><h3>' + t.call + '</h3><p>' + t.callText + '</p><a href="tel:+919834532026">+91 98345 32026 <span>↗</span></a><a href="tel:+919518338106">+91 95183 38106 <span>↗</span></a></section>' +
    '<section class="npd-booking-enquiry-option"><span class="npd-booking-enquiry-icon" aria-hidden="true">◉</span><span class="npd-booking-enquiry-option-kicker">' + t.waKicker + '</span><h3>' + t.whatsapp + '</h3><p>' + t.waText + '</p><a data-booking-whatsapp="919834532026" href="#" target="_blank" rel="noopener noreferrer">+91 98345 32026 <span>↗</span></a><a data-booking-whatsapp="919518338106" href="#" target="_blank" rel="noopener noreferrer">+91 95183 38106 <span>↗</span></a></section>' +
    '</div><div class="npd-booking-enquiry-foot"><span>' + t.footer + '</span><span>' + t.location + '</span></div></div>';
  document.body.append(dialog);
  dialog.querySelector(".npd-booking-enquiry-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

  window.sendWhatsApp = function () {
    const name = document.getElementById("name")?.value.trim() || "";
    const phone = document.getElementById("phone")?.value.trim() || "";
    const eventType = document.getElementById("event")?.value || "";
    const date = document.getElementById("date")?.value || "";
    const location = document.getElementById("location")?.value.trim() || "";
    const message = document.getElementById("message")?.value.trim() || "";
    if (!name || !phone || !eventType || !date || !location) {
      alert(t.required); return;
    }
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      alert(t.invalid); return;
    }
    const bookingText = [
      "📸 " + t.booking, "",
      "👤 " + t.name + ": " + name, "📞 " + t.phone + ": " + phone,
      "📷 " + t.type + ": " + eventType, "📅 " + t.date + ": " + date,
      "📍 " + t.place + ": " + location, "📝 " + t.details + ": " + (message || t.none)
    ].join("\n");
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