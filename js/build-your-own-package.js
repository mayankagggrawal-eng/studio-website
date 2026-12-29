(function(){
'use strict';
const root=document.querySelector('.npd-packages');if(!root)return;
const rates={photoStd:5500,photoPro:8500,videoStd:5500,videoPro:8500,candidStd:7000,candidPro:10000,cinematicNonEdited:14000,cinematicEdited:18000,drone:10000,led:18000,live:8000,reelSmall:4000,reelPremium:10000,editingStandard:4000,editingPremium:7500,pendriveExtra:1000,albumStandard:10000,albumPremium:16000};
const lang=(document.documentElement.lang||'en').toLowerCase();
const hi=lang.startsWith('hi'),mr=lang.startsWith('mr');
const t=hi?{title:'अपना पैकेज खुद बनाएँ',intro:'अपनी जरूरत के अनुसार सेवाएँ चुनें। हर सेवा की मात्रा + और − से तय करें। वीडियो एडिटिंग के लिए हाँ या नहीं चुनें।',coverage:'फोटोग्राफी और वीडियो कवरेज',film:'फिल्ममेकिंग और विशेष सेवाएँ',extras:'एल्बम और सोशल मीडिया',editing:'वीडियो एडिटिंग',album:'एल्बम',on:'हाँ',off:'नहीं',yes:'हाँ',no:'नहीं',standard:'Standard',premium:'Premium',professional:'Professional',pro:'Pro',small:'Small',nonEdited:'Non-Edited',edited:'Edited',withPendrive:'With Pendrive',withoutPendrive:'Without Pendrive',smallReelInfo:'Minimum 2–3 hours',premiumReelInfo:'Full day · Big event',close:'बंद करें',selected:'आपकी चुनी गई सेवाएँ',none:'अभी कोई सेवा नहीं चुनी गई है।',unitDay:'दिन',unitEvent:'इवेंट',unitReel:'रील',width:'चौड़ाई',height:'ऊँचाई',ledSize:'कस्टमाइज़ साइज़',ledInfo:'8 × 12 फीट से बड़ा LED स्क्रीन साइज़ उपलब्ध है। कस्टम साइज़ चुनने के बाद स्टूडियो से साइज़ फाइनल करना होगा। उसके बाद आपको अलग से रेट बताया जाएगा। कस्टम साइज़ का अतिरिक्त शुल्क आपके पैकेज में जोड़कर कुल कीमत बताई जाएगी।'}:mr?{title:'तुमचे पॅकेज स्वतः तयार करा',intro:'तुमच्या गरजेनुसार सेवा निवडा. प्रत्येक सेवेची संख्या + आणि − ने ठरवा. व्हिडिओ एडिटिंगसाठी हो किंवा नाही निवडा.',coverage:'फोटोग्राफी आणि व्हिडिओ कव्हरेज',film:'फिल्ममेकिंग आणि विशेष सेवा',extras:'अल्बम आणि सोशल मीडिया',editing:'व्हिडिओ एडिटिंग',on:'होय',off:'नाही',yes:'होय',no:'नाही',standard:'Standard',premium:'Premium',pro:'Pro',small:'Small',nonEdited:'Non-Edited',edited:'Edited',withPendrive:'With Pendrive',withoutPendrive:'Without Pendrive',smallReelInfo:'Minimum 2–3 hours',premiumReelInfo:'Full day · Big event',close:'बंद करा',selected:'तुमच्या निवडलेल्या सेवा',none:'अजून कोणतीही सेवा निवडलेली नाही.',unitDay:'दिवस',unitEvent:'इव्हेंट',unitReel:'रील',width:'रुंदी',height:'उंची',ledSize:'कस्टमाइझ साइज',ledInfo:'8 × 12 फूटपेक्षा मोठ्या LED स्क्रीनचे साइज उपलब्ध आहेत. कस्टम साइज निवडल्यानंतर स्टुडिओसोबत साइज निश्चित करावा लागेल. त्यानंतर तुम्हाला वेगळे दर सांगितले जातील. कस्टम साइजचे अतिरिक्त शुल्क पॅकेजमध्ये जोडून एकूण किंमत कळवली जाईल.'}:{title:'Build Your Own Package',intro:'Choose the services you need. Adjust each service quantity with + and −. Choose Yes or No for Video Editing.',coverage:'Photography & Video Coverage',film:'Filmmaking & Special Coverage',extras:'Albums & Social Media',editing:'Video Editing',album:'Album',on:'YES',off:'NO',yes:'YES',no:'NO',standard:'Standard',premium:'Premium',pro:'Pro',small:'Small',nonEdited:'Non-Edited',edited:'Edited',withPendrive:'With Pendrive',withoutPendrive:'Without Pendrive',smallReelInfo:'Minimum 2–3 hours',premiumReelInfo:'Full day · Big event',close:'Close',selected:'Your Selected Services',none:'No services selected yet.',unitDay:'days',unitEvent:'events',unitReel:'reels',width:'Width',height:'Height',ledSize:'CUSTOMISE SIZE',ledInfo:'LED screen sizes larger than 8 × 12 ft are available. After you select a custom size, the final dimensions must be confirmed with the studio. The rate will be shared separately after the size is finalised. Any additional custom-size charge will be added to your package, and we will then confirm your package total.'};
t.reset=hi?'सब रीसेट करें':mr?'सर्व रीसेट करा':'RESET ALL';
t.droneCount=hi?'ड्रोन की संख्या':mr?'ड्रोनची संख्या':'NO. OF DRONES';
t.ledCount=hi?'LED स्क्रीन की संख्या':mr?'LED स्क्रीनची संख्या':'NO. OF LED SCREENS';
t.ledHint=hi?'हर दिन के लिए LED स्क्रीन की संख्या अलग चुनें। प्रति स्क्रीन प्रति दिन ₹18,000।':mr?'प्रत्येक दिवसासाठी LED स्क्रीनची संख्या वेगळी निवडा. प्रति स्क्रीन प्रति दिवस ₹18,000.':'Choose the number of LED screens separately for each day.';
t.ledAddDay=hi?'＋ दिन जोड़ें':mr?'＋ दिवस जोडा':'＋ ADD DAY';
const groups=[
{title:t.coverage,items:[['photoStd','Photography — Standard','day'],['photoPro','Photography — Professional','day'],['videoStd','Videography — Standard','day'],['videoPro','Videography — Professional','day'],['candidStd','Candid Photography — Standard','day'],['candidPro','Candid Photography — Professional','day']]},
{title:t.film,items:[['cinematic','Cinematic Wedding Film','day'],['drone','Drone Coverage','day'],['led','LED Screen','day'],['live','Live Streaming','day']]},
{title:t.extras,items:[['reelSmall','Instagram Reel — Small','reel','Minimum 2–3 hours coverage'],['reelPremium','Instagram Premium — Big Event','reel','Full-day coverage']]}
];
let quantities={},editing='no',editingQuality='standard',pendrive='withoutPendrive',dialog=null,ledWidth='8',ledHeight='12',cinematicMode='nonEdited',ledCustom=false,droneDayCounts=[],ledDayCounts=[];
let builderMusicLockActive=false,musicWasPlayingBeforeBuilder=false;
function lockMusicForBuilder(){if(builderMusicLockActive)return;builderMusicLockActive=true;const audio=window.studioAudio;musicWasPlayingBeforeBuilder=!!audio&&!audio.paused;window.npdMusicLocked=true;document.body.classList.add('npd-immersive-open');if(audio)audio.pause();}
function unlockMusicAfterBuilder(){if(!builderMusicLockActive)return;builderMusicLockActive=false;window.npdMusicLocked=false;document.body.classList.remove('npd-immersive-open');const shouldResume=musicWasPlayingBeforeBuilder;musicWasPlayingBeforeBuilder=false;let preference=null;try{preference=sessionStorage.getItem('studioMusicState');}catch(error){}const audio=window.studioAudio;if(shouldResume&&preference==='on'&&audio&&audio.paused){if(typeof window.studioResumeMusic==='function')window.studioResumeMusic();else audio.play().catch(()=>{});}}
const style=document.createElement('link');style.rel='stylesheet';style.href='../../css/build-your-own-package.css?v=20261228-budget-consultation2';document.head.append(style);
function openBuilder(){
 lockMusicForBuilder();
 quantities={};editing='no';editingQuality='standard';pendrive='withoutPendrive';ledWidth='8';ledHeight='12';cinematicMode='nonEdited';ledCustom=false;droneDayCounts=[];ledDayCounts=[];if(dialog)dialog.remove();
 dialog=document.createElement('dialog');dialog.className='npd-build-dialog npd-build-fullpage';dialog.addEventListener('close',unlockMusicAfterBuilder);
 const head=document.createElement('div');head.className='npd-build-head';
 const copy=document.createElement('div'),h=document.createElement('h2'),p=document.createElement('p');
 h.textContent=t.title;p.textContent=t.intro;copy.append(h,p);
 const headerActions=document.createElement('div');headerActions.className='npd-build-header-actions';
 const reset=document.createElement('button');reset.type='button';reset.className='npd-build-reset';reset.textContent=t.reset;reset.addEventListener('click',openBuilder);
 const close=document.createElement('button');close.type='button';close.className='npd-build-close';close.setAttribute('aria-label',t.close);close.textContent='×';close.addEventListener('click',()=>dialog.close());headerActions.append(reset,close);head.append(copy,headerActions);dialog.append(head);
 groups.forEach(group=>{
  const section=document.createElement('section');section.className='npd-build-section';
  const title=document.createElement('h3');title.textContent=group.title;section.append(title);
  group.items.forEach(([id,name,unit,detail])=>{
   quantities[id]=0;
   const row=document.createElement('div');row.className='npd-build-row';
   if(id==='led')row.classList.add('npd-build-drone-row','npd-build-led-day-row');
   const label=document.createElement('div');label.className='npd-build-name';label.textContent=name;if(detail){const meta=document.createElement('div');meta.className='npd-build-meta';meta.textContent=detail;label.append(meta);}
   let ledSize=null,ledInfo=null,ledCustomButton=null,droneDaysWrap=null,ledDaysWrap=null;
   if(id==='led'){
    label.textContent='LED Screen — 8 × 12 ft';
    ledSize=document.createElement('div');ledSize.className='npd-build-led-size';
    ledCustomButton=document.createElement('button');ledCustomButton.type='button';ledCustomButton.className='npd-build-led-custom-button';ledCustomButton.textContent=t.ledSize;
    ledInfo=document.createElement('p');ledInfo.className='npd-build-led-info';ledInfo.textContent=t.ledInfo;ledInfo.hidden=true;
    ledCustomButton.setAttribute('aria-pressed','false');
    ledCustomButton.addEventListener('click',()=>{
     ledCustom=!ledCustom;
     if(ledCustom){ledDayCounts=[];quantities.led=1;ledDaysWrap.hidden=true;}
     else{quantities.led=ledDayCounts.length;ledDaysWrap.hidden=false;}
     ledCustomButton.setAttribute('aria-pressed',String(ledCustom));
     ledCustomButton.textContent=ledCustom?t.ledSize:'8 × 12 ft';
     label.firstChild.textContent=ledCustom?'LED Screen':'LED Screen — 8 × 12 ft';
     ledInfo.hidden=!ledCustom;
     renderLedDays();
     renderSummary();
    });
    ledSize.append(ledCustomButton,ledInfo);
    label.append(ledSize);
    ledDaysWrap=document.createElement('div');ledDaysWrap.className='npd-build-drone-days npd-build-led-days';
    const ledDayRows=document.createElement('div');ledDayRows.className='npd-build-drone-day-list';
    const ledAddDay=document.createElement('button');ledAddDay.type='button';ledAddDay.className='npd-build-drone-add-day';ledAddDay.textContent=t.ledAddDay;
    const ledHint=document.createElement('span');ledHint.className='npd-build-drone-hint';ledHint.textContent=t.ledHint;
    function renderLedDays(){
     ledDayRows.replaceChildren();
     ledDayCounts.forEach((count,index)=>{
      const day=document.createElement('div');day.className='npd-build-drone-day';
      const dayName=document.createElement('strong');dayName.textContent=(hi?'दिन ':mr?'दिवस ':'DAY ')+(index+1);
      const dayControls=document.createElement('div');dayControls.className='npd-build-qty npd-build-drone-day-controls';
      const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.disabled=count<=1;minus.setAttribute('aria-label','Decrease LED screens for day '+(index+1));
      const value=document.createElement('output');value.value=value.textContent=String(count);value.setAttribute('aria-label','LED screens for day '+(index+1));
      const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.setAttribute('aria-label','Increase LED screens for day '+(index+1));
      const remove=document.createElement('button');remove.type='button';remove.className='npd-build-drone-remove-day';remove.textContent='×';remove.setAttribute('aria-label','Remove day '+(index+1));
      minus.addEventListener('click',()=>{ledDayCounts[index]=Math.max(1,ledDayCounts[index]-1);renderLedDays();renderSummary();});
      plus.addEventListener('click',()=>{ledDayCounts[index]++;renderLedDays();renderSummary();});
      remove.addEventListener('click',()=>{ledDayCounts.splice(index,1);quantities.led=ledDayCounts.length;renderLedDays();renderSummary();});
      dayControls.append(minus,value,plus,remove);day.append(dayName,dayControls);ledDayRows.append(day);
     });
     quantities.led=ledDayCounts.length;
     ledAddDay.disabled=ledDayCounts.length>=25;
    }
    ledAddDay.addEventListener('click',()=>{if(ledDayCounts.length<25){ledDayCounts.push(1);renderLedDays();renderSummary();}});
    ledDaysWrap.append(ledDayRows,ledAddDay,ledHint);
    ledDaysWrap.hidden=false;
   }
   if(id==='cinematic'){const choices=document.createElement('div');choices.className='npd-build-cinematic-options';[['nonEdited',t.nonEdited],['edited',t.edited]].forEach(([value,text])=>{const button=document.createElement('button');button.type='button';button.className='npd-build-tier';button.textContent=text;button.setAttribute('aria-pressed',String(value===cinematicMode));button.addEventListener('click',()=>{cinematicMode=value;choices.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));renderSummary();});choices.append(button);});label.append(choices);}
   const controls=document.createElement('div');controls.className='npd-build-qty';
   if(id==='drone'){
    row.classList.add('npd-build-drone-row');
    droneDaysWrap=document.createElement('div');droneDaysWrap.className='npd-build-drone-days';
    const dayRows=document.createElement('div');dayRows.className='npd-build-drone-day-list';
    const addDay=document.createElement('button');addDay.type='button';addDay.className='npd-build-drone-add-day';addDay.textContent=hi?'＋ दिन जोड़ें':mr?'＋ दिवस जोडा':'＋ ADD DAY';
    const hint=document.createElement('span');hint.className='npd-build-drone-hint';hint.textContent=hi?'हर दिन के लिए ड्रोन अलग चुनें':mr?'प्रत्येक दिवसासाठी ड्रोन वेगळे निवडा':'Select drones separately for each day';
    function renderDroneDays(){
     dayRows.replaceChildren();
     droneDayCounts.forEach((count,index)=>{
      const day=document.createElement('div');day.className='npd-build-drone-day';
      const dayName=document.createElement('strong');dayName.textContent=(hi?'दिन ':mr?'दिवस ':'DAY ')+(index+1);
      const controls=document.createElement('div');controls.className='npd-build-qty npd-build-drone-day-controls';
      const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.disabled=count<=1;minus.setAttribute('aria-label','Decrease drones for day '+(index+1));
      const value=document.createElement('output');value.value=value.textContent=String(count);value.setAttribute('aria-label','Drones for day '+(index+1));
      const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.disabled=count>=3;plus.setAttribute('aria-label','Increase drones for day '+(index+1));
      const remove=document.createElement('button');remove.type='button';remove.className='npd-build-drone-remove-day';remove.textContent='×';remove.setAttribute('aria-label','Remove day '+(index+1));
      minus.addEventListener('click',()=>{droneDayCounts[index]=Math.max(1,droneDayCounts[index]-1);renderDroneDays();renderSummary();});
      plus.addEventListener('click',()=>{droneDayCounts[index]=Math.min(3,droneDayCounts[index]+1);renderDroneDays();renderSummary();});
      remove.addEventListener('click',()=>{droneDayCounts.splice(index,1);quantities.drone=droneDayCounts.length;renderDroneDays();renderSummary();});
      controls.append(minus,value,plus,remove);day.append(dayName,controls);dayRows.append(day);
     });
     quantities.drone=droneDayCounts.length;
     addDay.disabled=droneDayCounts.length>=25;
    }
    addDay.addEventListener('click',()=>{if(droneDayCounts.length<25){droneDayCounts.push(1);renderDroneDays();renderSummary();}});
    droneDaysWrap.append(dayRows,addDay,hint);
   }
   const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.setAttribute('aria-label','Decrease '+name);minus.disabled=true;
   const output=document.createElement('output');output.value='0';output.textContent='0';output.setAttribute('aria-label',name+' quantity');
   const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.setAttribute('aria-label','Increase '+name);
   const update=()=>{output.value=output.textContent=String(quantities[id]);minus.disabled=quantities[id]===0;syncDependentChoices();renderSummary();};
   plus.addEventListener('click',()=>{quantities[id]++;update();});
   minus.addEventListener('click',()=>{quantities[id]=Math.max(0,quantities[id]-1);update();});
   const unitLabel=document.createElement('span');unitLabel.className='npd-build-unit';unitLabel.textContent=unit==='day'?t.unitDay.toUpperCase():unit==='event'?t.unitEvent.toUpperCase():t.unitReel.toUpperCase();controls.append(minus,output,plus,unitLabel);if(ledDaysWrap)row.append(label,ledDaysWrap);else if(droneDaysWrap)row.append(label,droneDaysWrap);else row.append(label,controls);section.append(row);
  });
  dialog.append(section);
 });
 const editSection=document.createElement('section');editSection.className='npd-build-section npd-build-editing';
 const editTitle=document.createElement('h3');editTitle.textContent=t.editing;editSection.append(editTitle);
 const editChoices=document.createElement('div');editChoices.className='npd-build-edit-choices';
 const switchWrap=document.createElement('label');switchWrap.className='npd-build-switch-wrap';
 const switchText=document.createElement('span');switchText.className='npd-build-switch-state';switchText.textContent=t.no;
 const switchInput=document.createElement('input');switchInput.type='checkbox';switchInput.className='npd-build-switch-input';switchInput.setAttribute('role','switch');switchInput.setAttribute('aria-label',t.editing);switchInput.checked=false;
 const switchTrack=document.createElement('span');switchTrack.className='npd-build-switch-track';switchTrack.setAttribute('aria-hidden','true');
 switchWrap.append(switchText,switchInput,switchTrack);editChoices.append(switchWrap);
 const editingHint=document.createElement('p');editingHint.className='npd-build-dependency-hint';editingHint.hidden=true;editingHint.textContent=hi?'वीडियो एडिटिंग चालू करने के लिए पहले Videography — Standard या Professional चुनें।':mr?'व्हिडिओ एडिटिंग सुरू करण्यासाठी आधी Videography — Standard किंवा Professional निवडा.':'Please select Videography — Standard or Professional first to enable Video Editing.';editSection.append(editingHint);
 const tiers=document.createElement('div');tiers.className='npd-build-edit-tiers npd-build-quality-tiers';tiers.hidden=true;
 const qualityButtons=[['standard',t.standard],['premium',t.premium]].map(([value,label])=>{const b=document.createElement('button');b.type='button';b.className='npd-build-tier npd-build-quality-tier';b.textContent=label;b.dataset.tier=value;b.setAttribute('aria-pressed',String(value===editingQuality));b.addEventListener('click',()=>{editingQuality=value;qualityButtons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tier===editingQuality)));renderSummary();});return b;});
 qualityButtons.forEach(b=>tiers.append(b));
 const pendriveWrap=document.createElement('div');pendriveWrap.className='npd-build-pendrive-options';
 const pendriveLabel=document.createElement('span');pendriveLabel.className='npd-build-pendrive-label';pendriveLabel.textContent='Pendrive';
 const pendriveButtons=[['withPendrive',t.withPendrive],['withoutPendrive',t.withoutPendrive]].map(([value,label])=>{const b=document.createElement('button');b.type='button';b.className='npd-build-tier npd-build-pendrive-tier';b.textContent=label;b.dataset.tier=value;b.setAttribute('aria-pressed',String(value===pendrive));b.addEventListener('click',()=>{pendrive=value;pendriveButtons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tier===pendrive)));renderSummary();});return b;});
 pendriveButtons.forEach(b=>pendriveWrap.append(b));tiers.append(pendriveWrap);
 function setEditing(enabled){if(enabled&&!hasVideography()){editingHint.hidden=false;switchInput.checked=false;return;}editingHint.hidden=true;editing=enabled?'yes':'no';switchInput.checked=enabled;switchText.textContent=enabled?t.yes:t.no;switchWrap.classList.toggle('is-on',enabled);tiers.hidden=!enabled;renderSummary();}
 switchInput.addEventListener('change',()=>setEditing(switchInput.checked));
 editSection.append(editChoices,tiers);dialog.append(editSection);
 /* Album has its own ON/OFF switch, quantity and Standard/Premium tier. */
 let albumEnabled=false,albumTier='standard';
 const albumSection=document.createElement('section');albumSection.className='npd-build-section npd-build-editing';
 const albumTitle=document.createElement('h3');albumTitle.textContent=t.album;albumSection.append(albumTitle);
 const albumControls=document.createElement('div');albumControls.className='npd-build-edit-choices';
 const albumSwitch=document.createElement('label');albumSwitch.className='npd-build-switch-wrap';
 const albumState=document.createElement('span');albumState.className='npd-build-switch-state';albumState.textContent=t.no;
 const albumInput=document.createElement('input');albumInput.type='checkbox';albumInput.className='npd-build-switch-input';albumInput.setAttribute('role','switch');albumInput.setAttribute('aria-label',t.album);
 const albumTrack=document.createElement('span');albumTrack.className='npd-build-switch-track';albumTrack.setAttribute('aria-hidden','true');albumSwitch.append(albumState,albumInput,albumTrack);albumControls.append(albumSwitch);
 const albumHint=document.createElement('p');albumHint.className='npd-build-dependency-hint';albumHint.hidden=true;albumHint.textContent=hi?'एल्बम चालू करने के लिए पहले Photography या Candid Photography में Standard या Professional चुनें।':mr?'अल्बम सुरू करण्यासाठी आधी Photography किंवा Candid Photography मधील Standard किंवा Professional निवडा.':'Please select Photography or Candid Photography — Standard or Professional first to enable the Album.';albumSection.append(albumHint);
 
 const albumTiers=document.createElement('div');albumTiers.className='npd-build-edit-tiers';albumTiers.hidden=true;
 const albumTierButtons=[['standard',t.standard],['premium',t.premium]].map(([value,label])=>{const b=document.createElement('button');b.type='button';b.className='npd-build-tier';b.textContent=label;b.dataset.tier=value;b.setAttribute('aria-pressed',String(value===albumTier));b.addEventListener('click',()=>{albumTier=value;albumTierButtons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tier===albumTier)));renderSummary();});return b;});
 albumTierButtons.forEach(b=>albumTiers.append(b));
 function updateAlbum(){albumState.textContent=albumEnabled?t.yes:t.no;albumSwitch.classList.toggle('is-on',albumEnabled);albumTiers.hidden=!albumEnabled;renderSummary();}
 albumInput.addEventListener('change',()=>{if(albumInput.checked&&!hasPhotography()){albumInput.checked=false;albumHint.hidden=false;return;}albumHint.hidden=true;albumEnabled=albumInput.checked;updateAlbum();});
 function hasVideography(){return (quantities.videoStd||0)>0||(quantities.videoPro||0)>0;}
 function hasPhotography(){return (quantities.photoStd||0)>0||(quantities.photoPro||0)>0||(quantities.candidStd||0)>0||(quantities.candidPro||0)>0;}
 function syncDependentChoices(){if(editing==='yes'&&!hasVideography()){editing='no';switchInput.checked=false;switchText.textContent=t.no;switchWrap.classList.remove('is-on');tiers.hidden=true;editingHint.hidden=false;}else if(hasVideography()&&editing!=='yes'){editingHint.hidden=true;}if(albumEnabled&&!hasPhotography()){albumEnabled=false;albumInput.checked=false;albumState.textContent=t.no;albumSwitch.classList.remove('is-on');albumTiers.hidden=true;albumHint.hidden=false;}else if(hasPhotography()&&!albumEnabled){albumHint.hidden=true;}}
 const albumNote=document.createElement('p');albumNote.className='npd-build-album-note';albumNote.textContent='30 Sheets · 300 Photos';albumSection.append(albumControls,albumTiers,albumNote);dialog.append(albumSection);
 const summary=document.createElement('section');summary.className='npd-build-summary';const summaryTitle=document.createElement('h3');summaryTitle.textContent=t.selected;const summaryList=document.createElement('div');summaryList.className='npd-build-summary-list';summary.append(summaryTitle,summaryList);dialog.append(summary);
 const quote=document.createElement('section');quote.className='npd-build-quote';quote.hidden=true;dialog.append(quote);
 const footer=document.createElement('div');footer.className='npd-build-footer';const selectionHint=document.createElement('p');selectionHint.className='npd-build-selection-hint';selectionHint.textContent=hi?'पहले कम से कम एक सेवा चुनें, फिर अपना फाइनल पैकेज देखें।':mr?'कृपया आधी किमान एक सेवा निवडा, त्यानंतर तुमचे अंतिम पॅकेज पाहा.':'Please select at least one service first to view your final package.';const finalButton=document.createElement('button');finalButton.type='button';finalButton.className='npd-build-final';finalButton.disabled=true;finalButton.textContent=hi?'अपना फाइनल पैकेज और कीमत देखें':mr?'माझे अंतिम पॅकेज आणि किंमत पहा':'VIEW MY FINAL PACKAGE & PRICE';footer.append(selectionHint,finalButton);dialog.append(footer);
 function playPackageCelebration(){
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   dialog.querySelector('.npd-build-celebration')?.remove();
   const overlay=document.createElement('div');overlay.className='npd-build-celebration';overlay.setAttribute('aria-hidden','true');
   // Balanced upper-screen composition: four staggered bursts, then four lower-offset bursts.
   const positions=[['16%','22%',0],['39%','15%',0],['64%','23%',0],['84%','17%',0],['23%','38%',2400],['48%','31%',2400],['73%','39%',2400],['87%','29%',2400]];
   positions.forEach(([left,top,delay])=>{
    const burst=document.createElement('span');burst.className='npd-build-firework';burst.style.left=left;burst.style.top=top;burst.style.setProperty('--burst-delay',delay+'ms');
    for(let i=0;i<16;i++){const spark=document.createElement('i');spark.style.setProperty('--angle',(i*22.5)+'deg');spark.style.setProperty('--distance',(48+(i%3)*12)+'px');burst.append(spark);}
    overlay.append(burst);
   });
   for(let i=0;i<36;i++){const piece=document.createElement('i');piece.className='npd-build-confetti';piece.style.left=((i*37)%100)+'%';piece.style.setProperty('--fall-delay',(i%8)*50+'ms');piece.style.setProperty('--fall-duration','4500ms');piece.style.setProperty('--fall-rotate',(180+(i%4)*180)+'deg');overlay.append(piece);}
   dialog.append(overlay);
   window.setTimeout(()=>overlay.remove(),5000);
  }
  function closeQuote(){quote.hidden=true;summary.hidden=false;finalButton.hidden=false;}
  function scrollToQuote(){requestAnimationFrame(()=>{quote.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});});}
 function renderSummary(){
  if(!quote.hidden)closeQuote();
  const selected=[];
  groups.forEach(g=>g.items.forEach(([id,name,unit])=>{if(quantities[id]){let detail=name+' — '+quantities[id]+' '+(unit==='day'?t.unitDay:unit==='event'?t.unitEvent:t.unitReel);if(id==='cinematic')detail+=' — '+(cinematicMode==='edited'?t.edited:t.nonEdited);if(id==='led')detail=ledCustom?'LED Screen — Custom size (final dimensions and rate to be confirmed with studio)':'LED Screen — 8 × 12 ft — '+ledDayCounts.map((count,index)=>'Day '+(index+1)+': '+count+' screen'+(count>1?'s':'')).join(' · ');if(id==='drone')detail+=' — '+droneDayCounts.map((count,index)=>'Day '+(index+1)+': '+count+' drone'+(count>1?'s':'')).join(' · ');selected.push(detail);}}));
  if(editing==='yes')selected.push(t.editing+' — '+(editingQuality==='standard'?t.standard:t.professional)+' · '+(pendrive==='withPendrive'?t.withPendrive:t.withoutPendrive));
  if(albumEnabled)selected.push(t.album+' — '+(albumTier==='standard'?t.standard:t.premium));
  summaryList.replaceChildren();
  finalButton.disabled=selected.length===0;
  selectionHint.hidden=selected.length>0;
  if(!selected.length){const empty=document.createElement('p');empty.textContent=t.none;summaryList.append(empty);return;}
  selected.forEach(value=>{const item=document.createElement('div');item.className='npd-build-summary-item';item.textContent=value;summaryList.append(item);});
 }
 finalButton.addEventListener('click',()=>{
  const lines=[];let total=0,customLed=false;
  if((quantities.drone||0)>0&&!droneDayCounts.length)return;
   if((quantities.led||0)>0&&!ledCustom&&!ledDayCounts.length)return;
  groups.forEach(g=>g.items.forEach(([id,name,unit])=>{
   const qty=quantities[id]||0;if(!qty)return;
   const rateKey=id==='cinematic'?(cinematicMode==='edited'?'cinematicEdited':'cinematicNonEdited'):id;const droneDayRates=[0,10000,18000,27000];const amount=id==='drone'?droneDayCounts.reduce((sum,count)=>sum+droneDayRates[count],0):id==='led'?(ledCustom?0:ledDayCounts.reduce((sum,count)=>sum+count*rates.led,0)):rates[rateKey]*qty;total+=amount;if(id==='led'&&ledCustom)customLed=true;
   const label=id==='drone'?'Drone Coverage — '+droneDayCounts.map((count,index)=>'Day '+(index+1)+': '+count+' drone'+(count>1?'s':'')).join(', '):id==='led'?(ledCustom?'LED Screen — Custom size (rate to be confirmed)':'LED Screen — 8 × 12 ft — '+ledDayCounts.map((count,index)=>'Day '+(index+1)+': '+count+' screen'+(count>1?'s':'')).join(', ')):id==='cinematic'?'Cinematic Wedding Film — '+(cinematicMode==='edited'?t.edited:t.nonEdited):name;
   lines.push({label:(id==='drone'||id==='led')?label:label+' × '+qty+' '+(unit==='day'?t.unitDay:unit==='event'?t.unitEvent:t.unitReel),amount});
  }));
  if(editing==='yes'){const base=rates[editingQuality==='standard'?'editingStandard':'editingPremium'];const extra=pendrive==='withPendrive'?rates.pendriveExtra:0;const amount=base+extra;total+=amount;lines.push({label:t.editing+' — '+(editingQuality==='standard'?t.standard:t.premium)+' · '+(pendrive==='withPendrive'?t.withPendrive:t.withoutPendrive)+' × 1 '+t.unitEvent,amount});}
  if(albumEnabled){const amount=rates[albumTier==='standard'?'albumStandard':'albumPremium'];total+=amount;lines.push({label:t.album+' — '+(albumTier==='standard'?t.standard:t.premium)+' × 1 '+t.unitEvent,amount});}
  if(!lines.length)return;
  const quoteHead=document.createElement('div');quoteHead.className='npd-build-quote-head';
  const heading=document.createElement('h3');heading.textContent=hi?'आपका पैकेज':mr?'तुमचे पॅकेज':'YOUR PACKAGE';
  const quoteClose=document.createElement('button');quoteClose.type='button';quoteClose.className='npd-build-quote-close';quoteClose.textContent='×';quoteClose.setAttribute('aria-label',t.close);quoteClose.addEventListener('click',closeQuote);quoteHead.append(heading,quoteClose);
  const list=document.createElement('div');list.className='npd-build-quote-list';
  lines.forEach(line=>{const row=document.createElement('div');row.className='npd-build-quote-line';const name=document.createElement('span');name.textContent=line.label;row.append(name);list.append(row);});
  const highValueDiscount=total>130000;
  const offerEligible=(total>0&&total<=100000)||highValueDiscount;
  let regularPrice=total;
  let offerPrice=total;
  if(highValueDiscount){
   regularPrice=Math.round(total/0.8);
  }else if(total>0&&total<=50000){
   regularPrice=total+4000;
   offerPrice=Math.max(0,total-1);
  }else if(total<=70000&&total>50000){
   offerPrice=Math.max(0,total-7000);
  }else if(total<=100000&&total>70000){
   offerPrice=Math.max(0,total-8000);
  }
  const totalRow=document.createElement('div');totalRow.className='npd-build-quote-total npd-build-price-card';
  const priceIntro=document.createElement('div');priceIntro.className='npd-build-price-intro';
  const congrats=document.createElement('span');congrats.className='npd-build-congrats';congrats.textContent=hi?'बधाई हो!':mr?'अभिनंदन!':'CONGRATULATIONS!';
  const priceTitle=document.createElement('span');priceTitle.className='npd-build-price-title';priceTitle.textContent=highValueDiscount?(hi?'आपके लिए खास 20% स्टूडियो डिस्काउंट':mr?'तुमच्यासाठी खास 20% स्टुडिओ सवलत':'EXCLUSIVE 20% STUDIO DISCOUNT'):(hi?'आपके पैकेज के लिए स्टूडियो ऑफर':mr?'तुमच्या पॅकेजसाठी स्टुडिओ ऑफर':'YOUR EXCLUSIVE STUDIO OFFER');
  if(highValueDiscount){const badge=document.createElement('span');badge.className='npd-build-discount-badge';badge.textContent=hi?'20% की खास छूट':mr?'20% खास सवलत':'20% OFF';priceIntro.append(badge);}
  priceIntro.append(congrats,priceTitle);
  const regularWrap=document.createElement('div');regularWrap.className='npd-build-regular-wrap';
  const regularLabel=document.createElement('span');regularLabel.textContent=hi?'नियमित कीमत':mr?'नियमित किंमत':'REGULAR PRICE';
  const regularValue=document.createElement('del');regularValue.className='npd-build-regular-price';regularValue.textContent='₹'+regularPrice.toLocaleString('en-IN');
  regularWrap.append(regularLabel,regularValue);
  const offerLabel=document.createElement('span');offerLabel.className='npd-build-offer-label';offerLabel.textContent=hi?'आपकी खास कीमत':mr?'तुमची खास किंमत':'YOUR SPECIAL PRICE';
  const offerValue=document.createElement('strong');offerValue.className='npd-build-offer-price';offerValue.textContent='₹'+offerPrice.toLocaleString('en-IN');
  const offerMessage=document.createElement('p');offerMessage.className='npd-build-offer-message';offerMessage.textContent=highValueDiscount?(hi?'आपने स्टूडियो की बेहतरीन सेवाएँ चुनी हैं। इसलिए आपको नियमित कीमत पर सीधे 20% की छूट दी जा रही है।':mr?'तुम्ही स्टुडिओच्या सर्वोत्तम सेवा निवडल्या आहेत. त्यामुळे नियमित किमतीवर तुम्हाला थेट 20% सवलत दिली जात आहे.':'You have chosen our best studio services, so we are giving you a 20% discount on the regular price.'):(hi?'बधाई हो! New Pratibha Digital Studio की ओर से आपके चुने हुए पैकेज पर एक खास स्टूडियो ऑफर।':mr?'अभिनंदन! New Pratibha Digital Studio कडून तुमच्या निवडलेल्या पॅकेजवर खास स्टुडिओ ऑफर.':'Congratulations! New Pratibha Digital Studio has unlocked a special studio offer on your selected package.');
  if(!offerEligible){regularWrap.hidden=true;offerLabel.textContent=hi?'फाइनल पैकेज कीमत':mr?'अंतिम पॅकेज किंमत':'FINAL PACKAGE PRICE';offerMessage.textContent=hi?'आपके चुने हुए पैकेज की कुल कीमत।':mr?'तुमच्या निवडलेल्या पॅकेजची एकूण किंमत.':'The total price for your selected package.';}
  totalRow.append(priceIntro,regularWrap,offerLabel,offerValue,offerMessage);
  const offerLayout=document.createElement('div');offerLayout.className='npd-build-offer-layout';
  const contactCard=document.createElement('aside');contactCard.className='npd-build-contact-card';
  const contactEyebrow=document.createElement('span');contactEyebrow.className='npd-build-contact-eyebrow';
  contactEyebrow.textContent=hi?'रुकिए! कीमत ज़्यादा लग रही है?':mr?'थांबा! किंमत जास्त वाटतेय?':'WAIT! PRICE TOO HIGH?';
  const contactTitle=document.createElement('h4');
  contactTitle.textContent=hi?'आपका बजट कितना है?':mr?'तुमचे बजेट किती आहे?':'YOUR BUDGET?';
  const contactCopy=document.createElement('p');
  contactCopy.textContent=hi?'आपको ये सभी सेवाएँ लेना ज़रूरी नहीं है। अपना बजट बताइए। हम कुछ सेवाएँ कम या बदलकर आपके लिए दूसरा पैकेज देखेंगे।':mr?'तुम्ही निवडलेल्या सर्व सेवा घेणे गरजेचे नाही. तुमचे बजेट सांगा. काही सेवा कमी किंवा बदलून तुमच्यासाठी दुसरे पॅकेज पाहू.':'You do not have to take every selected service. Tell us your budget. We can adjust your selected services to better fit your budget.';
  const contactHint=document.createElement('span');contactHint.className='npd-build-contact-hint';
  contactHint.textContent=hi?'जाने से पहले हमसे बात कर लें — आपके बजट में क्या हो सकता है, हम बता देंगे।':mr?'जाण्यापूर्वी आमच्याशी बोला — तुमच्या बजेटमध्ये काय शक्य आहे ते आम्ही सांगू.':'Talk to us before you leave. We’ll explain what may be possible within your budget.';
  const contactActions=document.createElement('div');contactActions.className='npd-build-contact-actions';
  const messageText=[hi?'नमस्ते, मैंने वेबसाइट पर ये सेवाएँ चुनी हैं:':mr?'नमस्कार, मी वेबसाइटवर या सेवा निवडल्या आहेत:':'Hello, I selected these services on your website:',...lines.map(line=>line.label),'',hi?'वेबसाइट पर दिखाई गई कीमत: ₹'+offerPrice.toLocaleString('en-IN'):mr?'वेबसाइटवर दाखवलेली किंमत: ₹'+offerPrice.toLocaleString('en-IN'):'Displayed package estimate: ₹'+offerPrice.toLocaleString('en-IN'),hi?'मेरा बजट अलग है। क्या सेवाओं में बदलाव करके मेरे बजट के अनुसार कोई विकल्प संभव है? कृपया बताइए।':mr?'माझे बजेट वेगळे आहे. सेवांमध्ये बदल करून माझ्या बजेटनुसार पर्याय शक्य आहे का? कृपया कळवा.':'My budget is different. Could you please check whether adjusting the services can make a suitable option possible?'].join('\n');
  function addContactChooser(kind,titleText,numbers){
   const group=document.createElement('div');group.className='npd-build-contact-choice';
   const trigger=document.createElement('button');trigger.type='button';trigger.className='npd-build-contact-trigger '+(kind==='call'?'npd-build-contact-call':'npd-build-contact-whatsapp');trigger.textContent=titleText;trigger.setAttribute('aria-expanded','false');
   const options=document.createElement('div');options.className='npd-build-contact-numbers';options.hidden=true;
   numbers.forEach(([number,digits])=>{const link=document.createElement('a');link.href=kind==='call'?'tel:+'+digits:'https://wa.me/'+digits+'?text='+encodeURIComponent(messageText);link.textContent=number;if(kind==='message'){link.target='_blank';link.rel='noopener noreferrer';}options.append(link);});
   trigger.addEventListener('click',()=>{const opening=options.hidden;contactActions.querySelectorAll('.npd-build-contact-numbers').forEach(panel=>{panel.hidden=true;});contactActions.querySelectorAll('.npd-build-contact-trigger').forEach(button=>button.setAttribute('aria-expanded','false'));options.hidden=!opening;trigger.setAttribute('aria-expanded',String(opening));});
   group.append(trigger,options);contactActions.append(group);
  }
  addContactChooser('call',hi?'कॉल करें':mr?'कॉल करा':'CALL US',[['+91 98345 32026','919834532026'],['+91 95183 38106','919518338106']]);
  addContactChooser('message',hi?'WhatsApp पर बात करें':mr?'WhatsApp वर बोला':'WHATSAPP US',[['+91 98345 32026','919834532026'],['+91 95183 38106','919518338106']]);
  contactCard.append(contactEyebrow,contactTitle,contactCopy,contactHint,contactActions);
  offerLayout.append(totalRow,contactCard);
  quote.replaceChildren(quoteHead,list,offerLayout);
  if(customLed){const note=document.createElement('p');note.className='npd-build-quote-note';note.textContent=hi?'कृपया ध्यान दें: कस्टम साइज़ LED स्क्रीन की कीमत ऊपर दिए गए कुल में शामिल नहीं है। साइज़ तय होने के बाद स्टूडियो अलग कीमत बताएगा। अतिरिक्त राशि आपके पैकेज में जोड़ दी जाएगी।':mr?'कृपया लक्षात घ्या: कस्टम साइज LED स्क्रीनची किंमत वरील एकूण रकमेत समाविष्ट नाही. साइज निश्चित झाल्यानंतर स्टुडिओ स्वतंत्र दर कळवेल. अतिरिक्त रक्कम तुमच्या पॅकेजमध्ये जोडली जाईल.':'Please note: The price of the custom-size LED screen is not included in the above total. The studio will confirm its separate price after finalising the dimensions. The additional amount will be added to your package.';quote.append(note);}

  const enquiryButton=document.createElement('button');enquiryButton.type='button';enquiryButton.className='pkg-btn npd-build-enquire';enquiryButton.textContent=hi?'इस पैकेज के बारे में पूछें':mr?'या पॅकेजबद्दल चौकशी करा':'Enquire About This Package';
  enquiryButton.addEventListener('click',()=>{
   const message=[hi?'नमस्ते, मुझे अपना कस्टम पैकेज बुक करने के बारे में जानकारी चाहिए।':mr?'नमस्कार, मला माझे कस्टम पॅकेज बुक करण्याबद्दल माहिती हवी आहे.':'Hello, I would like to enquire about booking my custom package.','',...lines.map(line=>line.label),'',highValueDiscount?'Regular Price: ₹'+regularPrice.toLocaleString('en-IN')+' | Discount: 20%':'','Final Package Price: ₹'+offerPrice.toLocaleString('en-IN'),customLed?'Custom LED screen: final dimensions and additional rate to be confirmed with the studio.':'','Please share availability, booking process and next steps.'].filter(Boolean).join('\n');
   root.dispatchEvent(new CustomEvent('npd:open-package-enquiry',{bubbles:true,detail:{message,title:hi?'अपने पैकेज के बारे में पूछताछ':mr?'तुमच्या पॅकेजबद्दल चौकशी':'Custom Package Enquiry'}}));
  });
  quote.append(enquiryButton);
  summary.hidden=true;finalButton.hidden=true;quote.hidden=false;
  scrollToQuote();
  playPackageCelebration();
 });
 updateAlbum();
 setEditing(false);
 document.body.append(dialog);dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.showModal();
}
root.addEventListener('click',e=>{if(e.target.closest('[data-build-package]'))openBuilder();});
if(window.location.hash==='#build-your-own-package'){
 const openFromHash=()=>{const trigger=root.querySelector('[data-build-package]');if(trigger)trigger.click();};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',openFromHash,{once:true});
 else requestAnimationFrame(openFromHash);
}
})();