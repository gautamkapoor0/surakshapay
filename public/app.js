// SurakshaPay – voice-first UPI + scam shield prototype (mock payments only).
const CONTACTS = [
  { keys: ['beta', 'bete', 'son', 'rohit', 'बेटा', 'बेटे'], name: 'Rohit (बेटा)', upi: 'rohit@upi', known: true },
  { keys: ['beti', 'bitiya', 'daughter', 'neha', 'बेटी'], name: 'Neha (बेटी)', upi: 'neha@upi', known: true },
  { keys: ['doodhwala', 'milkman', 'दूधवाला'], name: 'Ramesh Doodhwala', upi: 'ramesh@upi', known: false },
];
const BILLS = [
  { keys: ['bijli', 'electricity', 'light', 'बिजली'], name: 'Bijli (Electricity)', amount: 1240 },
  { keys: ['paani', 'pani', 'water', 'पानी'], name: 'Paani (Water)', amount: 380 },
  { keys: ['gas', 'cylinder', 'गैस'], name: 'Gas', amount: 910 },
];
const SCAM_WORDS = ['otp', 'lottery', 'kyc', 'anydesk', 'teamviewer', 'prize', 'inaam', 'इनाम',
  'customs', 'police', 'arrest', 'block ho', 'refund', 'lucky draw', 'screen share', 'ओटीपी', 'लॉटरी'];
const COLLECT_WORDS = ['mangwa', 'maang', 'request', 'collect', 'receive', 'lena', 'refund', 'मंगवा', 'मँगवा', 'माँग'];
const SEND_WORDS = ['bhej', 'send', 'transfer', 'de do', 'dedo', 'pay', 'भेज', 'दे दो', 'bhar', 'भर'];

const T = {
  hi: {
    lang: 'hi-IN', hint: 'माइक दबाकर बोलिए', listening: 'सुन रहा हूँ…', heard: 'मैंने सुना: ',
    sorry: 'माफ़ कीजिए, समझ नहीं आया। फिर बोलिए।', plan: 'क्या ये सही है?', yes: 'हाँ', no: 'नहीं',
    send: 'भेजना', bill: 'बिल', to: 'को', due: 'बकाया',
    sendWarn: 'ये पैसा भेजने का रिक्वेस्ट है, लेने का नहीं। PIN डालते ही पैसा कट जाएगा।',
    bigWarn: 'बड़ी रकम है। क्या आप इन्हें अच्छी तरह जानते हैं? रुकिए और घर में किसी से पूछ लीजिए।',
    newWarn: 'ये नया व्यक्ति है, आपकी सूची में नहीं। पहले फ़ोन करके पक्का कीजिए।',
    collectWarn: 'सावधान! ये पैसा मँगवाने का रिक्वेस्ट है। PIN डालने पर आपके पैसे कटेंगे। मैंने इसे रोक दिया है।',
    scamWarn: 'ख़तरा! ये ठगी जैसा लग रहा है। OTP, PIN या स्क्रीन शेयर किसी को न दें। मैंने इसे रोक दिया है। हेल्पलाइन 1930।',
    pinTitle: 'अपना UPI PIN डालिए', wrongPin: 'गलत PIN', cancelled: 'ठीक है, रद्द कर दिया।',
    success: 'भुगतान हो गया', hist: 'पिछले भुगतान', sayYes: 'हाँ या नहीं बोलिए',
    samples: ['बिजली का बिल भर दो और बेटे को पाँच हज़ार भेज दो', 'बेटी को दो सौ रुपये भेजो',
      'OTP बताओ तो इनाम मिलेगा', 'दूधवाले से तीन हज़ार मँगवाओ', 'बेटे को पंद्रह हज़ार भेज दो', 'फ़ोन आया कि KYC अपडेट करो वरना खाता बंद, अभी OTP दो'],
  },
  en: {
    lang: 'en-IN', hint: 'Press the mic and speak', listening: 'Listening…', heard: 'I heard: ',
    sorry: 'Sorry, I did not understand. Please try again.', plan: 'Is this correct?', yes: 'Yes', no: 'No',
    send: 'Send', bill: 'Bill', to: 'to', due: 'due',
    sendWarn: 'This is a request to SEND money, not receive it. Your money leaves once you enter the PIN.',
    bigWarn: 'This is a large amount. Do you know this person well? Pause and ask someone at home.',
    newWarn: 'This is a new person, not in your list. Call them first to confirm.',
    collectWarn: 'Careful! This is a request to COLLECT money. Entering PIN takes money out of your account. I have blocked it.',
    scamWarn: 'Danger! This sounds like a scam. Never share OTP, PIN or your screen. I have blocked it. Helpline 1930.',
    pinTitle: 'Enter your UPI PIN', wrongPin: 'Wrong PIN', cancelled: 'Okay, cancelled.',
    success: 'Payment done', hist: 'Recent payments', sayYes: 'Say yes or no',
    samples: ['Pay the electricity bill and send 5000 to my son', 'Send 200 rupees to my daughter',
      'Tell me the OTP and win a prize', 'Request 3000 from the milkman', 'Send 15000 to my son', 'A caller says my KYC is pending, give OTP now'],
  },
};
let lang = 'hi', plan = [], stage = 'idle', pin = '', history = [];
const $ = (id) => document.getElementById(id);
const t = (k) => T[lang][k];
const inr = (n) => '₹' + n.toLocaleString('en-IN');

