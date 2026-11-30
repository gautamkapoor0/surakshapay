// Caller verification: user says what the caller claimed; we give a calm verdict.
// Rules reflect common Indian voice-phishing patterns (bank/KYC, courier/customs, "digital arrest", power cut).
const CALLER_RULES = [
  { re: /(kyc|केवाईसी)/i, why: { hi: 'बैंक कभी फ़ोन पर KYC अपडेट नहीं कराता।', en: 'Banks never update KYC over a phone call.' } },
  { re: /(otp|ओटीपी|pin|पिन)/i, why: { hi: 'असली बैंक OTP या PIN कभी नहीं माँगता।', en: 'Real banks never ask for your OTP or PIN.' } },
  { re: /(police|cbi|customs|courier|arrest|पुलिस|गिरफ्तार)/i, why: { hi: 'पुलिस फ़ोन पर पैसे नहीं माँगती। "डिजिटल अरेस्ट" जैसी कोई चीज़ नहीं होती।', en: 'Police never demand money by phone. There is no "digital arrest".' } },
  { re: /(bijli|electricity|बिजली).*(kat|cut|band|बंद|कट)/i, why: { hi: 'बिजली कटने की धमकी वाले फ़ोन अक्सर फ़र्ज़ी होते हैं।', en: 'Power-cut threat calls are usually fake.' } },
  { re: /(anydesk|teamviewer|quicksupport|screen share|स्क्रीन)/i, why: { hi: 'अनजान को फ़ोन की स्क्रीन कभी न दिखाएँ।', en: 'Never let a stranger see your phone screen.' } },
  { re: /(lottery|prize|inaam|इनाम|लॉटरी|refund|रिफ़ंड)/i, why: { hi: 'इनाम या रिफ़ंड के लिए पैसे नहीं देने पड़ते।', en: 'You never pay to receive a prize or refund.' } },
  { re: /(urgent|abhi|turant|जल्दी|अभी|तुरंत|immediately|now)/i, why: { hi: 'जल्दबाज़ी ठग की सबसे बड़ी चाल है। रुकिए।', en: 'Rushing you is a scammer\'s main trick. Pause.' } },
];
window.checkCaller = function (text, lang) {
  const reasons = CALLER_RULES.filter((r) => r.re.test(text)).map((r) => r.why[lang]);
  if (reasons.length >= 1) {
    const head = lang === 'hi' ? 'ये फ़ोन ठगी हो सकता है।' : 'This call may be a scam.';
    const tail = lang === 'hi' ? 'फ़ोन काट दीजिए। अपने बेटे या बैंक की असली हेल्पलाइन पर खुद फ़ोन कीजिए। साइबर हेल्पलाइन 1930।'
      : 'Hang up. Call your son or the bank\'s official number yourself. Cyber helpline 1930.';
    return { risky: true, message: [head, ...reasons, tail].join(' ') };
  }
  const ok = lang === 'hi' ? 'कोई ख़तरे का संकेत नहीं मिला, फिर भी OTP, PIN या पैसे किसी को फ़ोन पर न दें।'
    : 'No red flags found, but still never give OTP, PIN or money over a call.';
  return { risky: false, message: ok };
};
