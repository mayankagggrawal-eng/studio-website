// Quantity-aware fixed-package fit based strictly on published package inclusions.
const PACKAGES=[
 {name:"Essential",price:39999},
 {name:"Classic",price:89999},
 {name:"Premium",price:139999},
 {name:"Luxury",price:209999},
 {name:"Signature Elite",price:259999}
];
const FEATURE_LABELS={candid:"Candid photography",led:"LED screen",drone:"Drone coverage",cinematic:"Cinematic coverage",liveStreaming:"Live streaming"};
const FEATURE_PATTERNS={
 candid:/\bcandid\b|कैंडिड/i,
 led:/\bled\b|एलईडी/i,
 drone:/\bdrone\b|ड्रोन/i,
 cinematic:/\bcinematic\b|सिनेमैटिक/i,
 liveStreaming:/live[\s-]*stream(?:ing)?|लाइव\s*स्ट्रीमिंग/i
};
function parseBudget(text){
 const source=String(text||"").toLowerCase().replace(/,/g,"");
 let m=source.match(/(?:₹|rs\.?\s*|inr\s*)(\d+(?:\.\d+)?)\s*(k|l|lac|lakh|lakhs)?/i);
 if(m){const n=Number(m[1]);const unit=(m[2]||"").toLowerCase();return Math.round(n*(unit==="k"?1000:["l","lac","lakh","lakhs"].includes(unit)?100000:1));}
 m=source.match(/\b(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|l)\b/i);
 if(m)return Math.round(Number(m[1])*100000);
 m=source.match(/\b(\d+(?:\.\d+)?)\s*k\b/i);
 if(m)return Math.round(Number(m[1])*1000);
 m=source.match(/\b(\d+)\s*thousand\b/i);
 if(m)return Number(m[1])*1000;
 return null;
}
function requestedQuantity(text,unit){
 const t=String(text||"");
 const patterns=unit==="day"
  ?[/\b(\d+)\s*(?:days?|din)\b/i,/(\d+)\s*दिन/i]
  :[/\b(\d+)\s*(?:screens?|screen|parde?)\b/i,/(\d+)\s*(?:स्क्रीन|पडदे?)\b/i];
 for(const p of patterns){const m=t.match(p);if(m)return Math.max(1,Math.min(30,Number(m[1])));}
 return 1;
}
export function recommendFixedPackage(message){
 const text=String(message||"");
 if(!/package|collection|पैकेज|पॅकेज/i.test(text))return null;
 const budget=parseBudget(text);
 const segments=text.split(/\s+(?:and|plus|और|तथा)\s+|[,;]+/i).map(part=>part.trim()).filter(Boolean);
 const negated=/(?:\bno\b|\bnot\s+(?:need|needed|required|want)\b|\bwithout\b|\bexclude\b|\bskip\b|ke\s+bina|nahi\s+chahiye|mat\s+chahiye|बिना|नहीं\s*चाहिए|नको)/i;
 const features=Object.entries(FEATURE_PATTERNS).filter(([,p])=>p.test(text)).filter(([,p])=>{
  const segment=segments.find(part=>p.test(part))||text;
  return !negated.test(segment);
 }).map(([key])=>key);
 if(budget===null&&features.length===0)return null;
 let minimum=0;
 const requirements=[];
 for(const feature of features){
  let level=feature==="candid"?1:feature==="led"?1:feature==="drone"?2:feature==="cinematic"?2:3;
  const pattern=FEATURE_PATTERNS[feature];
  const segment=segments.find(part=>pattern.test(part))||text;
  const days=requestedQuantity(segment,"day");
  const screens=requestedQuantity(segment,"screen");
  if(feature==="drone"&&days>=2)level=4;
  if(feature==="cinematic"&&days>=2)level=3;
  if(feature==="liveStreaming")level=3;
  if(feature==="candid"&&days>=2)level=3;
  if(feature==="led"&&(days>=2||screens>=2))level=feature==="led"&&screens>=2?4:2;
  minimum=Math.max(minimum,level);
  requirements.push({feature,minimumPackage:PACKAGES[level].name,requestedDays:days,requestedScreens:feature==="led"?screens:null});
 }
 const candidates=PACKAGES.filter((pkg,index)=>index>=minimum&&(budget===null||pkg.price<=budget));
 const selected=budget===null?PACKAGES[minimum]:(candidates.at(-1)||null);
 return {
  budget,features,selected:selected?{name:selected.name,price:selected.price}:null,
  minimumRequired:PACKAGES[minimum].name,
  featuresText:features.map(key=>FEATURE_LABELS[key]),
  requirements
 };
}
