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
  // Catalogue navigation menu: all major package sections plus language switching.
  const menuWrap=root.querySelector('.pkg-menu-wrap');
  if(menuWrap){
    const toggle=menuWrap.querySelector('.pkg-menu-toggle');
    const panel=menuWrap.querySelector('.pkg-menu-panel');
    const links=menuWrap.querySelector('.pkg-menu-links');
    const menuCopy={
      en:{overview:'Overview',collections:'Photography Collections',compare:'Compare Packages',addons:'Additional Services',terms:'Terms & Policies',faq:'Frequently Asked Questions',studio:'Our Studio & Contact',gallery:'Photo Gallery',enquiry:'Start an Enquiry'},
      hi:{overview:'परिचय',collections:'फोटोग्राफी पैकेज',compare:'पैकेज की तुलना',addons:'अतिरिक्त सेवाएँ',terms:'नियम और शर्तें',faq:'अक्सर पूछे जाने वाले सवाल',studio:'हमारा स्टूडियो और संपर्क',gallery:'फोटो गैलरी',enquiry:'पूछताछ करें'},
      mr:{overview:'आढावा',collections:'फोटोग्राफी पॅकेज',compare:'पॅकेजची तुलना',addons:'अतिरिक्त सेवा',terms:'नियम व अटी',faq:'वारंवार विचारले जाणारे प्रश्न',studio:'आमचा स्टुडिओ आणि संपर्क',gallery:'फोटो गॅलरी',enquiry:'चौकशी करा'}
    }[lang] || {};
    const closeMenu=()=>{
      menuWrap.classList.remove('is-open');
      toggle.setAttribute('aria-expanded','false');
      toggle.classList.remove('is-open');
      panel.hidden=true;
    };
    const targets=[
      ['overview','.pkg-hero'],['collections','#collections'],['compare','.pkg-compare'],
      ['addons','.pkg-addons'],['terms','.pkg-terms'],['faq','.pkg-faq'],
      ['studio','.pkg-trust'],['gallery','.pkg-gallery'],['enquiry','.pkg-bottom']
    ];
    targets.forEach(([key,selector])=>{
      const target=root.querySelector(selector);
      if(!target)return;
      const id=key==='collections'?'collections':'pkg-'+key;
      target.id=id;
      const link=document.createElement('a');
      link.href='#'+id;
      link.textContent=menuCopy[key]||key;
      link.addEventListener('click',closeMenu);
      links.append(link);
    });
    toggle.addEventListener('click',event=>{
      event.preventDefault();
      event.stopPropagation();
      const opening=!menuWrap.classList.contains('is-open');
      if(opening)panel.hidden=false;
      else panel.hidden=true;
      menuWrap.classList.toggle('is-open',opening);
      toggle.setAttribute('aria-expanded',String(opening));
      toggle.classList.toggle('is-open',opening);
    });
    menuWrap.querySelectorAll('.pkg-menu-language a').forEach(link=>link.addEventListener('click',closeMenu));
    document.addEventListener('click',event=>{if(!menuWrap.contains(event.target))closeMenu();});
    document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});
  }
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
  // One centered enquiry modal shared by ready-made and custom packages.
  const enquiryWords = lang==='hi'
    ? {title:'हमसे कैसे संपर्क करना चाहेंगे?',call:'कॉल करें',whatsapp:'WhatsApp पर संदेश भेजें',close:'बंद करें'}
    : lang==='mr'
      ? {title:'आमच्याशी कसा संपर्क साधायचा आहे?',call:'कॉल करा',whatsapp:'WhatsApp वर संदेश पाठवा',close:'बंद करा'}
      : {title:'How would you like to contact us?',call:'Call',whatsapp:'Message on WhatsApp',close:'Close'};
  const enquiryDialog=document.createElement('dialog');
  enquiryDialog.className='pkg-modal pkg-enquiry-modal';
  enquiryDialog.innerHTML='<div class="pkg-enquiry-shell"><div class="pkg-enquiry-topline"><span>NEW PRATIBHA DIGITAL STUDIO</span><button type="button" class="pkg-modal-close" aria-label="'+enquiryWords.close+'">×</button></div><div class="pkg-enquiry-intro"><span class="pkg-enquiry-kicker">PERSONAL ENQUIRY DESK</span><h2></h2><p>Choose your preferred way to connect with our studio. Our team will help you with the next steps.</p><span class="pkg-enquiry-rule"></span></div><div class="pkg-enquiry-options"><section class="pkg-enquiry-option pkg-enquiry-call"><span class="pkg-enquiry-option-icon" aria-hidden="true">☎</span><span class="pkg-enquiry-option-kicker">SPEAK TO OUR TEAM</span><h3>'+enquiryWords.call+'</h3><p>Talk directly with our studio on either number.</p><a data-enquiry-call="919834532026">+91 98345 32026 <span>↗</span></a><a data-enquiry-call="919518338106">+91 95183 38106 <span>↗</span></a></section><section class="pkg-enquiry-option pkg-enquiry-whatsapp"><span class="pkg-enquiry-option-icon" aria-hidden="true">◉</span><span class="pkg-enquiry-option-kicker">SEND US A MESSAGE</span><h3>'+enquiryWords.whatsapp+'</h3><p>Start a WhatsApp chat with your package details.</p><a data-enquiry-message="919834532026">+91 98345 32026 <span>↗</span></a><a data-enquiry-message="919518338106">+91 95183 38106 <span>↗</span></a></section></div><div class="pkg-enquiry-footer"><span>WE LOOK FORWARD TO HEARING FROM YOU</span><span>BOISAR · MAHARASHTRA</span></div></div>';
  root.append(enquiryDialog);
  enquiryDialog.querySelector('.pkg-modal-close').addEventListener('click',()=>enquiryDialog.close());
  enquiryDialog.addEventListener('click',e=>{if(e.target===enquiryDialog)enquiryDialog.close();});
  let activeEnquiryMessage='';
  function openPackageEnquiry(message,title){
    activeEnquiryMessage=message||copy.wa+'photography package.';
    enquiryDialog.querySelector('h2').textContent=title||enquiryWords.title;
    enquiryDialog.querySelectorAll('[data-enquiry-call]').forEach(link=>{link.href='tel:+'+link.dataset.enquiryCall;});
    enquiryDialog.querySelectorAll('[data-enquiry-message]').forEach(link=>{
      link.href='https://wa.me/'+link.dataset.enquiryMessage+'?text='+encodeURIComponent(activeEnquiryMessage);
      link.target='_blank';link.rel='noopener noreferrer';
    });
    if(!enquiryDialog.open)enquiryDialog.showModal();
  }
  root.addEventListener('npd:open-package-enquiry',event=>{
    const detail=event.detail||{};
    openPackageEnquiry(detail.message,detail.title);
  });
  root.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-package-enquiry],.pkg-sticky-enquiry,.pkg-bottom .pkg-btn,.pkg-consultation');
    if(!trigger)return;
    event.preventDefault();
    let message='';
    let title=enquiryWords.title;
    const card=trigger.closest('.pkg-card');
    if(card){
      const name=card.querySelector('h3')?.textContent.trim()||trigger.dataset.packageEnquiry||'Selected package';
      const price=card.querySelector('.pkg-price')?.innerText.replace(/\s+/g,' ').trim()||'';
      const description=card.querySelector(':scope > p')?.textContent.trim()||'';
      const inclusions=Array.from(card.querySelectorAll(':scope > .pkg-highlights > li, :scope > details li')).map(item=>item.textContent.trim()).filter(Boolean);
      message=[copy.wa+name+(lang==='en'?' package.':lang==='hi'?' पैकेज के बारे में जानकारी चाहिए।':' पॅकेजबद्दल माहिती हवी आहे.'),'',price?'Package Price: '+price:'',description,'Package Inclusions:',...inclusions.map(item=>'• '+item),'Please share availability, booking process and next steps.'].filter(Boolean).join('\n');
      title=name+' — '+enquiryWords.title;
    }else{
      message=copy.wa+(lang==='en'?'photography packages and booking.':lang==='hi'?'फोटोग्राफी पैकेज और बुकिंग की जानकारी चाहिए।':'फोटोग्राफी पॅकेज आणि बुकिंगची माहिती हवी आहे.');
    }
    openPackageEnquiry(message,title);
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