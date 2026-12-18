# Naija CyberShield: explained like you're 10

Read this slowly, once per file, with the code open next to it.
Goal: after reading, you can point at any part and say what it does and why.

---

## 1. The big picture: a website is a house

| Part | House | What it does |
|---|---|---|
| **HTML** (`index.html`) | The bricks and rooms | Says WHAT is on the page: headings, buttons, text, pictures |
| **CSS** (`static/style.css`) | Paint, furniture, lighting | Says how it LOOKS: colours, sizes, spacing, phone layout |
| **JavaScript** (`static/app.js`) | Electricity and a brain | Makes things HAPPEN: the game, the tools, the language switch |
| **Translations** (`static/lang.js`) | A dictionary on a shelf | Holds every sentence in 5 languages |
| **Python / Flask** (`app.py`) | A helper in the back room | Optional: does the link and message checks on a server |

Remember this sentence for judges: **"HTML is the structure, CSS is the style, JavaScript is the behaviour, and Python is the optional back room."**

---

## 2. The folder map

```
naija-cybershield/
  index.html          the page
  app.py              the optional Python server
  tests.py            checks the server is correct
  requirements.txt    tells Python "install Flask"
  README.md           instructions
  static/
    style.css         the design
    app.js            the behaviour
    lang.js           the translations
    effects.js        rain and fade-in
    images/           pictures
    guides/           downloadable guides
```

---

## 3. `index.html`: the bricks

### The tags
Tags are like labelled boxes.
- `<h1>` = the biggest heading. `<h2>`, `<h3>` = smaller ones.
- `<p>` = a paragraph. `<button>` = something you can press.
- `<section>` = a big room of the page (hero, tools, learn...).
- `<img>` = a picture. `alt="..."` describes it for people who can't see it.
- `<a href="...">` = a link.

### Two special labels: `id` and `data-t`
- **`id="lb"`** is a name tag. JavaScript says "find the thing named `lb`" and gets that button.
  Every important thing has one: `#li` (link box), `#lb` (link button), `#lr` (link result), `#mi`, `#mb`, `#mr` (same for messages), `#screen` (the phone screen), `#lang` (language menu)...
- **`data-t="12"`** means "the translation for this lives in row 12 of the dictionary". When you pick a language, JavaScript swaps the text using that number.

### The bottom of the page
```html
<script src="static/lang.js"></script>
<script src="static/app.js"></script>
```
Order matters: `app.js` USES the dictionary, so the dictionary must load first. It's like laying the table before serving food.

### The rooms (sections), top to bottom
1. **Header**: logo, menu, language picker.
2. **Hero**: big title plus the **phone game**.
3. **Quote band**: the rotating safety lines.
4. **Why**: three cards saying why this site is different.
5. **Tools**: LinkShield, ScamCheck, PaymentShield.
6. **Learn**: image cards plus downloadable guides.
7. **Been scammed?**: the first-hour guide.
8. **Family**: the safe word.
9. **CyberBuddy**: the chat helper.
10. **Footer**, plus the floating **Shield** badge.

---

## 4. `static/style.css`: the paint

### Variables (colour labels)
At the top: `--cyan`, `--panel`, `--ink`... These are named paint pots. Instead of writing the same colour 50 times, we write `var(--cyan)`. Change the pot, and every place changes.

### Classes
`class="btn btn-primary"` means "use the button style called btn, and the main colour version". In CSS a class starts with a dot: `.btn { ... }`.

### Layout words
- **flex**: puts things in a row (like kids standing in a line).
- **grid**: puts things in rows and columns (like a chocolate bar).
- **gap**: the space between items.
- **border-radius**: rounded corners.

### Phone-friendly
```css
@media (max-width: 720px) { ... }
```
This means "only when the screen is narrow, like a phone, do this instead". That is called **responsive design**.

### The bottom of the file ("Additions")
Styles I added for the phone game (`.phone`, `.bubble`, `mark` = yellow highlighter for red flags), the checklist, the Shield badge, and the quote band.

### Gentle motion
`@media (prefers-reduced-motion...)` means: if someone's device says "I don't like animations", we respect it.

---

