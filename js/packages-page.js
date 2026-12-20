/* Catalogue-page behavior kept external so the site's CSP can execute it safely. */
(function () {
  'use strict';

  // Returning from the catalogue should open the studio website without replaying the camera intro.
  window.addEventListener('pagehide', function () {
    try { sessionStorage.setItem('npdSkipIntroOnce', '1'); } catch (error) {}
  });

  // Same content-protection deterrents used on the studio home pages.
  if (window.__npdSiteProtectionApplied) return;
  window.__npdSiteProtectionApplied = true;
  document.addEventListener('contextmenu', function (event) { event.preventDefault(); });
  ['copy', 'cut', 'paste'].forEach(function (type) {
    document.addEventListener(type, function (event) {
      const target = event.target;
      const aiInput = target && target.closest
        ? target.closest('.npd-ai-panel input, .npd-ai-panel textarea')
        : null;
      if (aiInput) return;
      event.preventDefault();
    }, true);
  });
  document.addEventListener('dragstart', function (event) { event.preventDefault(); }, true);
  document.addEventListener('keydown', function (event) {
    const key = (event.key || '').toLowerCase();
    const mod = event.ctrlKey || event.metaKey;
    const aiInput = event.target && event.target.closest
      ? event.target.closest('.npd-ai-panel input, .npd-ai-panel textarea')
      : null;
    const allowedAiClipboardShortcut =
      aiInput && mod && !event.altKey && !event.shiftKey &&
      ['a', 'c', 'x', 'v'].includes(key);
    if (!allowedAiClipboardShortcut &&
        ((mod && ['a', 'c', 'x', 'v', 's', 'u', 'p'].includes(key)) ||
         key === 'f12' || (mod && event.shiftKey && ['i', 'j', 'c'].includes(key)))) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
})();
