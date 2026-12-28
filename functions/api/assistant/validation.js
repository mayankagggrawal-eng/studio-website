// Final response guardrails for model-generated answers. Deterministic replies are already sourced separately.
const URL_PATTERN=/https?:\s*\/\s*\/[^\s<>()]+|www\s*\.[^\s<>()]+|\b(?:[a-z0-9-]+\.)+(?:com|in|net|org|io|dev|co)\b(?:\/[^\s<>()]*)?/gi;
const INTERNAL_PATH_PATTERN=/\b(?:pages\/)?(?:en|hi|mr)\/[a-z0-9_-]+\.html(?:#[^\s]*)?/gi;
const BOOKING_CLAIM_PATTERN=/\b(?:booking|date|slot)\s+(?:is\s+)?(?:confirmed|reserved|booked)\b|\b(?:confirmed|reserved|booked)\s+(?:your\s+)?(?:booking|date|slot)\b|\bpayment\s+(?:received|successful)\b|\bteam\s+(?:has\s+been\s+)?assigned\b|\b(enquiry|inquiry)\s+(?:has\s+been\s+)?submitted\b|बुकिंग\s*(?:कन्फर्म|पक्की|हो\s*गई|हो\s*गयी)|(?:तारीख|डेट|स्लॉट)\s*(?:बुक|कन्फर्म|पक्का)|पेमेंट\s*(?:मिल\s*गया|प्राप्त)|बुकिंग\s*(?:झाली|निश्चित)|(?:तारीख|वेळ|स्लॉट)\s*(?:निश्चित|बुक)|पेमेंट\s*(?:मिळाले|प्राप्त)/i;
function normalizeAmount(value){return String(value||"").replace(/[^0-9]/g,"");}
const CURRENCY_BEFORE=/(?:₹|rs\.?\s*|inr\s*)([0-9][0-9,]*(?:\.\d+)?)/gi;
const CURRENCY_AFTER=/([0-9][0-9,]*(?:\.\d+)?)\s*(?:rupees?|rs\.?|inr|रुप(?:ये|ए)?|रु\.?|रुपये)/gi;
function trustedAmounts(reference){
 const amounts=new Set();
 for(const pattern of [CURRENCY_BEFORE,CURRENCY_AFTER]){
  pattern.lastIndex=0;let match;
  while((match=pattern.exec(reference))!==null)amounts.add(normalizeAmount(match[1]));
 }
 return amounts;
}
export function sanitizeAndValidateAnswer(value,reference,language="en"){
 if(typeof value!=="string"||!value.trim())return {ok:false,reason:"empty"};
 const original=value.trim();
 if(BOOKING_CLAIM_PATTERN.test(original))return {ok:false,reason:"unverified_booking_claim"};
 const amounts=trustedAmounts(reference);
 for(const pattern of [CURRENCY_BEFORE,CURRENCY_AFTER]){
  pattern.lastIndex=0;let match;
  while((match=pattern.exec(original))!==null){if(!amounts.has(normalizeAmount(match[1])))return {ok:false,reason:"unverified_price"};}
 }
 const clean=original.replace(URL_PATTERN,"").replace(INTERNAL_PATH_PATTERN,"").replace(/\s*\(\s*\)\s*/g," ").replace(/[ \t]{2,}/g," ").replace(/\s+([,.!?])/g,"$1").trim();
 if(!clean)return {ok:false,reason:"empty_after_sanitization"};
 return {ok:true,answer:clean};
}
export function safeFallback(language="en"){
 if(language==="hi-latn")return "Is jankari ki abhi pushti nahi ho pa rahi hai. Kripya studio team se +91 95183 38106 ya +91 98345 32026 par sampark karein.";
 if(language==="hi")return "इस जानकारी की अभी पुष्टि नहीं हो पा रही है। कृपया स्टूडियो टीम से +91 95183 38106 या +91 98345 32026 पर संपर्क करें।";
 if(language==="mr")return "या माहितीची सध्या खात्री देता येत नाही. कृपया स्टुडिओ टीमशी +91 95183 38106 किंवा +91 98345 32026 वर संपर्क साधा.";
 return "I can’t verify that detail right now. Please contact the studio team at +91 95183 38106 or +91 98345 32026 for confirmation.";
}