## 5. `static/lang.js`: the dictionary

It has four boxes of words.

- **`S`**: page text. `S[12] = [pidgin, igbo, yoruba, hausa]`. (English is already in the HTML.)
- **`SCN`**: the 12 game messages, for each language: `[message, explanation]`.
  Inside a message, `{{double curly brackets}}` mark the red-flag words. The game turns them into yellow highlights.
- **`D`**: words that JavaScript writes itself (buttons in the game, tool results, guide steps). Each row is `[English, Pidgin, Igbo, Yoruba, Hausa]`.
- **`Q`**: the 15 reminder lines, same 5-language rows.

**Array** = a list in square brackets `[ ... ]`. **Object** = a list with labels in curly brackets `{ name: value }`. This file is mostly lists and labelled lists.

---

## 6. `static/app.js`: the brain (go block by block)

### A. Little helpers
```js
const $ = id => document.getElementById(id);
```
A **shortcut**. `$('lb')` = "go find the thing named lb".

```js
const tr = (key, ...a) => ...
```
`tr` means **translate**. `tr('next')` finds the row named `next` in `D` and returns the word for the language we are using now. If it has `{0}` inside, it fills in the number you give it.

`copy()` copies text to your clipboard and shows "Copied!".

### B. The header
Opens and closes the phone menu, and makes the thin progress bar at the top grow as you scroll.

### C. The Shield badge
- `prog` is a notebook of what you have done: `{play:1, link:1}`.
- `localStorage` is a **tiny notebook inside your browser**. It remembers things even if you close the page. Keys: `ncs` (progress) and `ncl` (language).
- `done('link')` writes "link ✔" in the notebook. `drawShield()` redraws the badge and the checklist.
- When all 7 are done, the WhatsApp share button appears.

### D. The scam game
1. **`ALL`** = the 12 messages. Each says who sent it (`f`), the app (`ch`), `s:1` if it's a scam or `s:0` if real, a `tag` (what kind of trick), the text (`t`), and the reason (`w`).
2. **`newRound()`** picks **4 scams and 2 real ones**, then shuffles them. So every round is different.
3. **`show()`** draws the current message on the phone screen with two buttons.
4. **`answer(a)`** checks your answer: right? score goes up. Wrong? it remembers which kind of trick fooled you in `miss`.
5. **`reveal()`** turns the red-flag words yellow and tells you why.
6. **`result()`** shows your score, a rank, and a **personal plan** built from your mistakes (each `tag` has advice such as `adv_otp`).

*Say to judges:* "The plan changes depending on what fooled you, so it teaches the right lesson."

### E. LinkShield and ScamCheck
- **`linkFlags(url)`** is a list of questions: Is it `https`? Does it hide behind `@`? Is it a shortened link? Does the name contain "login" or "verify"? Each "yes" adds a warning.
- **`RULES`** use **regex** (a pattern detective). `/(urgent|expire|blocked)/i` means "does the text contain any of these words, big or small letters?". Each match adds a warning like "pressure to act fast".
- **Two ways to run:**
  - If a server is running (`app.py`), `remote()` asks it.
  - If not (you just opened the file), the browser does the same checks itself. This is called a **fallback**.
- *Be honest:* these are simple rules, not a magic scanner. The page says so.

### F. PaymentShield
Five tick-boxes. Until all are ticked, it says **"Don't release yet."** When all are ticked, it says you may release the goods *if your own bank app really shows the money*. It teaches a habit; it can't detect fake alerts itself.

### G. First-hour guide
`renderGuide()` draws four buttons (clicked a link, shared an OTP, sent money, shared my ID) and four steps for the chosen one.

### H. Family safe word
Copies the message or sends it on WhatsApp using `https://wa.me/?text=...`.

### I. CyberBuddy
`BA` is a list of **pattern plus answer**. If your question matches `/phishing|link/i`, it replies with the phishing answer. No internet, no AI: just ready-made answers. We say so on the page.

### J. The quote banner
`drawQuote()` shows one line. A **timer** (`setInterval`) changes it every 7 seconds. It stops when you hover. It doesn't auto-move if the device asks for less motion.

