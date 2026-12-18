(function(){
'use strict';
const root=document.querySelector('.npd-packages');if(!root)return;
const phone='919834532026';
root.addEventListener('click',function(event){
const button=event.target.closest('[data-book-now]');if(!button)return;
const card=button.closest('.pkg-card');if(!card)return;
event.preventDefault();
const name=card.querySelector('h3')?.textContent.trim()||button.dataset.bookNow||'Selected package';
const price=card.querySelector('.pkg-price')?.innerText.replace(/\s+/g,' ').trim()||'';
const description=card.querySelector(':scope > p')?.textContent.trim()||'';
const highlights=Array.from(card.querySelectorAll(':scope > .pkg-highlights > li')).map(x=>x.textContent.trim()).filter(Boolean);
const details=Array.from(card.querySelectorAll(':scope > details')).flatMap(d=>Array.from(d.querySelectorAll('li')).map(x=>x.textContent.trim())).filter(Boolean);
const benefits=card.querySelector('.pkg-special-benefits span')?.textContent.trim()||'';
const lang=(document.documentElement.lang||'en').toLowerCase();
const intro=lang.startsWith('hi')?'नमस्ते, मुझे इस पैकेज की बुकिंग और उपलब्धता के बारे में जानकारी चाहिए।':lang.startsWith('mr')?'नमस्कार, मला या पॅकेजच्या बुकिंग आणि उपलब्धतेबद्दल माहिती हवी आहे.':'Hello, I would like to enquire about booking this package and its availability.';
const lines=[intro,'','Package: '+name,'Package Price: '+price,description?'Details: '+description:'',highlights.length?'Package Highlights:\n- '+highlights.join('\n- '):'',details.length?'Complete Inclusions:\n- '+details.join('\n- '):'',benefits?'Complimentary Studio Benefits: '+benefits:'','Please share availability, booking process and next steps.'];
window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(lines.filter(Boolean).join('\n')),'_blank','noopener');
});
})();