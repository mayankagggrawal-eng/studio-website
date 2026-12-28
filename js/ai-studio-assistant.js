/* NPD AI Studio Assistant: multilingual chat and browser speech input */
(()=>{"use strict";if(window.__npdAiAssistantLoaded)return;window.__npdAiAssistantLoaded=true;
const lang=(location.pathname.match(/(?:^|\/)(en|hi|mr)(?:\/|$)/)||[])[1]||"en";
const words={
en:{launch:"Ask Studio AI",eyebrow:"AGRAWAL STUDIO  ·  AI CONCIERGE",title:"Studio Assistant",sub:"Your personal photography guide",welcome:"Hello! Welcome to Agrawal Studio. I\u2019m here to assist you with our photography services, packages, events, and any other information you may need. Feel free to ask me anything. How can I help you today?",closing:"If you have any other questions, feel free to ask. We\u2019re always happy to assist you. Thank you for your valuable time, and have a wonderful day!",placeholder:"Type your question…",send:"Send",listen:"Listen",voice:"Speak your question",close:"Close assistant",busy:"Thinking…",failed:"I couldn't connect right now. Please try again or contact us on WhatsApp.",quick:["Book a shoot","Compare packages","Build my own package"],disclaimer:"AI answers use studio information. Final availability and quotation are confirmed by our team.",unsupported:"Voice input is unavailable. Please type your question.",recording:"Recording… Tap the mic again to stop.",transcribing:"Converting your voice to text…",permission:"Allow microphone access to use voice input.",voiceFailed:"Could not process the recording. Check microphone permission and try again."},
hi:{launch:"Studio AI से पूछें",eyebrow:"AGRAWAL STUDIO  ·  AI सहायक",title:"Studio Assistant",sub:"फोटोग्राफी से जुड़ी हर जानकारी",welcome:"नमस्कार! आपका Agrawal Studio में हार्दिक स्वागत है। मैं आपकी सहायता के लिए यहाँ हूँ। आप हमारी फोटोग्राफी सेवाओं, पैकेज, इवेंट्स या स्टूडियो से जुड़ी किसी भी जानकारी के बारे में मुझसे पूछ सकती हूँ। आपके मन में जो भी सवाल हो, बेझिझक पूछिए। मैं आपकी मदद करने की पूरी कोशिश करूँगी।",closing:"यदि आप कुछ और जानना चाहें, तो बेझिझक पूछ सकती हैं। मैं आपकी सहायता के लिए हमेशा तत्पर रहूँगी। अपना कीमती समय देने के लिए आपका धन्यवाद। आपका दिन शुभ हो!",placeholder:"अपना सवाल लिखें…",send:"भेजें",listen:"सुनें",voice:"बोलकर सवाल पूछें",close:"असिस्टेंट बंद करें",busy:"जवाब तैयार हो रहा है…",failed:"अभी कनेक्शन नहीं हो पाया। दोबारा कोशिश करें या WhatsApp पर संपर्क करें।",quick:["शूट बुक करना है","पैकेज की तुलना करें","अपना पैकेज बनाएं"],disclaimer:"AI जवाब स्टूडियो की जानकारी पर आधारित हैं। तारीख और अंतिम कोटेशन टीम कन्फर्म करेगी।",unsupported:"इस ब्राउज़र में voice input उपलब्ध नहीं है। कृपया सवाल टाइप करें।",recording:"रिकॉर्डिंग चालू है… रोकने के लिए माइक फिर दबाएँ।",transcribing:"आवाज़ को टेक्स्ट में बदला जा रहा है…",permission:"Voice input के लिए microphone की अनुमति दें।",voiceFailed:"आवाज़ रिकॉर्ड नहीं हो पाई। Microphone permission जाँचकर दोबारा कोशिश करें।"},
mr:{launch:"Studio AI ला विचारा",eyebrow:"AGRAWAL STUDIO  ·  AI सहाय्यक",title:"Studio Assistant",sub:"फोटोग्राफीविषयी संपूर्ण माहिती",welcome:"नमस्कार! Agrawal Studio मध्ये आपले मनःपूर्वक स्वागत आहे. आमच्या फोटोग्राफी सेवा, पॅकेजेस, विविध कार्यक्रम किंवा स्टुडिओशी संबंधित कोणतीही माहिती हवी असल्यास आपण मला विचारू शकता. आपल्या मनात असलेला कोणताही प्रश्न निःसंकोचपणे विचारा. मी आपली मदत करण्याचा नक्कीच प्रयत्न करेन.",closing:"आपल्याला आणखी काही माहिती हवी असल्यास नक्की विचारा. आपली मदत करण्यासाठी मी नेहमी तत्पर असेन. आपला मौल्यवान वेळ दिल्याबद्दल मनःपूर्वक धन्यवाद. आपला दिवस शुभ जावो!",placeholder:"तुमचा प्रश्न लिहा…",send:"पाठवा",listen:"ऐका",voice:"बोलून प्रश्न विचारा",close:"असिस्टंट बंद करा",busy:"उत्तर तयार होत आहे…",failed:"सध्या कनेक्शन होत नाही. पुन्हा प्रयत्न करा किंवा WhatsApp वर संपर्क करा.",quick:["शूट बुक करायचा आहे","पॅकेजची तुलना करा","स्वतःचे पॅकेज बनवा"],disclaimer:"AI उत्तरे स्टुडिओच्या उपलब्ध माहितीवर आधारित आहेत. तारीख व अंतिम कोटेशन टीम निश्चित करेल.",unsupported:"या ब्राउझरमध्ये voice input उपलब्ध नाही. कृपया प्रश्न टाइप करा.",recording:"रेकॉर्डिंग सुरू आहे… थांबवण्यासाठी माइक पुन्हा दाबा.",transcribing:"आवाजाचे टेक्स्टमध्ये रूपांतर सुरू आहे…",permission:"Voice input साठी microphone ची परवानगी द्या.",voiceFailed:"रेकॉर्डिंग प्रक्रिया पूर्ण झाली नाही. Microphone permission तपासून पुन्हा प्रयत्न करा."}
}[lang];
const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const launch=make("button","npd-ai-launcher");launch.type="button";launch.setAttribute("aria-expanded","false");const mark=make("span","npd-ai-launcher-mark","✦");mark.setAttribute("aria-hidden","true");launch.append(mark,make("span","",words.launch));
const panel=make("section","npd-ai-panel");panel.hidden=true;panel.setAttribute("role","dialog");panel.setAttribute("aria-label",words.title);
const head=make("div","npd-ai-head"),brand=make("div","npd-ai-brand"),brandMark=make("span","npd-ai-brand-mark","✦"),brandCopy=make("div","npd-ai-brand-copy");brandMark.setAttribute("aria-hidden","true");brandCopy.append(make("small","npd-ai-brand-eyebrow",words.eyebrow),make("strong","",words.title),make("span","npd-ai-brand-sub",words.sub));brand.append(brandMark,brandCopy);const close=make("button","npd-ai-close","×");close.type="button";close.setAttribute("aria-label",words.close);head.append(brand,close);
const messages=make("div","npd-ai-messages");messages.setAttribute("aria-live","polite");const quick=make("div","npd-ai-quick");
const form=make("form","npd-ai-compose"),input=make("textarea","npd-ai-input");input.rows=1;input.maxLength=1400;input.placeholder=words.placeholder;input.setAttribute("aria-label",words.placeholder);
const mic=make("button","npd-ai-action npd-ai-mic"),sendButton=make("button","npd-ai-action","➤");mic.type="button";mic.setAttribute("aria-label",words.voice);mic.setAttribute("title",words.voice);mic.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="9" y="2.5" width="6" height="12" rx="3"></rect><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M8.5 21.5h7"></path></svg>';sendButton.type="submit";sendButton.setAttribute("aria-label",words.send);form.append(input,mic,sendButton);
const status=make("div","npd-ai-status"),disclaimer=make("div","npd-ai-disclaimer",words.disclaimer);panel.append(head,messages,quick,status,form,disclaimer);document.body.append(launch,panel);
const history=[];
const voiceLabels={en:{listen:"Listen",pause:"Pause",resume:"Resume",stop:"Stop"},hi:{listen:"सुनें",pause:"रोकें",resume:"फिर सुनें",stop:"बंद करें"},mr:{listen:"ऐका",pause:"थांबवा",resume:"पुन्हा ऐका",stop:"बंद करा"}};
let activeSpeakButton=null,activeUtterance=null;
function detectSpeechLocale(text){
 const s=String(text||"").toLowerCase(),has=re=>re.test(s);
 if(has(/[\u0900-\u097f]/))return has(/(आहे|आहेत|आणि|मला|तुम्हाला|पॅकेज|स्टुडिओ|किंमत|मिळेल|तुमचे|काय|कुठे|कधी|धन्यवाद)/)?"mr-IN":"hi-IN";
 const scripts=[
  [/[\u0980-\u09ff]/,"bn-IN"],[/[\u0a00-\u0a7f]/,"pa-IN"],[/[\u0a80-\u0aff]/,"gu-IN"],
  [/[\u0b00-\u0b7f]/,"or-IN"],[/[\u0b80-\u0bff]/,"ta-IN"],[/[\u0c00-\u0c7f]/,"te-IN"],
  [/[\u0c80-\u0cff]/,"kn-IN"],[/[\u0d00-\u0d7f]/,"ml-IN"],[/[\u0600-\u06ff]/,"ar-SA"],
  [/[\u0400-\u04ff]/,"ru-RU"],[/[\u3040-\u30ff]/,"ja-JP"],[/[\uac00-\ud7af]/,"ko-KR"],[/[\u4e00-\u9fff]/,"zh-CN"]
 ];
 for(const [pattern,locale] of scripts)if(has(pattern))return locale;
 if(has(/\b(kasa|kashi|ahe|aahe|tumhala|mala|majha|maza|majhi|pahije|sanga|kiti|karaycha|karaychi|milel|hoil|nahi)\b/))return "mr-IN";
 if(has(/\b(kya|kaise|hai|hain|mujhe|aap|aapko|chahiye|batao|bataiye|karungi|karunga|nahi|haan|theek|shukriya|dhanyavaad)\b/))return "hi-IN";
 const latin=[
  [/\b(hola|gracias|por favor|usted|ustedes|que|como|donde|quiero|necesito|precio)\b/,"es-ES"],
  [/\b(bonjour|merci|s'il vous plait|vous|nous|avec|pour|prix|comment)\b/,"fr-FR"],
  [/\b(hallo|danke|bitte|ich|nicht|und|ist|wie|wo|preis)\b/,"de-DE"],
  [/\b(ciao|grazie|per favore|sono|come|dove|prezzo)\b/,"it-IT"],
  [/\b(olá|obrigado|obrigada|por favor|você|preço|como)\b/,"pt-PT"],
  [/\b(merhaba|teşekkür|lütfen|nasıl|nerede|fiyat)\b/,"tr-TR"],
  [/\b(halo|terima kasih|tolong|bagaimana|dimana|harga)\b/,"id-ID"]
 ];
 for(const [pattern,locale] of latin)if(has(pattern))return locale;
 return "en-IN";
}
function updateSpeakButton(button,state){
 const label=voiceLabels[lang]||voiceLabels.en;
 button.textContent=state==="playing"?"Ⅱ "+label.pause:state==="paused"?"▶ "+label.resume:"▶ "+label.listen;
 button.dataset.speechState=state;
}
function stopSpeech(){
 if("speechSynthesis" in window)window.speechSynthesis.cancel();
 if(activeSpeakButton){updateSpeakButton(activeSpeakButton,"idle");activeSpeakButton=null;}
 activeUtterance=null;
}
let cachedVoices=[];
function refreshVoices(){if("speechSynthesis" in window)cachedVoices=window.speechSynthesis.getVoices()||[];}
if("speechSynthesis" in window){refreshVoices();window.speechSynthesis.addEventListener?.("voiceschanged",refreshVoices);}
function chooseFemaleVoice(locale){
 const voices=cachedVoices.length?cachedVoices:window.speechSynthesis.getVoices();
 const base=locale.split("-")[0].toLowerCase();
 const matching=voices.filter(v=>v.lang&&v.lang.toLowerCase().startsWith(base));
 const femaleName=/(female|woman|zira|aria|jenny|samantha|susan|hazel|heera|kalpana|swara|aarohi|aditi|priya|lekha|anjali|saanvi|siri|tessa|eva|lucia|paulina|helena|sabina|katja|petra|elsa|amala|linda|monica|sara|neerja|veena|raveena|google हिन्दी|google hindi|microsoft.*(female|zira|aria|jenny))/i;
 const indianName=/(india|indian|neerja|veena|raveena|heera|kalpana|swara|aditi|priya|lekha|anjali|saanvi)/i;
 const exact=matching.filter(v=>v.lang.toLowerCase()===locale.toLowerCase());
 const pool=exact.length?exact:matching;
 return pool.find(v=>v.gender==="female")||pool.find(v=>femaleName.test(v.name))||pool.find(v=>indianName.test(v.name))||pool.find(v=>v.default)||pool[0]||null;
}
function waitForSpeechVoices(){
 refreshVoices();
 if(cachedVoices.length)return Promise.resolve(cachedVoices);
 return new Promise(resolve=>{
  let done=false;
  const finish=()=>{if(done)return;done=true;refreshVoices();resolve(cachedVoices);};
  window.speechSynthesis.addEventListener?.("voiceschanged",finish,{once:true});
  setTimeout(finish,1200);
 });
}
function splitSpeech(text){
 const clean=String(text||"").replace(/\s+/g," ").trim();
 if(clean.length<=220)return [clean];
 const sentences=clean.match(/[^.!?।]+[.!?।]?/g)||[clean],chunks=[];
 let current="";
 for(const sentence of sentences){
  const part=sentence.trim();if(!part)continue;
  if((current+" "+part).trim().length>220&&current){chunks.push(current.trim());current=part;}else current=(current+" "+part).trim();
 }
 if(current)chunks.push(current);
 return chunks.length?chunks:[clean];
}
async function speakText(text,button){
 if(!("speechSynthesis" in window)){status.textContent="Audio playback is not supported in this browser.";return;}
 if(activeSpeakButton===button&&window.speechSynthesis.speaking){
  if(window.speechSynthesis.paused){window.speechSynthesis.resume();updateSpeakButton(button,"playing");}
  else{window.speechSynthesis.pause();updateSpeakButton(button,"paused");}
  return;
 }
 stopSpeech();
 const locale=detectSpeechLocale(text);
 status.textContent="Preparing voice…";
 await waitForSpeechVoices();
 if(activeSpeakButton!==null)return;
 const voice=chooseFemaleVoice(locale);
 if(!voice){
  const languageName=locale==="hi-IN"?"Hindi":locale==="mr-IN"?"Marathi":locale==="en-IN"?"English":locale;
  status.textContent="This device has no "+languageName+" speech voice installed. Please add a "+languageName+" voice in your device or browser settings.";
  return;
 }
 status.textContent="";
 const chunks=splitSpeech(text);
 activeSpeakButton=button;updateSpeakButton(button,"playing");
 const speakNext=index=>{
  if(activeSpeakButton!==button)return;
  if(index>=chunks.length){updateSpeakButton(button,"idle");activeSpeakButton=null;activeUtterance=null;return;}
  const utterance=new SpeechSynthesisUtterance(chunks[index]);
  utterance.voice=voice;utterance.lang=locale;utterance.rate=0.92;utterance.pitch=1.06;
  activeUtterance=utterance;
  utterance.onend=()=>speakNext(index+1);
  utterance.onerror=()=>{if(activeSpeakButton===button){updateSpeakButton(button,"idle");activeSpeakButton=null;activeUtterance=null;status.textContent="Audio playback stopped. Please try Listen again.";}}
  window.speechSynthesis.speak(utterance);
 };
 speakNext(0);
}
function appendInlineFormatting(parent,line){
 const parts=String(line||"").split(/(\*\*[^*]+\*\*)/g);
 for(const part of parts){
  if(part.startsWith("**")&&part.endsWith("**")&&part.length>4){const strong=make("strong","",part.slice(2,-2));parent.append(strong);}
  else parent.append(document.createTextNode(part));
 }
}
function renderAssistantText(container,content){
 const lines=String(content||"").replace(/\r/g,"").split("\n");
 let list=null,listType="";
 for(const raw of lines){
  const line=raw.trim();
  if(!line){list=null;listType="";continue;}
  const heading=line.match(/^(#{1,3})\s+(.+)$/);
  const bullet=line.match(/^[-*]\s+(.+)$/);
  const numbered=line.match(/^\d+[.)]\s+(.+)$/);
  if(heading){list=null;listType="";const level=heading[1].length;const el=make("h"+level,"npd-ai-response-heading");appendInlineFormatting(el,heading[2]);container.append(el);continue;}
  if(bullet||numbered){
   const type=bullet?"ul":"ol";
   if(!list||listType!==type){list=make(type,"npd-ai-response-list");container.append(list);listType=type;}
   const li=make("li");appendInlineFormatting(li,(bullet||numbered)[1]);list.append(li);continue;
  }
  list=null;listType="";
  const p=make("p","npd-ai-response-paragraph");appendInlineFormatting(p,line);container.append(p);
 }
}
const add=(text,who)=>{
 const b=make("div","npd-ai-msg "+who);
 if(who==="assistant")renderAssistantText(b,text);else b.textContent=text;
 if(who==="assistant"&&"speechSynthesis" in window){
  const controls=make("div","npd-ai-speech-controls");
  const listen=make("button","npd-ai-speak","▶ "+(voiceLabels[lang]||voiceLabels.en).listen);
  const stop=make("button","npd-ai-speak npd-ai-stop","■ "+(voiceLabels[lang]||voiceLabels.en).stop);
  listen.type=stop.type="button";listen.setAttribute("aria-label",(voiceLabels[lang]||voiceLabels.en).listen);stop.setAttribute("aria-label",(voiceLabels[lang]||voiceLabels.en).stop);
  listen.addEventListener("click",()=>speakText(text,listen));
  stop.addEventListener("click",()=>{stopSpeech();status.textContent="";});
  controls.append(listen,stop);b.append(controls);
 }
 messages.append(b);messages.scrollTop=messages.scrollHeight;
};
add(words.welcome,"assistant");
let musicWasPlayingBeforeAssistant=false;
function pauseMusicForAssistant(){
 const audio=window.studioAudio;
 musicWasPlayingBeforeAssistant=!!audio&&!audio.paused;
 // Lock the music controller before pausing so visibility/autoplay handlers
 // cannot restart music while the assistant panel is open.
 window.npdAiAssistantOpen=true;
 if(audio)audio.pause();
}
function resumeMusicAfterAssistant(){
 window.npdAiAssistantOpen=false;
 const shouldResume=musicWasPlayingBeforeAssistant;
 musicWasPlayingBeforeAssistant=false;
 let musicPreference=null;
 try{musicPreference=sessionStorage.getItem("studioMusicState");}catch(error){}
 const audio=window.studioAudio;
 // Resume only if it was playing before AI opened and the user preference
 // is still ON. A previously-OFF soundtrack is never started automatically.
 if(shouldResume&&musicPreference==="on"&&audio&&audio.paused){
  if(typeof window.studioResumeMusic==="function")window.studioResumeMusic();
  else audio.play().catch(()=>{});
 }
}
function open(){pauseMusicForAssistant();panel.hidden=false;launch.setAttribute("aria-expanded","true");input.focus();}
function shut(){stopSpeech();panel.hidden=true;launch.setAttribute("aria-expanded","false");resumeMusicAfterAssistant();launch.focus();}
launch.addEventListener("click",()=>panel.hidden?open():shut());close.addEventListener("click",shut);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden)shut();});
async function send(value){const message=(value||input.value).trim();if(!message||sendButton.disabled)return;add(message,"user");input.value="";status.textContent=words.busy;sendButton.disabled=true;mic.disabled=true;
try{const response=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message,language:lang,history:history.slice(-8)})});const data=await response.json();if(!response.ok)throw new Error(data.message||words.failed);const fullAnswer=data.answer+"\n\n"+words.closing;add(fullAnswer,"assistant");history.push({role:"user",content:message},{role:"assistant",content:fullAnswer});history.splice(0,Math.max(0,history.length-8));}
catch(error){add(error.message||words.failed,"assistant");}finally{status.textContent="";sendButton.disabled=false;mic.disabled=false;input.focus();}}
form.addEventListener("submit",e=>{e.preventDefault();send();});
words.quick.forEach(q=>{const b=make("button","",q);b.type="button";b.addEventListener("click",()=>send(q));quick.append(b);});
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let recorder=null,recordingStream=null,recordingTimer=null;
async function transcribeRecording(blob){
 status.textContent=words.transcribing;
 try{
  const formData=new FormData();
  formData.append("audio",blob,"voice-recording.webm");
  formData.append("language",lang);
  const response=await fetch("/api/assistant",{method:"POST",body:formData});
  const data=await response.json();
  if(!response.ok||!data.text)throw new Error(data.message||words.voiceFailed);
  input.value=data.text.trim();
  send(data.text.trim());
 }catch(error){status.textContent=error.message||words.voiceFailed;}
}
async function startRecording(){
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){status.textContent=words.unsupported;return;}
 try{
  status.textContent=words.permission;
  mic.disabled=true;
  recordingStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  const mime=["audio/webm;codecs=opus","audio/ogg;codecs=opus","audio/mp4"].find(type=>MediaRecorder.isTypeSupported(type));
  recorder=mime?new MediaRecorder(recordingStream,{mimeType:mime}):new MediaRecorder(recordingStream);
  const activeRecorder=recorder;
  const chunks=[];
  activeRecorder.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  activeRecorder.onerror=()=>{status.textContent=words.voiceFailed;if(activeRecorder.state==="recording")activeRecorder.stop();};
  activeRecorder.onstop=()=>{
   clearTimeout(recordingTimer);
   const blob=new Blob(chunks,{type:activeRecorder.mimeType||"audio/webm"});
   cleanupRecording();
   if(!blob.size){status.textContent=words.voiceFailed;return;}
   if(blob.size>1900000){status.textContent=words.voiceFailed;return;}
   transcribeRecording(blob);
  };
  recorder.start(250);
  mic.disabled=false;
  mic.classList.add("is-recording");
  status.textContent=words.recording;
  recordingTimer=setTimeout(()=>{if(recorder&&recorder.state==="recording")recorder.stop();},20000);
 }catch(error){
  cleanupRecording();
  status.textContent=error?.name==="NotAllowedError"||error?.name==="PermissionDeniedError"?words.permission:words.voiceFailed;
 }
}
function cleanupRecording(){
 clearTimeout(recordingTimer);
 if(recordingStream){recordingStream.getTracks().forEach(track=>track.stop());recordingStream=null;}
 mic.classList.remove("is-recording");
 mic.disabled=false;
 recorder=null;
}
mic.addEventListener("click",()=>{
 if(recorder&&recorder.state==="recording"){mic.disabled=true;recorder.stop();return;}
 if(Recognition){
  try{
   const rec=new Recognition();
   rec.lang=lang==="hi"?"hi-IN":lang==="mr"?"mr-IN":"en-IN";
   rec.interimResults=false;rec.maxAlternatives=1;mic.disabled=true;status.textContent=words.recording;
   rec.onresult=e=>{const transcript=e.results?.[0]?.[0]?.transcript||"";if(transcript){input.value=transcript;status.textContent="";send(transcript);}else{status.textContent=words.voiceFailed;mic.disabled=false;}};
   rec.onerror=()=>{mic.disabled=false;status.textContent=words.voiceFailed;};
   rec.onend=()=>{mic.disabled=false;if(status.textContent===words.recording)status.textContent="";};
   rec.start();
  }catch{mic.disabled=false;startRecording();}
 }else startRecording();
});
})();