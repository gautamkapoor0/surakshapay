# SurakshaPay – voice-first UPI + scam shield (prototype)

Speak "बिजली का बिल भर दो और बेटे को पाँच हज़ार भेज दो" → app parses the intent, shows large confirmation cards,
speaks scam-shield warnings, blocks collect-requests and scam phrases, then asks for a (demo) PIN.

Run: `docker compose up` → http://localhost:3000 (Chrome/Edge for voice; typing works anywhere).
No keys needed. Payments are mocked; demo PIN is 1234. Wispr Flow dictation works in the text box.