### K. The language switcher: the clever bit
`applyLang('yo')` does this:
1. Finds every element with `data-t`.
2. Looks up its number in `S` and swaps in the Yoruba text (English is saved first so we can go back).
3. Redraws everything JavaScript wrote itself: game, guide, checklist, shield, quote.
4. Saves your choice so the site remembers it next time.

### L. Start
The last lines: make a round, restore your saved language, start the banner.

### M. `static/effects.js`: the rain and the fade-in
- A **canvas** is a blank drawing board. We draw falling letters on it, behind the page.
- One **drop** is one falling column: where it is (`y`), how fast it falls (`speed`), and its letters. Every frame we move each drop down a little and redraw. The front letter is brightest and the tail fades.
- It runs about 25 frames a second, pauses when the tab is hidden, and stops completely if the visitor's device says it prefers less motion.
- The **fade-in** uses an `IntersectionObserver`: a watcher that says "this box just scrolled into view", so we add a CSS class that fades it in.
- *Say to judges:* "The rain sets the cyber mood without a library, and it respects people who don't want animation."

---

## 7. `app.py` (Python): the back room

```python
app = Flask(__name__)
```
Starts a tiny web server.

| Route | What it does |
|---|---|
| `/` | Sends `index.html` |
| `/api/check-link` | You send a link, it returns warnings |
| `/api/check-message` | You send a message, it returns warnings |
| `/api/health` | Says "ok" (is the server awake?) |

- A **route** is a street address on the server.
- **API** = a way for programs to talk. JavaScript sends a question as **JSON** (a neat text format) and gets an answer back.
- The Python rules match the JavaScript rules, so you get the same result either way.
- **`security_headers`** adds safety rules: for example, **CSP** tells the browser "only run scripts from our own site". Think of it as a guard at the door.
- The server **doesn't save or log** anything people type. That's a privacy promise.

`tests.py` runs robot checks: "does a scammy link get warnings? does a normal message get none?". `python tests.py` should say **OK**.

---

## 8. Words to know

- **Variable**: a labelled box that holds something. `let score = 0`.
- **Function**: a recipe you can run again and again. `function show() { ... }`.
- **Event**: something that happens (a click). `button.onclick = ...` means "when clicked, do this".
- **DOM**: the page as JavaScript sees it, a tree of boxes it can change.
- **Responsive**: looks good on any screen size.
- **Fallback**: a backup plan if the first way isn't available.

---

## 9. Questions judges may ask, and simple answers

1. **What problem does it solve?** Scam tips are forgotten, and few sites say what to do after a scam works. This site makes people practise and gives first-hour steps.
2. **Why these languages?** Many people understand safety advice best in their own language.
3. **Is the scam checker accurate?** No. It's a simple rule-based helper, and it says so. It's meant to build habits, not replace the bank.
4. **How do the translations work?** Every sentence has a number or key. Choosing a language swaps the text from the dictionary.
5. **Does it work offline?** Yes. The Python server is optional.
6. **How do you protect privacy?** Nothing typed is stored or sent anywhere except the optional local server, which doesn't save it. Progress stays in the visitor's own browser.
7. **What is original?** The first-hour guide, the personal plan based on mistakes, the seller checklist, the Shield, and the five-language design.
8. **Did you use any help?** Answer honestly. You used AI assistants (ChatGPT and Claude) to plan and write, and you studied the code so you can explain and change it. **Check the contest rules about AI help before you submit.**

---

## 10. Practice (prove you understand)

1. **Change the colour**: in `style.css`, find `--cyan` and change its value. Refresh the page.
2. **Add a reminder line**: in `lang.js`, add a new row to `Q` with **5** texts (English, Pidgin, Igbo, Yoruba, Hausa).
3. **Add a game message**: add one to `ALL` in `app.js`, and add its translation in **the same position** in all four lists of `SCN`. If you skip a language, the game will break in that language.
4. **Change the banner speed**: in `app.js`, change `7000` to `4000`.
5. **Break it on purpose** (then undo with Ctrl+Z): delete a comma in `lang.js`, refresh, and press **F12** to open the Console. See the red error. Knowing how to read it impresses judges.

You've got this.
