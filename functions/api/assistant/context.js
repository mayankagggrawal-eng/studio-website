// Request-scoped conversation context. No persistent storage or cross-visitor memory.
const MAX_HISTORY_MESSAGES=8;
const MAX_MESSAGE_CHARS=900;
const FOLLOW_UP=/^(?:and|also|what about|how about|that|this|same|it|there|then|aur|or|iska|uska|yeh|woh|iske|uske|kitna|phir|तो|और|इसका|उसका|ये|वो|कितना|कितने|काय|आणि|त्याचे|याचे|ते|मग)(?=$|[\s,.!?])/i;
const PACKAGE_NAMES=["Signature Elite","Essential","Classic","Premium","Luxury"];
function cleanText(value){
 if(typeof value!=="string")return "";
 // Strip control and bidirectional override characters that can disguise text.
 return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u202A-\u202E\u2066-\u2069\uFEFF]/g," ").trim().slice(0,MAX_MESSAGE_CHARS);
}
export function buildConversationContext(rawHistory,currentMessage){
 // Browser-supplied history is untrusted and can be forged. Keep only prior
 // customer messages; never accept client-supplied assistant turns as authority.
 const history=Array.isArray(rawHistory)?rawHistory.slice(-MAX_HISTORY_MESSAGES).filter(item=>item&&item.role==="user").map(item=>({role:"user",content:cleanText(item.content)})).filter(item=>item.content):[];
 const priorUsers=history.filter(item=>item.role==="user").slice(-4).map(item=>item.content);
 const combined=priorUsers.join(" ");
 const packageNames=PACKAGE_NAMES.filter(name=>combined.toLowerCase().includes(name.toLowerCase()));
 const signals=[];
 if(packageNames.length)signals.push("Previously discussed package(s): "+packageNames.join(", "));
 const budget=combined.match(/(?:₹|rs\.?\s*|inr\s*)([\d,]+(?:\.\d+)?\s*(?:k|l|lakh|lac)?)/i);
 if(budget)signals.push("Customer-mentioned budget/amount (not a confirmed quote): "+budget[0]);
 const dates=combined.match(/\b(?:\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{2,4})\b/i);
 if(dates)signals.push("Customer-mentioned date (availability not verified): "+dates[0]);
 const latestPrior=priorUsers.at(-1)||"";
 if(FOLLOW_UP.test(currentMessage)&&latestPrior)signals.push("Likely follow-up to the customer previous question: "+latestPrior.slice(0,220));
 const summary=signals.length?signals.join("\n"):"No extracted customer facts. Use recent history to resolve references; ask if ambiguous.";
 return {history,summary};
}
