// Lightweight script and transliteration hints for deterministic studio replies.
export function classifyLanguage(message){
 const romanHindi=/(?:^|\s)(kya|kahan|kidhar|kaise|kitna|kitne|kitni|batao|btao|hai|hain|chahiye|mujhe|mera|meri|apna|milenge|milega|milegi|mili|karna|karo|ka|ke|ki|mein|me|aur|ya|sasta|mehenga|farak|antar|tulna)(?:\s|[.,!?]|$)/i.test(message);
 const romanMarathi=/(?:^|\s)(kay|kasa|kashi|kuthe|kadhi|ahe|aahe|ahet|mala|tumhala|tumhi|majha|maza|majhi|pahije|sanga|kiti|karaycha|karaychi|milnar|milel|nahi|hoil|dhanyavaad|dhanyavad)(?:\s|[.,!?]|$)/i.test(message);
 const devanagari=/[\u0900-\u097F]/.test(message);
 const marathiScriptHints=/(आहे|आहेत|मला|तुम्हाला|पॅकेज|स्टुडिओ|किंमत|मिळेल|तुमचे|काय|कुठे|कधी|करायचे|धन्यवाद)/.test(message);
 const useMarathi=romanMarathi||(devanagari&&marathiScriptHints);
 const useHindi=romanHindi||(devanagari&&!useMarathi);
 const englishHints=/\b(the|and|what|where|when|which|how|can|could|would|please|your|you|are|is|does|do|tell|show|give|price|package|hello|thanks|thank|need|want|book|shoot|studio|compare|details|about)\b/i.test(message);
 const useEnglish=!useHindi&&!useMarathi&&englishHints;
 const supportedDeterministicLanguage=useEnglish||useHindi||useMarathi;

 return {useMarathi,useHindi,useEnglish,supportedDeterministicLanguage};
}
