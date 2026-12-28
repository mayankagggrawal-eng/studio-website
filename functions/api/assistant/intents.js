// Intent signals used only to route verified, deterministic studio answers.
export function classifyIntents(message){
 const names=["Signature Elite","Essential","Classic","Premium","Luxury"];
 const matched=names.find(n=>message.toLowerCase().includes(n.toLowerCase()))||(/एसेंशियल/i.test(message)?"Essential":/क्लासिक/i.test(message)?"Classic":/प्रीमियम/i.test(message)?"Premium":/लक्जरी|लक्झरी/i.test(message)?"Luxury":/सिग्नेचर\s*एलीट|सिग्नेचर\s*एलिट/i.test(message)?"Signature Elite":null);
 const comparisonIntent=/(compar|compare|difference|differ|versus|\bvs\b|farak|antar|tulana|तुलना|अंतर|फर्क|फरक|काय फरक|कौन.*अच्छा|best.*package)/i.test(message);
 const priceIntent=/(price|pricing|cost|rate|amount|kitn|keemat|daam|रुपये|किंमत|कीमत|किती|कितना|कितने|भाव|रेट|₹|rs\.?|rupees|\b\d+\s*k\b|\b\d{4,}\b)/i.test(message);
 const packageIntent=/(package|collection|पैकेज|पॅकेज)/i.test(message);
 const builderIntent=/(build your own|custom package|customi[sz]|apna package|khud.*package|calculator|अपना पैकेज|कस्टम पैकेज|स्वतः.*पॅकेज)/i.test(message);
 const listIntent=/(all|list|sabhi|saare|sare|sab|kitne package|packages? ke naam|price list|पूरी सूची|सभी पैकेज|सगळे पॅकेज)/i.test(message);

 return {matched,comparisonIntent,priceIntent,packageIntent,builderIntent,listIntent};
}
