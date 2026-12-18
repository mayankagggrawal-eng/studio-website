(function () {
  'use strict';
  if (document.body.classList.contains('english-page') ||
      document.body.classList.contains('hindi-page') ||
      document.body.classList.contains('marathi-page') ||
      /(?:^|\/)home\.html(?:$|[?#])/i.test(location.pathname)) return;

  const numbers = [
    { label: '+91 98345 32026', digits: '919834532026' },
    { label: '+91 95183 38106', digits: '919518338106' }
  ];
  const lang = (document.documentElement.lang || 'en').toLowerCase();
  const copy = lang.startsWith('hi')
    ? { title: 'संपर्क के लिए नंबर चुनें', back: 'वापस', call: 'कॉल के लिए चुनें', wa: 'WhatsApp के लिए चुनें' }
    : lang.startsWith('mr')
      ? { title: 'संपर्कासाठी नंबर निवडा', back: 'मागे', call: 'कॉलसाठी निवडा', wa: 'WhatsApp साठी निवडा' }
      : { title: 'Choose a contact number', back: 'Back', call: 'Select to Call', wa: 'Select for WhatsApp' };

  let activeDialog = null;
  let activeMode = 'whatsapp';
  let activeMessage = '';

  function clean(value) {
    return (value || '').replace(/\s+/g, ' ').trim();
  }

  function packageMessage(link) {
    const card = link.closest('.pkg-card');
    if (!card) return '';
    const name = clean(card.querySelector('h3')?.textContent) || clean(link.dataset.packageEnquiry);
    const price = clean(card.querySelector('.pkg-price')?.textContent);
    const summary = clean(card.querySelector(':scope > p')?.textContent);
    const highlights = Array.from(card.querySelectorAll(':scope > .pkg-highlights li'))
      .map(item => clean(item.textContent)).filter(Boolean);
    const details = Array.from(card.querySelectorAll(':scope > details li'))
      .map(item => clean(item.textContent)).filter(Boolean);
    const benefits = clean(card.querySelector('.pkg-special-benefits')?.innerText);
    const heading = lang.startsWith('hi') ? 'पैकेज की जानकारी' : lang.startsWith('mr') ? 'पॅकेजची माहिती' : 'Package enquiry';
    const intro = lang.startsWith('hi')
      ? 'नमस्ते, मुझे इस पैकेज के बारे में जानकारी चाहिए।'
      : lang.startsWith('mr')
        ? 'नमस्कार, मला या पॅकेजबद्दल माहिती हवी आहे.'
        : 'Hello, I would like to enquire about this package.';
    return [intro, '', heading + ': ' + name, price, summary,
      highlights.length ? (lang.startsWith('hi') ? 'मुख्य सुविधाएँ:' : lang.startsWith('mr') ? 'मुख्य सेवा:' : 'Highlights:') + '\n- ' + highlights.join('\n- ') : '',
      details.length ? (lang.startsWith('hi') ? 'पूरी जानकारी:' : lang.startsWith('mr') ? 'संपूर्ण माहिती:' : 'Complete inclusions:') + '\n- ' + details.join('\n- ') : '',
      benefits ? benefits : '',
      '', lang.startsWith('hi') ? 'कृपया तारीख की उपलब्धता और बुकिंग की प्रक्रिया बताएँ।' : lang.startsWith('mr') ? 'कृपया तारीख उपलब्धता आणि बुकिंगची प्रक्रिया कळवा.' : 'Please share date availability and the booking process.'
    ].filter(Boolean).join('\n');
  }

  function pageContext(link) {
    const pageTitle = clean(document.querySelector('h1')?.textContent) ||
      clean(document.title.split('|')[0]);
    const section = link.closest('section, footer, .contact-box, .pkg-contact, .pkg-bottom');
    const sectionTitle = clean(section?.querySelector('h2, h3, .section-title, .pkg-eyebrow')?.textContent);
    const action = clean(link.getAttribute('aria-label') || link.textContent);
    return [pageTitle, sectionTitle && sectionTitle !== pageTitle ? sectionTitle : '', action]
      .filter(Boolean).join(' — ');
  }

  const fromLabel = lang.startsWith('hi') ? 'पूछताछ का स्रोत' : lang.startsWith('mr') ? 'चौकशीचा संदर्भ' : 'Enquiry from';

  function whatsappMessage(link) {
    const packageText = packageMessage(link);
    if (packageText) return packageText;
    const url = new URL(link.href, location.href);
    const existing = url.searchParams.get('text') || '';
    const context = pageContext(link);
    const generic = !existing || /^hello[.! ]*$/i.test(existing.trim());
    if (generic) {
      return (lang.startsWith('hi')
        ? 'नमस्ते, मुझे इस सेवा के बारे में जानकारी चाहिए।'
        : lang.startsWith('mr')
          ? 'नमस्कार, मला या सेवेबद्दल माहिती हवी आहे.'
          : 'Hello, I would like to enquire about this service.') +
        (context ? '\n\nEnquiry from: ' + context : '');
    }
    return existing + (context && !existing.toLowerCase().includes(context.toLowerCase())
      ? '\n\nEnquiry from: ' + context : '');
  }

  function closePicker() {
    if (!activeDialog) return;
    const dialog = activeDialog;
    activeDialog = null;
    dialog.close();
    dialog.remove();
  }

  function openPicker(mode, link) {
    closePicker();
    activeMode = mode;
    activeMessage = mode === 'whatsapp' ? whatsappMessage(link) : '';
    const dialog = document.createElement('dialog');
    dialog.className = 'npd-build-dialog npd-build-contact-picker';
    dialog.setAttribute('aria-labelledby', 'npd-contact-picker-title');
    const heading = document.createElement('h2');
    heading.id = 'npd-contact-picker-title';
    heading.textContent = copy.title;
    dialog.append(heading);

    numbers.forEach(number => {
      const option = document.createElement('a');
      option.className = 'npd-build-contact-option';
      option.href = mode === 'call' ? 'tel:+' + number.digits : 'https://wa.me/' + number.digits;
      option.textContent = number.label;
      if (mode === 'whatsapp') {
        option.target = '_blank';
        option.rel = 'noopener noreferrer';
      }
      option.addEventListener('click', event => {
        event.preventDefault();
        if (mode === 'call') {
          location.href = option.href;
        } else {
          const destination = new URL(option.href);
          destination.searchParams.set('text', activeMessage);
          window.open(destination.toString(), '_blank', 'noopener,noreferrer');
        }
        closePicker();
      });
      dialog.append(option);
    });

    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'npd-build-picker-back';
    back.textContent = copy.back;
    back.addEventListener('click', closePicker);
    dialog.append(back);
    dialog.addEventListener('click', event => {
      if (event.target === dialog) closePicker();
    });
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      closePicker();
    });
    document.body.append(dialog);
    activeDialog = dialog;
    dialog.showModal();
  }

  document.addEventListener('click', function (event) {
    const link = event.target.closest('a[href^="tel:"], a[href*="wa.me/"]');
    if (!link || link.hasAttribute('data-npd-contact-picker-skip')) return;
    if (link.closest('.npd-build-contact-picker')) return;
    const isCall = link.getAttribute('href').toLowerCase().startsWith('tel:');
    event.preventDefault();
    if (typeof window.gtag === 'function') {
      try { window.gtag('event', 'contact_click', { method: isCall ? 'Phone' : 'WhatsApp' }); }
      catch (error) { console.warn('Contact click could not be recorded:', error); }
    }
    event.stopImmediatePropagation();
    openPicker(isCall ? 'call' : 'whatsapp', link);
  }, true);
})();