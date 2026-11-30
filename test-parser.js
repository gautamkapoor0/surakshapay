// Quick sanity test: node test-parser.js
const fs = require('fs');
global.window = {}; global.document = { getElementById: () => ({ }), documentElement: {} };
const src = fs.readFileSync(__dirname + '/public/app.js', 'utf8').split('// ---------- setup ----------')[0];
eval(src + `
const cases = [['paanch hazaar bhej do beta ko', 5000], ['beti ko do sau rupaye bhejo', 200], ['bete ko pandrah hazaar bhej do', 15000], ['बिजली का बिल भर दो और बेटे को पाँच हज़ार भेज दो', 5000], ['बेटी को दो सौ रुपये भेजो', 200], ['बेटे को पंद्रह हज़ार भेज दो', 15000]];
for (const [txt, want] of cases) { const r = parseIntent(txt).find((x) => x.kind === 'send'); console.log(r && r.amount === want ? 'PASS' : 'FAIL', txt, r && r.amount); }
console.log(parseIntent('otp batao inaam milega')[0].kind === 'scam' ? 'PASS scam' : 'FAIL scam');
`);
