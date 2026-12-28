// Lightweight script and transliteration hints for deterministic studio replies.
const ROMAN_HINDI = new Set([
 "kya","kahan","kidhar","kaise","kitna","kitne","kitni","batao","btao","hai","hain",
 "chahiye","mujhe","mera","meri","apna","milenge","milega","milegi","mili","karna",
 "karo","mein","aur","ya","sasta","mehenga","farak","antar","tulna","aap",
 "aapko","aapka","aapki","kaisa","kaisi","kab","kyun","kyunki","kripya","dhanyavaad","namaste","namaskar","madad"
]);
const ROMAN_MARATHI = new Set([
 "kay","kasa","kashi","kuthe","kadhi","ahe","aahe","ahet","mala","tumhala","tumhi",
 "majha","maza","majhi","pahije","sanga","kiti","karaycha","karaychi","milnar",
 "milel","hoil","dhanyavaad","dhanyavad","aahet","tumcha","tumchi","tumche",
 "karu","kaay","nahi","barobar","kru","madat"
]);
const MARATHI_SCRIPT_HINTS = /(आहे|आहेत|मला|तुम्हाला|तुम्ही|माझा|माझी|माझे|पाहिजे|सांगा|किती|पॅकेज|स्टुडिओ|किंमत|मिळेल|तुमचे|कुठे|कधी|करायचे|धन्यवाद|होईल|नाही)/;
const HINDI_SCRIPT_HINTS = /(है|हैं|मुझे|आपको|मेरा|मेरी|चाहिए|बताइए|बताओ|कितना|कितने|कहाँ|कैसे|कब|कीमत|मिलेगा|धन्यवाद|करें|करना)/;
const ENGLISH_HINTS = /\b(the|and|what|where|when|which|how|can|could|would|please|your|you|are|is|does|do|tell|show|give|price|package|hello|thanks|thank|need|want|book|booking|shoot|studio|compare|details|about|help|info|photography|photographer|videography|video|drone|candid|cinematic|days?|event|date|availability|available|address|contact|location|estimate|calculate|calculator|total|cost|status|confirmed|gallery|wedding|pre.?wedding)\b/i;

function scoreTokens(message, vocabulary) {
 const tokens = String(message || "").toLowerCase().match(/[a-z]+/g) || [];
 return tokens.reduce((score, token) => score + (vocabulary.has(token) ? 1 : 0), 0);
}

export function classifyLanguage(message) {
 const text = String(message || "");
 const devanagari = /[\u0900-\u097F]/.test(text);
 const marathiScript = devanagari && MARATHI_SCRIPT_HINTS.test(text);
 const hindiScript = devanagari && !marathiScript && HINDI_SCRIPT_HINTS.test(text);
 const romanHindiScore = scoreTokens(text, ROMAN_HINDI);
 const romanMarathiScore = scoreTokens(text, ROMAN_MARATHI);
 const romanMarathi = !devanagari && romanMarathiScore > romanHindiScore && romanMarathiScore > 0;
 const romanHindi = !devanagari && romanHindiScore > romanMarathiScore && romanHindiScore > 0;
 // On a tie, preserve an explicit Marathi cue; otherwise avoid guessing from one shared word.
 const useMarathi = marathiScript || romanMarathi;
 const useHindi = hindiScript || romanHindi || (devanagari && !useMarathi);
 const useEnglish = !useHindi && !useMarathi && ENGLISH_HINTS.test(text);
 const supportedDeterministicLanguage = useEnglish || useHindi || useMarathi;
 return { useMarathi, useHindi, useEnglish, supportedDeterministicLanguage };
}
