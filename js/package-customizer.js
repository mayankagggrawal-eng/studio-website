(function(){
'use strict';
const root=document.querySelector('.npd-packages');if(!root)return;
const contacts=[{label:'+91 98345 32026',phone:'919834532026'},{label:'+91 95183 38106',phone:'919518338106'}];
const lang=(document.documentElement.lang||'en').toLowerCase();
const words=lang.startsWith('hi')?{title:'आप कैसे संपर्क करना चाहते हैं?',call:'कॉल करें',message:'मैसेज करें',choose:'नंबर चुनें',back:'वापस',close:'बंद करें'}:lang.startsWith('mr')?{title:'तुम्हाला कसा संपर्क करायचा आहे?',call:'कॉल करा',message:'मेसेज करा',choose:'नंबर निवडा',back:'मागे',close:'बंद करा'}:{title:'How would you like to contact us?',call:'Call',message:'Message',choose:'Choose a number',back:'Back',close:'Close'};
const style=document.createElement('style');
style.textContent='.npd-contact-dialog{width:min(92vw,430px);border:1px solid #c8a85b;border-radius:18px;padding:24px;background:#111;color:#f7f0df;box-shadow:0 20px 70px #0009}.npd-contact-dialog::backdrop{background:#000b;backdrop-filter:blur(4px)}.npd-contact-dialog h2{font-size:1.35rem;margin:0 0 20px;color:#e0c477}.npd-contact-dialog .npd-contact-actions{display:grid;gap:12px}.npd-contact-dialog button,.npd-contact-dialog a{display:flex;align-items:center;justify-content:center;min-height:48px;padding:12px 16px;border:1px solid #c8a85b;border-radius:10px;background:#211d14;color:#f7e7bb;text-decoration:none;font:inherit;font-weight:600;cursor:pointer}.npd-contact-dialog .npd-contact-secondary{margin-top:14px;background:transparent;border-color:#655a40}.npd-contact-dialog .npd-contact-number{justify-content:flex-start;gap:12px}.npd-contact-dialog .npd-contact-number span{margin-left:auto;font-size:.8em;opacity:.75}';
document.head.append(style);
let dialog;
function openDialog(title,items,backAction){
if(dialog)dialog.remove();
dialog=document.createElement('dialog');dialog.className='npd-contact-dialog';
const heading=document.createElement('h2');heading.textContent=title;dialog.append(heading);
const actions=document.createElement('div');actions.className='npd-contact-actions';dialog.append(actions);
items.forEach(item=>actions.append(item));
const close=document.createElement('button');close.type='button';close.className='npd-contact-secondary';close.textContent=backAction?words.back:words.close;
close.addEventListener('click',()=>{if(backAction)backAction();else dialog.close()});dialog.append(close);
document.body.append(dialog);dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.showModal();
}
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
const intro=lang.startsWith('hi')?'नमस्ते, मुझे इस पैकेज की बुकिंग और उपलब्धता के बारे में जानकारी चाहिए।':lang.startsWith('mr')?'नमस्कार, मला या पॅकेजच्या बुकिंग आणि उपलब्धतेबद्दल माहिती हवी आहे.':'Hello, I would like to enquire about booking this package and its availability.';
const lines=[intro,'','Package: '+name,'Package Price: '+price,description?'Details: '+description:'',highlights.length?'Package Highlights:\n- '+highlights.join('\n- '):'',details.length?'Complete Inclusions:\n- '+details.join('\n- '):'',benefits?'Complimentary Studio Benefits: '+benefits:'','Please share availability, booking process and next steps.'];
const message=lines.filter(Boolean).join('\n');
const showNumbers=(mode)=>openDialog(words.choose,contacts.map(contact=>{const a=document.createElement('a');a.className='npd-contact-number';a.textContent=contact.label;a.href=mode==='call'?'tel:+'+contact.phone:'https://wa.me/'+contact.phone+'?text='+encodeURIComponent(message);if(mode==='message'){a.target='_blank';a.rel='noopener noreferrer'}return a}),()=>showMain());
const showMain=()=>openDialog(words.title,[['call',words.call],['message',words.message]].map(([mode,label])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>showNumbers(mode));return b}));
showMain();
});
})();