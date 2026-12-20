/* NPD homepage FAQ: localized contact fallback. Search and topic filters intentionally removed. */
(() => {
  "use strict";
  const root = document.querySelector(".npd-faq-premium");
  if (!root) return;

  // Keep one FAQ answer open at a time; start with every answer collapsed.
  const faqItems = Array.from(root.querySelectorAll(".npd-faq-item"));
  faqItems.forEach(item => item.removeAttribute("open"));
  root.addEventListener("click", event => {
    const summary = event.target.closest(".npd-faq-item > summary");
    if (!summary || !root.contains(summary)) return;
    const currentItem = summary.parentElement;
    window.setTimeout(() => {
      if (currentItem.open) {
        faqItems.forEach(item => {
          if (item !== currentItem) item.open = false;
        });
      }
    }, 0);
  });

  const lang = (document.documentElement.lang || "en").slice(0,2).toLowerCase();
  const copy = {
    en: { help:"Still have a question?", note:"Talk to our team and get clarity before you book.", contact:"Ask us on WhatsApp", message:"Hello, I have a question about your photography services." },
    hi: { help:"क्या आपका कोई और सवाल है?", note:"बुकिंग से पहले हमारी टीम से सीधे जानकारी लें।", contact:"WhatsApp पर पूछें", message:"नमस्ते, मुझे आपकी फोटोग्राफी सेवाओं के बारे में जानकारी चाहिए।" },
    mr: { help:"तुमचा आणखी काही प्रश्न आहे का?", note:"बुकिंगपूर्वी आमच्या टीमकडून थेट माहिती घ्या.", contact:"WhatsApp वर विचारा", message:"नमस्कार, मला तुमच्या फोटोग्राफी सेवांबद्दल माहिती हवी आहे." }
  }[lang] || { help:"Still have a question?", note:"Talk to our team before you book.", contact:"Ask us on WhatsApp", message:"Hello, I have a question." };
  const shell = root.querySelector(".npd-faq-shell");
  if (!shell || shell.querySelector(".npd-faq-contact")) return;
  const contact = document.createElement("div");
  contact.className = "npd-faq-contact";
  const info = document.createElement("p");
  const strong = document.createElement("strong"); strong.textContent = copy.help;
  const note = document.createElement("span"); note.textContent = copy.note;
  info.append(strong,note);
  const link = document.createElement("a");
  link.href = "https://wa.me/919834532026?text="+encodeURIComponent(copy.message);
  link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = copy.contact;
  contact.append(info,link); shell.append(contact);
})();
