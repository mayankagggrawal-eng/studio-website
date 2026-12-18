(function(){
'use strict';
const root=document.querySelector('.npd-packages');if(!root)return;
const lang=(document.documentElement.lang||'en').toLowerCase();
const t=lang.startsWith('hi')?{title:'अपना पैकेज खुद बनाएँ',intro:'अपनी जरूरत के अनुसार सेवाएँ चुनें। अंतिम राशि देखने तक कोई कुल कीमत नहीं दिखाई जाएगी।',day:'दिन',event:'इवेंट',reel:'रील',final:'अंतिम राशि देखें',total:'आपकी अनुमानित कुल राशि',call:'कॉल करें',message:'WhatsApp पर मैसेज करें',choose:'संपर्क के लिए नंबर चुनें',back:'वापस',close:'बंद करें',empty:'पहले कम-से-कम एक सेवा चुनें।',selected:'चुनी गई सेवाएँ',enquiry:'नमस्ते, मैंने अपना कस्टम पैकेज बनाया है। कृपया तारीख की उपलब्धता और बुकिंग की अगली प्रक्रिया बताएं।'}:lang.startsWith('mr')?{title:'तुमचे पॅकेज स्वतः तयार करा',intro:'तुमच्या गरजेनुसार सेवा निवडा. अंतिम रक्कम पाहेपर्यंत एकूण किंमत दाखवली जाणार नाही.',day:'दिवस',event:'इव्हेंट',reel:'रील',final:'अंतिम रक्कम पाहा',total:'तुमची अंदाजे एकूण रक्कम',call:'कॉल करा',message:'WhatsApp वर मेसेज करा',choose:'संपर्कासाठी नंबर निवडा',back:'मागे',close:'बंद करा',empty:'किमान एक सेवा निवडा.',selected:'निवडलेल्या सेवा',enquiry:'नमस्कार, मी माझे कस्टम पॅकेज तयार केले आहे. कृपया तारीख उपलब्धता आणि बुकिंगची पुढील प्रक्रिया कळवा.'}:{title:'Build Your Own Package',intro:'Select the services you need. No running total is shown while you make your selections.',day:'days',event:'events',reel:'reels',final:'Click Here for Final Amount',total:'Your estimated total amount',call:'Call',message:'Message on WhatsApp',choose:'Choose a contact number',back:'Back',close:'Close',empty:'Select at least one service first.',selected:'Selected services',enquiry:'Hello, I have created my custom package. Please share date availability and the next steps for booking.'};
const groups=[
{title:lang.startsWith('hi')?'फोटोग्राफी और वीडियो कवरेज':lang.startsWith('mr')?'फोटोग्राफी आणि व्हिडिओ कव्हरेज':'Photography & Video Coverage',items:[
['photo','Photography Only',6000,'day'],['video','Videography Only',7000,'day'],['candidStd','Candid Photography — Standard',7000,'day'],['candidPro','Candid Photography — Professional',10000,'day']]},
{title:lang.startsWith('hi')?'फिल्ममेकिंग और विशेष सेवाएँ':lang.startsWith('mr')?'फिल्ममेकिंग आणि विशेष सेवा':'Filmmaking & Special Coverage',items:[
['cinematic','Cinematic Wedding Film',18000,'day'],['drone','Drone Coverage',12000,'day'],['led','LED Screen',15000,'day'],['live','Live Streaming',10000,'day']]},
{title:lang.startsWith('hi')?'एडिटिंग, एल्बम और सोशल मीडिया':lang.startsWith('mr')?'एडिटिंग, अल्बम आणि सोशल मीडिया':'Editing, Albums & Social Media',items:[
['editStd','Video Editing — Standard',10000,'event'],['editPro','Video Editing — Premium',15000,'event'],['albumStd','Album — Standard',10000,'event'],['albumBest','Album — Best Album',15000,'event'],['reelStd','Instagram Reel — Standard',5000,'reel'],['reelPro','Instagram Reel — Premium',10000,'reel']]}
];
const money=n=>'₹'+Number(n).toLocaleString('en-IN');
const contacts=[{label:'+91 98345 32026',phone:'919834532026'},{label:'+91 95183 38106',phone:'919518338106'}];
let dialog=null, quantities={}, lastTotal=0;
const style=document.createElement('link');style.rel='stylesheet';style.href='../../css/build-your-own-package.css?v=20261218-1';document.head.append(style);
function openBuilder(){
 quantities={};lastTotal=0;
 if(dialog)dialog.remove();
 dialog=document.createElement('dialog');dialog.className='npd-build-dialog npd-build-fullpage';
 const head=document.createElement('div');head.className='npd-build-head';
 const copy=document.createElement('div');const h=document.createElement('h2');h.textContent=t.title;const p=document.createElement('p');p.textContent=t.intro;copy.append(h,p);
 const close=document.createElement('button');close.type='button';close.className='npd-build-close';close.setAttribute('aria-label',t.close);close.textContent='×';close.addEventListener('click',()=>dialog.close());head.append(copy,close);dialog.append(head);
 groups.forEach(group=>{
  const section=document.createElement('section');section.className='npd-build-section';const title=document.createElement('h3');title.textContent=group.title;section.append(title);
  group.items.forEach(([id,name,price,unit])=>{
   quantities[id]=0;
   const row=document.createElement('div');row.className='npd-build-row';
   const info=document.createElement('div');const label=document.createElement('div');label.className='npd-build-name';label.textContent=name;
   const meta=document.createElement('div');meta.className='npd-build-meta';meta.textContent=money(price)+' / '+t[unit];info.append(label,meta);
   const controls=document.createElement('div');controls.className='npd-build-qty';
   const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.setAttribute('aria-label','Decrease '+name);
   const output=document.createElement('output');output.value='0';output.textContent='0';output.setAttribute('aria-label',name+' quantity');
   const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.setAttribute('aria-label','Increase '+name);
   minus.disabled=true;
   plus.addEventListener('click',()=>{quantities[id]++;output.value=output.textContent=String(quantities[id]);minus.disabled=false;resetTotal();});
   minus.addEventListener('click',()=>{quantities[id]=Math.max(0,quantities[id]-1);output.value=output.textContent=String(quantities[id]);minus.disabled=quantities[id]===0;resetTotal();});
   controls.append(minus,output,plus);row.append(info,controls);section.append(row);
  });
  dialog.append(section);
 });
 const footer=document.createElement('div');footer.className='npd-build-footer';
 const error=document.createElement('p');error.className='npd-build-error';error.textContent=t.empty;
 const total=document.createElement('div');total.className='npd-build-total';const totalLabel=document.createElement('small');totalLabel.textContent=t.total;const totalValue=document.createElement('strong');total.append(totalLabel,totalValue);
 const final=document.createElement('button');final.type='button';final.className='npd-build-final';final.textContent=t.final;
 const contact=document.createElement('div');contact.className='npd-build-contact';
 const call=document.createElement('button');call.type='button';call.textContent=t.call;call.addEventListener('click',()=>showContacts('call'));
 const message=document.createElement('button');message.type='button';message.textContent=t.message;message.addEventListener('click',()=>showContacts('message'));
 contact.append(call,message);
 final.addEventListener('click',()=>{
  const selected=getSelected();
  if(!selected.length){error.classList.add('is-visible');return;}
  error.classList.remove('is-visible');
  lastTotal=selected.reduce((sum,item)=>sum+item.price*item.qty,0);
  totalValue.textContent=money(lastTotal);total.classList.add('is-visible');contact.classList.add('is-visible');
  final.textContent=lang.startsWith('hi')?'राशि अपडेट करें':lang.startsWith('mr')?'रक्कम अपडेट करा':'Update Final Amount';
 });
 footer.append(error,total,final,contact);dialog.append(footer);
 document.body.append(dialog);dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.showModal();
}
function resetTotal(){if(!dialog)return;const total=dialog.querySelector('.npd-build-total');const contact=dialog.querySelector('.npd-build-contact');const final=dialog.querySelector('.npd-build-final');total.classList.remove('is-visible');contact.classList.remove('is-visible');final.textContent=t.final;}
function getSelected(){
 const out=[];
 groups.forEach(g=>g.items.forEach(([id,name,price,unit])=>{const qty=quantities[id]||0;if(qty)out.push({name,price,unit,qty,subtotal:price*qty});}));
 return out;
}
function showContacts(mode){
 const selected=getSelected();const total=selected.reduce((s,x)=>s+x.subtotal,0);
 const lines=[t.enquiry,'',t.selected+':',...selected.map(x=>'- '+x.name+': '+x.qty+' '+t[x.unit]+' × '+money(x.price)+' = '+money(x.subtotal)),'','Final estimated amount: '+money(total),'','Please confirm availability, scope and final quotation.'];
 const msg=lines.join('\n');
 const picker=document.createElement('dialog');picker.className='npd-build-dialog';const h=document.createElement('h2');h.textContent=t.choose;picker.append(h);
 const list=document.createElement('div');list.className='npd-build-section';
 contacts.forEach(c=>{const a=document.createElement('a');a.className='npd-build-final';a.style.display='flex';a.style.alignItems='center';a.style.justifyContent='center';a.style.marginTop='10px';a.style.textDecoration='none';a.textContent=c.label;a.href=mode==='call'?'tel:+'+c.phone:'https://wa.me/'+c.phone+'?text='+encodeURIComponent(msg);if(mode==='message'){a.target='_blank';a.rel='noopener noreferrer'}list.append(a);});
 const back=document.createElement('button');back.type='button';back.className='npd-build-final';back.style.marginTop='14px';back.textContent=t.back;back.addEventListener('click',()=>picker.close());picker.append(list,back);document.body.append(picker);picker.addEventListener('close',()=>picker.remove());picker.showModal();
}
root.addEventListener('click',e=>{if(e.target.closest('[data-build-package]'))openBuilder();});
})();