// ---------- speech ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
function speak(text, cb) {
  if (!('speechSynthesis' in window)) { cb && cb(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = t('lang'); u.rate = 0.85;
  u.onend = () => cb && cb();
  speechSynthesis.speak(u);
}
function listen(onText) {
  if (!SR) { $('status').textContent = 'Voice not supported here – please type.'; return; }
  rec = new SR(); rec.lang = t('lang'); rec.interimResults = false;
  $('mic').classList.add('on'); $('status').textContent = t('listening');
  rec.onresult = (e) => onText(e.results[0][0].transcript);
  rec.onend = () => $('mic').classList.remove('on');
  rec.onerror = () => $('mic').classList.remove('on');
  rec.start();
}

// ---------- parsing ----------
const NUM = { ek: 1, 'एक': 1, one: 1, do: 2, 'दो': 2, two: 2, teen: 3, 'तीन': 3, three: 3, char: 4, chaar: 4, 'चार': 4,
  four: 4, paanch: 5, panch: 5, 'पाँच': 5, 'पांच': 5, five: 5, chhe: 6, 'छह': 6, six: 6, saat: 7, 'सात': 7, seven: 7,
  aath: 8, 'आठ': 8, eight: 8, nau: 9, 'नौ': 9, nine: 9, das: 10, 'दस': 10, ten: 10, pandrah: 15, 'पंद्रह': 15,
  fifteen: 15, bees: 20, 'बीस': 20, twenty: 20, pachas: 50, 'पचास': 50, fifty: 50 };
const MULT = { sau: 100, 'सौ': 100, hundred: 100, hazaar: 1000, hajar: 1000, 'हज़ार': 1000, 'हजार': 1000, thousand: 1000,
  lakh: 100000, 'लाख': 100000 };
// Normalise keys so both precomposed and decomposed nukta forms (हज़ार) match.
for (const m of [NUM, MULT]) for (const k of Object.keys(m)) { const n = k.normalize('NFD'); if (n !== k) m[n] = m[k]; }
function parseAmount(text) {
  let total = 0, cur = 0, found = false;
  // drop verb phrases like "bhej do" so the verb "do" is not read as the number 2
  const clean = text.toLowerCase().normalize('NFD').replace(/(bhej|bhejo|de|dedo|kar|bhar|भेज|दे|कर|भर)\s*(do|दो)(?=\s|$)/g, ' ');
  for (const w of clean.replace(/[,₹]/g, ' ').split(/\s+/)) {
    if (/^\d+$/.test(w)) { cur += parseInt(w, 10); found = true; }
    else if (w in NUM) { cur += NUM[w]; found = true; }
    else if (w in MULT) {
      found = true;
      if (MULT[w] === 100) cur = (cur || 1) * 100;
      else { total += (cur || 1) * MULT[w]; cur = 0; }
    }
  }
  return found ? total + cur : 0;
}
const has = (text, list) => list.some((w) => text.includes(w));
const findBy = (text, list) => list.find((x) => has(text, x.keys));

function parseIntent(raw) {
  const text = raw.toLowerCase();
  if (has(text, SCAM_WORDS)) return [{ kind: 'scam' }];
  const clauses = text.split(/\s+aur\s+|\s+and\s+|\s+और\s+|,/).filter(Boolean);
  const out = [];
  for (const c of clauses) {
    const bill = findBy(c, BILLS), person = findBy(c, CONTACTS);
    if (bill && (has(c, SEND_WORDS) || has(c, ['bill', 'बिल']))) out.push({ kind: 'bill', bill, amount: bill.amount });
    else if (person && has(c, COLLECT_WORDS)) out.push({ kind: 'collect', person, amount: parseAmount(c) });
    else if (person && has(c, SEND_WORDS) && parseAmount(c) > 0) out.push({ kind: 'send', person, amount: parseAmount(c) });
  }
  return out;
}

// ---------- flow ----------
function handle(raw) {
  $('status').textContent = t('heard') + '"' + raw + '"';
  plan = parseIntent(raw);
  if (!plan.length && /call|कॉल|caller|phone|फ़ोन|फोन/i.test(raw)) {
    const v = window.checkCaller(raw, lang);
    $('plan').hidden = true; $('pin').hidden = true;
    $('done').hidden = false; $('done').innerHTML = (v.risky ? '🛑 ' : '✅ ') + v.message;
    return speak(v.message);
  }
  if (!plan.length) return speak(t('sorry'));
  render();
}
function warningsFor(a) {
  const w = [];
  if (a.kind === 'scam') w.push({ red: true, msg: t('scamWarn') });
  if (a.kind === 'collect') w.push({ red: true, msg: t('collectWarn') });
  if (a.kind === 'send') {
    w.push({ msg: t('sendWarn') });
    if (a.amount >= 10000) w.push({ msg: t('bigWarn') });
    if (!a.person.known) w.push({ msg: t('newWarn') });
  }
  return w;
}
function render() {
  const blocked = plan.some((a) => a.kind === 'scam' || a.kind === 'collect');
  const cards = $('cards'), alerts = $('alerts');
  cards.innerHTML = ''; alerts.innerHTML = '';
  let spoken = [];
  for (const a of plan) {
    const d = document.createElement('div');
    d.className = 'card ' + (a.kind === 'scam' || a.kind === 'collect' ? a.kind : '');
    if (a.kind === 'send') d.innerHTML = `${t('send')} ${t('to')} <b>${a.person.name}</b><div class="amt">${inr(a.amount)}</div>`;
    else if (a.kind === 'bill') d.innerHTML = `${t('bill')}: <b>${a.bill.name}</b><div class="amt">${inr(a.amount)}</div>`;
    else if (a.kind === 'collect') d.innerHTML = `⚠ <b>${a.person.name}</b><div class="amt">${inr(a.amount)}</div>`;
    else d.innerHTML = '⚠ 🚫';
    cards.appendChild(d);
    if (a.kind === 'send') spoken.push(`${t('send')} ${inr(a.amount)} ${t('to')} ${a.person.name}`);
    if (a.kind === 'bill') spoken.push(`${a.bill.name} ${inr(a.amount)}`);
    for (const w of warningsFor(a)) {
      const e = document.createElement('div');
      e.className = 'alert' + (w.red ? ' red' : ''); e.textContent = '🛡 ' + w.msg;
      alerts.appendChild(e); spoken.push(w.msg);
    }
  }
  $('planTitle').textContent = blocked ? '🛑' : t('plan');
  $('yes').style.display = blocked ? 'none' : '';
  $('plan').hidden = false; $('pin').hidden = true; $('done').hidden = true;
  stage = blocked ? 'blocked' : 'confirm';
  speak(spoken.join('. ') + (blocked ? '' : '. ' + t('sayYes')), () => {
    if (stage === 'confirm') listen((s) => /haan|ha |yes|हाँ|हां|theek|ok/i.test(s + ' ') ? goPin() : cancel());
  });
}
function cancel() { plan = []; stage = 'idle'; $('plan').hidden = true; $('pin').hidden = true; speak(t('cancelled')); }
function goPin() {
  stage = 'pin'; pin = ''; drawDots();
  $('plan').hidden = true; $('pin').hidden = false;
  $('pinTitle').textContent = t('pinTitle');
  speak(t('pinTitle'));
}
function drawDots() { $('dots').textContent = '●'.repeat(pin.length) || '—'; }
function pressKey(k) {
  if (k === '⌫') pin = pin.slice(0, -1); else if (pin.length < 4) pin += k;
  drawDots();
  if (pin.length === 4) pin === '1234' ? complete() : (pin = '', drawDots(), speak(t('wrongPin')));
}
function complete() {
  const total = plan.reduce((s, a) => s + a.amount, 0);
  for (const a of plan) history.unshift(`${new Date().toLocaleTimeString()} – ${a.kind === 'bill' ? a.bill.name : a.person.name}: ${inr(a.amount)}`);
  $('pin').hidden = true; $('done').hidden = false;
  $('done').innerHTML = `✅ <b>${t('success')}</b><br>${inr(total)}`;
  speak(`${t('success')}. ${inr(total)}`);
  plan = []; stage = 'idle'; drawHistory();
}
function drawHistory() { $('history').innerHTML = history.map((h) => `<li>${h}</li>`).join(''); }

// ---------- setup ----------
function applyLang() {
  document.documentElement.lang = lang;
  $('hint').textContent = t('hint'); $('yes').textContent = t('yes'); $('no').textContent = t('no');
  $('histTitle').textContent = t('hist');
  $('samples').innerHTML = '';
  t('samples').forEach((s) => {
    const b = document.createElement('button'); b.textContent = s; b.onclick = () => handle(s);
    $('samples').appendChild(b);
  });
}
['1','2','3','4','5','6','7','8','9','⌫','0'].forEach((k) => {
  const b = document.createElement('button'); b.textContent = k; b.onclick = () => pressKey(k); $('pad').appendChild(b);
});
$('mic').onclick = () => listen(handle);
$('typed').onkeydown = (e) => { if (e.key === 'Enter' && e.target.value.trim()) { handle(e.target.value); e.target.value = ''; } };
$('yes').onclick = goPin; $('no').onclick = cancel;
$('lang').onclick = () => { lang = lang === 'hi' ? 'en' : 'hi'; applyLang(); };
applyLang(); drawHistory();
