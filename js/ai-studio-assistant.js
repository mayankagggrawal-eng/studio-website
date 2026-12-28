/* NPD AI Studio Assistant: multilingual chat and browser speech input */
(()=>{"use strict";if(window.__npdAiAssistantLoaded)return;window.__npdAiAssistantLoaded=true;
const lang=(location.pathname.match(/(?:^|\/)(en|hi|mr)(?:\/|$)/)||[])[1]||"en";
const words={
en:{launch:"Ask Studio AI",eyebrow:"AGRAWAL STUDIO  ·  AI CONCIERGE",title:"Studio Assistant",sub:"Your personal photography guide",welcome:"Hello! Welcome to Agrawal Studio. I\u2019m here to assist you with our photography services, packages, events, and any other information you may need. Feel free to ask me anything. How can I help you today?",closing:"If you have any other questions, feel free to ask. We\u2019re always happy to assist you. Thank you for your valuable time, and have a wonderful day!",placeholder:"Type your question…",send:"Send",listen:"Listen",voice:"Speak your question",close:"Close assistant",busy:"Thinking…",failed:"I couldn't connect right now. Please try again or contact us on WhatsApp.",quick:["Book a shoot","Compare packages","Build my own package"],disclaimer:"AI answers use studio information. Final availability and quotation are confirmed by our team.",unsupported:"Voice input is unavailable. Please type your question.",recording:"Recording… Tap the mic again to stop.",transcribing:"Converting your voice to text…",permission:"Allow microphone access to use voice input.",voiceFailed:"Could not process the recording. Check microphone permission and try again.",timeout:"The response is taking too long. Please try again.",rateLimited:"Too many requests. Please wait a moment and try again."},
hi:{launch:"Studio AI से पूछें",eyebrow:"AGRAWAL STUDIO  ·  AI सहायक",title:"Studio Assistant",sub:"फोटोग्राफी से जुड़ी हर जानकारी",welcome:"नमस्कार! आपका Agrawal Studio में हार्दिक स्वागत है। मैं आपकी सहायता के लिए यहाँ हूँ। आप हमारी फोटोग्राफी सेवाओं, पैकेज, इवेंट्स या स्टूडियो से जुड़ी किसी भी जानकारी के बारे में मुझसे पूछ सकती हूँ। आपके मन में जो भी सवाल हो, बेझिझक पूछिए। मैं आपकी मदद करने की पूरी कोशिश करूँगी।",closing:"यदि आप कुछ और जानना चाहें, तो बेझिझक पूछ सकती हैं। मैं आपकी सहायता के लिए हमेशा तत्पर रहूँगी। अपना कीमती समय देने के लिए आपका धन्यवाद। आपका दिन शुभ हो!",placeholder:"अपना सवाल लिखें…",send:"भेजें",listen:"सुनें",voice:"बोलकर सवाल पूछें",close:"असिस्टेंट बंद करें",busy:"जवाब तैयार हो रहा है…",failed:"अभी कनेक्शन नहीं हो पाया। दोबारा कोशिश करें या WhatsApp पर संपर्क करें।",quick:["शूट बुक करना है","पैकेज की तुलना करें","अपना पैकेज बनाएं"],disclaimer:"AI जवाब स्टूडियो की जानकारी पर आधारित हैं। तारीख और अंतिम कोटेशन टीम कन्फर्म करेगी।",unsupported:"इस ब्राउज़र में voice input उपलब्ध नहीं है। कृपया सवाल टाइप करें।",recording:"रिकॉर्डिंग चालू है… रोकने के लिए माइक फिर दबाएँ।",transcribing:"आवाज़ को टेक्स्ट में बदला जा रहा है…",permission:"Voice input के लिए microphone की अनुमति दें।",voiceFailed:"आवाज़ रिकॉर्ड नहीं हो पाई। Microphone permission जाँचकर दोबारा कोशिश करें।",timeout:"जवाब आने में अधिक समय लग रहा है। कृपया दोबारा कोशिश करें।",rateLimited:"बहुत सारे सवाल भेजे गए हैं। कृपया थोड़ी देर रुककर दोबारा कोशिश करें।"},
mr:{launch:"Studio AI ला विचारा",eyebrow:"AGRAWAL STUDIO  ·  AI सहाय्यक",title:"Studio Assistant",sub:"फोटोग्राफीविषयी संपूर्ण माहिती",welcome:"नमस्कार! Agrawal Studio मध्ये आपले मनःपूर्वक स्वागत आहे. आमच्या फोटोग्राफी सेवा, पॅकेजेस, विविध कार्यक्रम किंवा स्टुडिओशी संबंधित कोणतीही माहिती हवी असल्यास आपण मला विचारू शकता. आपल्या मनात असलेला कोणताही प्रश्न निःसंकोचपणे विचारा. मी आपली मदत करण्याचा नक्कीच प्रयत्न करेन.",closing:"आपल्याला आणखी काही माहिती हवी असल्यास नक्की विचारा. आपली मदत करण्यासाठी मी नेहमी तत्पर असेन. आपला मौल्यवान वेळ दिल्याबद्दल मनःपूर्वक धन्यवाद. आपला दिवस शुभ जावो!",placeholder:"तुमचा प्रश्न लिहा…",send:"पाठवा",listen:"ऐका",voice:"बोलून प्रश्न विचारा",close:"असिस्टंट बंद करा",busy:"उत्तर तयार होत आहे…",failed:"सध्या कनेक्शन होत नाही. पुन्हा प्रयत्न करा किंवा WhatsApp वर संपर्क करा.",quick:["शूट बुक करायचा आहे","पॅकेजची तुलना करा","स्वतःचे पॅकेज बनवा"],disclaimer:"AI उत्तरे स्टुडिओच्या उपलब्ध माहितीवर आधारित आहेत. तारीख व अंतिम कोटेशन टीम निश्चित करेल.",unsupported:"या ब्राउझरमध्ये voice input उपलब्ध नाही. कृपया प्रश्न टाइप करा.",recording:"रेकॉर्डिंग सुरू आहे… थांबवण्यासाठी माइक पुन्हा दाबा.",transcribing:"आवाजाचे टेक्स्टमध्ये रूपांतर सुरू आहे…",permission:"Voice input साठी microphone ची परवानगी द्या.",voiceFailed:"रेकॉर्डिंग प्रक्रिया पूर्ण झाली नाही. Microphone permission तपासून पुन्हा प्रयत्न करा.",timeout:"उत्तर मिळण्यास वेळ लागत आहे. कृपया पुन्हा प्रयत्न करा.",rateLimited:"खूप विनंत्या पाठवल्या आहेत. कृपया थोडा वेळ थांबून पुन्हा प्रयत्न करा."}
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
 if(has(/[\u0900-\u097f]/))return has(/(आहे|आहेत|आणि|मला|तुम्हाला|तुम्ही|माझा|माझी|माझे|पाहिजे|सांगा|किती|पॅकेज|स्टुडिओ|किंमत|मिळेल|तुमचे|काय|कुठे|कधी|करायचे|धन्यवाद|होईल|नाही)/)?"mr-IN":"hi-IN";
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
 const female=matching.find(v=>v.gender==="female")||matching.find(v=>femaleName.test(v.name));
 // Browser voices differ by device. Prefer a likely female voice, but use a
 // same-language fallback rather than making Listen completely unavailable.
 return {voice:female||matching[0]||null,isFemale:!!female};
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
function speakText(text,button){
 if(!("speechSynthesis" in window))return;
 if(activeSpeakButton===button&&window.speechSynthesis.speaking){
  if(window.speechSynthesis.paused){window.speechSynthesis.resume();updateSpeakButton(button,"playing");}
  else{window.speechSynthesis.pause();updateSpeakButton(button,"paused");}
  return;
 }
 stopSpeech();
 refreshVoices();
 const locale=detectSpeechLocale(text),selection=chooseFemaleVoice(locale),voice=selection.voice;
 if(!voice){status.textContent=lang==="hi"?"इस भाषा की आवाज़ इस डिवाइस पर उपलब्ध नहीं है। कृपया टेक्स्ट पढ़ें या डिवाइस की speech settings जाँचें।":lang==="mr"?"या भाषेचा आवाज या डिव्हाइसवर उपलब्ध नाही. कृपया मजकूर वाचा किंवा डिव्हाइसच्या speech settings तपासा.":"A voice for this language is unavailable on this device. Please read the text or check the device speech settings.";return;}
 const chunks=splitSpeech(text);
 status.textContent=selection.isFemale?"":(lang==="hi"?"इस डिवाइस पर महिला आवाज़ उपलब्ध नहीं है; उपलब्ध भाषा-आवाज़ इस्तेमाल की जा रही है।":lang==="mr"?"या डिव्हाइसवर महिला आवाज उपलब्ध नाही; उपलब्ध भाषेतील आवाज वापरला जात आहे.":"A female voice is unavailable on this device; using the available voice for this language.");
 activeSpeakButton=button;updateSpeakButton(button,"playing");
 const speakNext=index=>{
  if(activeSpeakButton!==button)return;
  if(index>=chunks.length){updateSpeakButton(button,"idle");activeSpeakButton=null;activeUtterance=null;return;}
  const utterance=new SpeechSynthesisUtterance(chunks[index]);
  utterance.voice=voice;utterance.lang=locale;utterance.rate=0.94;utterance.pitch=1.04;
  activeUtterance=utterance;
  utterance.onend=()=>speakNext(index+1);
  utterance.onerror=()=>{if(activeSpeakButton===button){updateSpeakButton(button,"idle");activeSpeakButton=null;activeUtterance=null;status.textContent=lang==="hi"?"ऑडियो चल नहीं पाया। कृपया दोबारा सुनने की कोशिश करें।":lang==="mr"?"ऑडिओ सुरू झाले नाही. कृपया पुन्हा ऐकण्याचा प्रयत्न करा.":"Audio playback could not start. Please try Listen again.";}}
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
function open(){pauseMusicForAssistant();document.body.classList.add("npd-ai-open","npd-immersive-open");panel.hidden=false;launch.setAttribute("aria-expanded","true");requestAnimationFrame(()=>{messages.scrollTop=messages.scrollHeight;input.focus();});}
function shut(){stopSpeech();panel.hidden=true;document.body.classList.remove("npd-ai-open","npd-immersive-open");launch.setAttribute("aria-expanded","false");resumeMusicAfterAssistant();launch.focus();}
launch.addEventListener("click",()=>panel.hidden?open():shut());close.addEventListener("click",shut);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden)shut();});
async function send(value){const message=(value||input.value).trim();if(!message||sendButton.disabled)return;add(message,"user");input.value="";status.textContent=words.busy;sendButton.disabled=true;mic.disabled=true;
const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),25000);
try{const response=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message,language:lang,history:history.slice(-8)}),signal:controller.signal});let data;try{data=await response.json();}catch{throw new Error(words.failed);}if(response.status===429){const wait=Number(response.headers.get("Retry-After")||data.retryAfter||0);const waitText=wait>0?(lang==="hi"?" Kripya "+wait+" second baad dobara try karein.":lang==="mr"?" कृपया "+wait+" सेकंदांनी पुन्हा प्रयत्न करा.":" Please try again in "+wait+" seconds."):"";throw new Error(words.rateLimited+waitText);}if(!response.ok)throw new Error(data.message||words.failed);if(typeof data.answer!=="string"||!data.answer.trim())throw new Error(words.failed);const fullAnswer=data.answer+"\n\n"+words.closing;add(fullAnswer,"assistant");history.push({role:"user",content:message},{role:"assistant",content:fullAnswer});history.splice(0,Math.max(0,history.length-8));}
catch(error){const message=error.name==="AbortError"?words.timeout:error instanceof TypeError?words.failed:error.message||words.failed;add(message,"assistant");}finally{clearTimeout(timeout);status.textContent="";sendButton.disabled=false;mic.disabled=false;input.focus();}}
form.addEventListener("submit",e=>{e.preventDefault();send();});
words.quick.forEach(q=>{const b=make("button","",q);b.type="button";b.addEventListener("click",()=>send(q));quick.append(b);});
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let recorder=null,recordingStream=null,recordingTimer=null,activeRecognition=null;
async function transcribeRecording(blob){
 status.textContent=words.transcribing;
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),30000);
 try{
  const formData=new FormData();
  const type=(blob.type||"audio/webm").split(";")[0].toLowerCase();
  const extension=type==="audio/ogg"?"ogg":type==="audio/mp4"?"mp4":type==="audio/wav"?"wav":type==="audio/mpeg"?"mp3":"webm";
  formData.append("audio",blob,"voice-recording."+extension);
  formData.append("language",lang);
  const response=await fetch("/api/assistant",{method:"POST",body:formData,signal:controller.signal});
  let data;
  try{data=await response.json();}catch{throw new Error(words.voiceFailed);}
  if(response.status===429){
   const wait=Number(response.headers.get("Retry-After")||0);
   throw new Error(words.rateLimited+(wait>0?" ("+wait+"s)": ""));
  }
  if(!response.ok||typeof data.text!=="string"||!data.text.trim())throw new Error(words.voiceFailed);
  const transcript=data.text.trim();
  input.value=transcript;
  send(transcript);
 }catch(error){
  status.textContent=error.name==="AbortError"?words.voiceFailed:(error.message||words.voiceFailed);
 }finally{clearTimeout(timeout);}
}
function cleanupRecording(expectedRecorder){
 clearTimeout(recordingTimer);
 if(expectedRecorder&&recorder!==expectedRecorder)return;
 if(recordingStream){recordingStream.getTracks().forEach(track=>track.stop());recordingStream=null;}
 mic.classList.remove("is-recording");
 mic.disabled=false;
 recorder=null;
}
async function startRecording(){
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){status.textContent=words.unsupported;return;}
 try{
  status.textContent=words.permission;
  mic.disabled=true;
  recordingStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  const supported=["audio/webm;codecs=opus","audio/ogg;codecs=opus","audio/mp4"].find(type=>MediaRecorder.isTypeSupported(type));
  const activeRecorder=supported?new MediaRecorder(recordingStream,{mimeType:supported}):new MediaRecorder(recordingStream);
  recorder=activeRecorder;
  const chunks=[];
  activeRecorder.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  activeRecorder.onerror=()=>{
   status.textContent=words.voiceFailed;
   try{if(activeRecorder.state!=="inactive")activeRecorder.stop();}catch{cleanupRecording(activeRecorder);}
  };
  activeRecorder.onstop=()=>{
   const blob=new Blob(chunks,{type:activeRecorder.mimeType||"audio/webm"});
   cleanupRecording(activeRecorder);
   if(!blob.size||blob.size>1900000){status.textContent=words.voiceFailed;return;}
   transcribeRecording(blob);
  };
  activeRecorder.start(250);
  mic.disabled=false;
  mic.classList.add("is-recording");
  status.textContent=words.recording;
  recordingTimer=setTimeout(()=>{
   if(recorder===activeRecorder&&activeRecorder.state==="recording"){
    status.textContent=words.transcribing;
    try{activeRecorder.stop();}catch{cleanupRecording(activeRecorder);status.textContent=words.voiceFailed;}
   }
  },20000);
 }catch(error){
  cleanupRecording();
  status.textContent=["NotAllowedError","PermissionDeniedError","SecurityError"].includes(error?.name)?words.permission:words.voiceFailed;
 }
}
mic.addEventListener("click",()=>{
 if(recorder&&recorder.state==="recording"){
  mic.disabled=true;
  try{recorder.stop();}catch{cleanupRecording(recorder);status.textContent=words.voiceFailed;}
  return;
 }
 if(activeRecognition){try{activeRecognition.stop();}catch{}activeRecognition=null;mic.disabled=false;return;}
 if(Recognition){
  try{
   const rec=new Recognition();
   activeRecognition=rec;
   let finished=false;
   rec.lang=lang==="hi"?"hi-IN":lang==="mr"?"mr-IN":"en-IN";
   rec.interimResults=false;rec.maxAlternatives=1;
   mic.disabled=true;status.textContent=words.recording;
   rec.onresult=e=>{
    const transcript=e.results?.[0]?.[0]?.transcript?.trim()||"";
    finished=true;
    activeRecognition=null;
    mic.disabled=false;
    if(transcript){input.value=transcript;status.textContent="";send(transcript);}
    else status.textContent=words.voiceFailed;
   };
   rec.onerror=e=>{
    if(finished)return;
    finished=true;
    activeRecognition=null;
    mic.disabled=false;
    // Browser speech recognition can fail because its online service is unavailable.
    // For those failures, use the independent MediaRecorder + Whisper route.
    if(["network","no-speech","service-not-allowed"].includes(e?.error)&&navigator.mediaDevices?.getUserMedia&&window.MediaRecorder){
     startRecording();
    }else{
     status.textContent=e?.error==="not-allowed"||e?.error==="service-not-allowed"?words.permission:words.voiceFailed;
    }
   };
   rec.onend=()=>{
    if(activeRecognition===rec)activeRecognition=null;
    mic.disabled=false;
    if(!finished&&status.textContent===words.recording)status.textContent="";
   };
   rec.start();
  }catch{
   activeRecognition=null;
   mic.disabled=false;
   startRecording();
  }
 }else startRecording();
});
})();