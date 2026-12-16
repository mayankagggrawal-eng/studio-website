(function () {
  'use strict';
  const root = document.querySelector('.npd-packages');
  if (!root) return;
  const lang = document.documentElement.lang || 'en';
  const copy = {
    en: { compare:'Select to compare', chosen:'Selected', tray:'Compare packages', action:'Compare now', clear:'Clear', close:'Close', limit:'Choose up to two packages.', title:'Package comparison', wa:'Hello, I would like to enquire about the ' },
    hi: { compare:'तुलना के लिए चुनें', chosen:'चुना गया', tray:'पैकेज की तुलना', action:'अभी तुलना करें', clear:'हटाएँ', close:'बंद करें', limit:'तुलना के लिए अधिकतम दो पैकेज चुनें।', title:'पैकेज की तुलना', wa:'नमस्ते, मुझे ' },
    mr: { compare:'तुलनेसाठी निवडा', chosen:'निवडले', tray:'पॅकेजची तुलना', action:'आता तुलना करा', clear:'काढा', close:'बंद करा', limit:'तुलनेसाठी जास्तीत जास्त दोन पॅकेज निवडा.', title:'पॅकेजची तुलना', wa:'नमस्कार, मला ' }
  }[lang] || { compare:'Select to compare', chosen:'Selected', tray:'Compare packages', action:'Compare now', clear:'Clear', close:'Close', limit:'Choose up to two packages.', title:'Package comparison', wa:'Hello, I would like to enquire about the ' };
  const cards = Array.from(root.querySelectorAll('.pkg-card'));
  root.querySelectorAll('.pkg-faq-list details').forEach(item => item.addEventListener('toggle', () => {
    if (!item.open) return;
    root.querySelectorAll('.pkg-faq-list details').forEach(other => { if (other !== item) other.open = false; });
  }));
  const selected = new Set();
  const whatsapp = name => 'https://wa.me/919834532026?text=' + encodeURIComponent(copy.wa + name + (lang==='en'?' package.':lang==='hi'?' पैकेज के बारे में जानकारी चाहिए।':' पॅकेजबद्दल माहिती हवी आहे.'));
  cards.forEach(card => {
    const name = card.querySelector('h3')?.textContent.trim() || '';
    const link = card.querySelector('[data-package-enquiry]');
    if (link) link.href = whatsapp(name);
    const details = card.querySelector('details');
    if (details) details.addEventListener('toggle', () => {
      if (!details.open) return;
      cards.forEach(other => { const d=other.querySelector('details'); if(d && d!==details) d.open=false; });
    });
    const select = card.querySelector('[data-compare-select]');
    if (select) select.addEventListener('click', () => {
      if (selected.has(card)) selected.delete(card);
      else if (selected.size < 2) selected.add(card);
      else { announce(copy.limit); return; }
      renderSelection();
    });
  });
  const announce = message => {
    let live=root.querySelector('.pkg-live');
    if(!live){live=document.createElement('p');live.className='pkg-live';live.setAttribute('aria-live','polite');root.append(live);}
    live.textContent=message;
  };
  const tray=document.createElement('div');
  tray.className='pkg-compare-tray'; tray.hidden=true;
  tray.innerHTML='<span class="pkg-compare-tray-label"></span><span class="pkg-compare-tray-count"></span><button type="button" class="pkg-btn pkg-compare-open"></button><button type="button" class="pkg-compare-clear"></button>';
  root.append(tray);
  const dialog=document.createElement('dialog'); dialog.className='pkg-modal pkg-compare-modal';
  dialog.innerHTML='<div class="pkg-modal-head"><h2></h2><button type="button" class="pkg-modal-close" aria-label="'+copy.close+'">×</button></div><div class="pkg-modal-content"></div>';
  root.append(dialog);
  function renderSelection(){
    cards.forEach(card=>{
      const active=selected.has(card), btn=card.querySelector('[data-compare-select]');
      card.classList.toggle('is-compare-selected',active);
      if(btn){btn.classList.toggle('is-selected',active);btn.setAttribute('aria-pressed',String(active));btn.textContent=active?copy.chosen:copy.compare;}
    });
    tray.hidden=selected.size===0;
    const stickyLink=root.querySelector('.pkg-sticky-enquiry');if(stickyLink)stickyLink.hidden=selected.size>0;
    tray.querySelector('.pkg-compare-tray-label').textContent=copy.tray;
    tray.querySelector('.pkg-compare-tray-count').textContent=selected.size+'/2';
    tray.querySelector('.pkg-compare-open').textContent=copy.action;
    tray.querySelector('.pkg-compare-open').disabled=selected.size!==2;
    tray.querySelector('.pkg-compare-clear').textContent=copy.clear;
  }
  tray.querySelector('.pkg-compare-clear').addEventListener('click',()=>{selected.clear();renderSelection();});
  tray.querySelector('.pkg-compare-open').addEventListener('click',()=>{
    if(selected.size!==2)return;
    dialog.querySelector('h2').textContent=copy.title;
    const content=dialog.querySelector('.pkg-modal-content');content.replaceChildren();
    const grid=document.createElement('div');grid.className='pkg-modal-grid';
    selected.forEach(card=>{
      const clone=card.cloneNode(true);clone.classList.remove('is-compare-selected');
      clone.querySelector('.pkg-card-image')?.remove();clone.querySelector('[data-compare-select]')?.remove();
      const details=clone.querySelector('details');if(details)details.open=true;
      grid.append(clone);
    });
    content.append(grid);dialog.showModal();
  });
  dialog.querySelector('.pkg-modal-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  renderSelection();
  // A compact, always-available mobile enquiry shortcut.
  const sticky=document.createElement('a');
  sticky.className='pkg-sticky-enquiry';
  sticky.href='https://wa.me/919834532026?text='+encodeURIComponent(lang==='hi'?'नमस्ते, मुझे फोटोग्राफी पैकेज और बुकिंग की जानकारी चाहिए।':lang==='mr'?'नमस्कार, मला फोटोग्राफी पॅकेज आणि बुकिंगची माहिती हवी आहे.':'Hello, I would like to know more about your photography packages and booking.');
  sticky.target='_blank';sticky.rel='noopener noreferrer';
  sticky.textContent=lang==='hi'?'WhatsApp पर पूछें':lang==='mr'?'WhatsApp वर विचारा':'Enquire on WhatsApp';
  sticky.setAttribute('aria-label',sticky.textContent);
  root.append(sticky);
  // Ask the visitor which studio number they want to message on WhatsApp.
  const enquiryCopy = lang==='hi'
    ? {title:'WhatsApp पर किस नंबर पर संपर्क करना चाहते हैं?',first:'98345 32026',second:'95183 8106',close:'बंद करें'}
    : lang==='mr'
      ? {title:'WhatsApp वर कोणत्या नंबरवर संपर्क करायचा आहे?',first:'98345 32026',second:'95183 8106',close:'बंद करा'}
      : {title:'Choose a WhatsApp number',first:'98345 32026',second:'95183 8106',close:'Close'};
  const enquiryDialog=document.createElement('dialog');
  enquiryDialog.className='pkg-modal pkg-enquiry-modal';
  enquiryDialog.innerHTML='<div class="pkg-modal-head"><h2></h2><button type="button" class="pkg-modal-close" aria-label="'+enquiryCopy.close+'">×</button></div><div class="pkg-modal-content"><p class="pkg-enquiry-options"></p></div>';
  root.append(enquiryDialog);
  enquiryDialog.querySelector('h2').textContent=enquiryCopy.title;
  enquiryDialog.querySelector('.pkg-modal-close').addEventListener('click',()=>enquiryDialog.close());
  enquiryDialog.addEventListener('click',e=>{if(e.target===enquiryDialog)enquiryDialog.close();});
  root.addEventListener('click',e=>{
    const link=e.target.closest('a[href*="wa.me/"]');
    if(!link || !root.contains(link)) return;
    e.preventDefault();
    const original=new URL(link.href,window.location.href);
    const options=enquiryDialog.querySelector('.pkg-enquiry-options');
    options.replaceChildren();
    [[enquiryCopy.first,'919834532026'],[enquiryCopy.second,'919518338106']].forEach(([label,number])=>{
      const choice=document.createElement('button');
      choice.type='button';
      choice.className='pkg-btn';
      choice.textContent=label;
      choice.addEventListener('click',()=>{
        const destination='https://wa.me/'+number+(original.search||'');
        enquiryDialog.close();
        window.location.assign(destination);
      });
      options.append(choice);
    });
    enquiryDialog.showModal();
  });
  // Lightweight image viewer: one image at a time, no gallery library or eager downloads.
  const lightbox=document.createElement('dialog');lightbox.className='pkg-modal pkg-lightbox';
  lightbox.innerHTML='<button type="button" class="pkg-lightbox-close" aria-label="'+copy.close+'">×</button><img alt=""><p></p>';
  root.append(lightbox);
  root.addEventListener('click',e=>{
    const trigger=e.target.closest('[data-lightbox-src]');
    if(!trigger)return;
    const img=lightbox.querySelector('img');img.src=trigger.dataset.lightboxSrc;img.alt=trigger.querySelector('img')?.alt||'Studio portfolio photograph';
    lightbox.querySelector('p').textContent=img.alt;lightbox.showModal();
  });
  lightbox.querySelector('button').addEventListener('click',()=>lightbox.close());
  lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close();});
  // Reading progress indicator.
  const progress=document.createElement('div');progress.className='pkg-reading-progress';progress.innerHTML='<span></span>';root.prepend(progress);
  let ticking=false;
  const updateProgress=()=>{const doc=document.documentElement, max=doc.scrollHeight-doc.clientHeight;progress.firstElementChild.style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,doc.scrollTop/max)):0)+')';ticking=false;};
  window.addEventListener('scroll',()=>{if(!ticking){window.requestAnimationFrame(updateProgress);ticking=true;}},{passive:true});
  updateProgress();
  // Respect reduced-motion preferences; reveal only when supported.
  if('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const revealTargets=root.querySelectorAll('.pkg-card,.pkg-trust,.pkg-gallery,.pkg-compare,.pkg-addons,.pkg-terms,.pkg-faq');
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{rootMargin:'0px 0px -8% 0px',threshold:0.08});
    revealTargets.forEach(el=>{el.classList.add('will-reveal');observer.observe(el);});
  }
  // Keep keyboard focus inside native dialogs and restore it on close.
  [dialog,lightbox].forEach(d=>d.addEventListener('close',()=>{const active=root.querySelector(':focus');if(active)active.blur();}));
})();