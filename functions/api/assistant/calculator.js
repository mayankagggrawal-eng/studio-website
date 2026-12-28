// Deterministic Build Your Own Package estimator. Uses only published calculator rates.
const RATES={
 photography:{standard:{rate:6000,unit:"day"},professional:{rate:9000,unit:"day"}},
 videography:{standard:{rate:7000,unit:"day"},professional:{rate:10000,unit:"day"}},
 candid:{standard:{rate:7000,unit:"day"},professional:{rate:10000,unit:"day"}},
 cinematic:{standard:{rate:12000,unit:"day"}},drone:{standard:{rate:8000,unit:"day"}},
 led:{standard:{rate:15000,unit:"day",note:"8×12 ft only; custom sizes quoted separately"}},
 liveStreaming:{standard:{rate:6000,unit:"day"}},
 reel:{standard:{rate:6000,unit:"reel"},premium:{rate:8000,unit:"reel"}},
 videoEditing:{standard:{rate:10000,unit:"event"},premium:{rate:15000,unit:"event"}},
 album:{standard:{rate:10000,unit:"event"},premium:{rate:15000,unit:"event"}}
};
const SERVICE_PATTERNS={
 photography:/\bphotograph(?:y|er|ers)?\b|\bphotos?\b|photo shoot|फोटोग्राफी|फोटो/i,
 videography:/\bvideograph(?:y|er|ers)?\b|video coverage|video shooting|वीडियोग्राफी/i,
 candid:/\bcandid\b|कैंडिड/i,cinematic:/\bcinematic(?: film)?\b|सिनेमैटिक/i,drone:/\bdrone\b|ड्रोन/i,
 led:/\bled(?: screen)?\b|एलईडी/i,liveStreaming:/live streaming|लाइव स्ट्रीमिंग/i,
 reel:/\breels?\b|instagram reel|रील/i,videoEditing:/video editing|वीडियो एडिटिंग/i,
 album:/\balbum\b|एल्बम/i
};
const TIER_PATTERNS={professional:/\bprofessional\b|प्रोफेशनल/i,premium:/\bpremium\b|प्रीमियम/i,standard:/\bstandard\b|स्टैंडर्ड/i};
function quantityFor(text,unit){
 const patterns=unit==="day"?[/\b(\d+)\s*(?:days?|din|दिन)\b/i,/\b(\d+)\s*(?:day|days)\s*(?:of|का|की)?/i]:unit==="reel"?[/\b(\d+)\s*(?:reels?|रील)\b/i]:[/\b(\d+)\s*(?:events?|event|कार्यक्रम)\b/i];
 for(const pattern of patterns){const match=text.match(pattern);if(match)return Math.max(1,Math.min(30,Number(match[1])));}
 return null;
}
export function estimateBuildYourOwn(message){
 const text=String(message||"").trim();
 if(!(/(build your own|custom package|customi[sz]|apna package|khud.*package|calculator|अपना पैकेज|कस्टम पैकेज|स्वतः.*पॅकेज|मेरा पैकेज|मुझे.*package)/i.test(text)||(/\b\d+\s*(?:days?|din|दिन)\b/i.test(text)&&/(photograph|videograph|candid|cinematic|drone|led|live streaming|फोटोग्राफी|वीडियोग्राफी)/i.test(text))))return null;
 const items=[],missing=[];
 const segments=text.split(/\s+(?:and|plus|और|तथा)\s+|[,;]+/i).map(part=>part.trim()).filter(Boolean);
 for(const [service,pattern] of Object.entries(SERVICE_PATTERNS)){
  const matchingSegments=segments.filter(part=>
   pattern.test(part) &&
   !(service==="photography" && SERVICE_PATTERNS.candid.test(part))
  );
  for(const segment of matchingSegments){
   const tiers=RATES[service],tier=Object.keys(tiers).find(key=>TIER_PATTERNS[key]?.test(segment));
   const selectedTier=tier||(Object.keys(tiers).length===1?Object.keys(tiers)[0]:null);
   if(!selectedTier){missing.push({service,field:"tier",question:service+" quality (Standard or Professional/Premium)"});continue;}
   const rate=tiers[selectedTier],quantity=quantityFor(segment,rate.unit);
   if(!quantity){missing.push({service,field:"quantity",question:service+" quantity in "+rate.unit+"(s)"});continue;}
   items.push({service,tier:selectedTier,quantity,unit:rate.unit,unitRate:rate.rate,amount:rate.rate*quantity,note:rate.note||null});
  }
 }
 if(!items.length&&!missing.length)return null;
 const total=items.reduce((sum,item)=>sum+item.amount,0);
 return {items,missing,total,currency:"INR",complete:missing.length===0&&items.length>0,disclaimer:"Estimate uses published Build Your Own calculator rates only. Taxes, custom LED sizes, travel/stay, extra services and final scope are not added unless separately confirmed."};
}
