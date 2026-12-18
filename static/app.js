/* Naija CyberShield: front-end logic (plain JavaScript, no framework).
   All text lives in lang.js (S = page text, SCN = game messages, D = interface text).
   Flask (app.py) is optional: when it serves the site, link and message checks run on the server;
   otherwise the same rules run in the browser, so the site also works by opening index.html. */
const $ = id => document.getElementById(id);
const LI = { en: 0, pcm: 1, ig: 2, yo: 3, ha: 4 };
let lang = 'en';
const tr = (k, ...a) => { const r = D[k] || [k]; let s = r[LI[lang]] || r[0]; a.forEach((v, j) => { s = s.split('{' + j + '}').join(v) }); return s };
const pageUrl = () => location.protocol.startsWith('http') ? location.href : '';
const wa = t => 'https://wa.me/?text=' + encodeURIComponent(t);
async function copy(t, b) {
  try { await navigator.clipboard.writeText(t) } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy') } catch (_) { } a.remove() }
  const old = b.dataset.l || b.textContent; b.textContent = tr('copied'); setTimeout(() => b.textContent = old, 1800)
}

/* ---------- Header ---------- */
$('mt').onclick = () => { const o = $('nav').classList.toggle('open'); $('mt').setAttribute('aria-expanded', o) };
$('nav').onclick = e => { if (e.target.tagName === 'A') $('nav').classList.remove('open') };
addEventListener('scroll', () => { const h = document.documentElement; $('sp').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%' });

/* ---------- Shield: remembers what the visitor has tried (saved on this device only) ---------- */
const SH = [['play', 'sh_play', '#home'], ['link', 'sh_link', '#tools'], ['msg', 'sh_msg', '#tools'], ['pay', 'sh_pay', '#tools'], ['help', 'sh_help', '#help'], ['family', 'sh_family', '#family'], ['buddy', 'sh_buddy', '#buddy']];
let prog = {}; try { prog = JSON.parse(localStorage.getItem('ncs') || '{}') } catch (e) { }
function done(k) { if (prog[k]) return; prog[k] = 1; try { localStorage.setItem('ncs', JSON.stringify(prog)) } catch (e) { } drawShield() }
function drawShield() {
  const n = SH.filter(x => prog[x[0]]).length;
  $('shn').textContent = n + '/' + SH.length; $('shbar').style.width = (n / SH.length * 100) + '%';
  $('shl').innerHTML = SH.map(x => `<li class="${prog[x[0]] ? 'd' : ''}"><a href="${x[2]}">${tr(x[1])}</a></li>`).join('');
  $('shm').textContent = tr(n === SH.length ? 'sh_done' : 'sh_todo');
  $('shw').hidden = n !== SH.length; $('shw').textContent = tr('sh_share'); $('shw').href = wa(tr('sh_text') + ' ' + pageUrl())
}
$('shb').onclick = () => { const o = $('shp').hidden; $('shp').hidden = !o; $('shb').setAttribute('aria-expanded', o) };

/* ---------- Scam game: 12 messages, a random 6 each round ---------- */
const ALL = [
  { f: "Your Bank", ch: "SMS", s: 1, tag: "urgency", t: `Dear customer, your account will be {{deactivated in 2 hours}}. Verify your BVN now: {{secure-bank-verify.top/login}}`, w: "Banks don’t threaten to close your account by SMS, and the link isn’t a real bank address. The short deadline stops you from thinking." },
  { f: "Chidi (buyer)", ch: "WhatsApp", s: 1, tag: "payment", t: `I have sent ₦45,000, see screenshot. {{Please send the item now}}, the alert will show later. I’m {{in a hurry}}.`, w: "Screenshots are easy to fake. Only your own bank app or statement proves money has arrived." },
  { f: "Customer Care", ch: "Call", s: 1, tag: "otp", t: `Hello, we sent a code to your phone by mistake. {{Please read it back to me}} so we can cancel it. It’s {{urgent}}.`, w: "Real staff never ask for your OTP. That code is the key to your account." },
  { f: "Your Bank", ch: "SMS", s: 0, tag: "trust", t: `Your OTP is 482913. It expires in 5 minutes. Do not share it with anyone. Our staff will never ask for it.`, w: "This one is real: you asked for it, it asks for nothing, and it warns you not to share it." },
  { f: "Easy Jobs 360", ch: "Telegram", s: 1, tag: "toogood", t: `Earn {{₦50,000 daily}} from your phone. {{No experience needed}}. {{Pay ₦5,000 registration}} to start today.`, w: "Great pay for easy work plus a fee to “start” is a classic job scam. Real employers never charge you to work." },
  { f: "Data Plan", ch: "SMS", s: 0, tag: "trust", t: `Your data bundle renews tomorrow. Manage or cancel it in the official app.`, w: "This one is real: no link, no payment demand and no pressure. It points you to the app you already use." },
  { f: "Quick Capital", ch: "WhatsApp", s: 1, tag: "toogood", t: `{{Double your money in 24 hours}}. Invest ₦20,000 today and get ₦40,000 tomorrow. {{Only 10 slots left}}, pay now to join.`, w: "No real investment doubles your money in a day. Fake slots and deadlines are there to make you pay before you think." },
  { f: "FastLoan 24", ch: "SMS", s: 1, tag: "advance", t: `Your loan of ₦100,000 is approved! First {{pay ₦3,000 insurance fee}}. The app also needs {{access to your contacts}}.`, w: "Real lenders never ask for a fee before you get the money, and loan scams often steal your contacts to pressure you." },
  { f: "Aunty Ngozi (new number)", ch: "WhatsApp", s: 1, tag: "secrecy", t: `It’s me. I’m in an emergency. {{Send ₦30,000}} to this account now and {{don’t tell anyone}}. I’ll explain later.`, w: "A new number, an emergency and a request for secrecy is the classic family scam. Call the person on the number you already have." },
  { f: "Network Alert", ch: "SMS", s: 1, tag: "link", t: `Your SIM will be barred in 24 hours unless you link your NIN. Update now: {{simlink-ng.xyz/nin}}`, w: "The link isn’t an official address and the threat is meant to scare you into typing your details. Only use your network’s official app or shop." },
  { f: "Your Bank", ch: "SMS", s: 0, tag: "trust", t: `Your account was debited ₦5,000 at 14:02. If this wasn’t you, call the number on the back of your card.`, w: "This one is real: it informs you, has no link and sends you to the number on your own card." },
  { f: "Tunde", ch: "WhatsApp", s: 0, tag: "trust", t: `Running late. Will call you when I park.`, w: "This one is real: it asks for nothing and comes from someone you know. Not every message is a scam." }];
ALL.forEach((m, k) => m.id = k);
const txt = m => lang === 'en' ? [m.t, m.w] : SCN[lang][m.id];
let M = [], i = 0, score = 0, miss = {}, ans = {};
const shuf = a => [...a].sort(() => Math.random() - .5);
function newRound() { M = shuf([...shuf(ALL.filter(x => x.s)).slice(0, 4), ...shuf(ALL.filter(x => !x.s)).slice(0, 2)]); i = 0; score = 0; miss = {}; ans = {} }
const flag = t => t.replace(/\{\{/g, '<mark>').replace(/\}\}/g, '</mark>'), plain = t => t.replace(/\{\{|\}\}/g, '');
function drawDots() { $('dots').innerHTML = M.map((_, k) => `<i class="${ans[k] ? (ans[k].ok ? 'ok' : 'bad') : (k === i ? 'cur' : '')}"></i>`).join('') }
function show() {
  drawDots(); if (i >= M.length) return result();
  const m = M[i]; $('cnt').textContent = tr('msgOf', i + 1, M.length);
  $('screen').innerHTML = `<div class="from"><b>${m.f}</b><small>${m.ch}</small></div><div class="bubble" id="bub">${plain(txt(m)[0])}</div><div class="ans"><button data-a="1">${tr('scam')}</button><button data-a="0">${tr('legit')}</button></div><div id="fb" aria-live="polite"><p>${tr('hint')}</p></div>`;
  document.querySelectorAll('.ans button').forEach(b => b.onclick = () => answer(+b.dataset.a));
  if (ans[i]) reveal();
}
function answer(a) { const m = M[i], ok = a === m.s; ans[i] = { a, ok }; if (ok) score++; else miss[m.s ? m.tag : 'trust'] = 1; reveal() }
function reveal() {
  const m = M[i], r = ans[i], t = txt(m);
  document.querySelectorAll('.ans button').forEach(b => b.disabled = true); drawDots();
  if (m.s) $('bub').innerHTML = flag(t[0]);
  $('fb').innerHTML = `<p class="v ${r.ok ? 'g' : 'b'}">${tr(m.s ? 'rs' : 'rr', tr(r.ok ? 'ok' : 'no'))}</p><p>${m.s ? tr('flagsIntro') + ' ' : ''}${t[1]}</p><button class="btn btn-primary" id="nx">${tr(i < M.length - 1 ? 'next' : 'see')}</button>`;
  $('nx').onclick = () => { i++; show() }; $('nx').focus();
}
function result() {
  const rank = tr('rank' + (score === M.length ? 0 : score >= 4 ? 1 : score >= 2 ? 2 : 3));
  const plan = [...Object.keys(miss).map(k => tr('adv_' + k)), tr('def1'), tr('def2'), tr('def3')].slice(0, 3);
  $('cnt').textContent = tr('yres'); done('play');
  $('screen').innerHTML = `<p style="margin:0;color:var(--muted)">${tr('spot')}</p><p class="big">${score}/${M.length}</p><p class="v">${rank}</p><p style="font-size:13px;margin:4px 0">${tr('planLbl')}</p><ol class="plan">${plan.map(p => '<li>' + p + '</li>').join('')}</ol><div class="row"><button class="btn btn-primary" id="ch" data-l="${tr('challenge')}">${tr('challenge')}</button><button class="btn btn-ghost" id="re">${tr('again')}</button><a class="btn btn-ghost" id="wr" target="_blank" rel="noopener">WhatsApp</a></div>`;
  const st = tr('shareScore', score, M.length, rank) + ' ' + pageUrl();
  $('re').onclick = () => { newRound(); show() }; $('ch').onclick = e => copy(st, e.target); $('wr').href = wa(st);
}

/* ---------- LinkShield and ScamCheck (same rules as app.py) ---------- */
async function remote(path, body) {
  if (!location.protocol.startsWith('http')) return null;
  try { const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return r.ok ? await r.json() : null } catch (e) { return null }
}
const box = (h, l, c) => `<div class="result-box"><strong style="color:${c}">${h}</strong><ul>${l.map(x => '<li>' + x + '</li>').join('')}</ul></div>`;
function linkFlags(v) {
  let u; try { u = new URL(/^[a-z]+:\/\//i.test(v) ? v : 'http://' + v) } catch (e) { return null }
  const h = u.hostname.toLowerCase(), f = [];
  if (u.protocol !== 'https:') f.push('lf1');
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) f.push('lf2');
  if (v.includes('@')) f.push('lf3');
  if (h.includes('xn--')) f.push('lf4');
  if ((h.match(/-/g) || []).length >= 3) f.push('lf5');
  if (h.split('.').length > 4) f.push('lf6');
  if (/^(bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy|cutt\.ly)$/.test(h)) f.push('lf7');
  if (/(login|verify|secure|update|bvn|otp|wallet|account)/.test(h)) f.push('lf8');
  if (/\.(top|xyz|click|work|loan|zip)$/.test(h)) f.push('lf9');
  return f;
}
const RULES = [[/(urgent|immediately|within \d+ ?(hours?|mins?|minutes?)|expire|suspend|deactivat|blocked|restricted|final notice|last warning)/i, 'mf1'], [/(otp|\bpin\b|password|bvn|\bnin\b|cvv|card number|verification code)/i, 'mf2'], [/(send|transfer|pay|deposit)[^.]{0,40}(₦|\$|naira|ngn|fee|\d{3,})/i, 'mf3'], [/(https?:\/\/|www\.|bit\.ly|\.com\b|\.top\b)/i, 'mf4'], [/(you have won|winner|congratulations|lottery|giveaway|free (money|data|airtime))/i, 'mf5'], [/(don'?t tell|do not tell|keep (this )?secret|confidential)/i, 'mf6'], [/(earn|make)[^.]{0,30}(daily|per day|weekly)|no experience/i, 'mf7']];
const msgFlags = t => RULES.filter(x => x[0].test(t)).map(x => x[1]);
$('lb').onclick = async () => {
  const v = $('li').value.trim(), r = $('lr');
  if (!v) { r.innerHTML = box(tr('l_empty'), [], 'var(--muted)'); return }
  let res = await remote('/api/check-link', { url: v });
  if (!res) { const f = linkFlags(v); res = { valid: f !== null, flags: f || [] } }
  done('link');
  if (!res.valid) { r.innerHTML = box(tr('l_inv'), [tr('l_invsub')], 'var(--red)'); return }
  r.innerHTML = res.flags.length ? box(tr('l_found', res.flags.length), res.flags.map(tr), 'var(--red)') + `<p style="font-size:12px;color:var(--muted)">${tr('l_adv')}</p>` : box(tr('l_none'), [tr('l_nonesub')], 'var(--green)');
};
$('mb').onclick = async () => {
  const v = $('mi').value.trim(), r = $('mr');
  if (!v) { r.innerHTML = box(tr('m_empty'), [], 'var(--muted)'); return }
  let res = await remote('/api/check-message', { text: v });
  if (!res) res = { flags: msgFlags(v) };
  done('msg'); const f = res.flags;
  r.innerHTML = !f.length ? box(tr('m_none'), [tr('m_nonesub')], 'var(--green)') : box(tr(f.length >= 3 ? 'mv3' : f.length == 2 ? 'mv2' : 'mv1'), f.map(tr), f.length >= 2 ? 'var(--red)' : '#ffb347') + `<p style="font-size:12px;color:var(--muted)">${tr('m_adv')}</p>`;
};

/* ---------- PaymentShield: seller checklist before releasing goods ---------- */
const PS = ['ps1', 'ps2', 'ps3', 'ps4', 'ps5']; let psTick = [0, 0, 0, 0, 0];
function psVerdict() { const all = psTick.every(Boolean); $('psv').className = 'callout' + (all ? ' go' : ''); $('psv').textContent = tr(all ? 'ps_go' : 'ps_wait'); if (all) done('pay') }
function renderPS() {
  $('psl').innerHTML = `<p class="ps-intro">${tr('ps_intro')}</p>` + PS.map((k, j) => `<label class="ps-i"><input type="checkbox" data-j="${j}"${psTick[j] ? ' checked' : ''}><span>${tr(k)}</span></label>`).join('');
  $('psl').querySelectorAll('input').forEach(c => c.onchange = () => { psTick[+c.dataset.j] = c.checked ? 1 : 0; psVerdict() }); psVerdict();
}

/* ---------- First-hour guide ---------- */
let gsel = 0; const tabs = $('tabs');
function renderGuide() {
  tabs.innerHTML = '';
  [1, 2, 3, 4].forEach((n, j) => { const b = document.createElement('button'); b.textContent = tr('gt' + n); b.setAttribute('aria-pressed', j === gsel); b.onclick = () => { gsel = j; renderGuide(); done('help') }; tabs.appendChild(b) });
  $('steps').innerHTML = [1, 2, 3, 4].map(n => '<li>' + tr('gs' + (gsel + 1) + '_' + n) + '</li>').join('');
}

/* ---------- Family safe word ---------- */
const setFamily = () => { $('wa').href = wa($('fm').textContent) };
$('cp').onclick = e => { copy($('fm').textContent, e.target); done('family') };
$('wa').addEventListener('click', () => done('family'));
$('bcp').onclick = e => { copy($('bs').textContent, e.target); done('help') };   // copy the sentence to say to the bank

/* ---------- CyberBuddy (offline answers; translations are drafts for native-speaker review) ---------- */
const BA = [
  [/\botp\b|one-time|\bpin\b|password/i, { en: "Never share your OTP, PIN or password with anyone—not even someone claiming to be bank staff. Open your bank's official app or contact the bank using a trusted number.", pcm: "No share your OTP, PIN or password with anybody—even person wey claim say e be bank staff. Open your bank official app or contact the bank with correct number.", ig: "Ekwela onye ọ bụla OTP, PIN ma ọ bụ paswọọdụ gị. Ọ bụrụ na mmadụ asị na ọ bụ onye ọrụ ụlọ akụ, nyochaa ya site na ngwa ụlọ akụ ma ọ bụ nọmba gọọmentị.", yo: "Má ṣe fún ẹnikẹ́ni ní OTP, PIN tàbí ọ̀rọ̀ aṣínà rẹ. Bí ẹnì kan bá sọ pé òṣìṣẹ́ banki ni, jẹ́rìí rẹ̀ nípasẹ̀ app tàbí nọ́mbà banki tó jẹ́ òótọ́.", ha: "Kada ka ba kowa OTP, PIN ko kalmar sirrinka. Idan wani ya ce ma'aikacin banki ne, ka tabbatar ta manhajar banki ko lambar banki ta hukuma." }],
  [/transfer|payment|bank alert|screenshot/i, { en: "Do not rely on a screenshot or SMS alone. Check your balance and transaction history in your official banking app, or contact your bank through its official channel.", pcm: "No trust screenshot or SMS alone. Check your balance and transaction history inside your bank official app, or contact your bank through correct channel.", ig: "Atụkwasịla obi naanị na screenshot ma ọ bụ SMS. Lelee ego gị na akụkọ azụmahịa n'ime ngwa ụlọ akụ gị.", yo: "Má ṣe gbẹ́kẹ̀ lé screenshot tàbí SMS nìkan. Ṣàyẹ̀wò ìwọ̀ntúnwọ̀nsì àti ìtàn ìṣòwò rẹ nínú app banki rẹ.", ha: "Kada ka dogara da hoton shaida ko SMS kawai. Duba ma'auni da tarihin ciniki a manhajar bankinka." }],
  [/phishing|link/i, { en: "Phishing is a trick that uses a fake message or website to make people reveal information or send money. Don't open unexpected links; visit the organisation's official website yourself.", pcm: "Phishing na be trick wey fake message or website dey use make person drop private info or send money. No open link wey you no expect; go the official website yourself.", ig: "Phishing bụ aghụghọ e ji ozi ma ọ bụ weebụsaịtị adịgboroja nweta ozi nzuzo ma ọ bụ ego. Emeghela njikọ ị na-atụghị anya ya.", yo: "Phishing jẹ́ ẹ̀tàn tó ń lo ìfiránṣẹ́ tàbí ojúlé èké láti gba ìsọfúnni àṣírí tàbí owó. Má ṣe ṣí link tí o kò retí.", ha: "Phishing dabara ce ta amfani da saƙo ko shafin bogi don yaudarar mutane su bayar da bayanan sirri ko kuɗi. Kada ka buɗe hanyar haɗi da ba ka zata ba." }],
  [/scammed|hacked|lost money|stolen/i, { en: "Act fast: call your bank on its official number, change the passwords involved, and keep screenshots as evidence. Open the “Been scammed?” section on this page for step-by-step help.", pcm: "Act fast: call your bank with their official number, change the passwords wey involved, and keep screenshots as evidence. Open the “Dem don scam me?” section for this page for step-by-step help.", ig: "Mee ngwa ngwa: kpọọ ụlọ akụ gị n’ọnụ ọgụgụ ha e kwadoro, gbanwee paswọọdụ ndị metụtara, ma debe screenshot dị ka ihe akaebe. Mepee akụkụ “Ha aghọgbuola m?” n’ihuakwụkwọ a maka enyemaka nzọụkwụ site na nzọụkwụ.", yo: "Ṣe kíákíá: pe banki rẹ lórí nọ́mbà àṣẹ wọn, yí àwọn ọ̀rọ̀ aṣínà tó kàn padà, kí o sì pa àwọn screenshot mọ́ gẹ́gẹ́ bí ẹ̀rí. Ṣí abala “Wọ́n ti tàn mí jẹ?” lórí ojúewé yìí fún ìrànlọ́wọ́ ìgbésẹ̀-ní-ìgbésẹ̀.", ha: "Yi gaggawa: kira bankinka a lambarsu ta hukuma, canza kalmomin sirrin da abin ya shafa, ka kuma ajiye hotunan shaida. Buɗe sashen “An zambace ni?” a wannan shafi don taimako mataki-mataki." }]];
const BG = { en: "I can help with phishing, suspicious links, passwords, OTP safety and fake payment alerts. Ask one question at a time. Do not paste private information, passwords or real OTPs here.", pcm: "I fit help with phishing, suspicious links, password safety, OTP matter and fake payment alert. Ask one question at a time. No paste your private info, password or real OTP here.", ig: "Enwere m ike inyere gị aka gbasara phishing, njikọ na-enyo enyo, nchekwa paswọọdụ na ozi ịkwụ ụgwọ adịgboroja. Etinyela ozi nzuzo gị ebe a.", yo: "Mo lè ṣàlàyé phishing, àwọn link tó ń ṣiyèméjì, ààbò ọ̀rọ̀ aṣínà àti ìkìlọ̀ ìsanwó èké. Má ṣe fi ìsọfúnni àṣírí síbí.", ha: "Zan iya taimaka da bayani kan phishing, hanyoyin haɗi masu shakku, tsaron kalmar sirri da sanarwar biyan kuɗi na bogi. Kada ka saka bayanan sirri a nan." };

let wel = null;
function say(t, who) { const d = document.createElement('div'); d.className = 'chat-bubble ' + who; d.textContent = t; $('cl').appendChild(d); $('cl').scrollTop = $('cl').scrollHeight; return d }
$('cf').onsubmit = e => {
  e.preventDefault(); const q = $('ci').value.trim(); if (!q) return; done('buddy'); say(q, 'user'); $('ci').value = '';
  const m = BA.find(x => x[0].test(q)); say(m ? (m[1][lang] || m[1].en) : (BG[lang] || BG.en), 'bot')
};

/* ---------- Safety reminders banner (rotates; pauses on hover or focus; no auto-rotation if reduced motion is on) ---------- */
let qi = Math.floor(Math.random() * Q.length), qtimer = null;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
function drawQuote() {
  const t = $('qt'); t.textContent = Q[qi][LI[lang]] || Q[qi][0]; t.classList.remove('f'); void t.offsetWidth; t.classList.add('f');
  $('qk').textContent = tr('qlabel'); $('qp').setAttribute('aria-label', tr('qprev')); $('qn').setAttribute('aria-label', tr('qnext'));
  $('qd').innerHTML = Q.map((_, k) => `<i class="${k === qi ? 'cur' : ''}"></i>`).join('');
}
function moveQuote(d) { qi = (qi + d + Q.length) % Q.length; drawQuote() }
function startQuotes() { clearInterval(qtimer); if (!reduceMotion) qtimer = setInterval(() => moveQuote(1), 7000) }
$('qp').onclick = () => { moveQuote(-1); startQuotes() }; $('qn').onclick = () => { moveQuote(1); startQuotes() };
$('quotes').addEventListener('mouseenter', () => clearInterval(qtimer)); $('quotes').addEventListener('mouseleave', startQuotes);
$('quotes').addEventListener('focusin', () => clearInterval(qtimer)); $('quotes').addEventListener('focusout', startQuotes);

/* ---------- Kids' corner: pictures plus a Listen button for children who cannot read yet ---------- */
const KID_PICS = ['🛑', '🤔', '🙋', '🔑', '🏠'], KID_COLOURS = ['red', 'yellow', 'green', 'blue', 'purple'];
const VOICE_LANG = { en: 'en', pcm: 'en', ig: 'ig', yo: 'yo', ha: 'ha' };
function renderKids() {
  $('kidsGrid').innerHTML = KID_PICS.map((p, k) => `<article class="kid-card ${KID_COLOURS[k]}"><div class="kid-pic" aria-hidden="true">${p}</div><p class="kid-text">${tr('kid' + (k + 1))}</p><button class="btn btn-primary" type="button" data-k="${k}">🔊 ${tr('kidListen')}</button></article>`).join('');
  $('kidsGrid').querySelectorAll('button').forEach(b => b.onclick = () => listen(+b.dataset.k));
}
function readAloud(n) {
  if (!('speechSynthesis' in window)) { $('kidNote').textContent = tr('kidNoVoice'); return }
  const want = VOICE_LANG[lang], voices = speechSynthesis.getVoices();
  const own = voices.find(v => v.lang.toLowerCase().startsWith(want));
  const voice = own || voices.find(v => v.lang.toLowerCase().startsWith('en'));
  const useEnglish = want !== 'en' && !own;                      // no voice for this language: read the English sentence instead
  const u = new SpeechSynthesisUtterance(D['kid' + n][useEnglish ? 0 : LI[lang]]);
  if (voice) { u.voice = voice; u.lang = voice.lang }
  u.rate = 0.85;                                              // a little slower for children
  $('kidNote').textContent = useEnglish ? tr('kidNoVoice') : '';
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
function listen(k) {
  const n = k + 1, audio = new Audio('static/audio/' + lang + '-' + n + '.mp3');   // your own recording is played first, if it exists
  let fell = false; const fallback = () => { if (fell) return; fell = true; readAloud(n) };
  audio.addEventListener('error', fallback); audio.play().catch(fallback);
}

/* ---------- Language switcher ---------- */
function applyLang(l) {
  lang = l; document.documentElement.lang = l === 'pcm' ? 'en' : l;
  document.querySelectorAll('[data-t]').forEach(n => {
    if (n.dataset.en === undefined) n.dataset.en = n.innerHTML;
    const row = S[n.dataset.t]; n.innerHTML = (l === 'en' || !row || !row[LI[l] - 1]) ? n.dataset.en : row[LI[l] - 1];
    if (n.dataset.l !== undefined) n.dataset.l = n.textContent
  });
  $('ci').placeholder = tr('askPh'); $('mi').placeholder = tr('msgPh'); $('lr').innerHTML = ''; $('mr').innerHTML = '';
  renderGuide(); renderPS(); show(); drawShield(); setFamily(); drawQuote(); renderKids();
  if (wel && $('cl').children.length === 1) wel.textContent = tr('welcome');
  try { localStorage.setItem('ncl', l) } catch (e) { }
}
$('lang').onchange = e => applyLang(e.target.value);

/* ---------- Start ---------- */
newRound(); wel = say(D.welcome[0], 'bot');
let saved = 'en'; try { saved = localStorage.getItem('ncl') || 'en' } catch (e) { }
if (!(saved in LI)) saved = 'en';
$('lang').value = saved; applyLang(saved); startQuotes();
