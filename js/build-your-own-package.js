(function(){
'use strict';
const root=document.querySelector('.npd-packages');if(!root)return;
const lang=(document.documentElement.lang||'en').toLowerCase();
const hi=lang.startsWith('hi'),mr=lang.startsWith('mr');
const t=hi?{title:'अपना पैकेज खुद बनाएँ',intro:'अपनी जरूरत के अनुसार सेवाएँ चुनें। हर सेवा की मात्रा + और − से तय करें। वीडियो एडिटिंग को ON या OFF करें।',coverage:'फोटोग्राफी और वीडियो कवरेज',film:'फिल्ममेकिंग और विशेष सेवाएँ',extras:'एल्बम और सोशल मीडिया',editing:'वीडियो एडिटिंग',album:'एल्बम',on:'ON',off:'OFF',standard:'Standard',premium:'Premium',close:'बंद करें',selected:'आपकी चुनी गई सेवाएँ',none:'अभी कोई सेवा नहीं चुनी गई है।',unitDay:'दिन',unitEvent:'इवेंट',unitReel:'रील'}:mr?{title:'तुमचे पॅकेज स्वतः तयार करा',intro:'तुमच्या गरजेनुसार सेवा निवडा. प्रत्येक सेवेची संख्या + आणि − ने ठरवा. व्हिडिओ एडिटिंग ON किंवा OFF करा.',coverage:'फोटोग्राफी आणि व्हिडिओ कव्हरेज',film:'फिल्ममेकिंग आणि विशेष सेवा',extras:'अल्बम आणि सोशल मीडिया',editing:'व्हिडिओ एडिटिंग',on:'ON',off:'OFF',standard:'Standard',premium:'Premium',close:'बंद करा',selected:'तुमच्या निवडलेल्या सेवा',none:'अजून कोणतीही सेवा निवडलेली नाही.',unitDay:'दिवस',unitEvent:'इव्हेंट',unitReel:'रील'}:{title:'Build Your Own Package',intro:'Choose the services you need. Adjust each service quantity with + and −. Turn Video Editing ON or OFF.',coverage:'Photography & Video Coverage',film:'Filmmaking & Special Coverage',extras:'Albums & Social Media',editing:'Video Editing',album:'Album',on:'ON',off:'OFF',standard:'Standard',premium:'Premium',close:'Close',selected:'Your Selected Services',none:'No services selected yet.',unitDay:'days',unitEvent:'events',unitReel:'reels'};
const groups=[
{title:t.coverage,items:[['photo','Photography Only','day'],['video','Videography Only','day'],['candidStd','Candid Photography — Standard','day'],['candidPro','Candid Photography — Professional','day']]},
{title:t.film,items:[['cinematic','Cinematic Wedding Film','day'],['drone','Drone Coverage','day'],['led','LED Screen','day'],['live','Live Streaming','day']]},
{title:t.extras,items:[['reelStd','Instagram Reel — Standard','reel'],['reelPro','Instagram Reel — Premium','reel']]}
];
let quantities={},editing='no',dialog=null;
const style=document.createElement('link');style.rel='stylesheet';style.href='../../css/build-your-own-package.css?v=20261219-onoff';document.head.append(style);
function openBuilder(){
 quantities={};editing='no';if(dialog)dialog.remove();
 dialog=document.createElement('dialog');dialog.className='npd-build-dialog npd-build-fullpage';
 const head=document.createElement('div');head.className='npd-build-head';
 const copy=document.createElement('div'),h=document.createElement('h2'),p=document.createElement('p');
 h.textContent=t.title;p.textContent=t.intro;copy.append(h,p);
 const close=document.createElement('button');close.type='button';close.className='npd-build-close';close.setAttribute('aria-label',t.close);close.textContent='×';close.addEventListener('click',()=>dialog.close());head.append(copy,close);dialog.append(head);
 groups.forEach(group=>{
  const section=document.createElement('section');section.className='npd-build-section';
  const title=document.createElement('h3');title.textContent=group.title;section.append(title);
  group.items.forEach(([id,name,unit])=>{
   quantities[id]=0;
   const row=document.createElement('div');row.className='npd-build-row';
   const label=document.createElement('div');label.className='npd-build-name';label.textContent=name;
   const controls=document.createElement('div');controls.className='npd-build-qty';
   const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.setAttribute('aria-label','Decrease '+name);minus.disabled=true;
   const output=document.createElement('output');output.value='0';output.textContent='0';output.setAttribute('aria-label',name+' quantity');
   const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.setAttribute('aria-label','Increase '+name);
   const update=()=>{output.value=output.textContent=String(quantities[id]);minus.disabled=quantities[id]===0;renderSummary();};
   plus.addEventListener('click',()=>{quantities[id]++;update();});
   minus.addEventListener('click',()=>{quantities[id]=Math.max(0,quantities[id]-1);update();});
   controls.append(minus,output,plus);row.append(label,controls);section.append(row);
  });
  dialog.append(section);
 });
 const editSection=document.createElement('section');editSection.className='npd-build-section npd-build-editing';
 const editTitle=document.createElement('h3');editTitle.textContent=t.editing;editSection.append(editTitle);
 const editChoices=document.createElement('div');editChoices.className='npd-build-edit-choices';
 const switchWrap=document.createElement('label');switchWrap.className='npd-build-switch-wrap';
 const switchText=document.createElement('span');switchText.className='npd-build-switch-state';switchText.textContent=t.off;
 const switchInput=document.createElement('input');switchInput.type='checkbox';switchInput.className='npd-build-switch-input';switchInput.setAttribute('role','switch');switchInput.setAttribute('aria-label',t.editing);switchInput.checked=false;
 const switchTrack=document.createElement('span');switchTrack.className='npd-build-switch-track';switchTrack.setAttribute('aria-hidden','true');
 switchWrap.append(switchText,switchInput,switchTrack);editChoices.append(switchWrap);
 const tiers=document.createElement('div');tiers.className='npd-build-edit-tiers';tiers.hidden=true;
 let tier='standard';
 const tierButtons=[['standard',t.standard],['premium',t.premium]].map(([value,label])=>{const b=document.createElement('button');b.type='button';b.className='npd-build-tier';b.textContent=label;b.setAttribute('aria-pressed',String(value===tier));b.addEventListener('click',()=>{tier=value;tierButtons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tier===tier)));renderSummary();});b.dataset.tier=value;return b;});
 tierButtons.forEach(b=>tiers.append(b));
 function setEditing(enabled){editing=enabled?'yes':'no';switchInput.checked=enabled;switchText.textContent=enabled?t.on:t.off;switchWrap.classList.toggle('is-on',enabled);tiers.hidden=!enabled;renderSummary();}
 switchInput.addEventListener('change',()=>setEditing(switchInput.checked));
 editSection.append(editChoices,tiers);dialog.append(editSection);
 /* Album has its own ON/OFF switch, quantity and Standard/Premium tier. */
 let albumEnabled=false,albumQty=0,albumTier='standard';
 const albumSection=document.createElement('section');albumSection.className='npd-build-section npd-build-editing';
 const albumTitle=document.createElement('h3');albumTitle.textContent=t.album;albumSection.append(albumTitle);
 const albumControls=document.createElement('div');albumControls.className='npd-build-edit-choices';
 const albumSwitch=document.createElement('label');albumSwitch.className='npd-build-switch-wrap';
 const albumState=document.createElement('span');albumState.className='npd-build-switch-state';albumState.textContent=t.off;
 const albumInput=document.createElement('input');albumInput.type='checkbox';albumInput.className='npd-build-switch-input';albumInput.setAttribute('role','switch');albumInput.setAttribute('aria-label',t.album);
 const albumTrack=document.createElement('span');albumTrack.className='npd-build-switch-track';albumTrack.setAttribute('aria-hidden','true');albumSwitch.append(albumState,albumInput,albumTrack);albumControls.append(albumSwitch);
 const albumQtyControls=document.createElement('div');albumQtyControls.className='npd-build-qty';
 const albumMinus=document.createElement('button');albumMinus.type='button';albumMinus.textContent='−';albumMinus.disabled=true;albumMinus.setAttribute('aria-label','Decrease album quantity');
 const albumOutput=document.createElement('output');albumOutput.value=albumOutput.textContent='0';
 const albumPlus=document.createElement('button');albumPlus.type='button';albumPlus.textContent='+';albumPlus.setAttribute('aria-label','Increase album quantity');
 albumQtyControls.append(albumMinus,albumOutput,albumPlus);albumControls.append(albumQtyControls);
 const albumTiers=document.createElement('div');albumTiers.className='npd-build-edit-tiers';albumTiers.hidden=true;
 const albumTierButtons=[['standard',t.standard],['premium',t.premium]].map(([value,label])=>{const b=document.createElement('button');b.type='button';b.className='npd-build-tier';b.textContent=label;b.dataset.tier=value;b.setAttribute('aria-pressed',String(value===albumTier));b.addEventListener('click',()=>{albumTier=value;albumTierButtons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tier===albumTier)));renderSummary();});return b;});
 albumTierButtons.forEach(b=>albumTiers.append(b));
 function updateAlbum(){albumOutput.value=albumOutput.textContent=String(albumQty);albumMinus.disabled=!albumEnabled||albumQty===0;albumState.textContent=albumEnabled?t.on:t.off;albumSwitch.classList.toggle('is-on',albumEnabled);albumQtyControls.hidden=!albumEnabled;albumTiers.hidden=!albumEnabled;renderSummary();}
 albumInput.addEventListener('change',()=>{albumEnabled=albumInput.checked;if(!albumEnabled)albumQty=0;else if(albumQty===0)albumQty=1;updateAlbum();});
 albumPlus.addEventListener('click',()=>{if(albumEnabled){albumQty++;updateAlbum();}});
 albumMinus.addEventListener('click',()=>{albumQty=Math.max(0,albumQty-1);updateAlbum();});
 albumSection.append(albumControls,albumTiers);dialog.append(albumSection);
 const summary=document.createElement('section');summary.className='npd-build-summary';const summaryTitle=document.createElement('h3');summaryTitle.textContent=t.selected;const summaryList=document.createElement('div');summaryList.className='npd-build-summary-list';summary.append(summaryTitle,summaryList);dialog.append(summary);
 function renderSummary(){
  const selected=[];
  groups.forEach(g=>g.items.forEach(([id,name,unit])=>{if(quantities[id])selected.push(name+' — '+quantities[id]+' '+(unit==='day'?t.unitDay:unit==='event'?t.unitEvent:t.unitReel));}));
  if(editing==='yes')selected.push(t.editing+' — '+(tier==='standard'?t.standard:t.premium));
  if(albumEnabled&&albumQty>0)selected.push(t.album+' — '+(albumTier==='standard'?t.standard:t.premium)+' × '+albumQty);
  summaryList.replaceChildren();
  if(!selected.length){const empty=document.createElement('p');empty.textContent=t.none;summaryList.append(empty);return;}
  selected.forEach(value=>{const item=document.createElement('div');item.className='npd-build-summary-item';item.textContent=value;summaryList.append(item);});
 }
 updateAlbum();
 setEditing(false);
 document.body.append(dialog);dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.showModal();
}
root.addEventListener('click',e=>{if(e.target.closest('[data-build-package]'))openBuilder();});
})();