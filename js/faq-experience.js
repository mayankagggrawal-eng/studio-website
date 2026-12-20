/* NPD homepage FAQ: lightweight search, topic filters and contact fallback. */
(() => {
  "use strict";
  const root = document.querySelector(".npd-faq-premium");
  if (!root) return;
  const list = root.querySelector(".npd-faq-list");
  if (!list) return;
  const lang = (document.documentElement.lang || "en").slice(0,2).toLowerCase();
  const copy = {
    en: { search:"Search a question…", all:"All", booking:"Booking", payment:"Payments", package:"Packages", delivery:"Delivery", empty:"No matching questions. Try another search or contact our studio.", help:"Still have a question?", note:"Talk to our team and get clarity before you book.", contact:"Ask us on WhatsApp", message:"Hello, I have a question about your photography services." },
    hi: { search:"अपना सवाल खोजें…", all:"सभी", booking:"बुकिंग", payment:"पेमेंट", package:"पैकेज", delivery:"डिलीवरी", empty:"इससे मिलता-जुलता सवाल नहीं मिला। दूसरा शब्द खोजें या स्टूडियो से संपर्क करें।", help:"क्या आपका कोई और सवाल है?", note:"बुकिंग से पहले हमारी टीम से सीधे जानकारी लें।", contact:"WhatsApp पर पूछें", message:"नमस्ते, मुझे आपकी फोटोग्राफी सेवाओं के बारे में जानकारी चाहिए।" },
    mr: { search:"तुमचा प्रश्न शोधा…", all:"सर्व", booking:"बुकिंग", payment:"पेमेंट", package:"पॅकेज", delivery:"डिलिव्हरी", empty:"यासारखा प्रश्न सापडला नाही. दुसरा शब्द शोधा किंवा स्टुडिओशी संपर्क साधा.", help:"तुमचा आणखी काही प्रश्न आहे का?", note:"बुकिंगपूर्वी आमच्या टीमकडून थेट माहिती घ्या.", contact:"WhatsApp वर विचारा", message:"नमस्कार, मला तुमच्या फोटोग्राफी सेवांबद्दल माहिती हवी आहे." }
  }[lang] || null;
  const t = copy || { search:"Search a question…", all:"All", booking:"Booking", payment:"Payments", package:"Packages", delivery:"Delivery", empty:"No matching questions.", help:"Still have a question?", note:"Talk to our team before you book.", contact:"Ask us on WhatsApp", message:"Hello, I have a question." };
  const items = [...list.querySelectorAll(".npd-faq-item")];
  const groups = ["booking","payment","booking","package","delivery","delivery","package","booking"];
  items.forEach((item,i) => item.dataset.faqCategory = groups[i] || "booking");
  const tools = document.createElement("div");
  tools.className = "npd-faq-tools";
  tools.innerHTML = '<label class="npd-faq-search-wrap"><span class="npd-faq-search-icon" aria-hidden="true">⌕</span><input class="npd-faq-search" type="search" autocomplete="off" aria-label="'+t.search+'" placeholder="'+t.search+'"></label><div class="npd-faq-filters" role="group" aria-label="FAQ topics"></div>';
  const filterDefs = [["all",t.all],["booking",t.booking],["payment",t.payment],["package",t.package],["delivery",t.delivery]];
  const filters = tools.querySelector(".npd-faq-filters");
  let active = "all";
  filterDefs.forEach(([key,label]) => {
    const button = document.createElement("button");
    button.type = "button"; button.className = "npd-faq-filter"; button.textContent = label;
    button.setAttribute("aria-pressed",String(key === active));
    button.addEventListener("click",() => { active = key; filters.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed",String(b.dataset.category === active))); apply(); });
    button.dataset.category = key; filters.append(button);
  });
  list.before(tools);
  const empty = document.createElement("p"); empty.className = "npd-faq-empty"; empty.hidden = true; empty.textContent = t.empty; list.after(empty);
  const search = tools.querySelector("input");
  function apply() {
    const query = search.value.trim().toLocaleLowerCase();
    let shown = 0;
    items.forEach(item => {
      const matchesText = !query || item.textContent.toLocaleLowerCase().includes(query);
      const matchesCategory = active === "all" || item.dataset.faqCategory === active;
      const visible = matchesText && matchesCategory;
      item.hidden = !visible; if (visible) shown++;
    });
    empty.hidden = shown !== 0;
  }
  search.addEventListener("input",apply);
  const contact = document.createElement("div");
  contact.className = "npd-faq-contact";
  const info = document.createElement("p");
  const strong = document.createElement("strong"); strong.textContent = t.help;
  const note = document.createElement("span"); note.textContent = t.note;
  info.append(strong,note);
  const link = document.createElement("a"); link.href = "https://wa.me/919834532026?text="+encodeURIComponent(t.message); link.target="_blank"; link.rel="noopener noreferrer"; link.textContent = t.contact;
  contact.append(info,link); root.querySelector(".npd-faq-shell").append(contact);
})();
