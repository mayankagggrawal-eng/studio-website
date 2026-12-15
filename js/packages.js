(function () {
  'use strict';

  const root = document.querySelector('.npd-packages');
  if (!root) return;

  const lang = document.documentElement.lang;
  const copy = {
    hi: {
      collection: 'संग्रह',
      recommended: 'स्टूडियो की अनुशंसा',
      details: 'पैकेज की पूरी सुविधाएँ और मुफ्त लाभ देखें',
      enquire: 'इस पैकेज के बारे में पूछें',
      message: name => 'नमस्ते, मुझे ' + name + ' पैकेज के बारे में जानकारी चाहिए।'
    },
    mr: {
      collection: 'कलेक्शन',
      recommended: 'स्टुडिओची शिफारस',
      details: 'पॅकेजमधील संपूर्ण सेवा व मोफत लाभ पाहा',
      enquire: 'या पॅकेजबद्दल चौकशी करा',
      message: name => 'नमस्कार, मला ' + name + ' पॅकेजबद्दल माहिती हवी आहे.'
    }
  };

  const localized = copy[lang];
  if (localized) {
    root.querySelectorAll('.pkg-card').forEach((card, index) => {
      const badge = card.querySelector('.pkg-badge');
      const summary = card.querySelector('details summary');
      const button = card.querySelector('[data-package-enquiry]');
      const packageName = card.querySelector('h3')?.textContent.trim();

      if (badge) badge.textContent = index === 2 ? localized.recommended : localized.collection;
      if (summary) summary.textContent = localized.details;
      if (button) button.textContent = localized.enquire;
      if (button && packageName) {
        button.href = 'https://wa.me/919834532026?text=' +
          encodeURIComponent(localized.message(packageName));
      }
    });
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('[data-package-enquiry]');
    if (!button) return;

    const packageName = button.getAttribute('data-package-enquiry') || 'Photography';
    const message = localized
      ? localized.message(packageName)
      : 'Hello, I would like to enquire about the ' + packageName + ' package.';

    button.href = 'https://wa.me/919834532026?text=' + encodeURIComponent(message);
  });
})();