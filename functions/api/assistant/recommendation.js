// Evidence-based fixed-package fit. It never invents custom discounts or availability.
const PACKAGES=[
 {name:"Essential",price:39999,features:[]},
 {name:"Classic",price:89999,features:["candid","led"]},
 {name:"Premium",price:139999,features:["candid","led","drone","cinematic"]},
 {name:"Luxury",price:209999,features:["candid","led","drone","cinematic","liveStreaming"]},
 {name:"Signature Elite",price:259999,features:["candid","led","drone","cinematic","liveStreaming"]}
];
const FEATURE_LABELS={candid:"Candid",led:"LED",drone:"Drone",cinematic:"Cinematic",liveStreaming:"Live Streaming"};
const FEATURE_PATTERNS={candid:/\bcandid\b|कैंडिड/i,led:/\bled\b|एलईडी/i,drone:/\bdrone\b|ड्रोन/i,cinematic:/\bcinematic\b|सिनेमैटिक/i,liveStreaming:/live streaming|लाइव स्ट्रीमिंग/i};
function parseBudget(text){
 let m=text.match(/(?:₹|rs\.?\s*|inr\s*)([\d,]+)/i);if(m)return Number(m[1].replace(/,/g,""));
 m=text.match(/\b(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|l)\b/i);if(m)return Math.round(Number(m[1])*100000);
 m=text.match(/\b(\d+(?:\.\d+)?)\s*k\b/i);if(m)return Math.round(Number(m[1])*1000);
 return null;
}
export function recommendFixedPackage(message){
 const text=String(message||"");
 const budget=parseBudget(text),features=Object.entries(FEATURE_PATTERNS).filter(([,pattern])=>pattern.test(text)).map(([key])=>key);
 const asksRecommendation=/(best package|which package|recommend.*package|suggest.*package|kaunsa.*package|kaun.*package|कौन सा पैकेज|कोणते पॅकेज)/i.test(text);
 if(budget===null&&features.length===0)return null;\n if(!asksRecommendation&&budget===null&&features.length===0)return null;
 const minimum=features.length?Math.max(...features.map(feature=>feature==="candid"||feature==="led"?1:feature==="drone"||feature==="cinematic"?2:3)):0;
 const candidates=PACKAGES.filter((pkg,index)=>index>=minimum&&(budget===null||pkg.price<=budget));
 const selected=budget===null?PACKAGES[minimum]:(candidates.at(-1)||null);
 return {budget,features,selected:selected?{name:selected.name,price:selected.price}:null,minimumRequired:PACKAGES[minimum].name,featuresText:features.map(key=>FEATURE_LABELS[key])};
}
