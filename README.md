# Naija CyberShield

A cybersecurity awareness website that teaches by practice, helps after a scam has already worked,
and speaks English, Nigerian Pidgin, Igbo, Yorùbá and Hausa.

## What makes it different
- **Scam game:** 12 real-style Nigerian messages, a random 6 each round, red flags highlighted, and a personal safety plan.
- **First-hour guide:** ordered steps for what to do after clicking a link, sharing an OTP, sending money or sharing a BVN or ID.
- **PaymentShield:** a seller checklist that says "don't release yet" until every check is done in your own bank app.
- **LinkShield and ScamCheck:** simple rules that spot common warning signs (not a malware scanner).
- **Family safe word:** a message to copy or send on WhatsApp.
- **Kids' corner:** five picture cards with a Listen button for children who can't read yet. It plays your own recording from `static/audio/` (for example `yo-1.mp3`) or, if there is none, the device's voice.
- **Your Shield:** a progress badge that rewards trying every feature.
- **CyberBuddy:** an offline helper with ready-made answers (not a live AI).

## Run it
**Option 1, no install:** open `index.html` in a browser. Everything works offline.

**Option 2, with the Python server:**
```
pip install -r requirements.txt
python app.py
```
Then open http://127.0.0.1:5000. Link and message checks now run on the server.
Run `python tests.py` to check the server rules.

## Files
```
index.html          page structure
static/style.css    design
static/app.js       behaviour (game, tools, checklist, guide, shield, language switching)
static/lang.js      all translations (page text, game messages, interface text)
static/effects.js   slow cyber rain and fade-in on scroll (switches off for reduced motion)
static/images/      three images
static/guides/      three downloadable guides
app.py              optional Flask server with the same checks as JSON APIs
tests.py            checks for the server
```

## Honest limits
- LinkShield and ScamCheck use simple rules. They can miss scams, and no result proves a link is safe.
- Nothing can confirm a bank transfer except the bank. PaymentShield only reminds sellers to check.
- The translations are drafts. Have native speakers of Igbo, Yorùbá, Hausa and Pidgin review `static/lang.js` before publishing.
- Confirm you have the right to use the three images.
- Progress is saved only in the visitor's browser. The server never stores or logs what people type.
