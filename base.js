// Shared behaviour for Concepts A, B and C: phone menu, booking form, cost guide, what's on, menu search, photo labels. No libraries.
// Effects that belong to one concept live in that concept's own script.js.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const { wa, endpoint, mail, tel, phone: shown, reply } = document.body.dataset;

  /* photo labels on or off, remembered for this browser */
  const tags = $('.tags');
  const setTags = (on) => { document.documentElement.classList.toggle('no-tags', !on); tags?.setAttribute('aria-pressed', on); };
  if (tags) try { if (localStorage.getItem('dt-tags') === 'off') setTags(false); } catch {}
  if (tags) tags.addEventListener('click', () => { const on = tags.getAttribute('aria-pressed') !== 'true'; setTags(on); try { localStorage.setItem('dt-tags', on ? 'on' : 'off'); } catch {} });

  /* windows */
  const wire = (d) => { d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); return d; };
  const menu = wire($('#menu')), burger = $('.burger');
  burger.addEventListener('click', () => { menu.showModal(); burger.setAttribute('aria-expanded', 'true'); });
  menu.addEventListener('close', () => burger.setAttribute('aria-expanded', 'false'));
  $('.explore')?.addEventListener('click', (e) => { e.preventDefault(); menu.showModal(); });
  { const cue = $('.cue'); if (cue) { // it goes once the guest scrolls, and it never sits on top of a button or a field
    const covers = () => { const r = cue.getBoundingClientRect(), y = innerHeight - r.height; return innerWidth >= 900 && $$('main .btn, main input, main select, main textarea').some((e) => { const b = e.getBoundingClientRect(); return b.width && b.left < r.right + 6 && b.right > r.left - 6 && b.top < innerHeight - 24 && b.bottom > y + 6; }); };
    let blocked = false; const set = () => cue.classList.toggle('gone', blocked || scrollY > 30), look = () => { if (scrollY <= 30) blocked = covers(); set(); };
    addEventListener('scroll', set, { passive: true }); addEventListener('resize', look); document.fonts?.ready.then(look); look(); } }
  $$('nav a', menu).forEach((a) => a.addEventListener('click', () => menu.close()));

  const X = '<button type="button" class="x" data-close aria-label="Close"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M6 6l16 16M22 6L6 22"/></svg></button>';
  const pad = (n) => String(n).padStart(2, '0'), iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, today = () => iso(new Date());
  const worded = (v) => new Date(`${v}T12:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const toast = (t) => { $('.toast')?.remove(); const x = make('p', { className: 'toast', textContent: t }); x.setAttribute('role', 'status'); ($('dialog[open]') || document.body).append(x); setTimeout(() => x.remove(), 3200); };
  // hand a plan to the group: the phone's own share sheet, or copied text
  const pass = async (text) => { if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(text); toast('Copied. Paste it into your chat or email.'); } catch { const t = make('textarea', { value: text }); t.style.cssText = 'position:fixed;opacity:0'; ($('dialog[open]') || document.body).append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); toast(ok ? 'Copied. Paste it into your chat or email.' : 'Copying is blocked in this browser.'); } };

  /* The booking form. Each job shows only the questions it needs.
     job: [button, form title, send button, questions]. A question is: date, guests, time, occasion, meals, days, place, eat, extras, look */
  const JOBS = {
    table: ['A table', 'Book a table', 'Request this table', ['date', 'guests', 'time'], 'dining'],
    party: ['A party or event', 'Plan your party or event', 'Send my party request', ['occasion', 'date', 'guests', 'extras'], 'birthday-graduation'],
    dhow: ['A dhow ride', 'Book a dhow ride', 'Request this ride', ['date', 'guests', 'time', 'extras'], 'dhow'],
    night: ['A night out', 'Hold a table for a night out', 'Request this table', ['look', 'date', 'guests'], 'entertainment'],
    work: ['A work group', 'Meals for a work group', 'Ask for a quote', ['date', 'days', 'guests', 'meals', 'extras'], 'corporate'],
    catering: ['Catering at my place', 'Catering at your place', 'Ask for a quote', ['place', 'date', 'guests', 'eat', 'extras'], 'catering'],
    call: ['A phone call', 'We will call you', 'Ask for a call', ['when'], 'call'],
    ask: ['A question', 'Ask us a question', 'Send my question', [], 'other'],
  };
  const KINDS = [['birthday-graduation', 'Birthday'], ['graduation', 'Graduation'], ['mbuzi', 'Mbuzi party'], ['gala', 'Gala or awards night'], ['cocktail-white', 'Cocktail or white party'], ['sundowner', 'Sundowner'], ['party-other', 'Something else']];
  const jobOf = (type) => (KINDS.some(([k]) => k === type) ? 'party' : Object.keys(JOBS).find((k) => JOBS[k][4] === type) || '');
  const TIMES = { table: ['Lunch', 'Afternoon', 'Evening', 'Not sure yet'], dhow: ['Morning', 'Afternoon', 'Around sunset', 'Not sure yet'], call: ['Morning', 'Afternoon', 'Evening'] };
  const EXTRAS = { gala: ['I need a written quote', 'A place for speeches and prizes', 'A microphone and sound', 'Drinks', 'My date can move'], party: ['Food for everyone', 'Drinks', 'A cake', 'Music', 'A dhow ride', 'My date can move'], dhow: ['Tell me the price first', 'Tell me about life jackets and safety', 'We would like to eat afterwards'], work: ['I need a written quote', 'Some guests have special diets'], catering: ['I need a written quote', 'There is a kitchen we can use', 'There is power and water', 'Some guests have special diets'] };
  const field = (n, label, ctrl, opt) => `<div data-q="${n}"><label for="q-${n}">${label}${opt ? ' <i>(optional)</i>' : ''}</label>${ctrl}<p class="err" id="qe-${n}" hidden></p></div>`;
  const at = (n) => `id="q-${n}" name="${n}" aria-describedby="qe-${n}"`;
  const pick = (name, v, l, kind = 'checkbox') => `<label class="pick"><input type="${kind}" name="${name}" value="${v}"><span>${l}</span></label>`;

  // On the contact page the form sits in the page. Everywhere else it opens in a window.
  const slot = $('#form-here');
  const box = slot ? make('section', { className: 'inline', id: 'enquiry' }) : wire(make('dialog', { className: 'sheet', id: 'enquiry' }));
  box.setAttribute('aria-labelledby', 'q-title');
  box.innerHTML = `${slot ? '' : X}<h2 id="q-title">Make a booking</h2><p class="book-call">Prefer to talk? <a href="tel:${tel}">Call ${shown}</a></p>
<form class="form" novalidate><div class="sum" role="alert" tabindex="-1" hidden></div>
<fieldset class="which" data-q="job"><legend>What would you like?</legend><div class="jobs">${Object.entries(JOBS).map(([k, j]) => pick('job', k, j[0], 'radio')).join('')}</div><p class="err" id="qe-job" hidden></p></fieldset>
<p class="chosen" hidden><b></b><button type="button" class="linkish">Change</button></p>
<fieldset data-q="look"><legend>What are you coming for?</legend><div class="picks-row">${[['football', 'Football'], ['karaoke', 'Karaoke'], ['pool', 'Pool'], ['dera', 'Dera Night']].map(([v, l]) => pick('look', v, l)).join('')}</div></fieldset>
${field('occasion', 'What are you celebrating?', `<select ${at('occasion')}>${KINDS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>`)}
${field('place', 'Where should we bring the food?', `<input ${at('place')} autocomplete="address-level2" placeholder="Town and area">`)}
<fieldset data-q="soon"><legend>Which day?</legend><div class="picks-row soon"></div></fieldset>
<div class="two" data-pair>${field('date', 'Date', `<input ${at('date')} type="date">`)}${field('guests', 'How many people', `<input ${at('guests')} type="number" inputmode="numeric" min="1" max="5000">`)}</div>
${field('days', 'How many days', `<input ${at('days')} type="number" inputmode="numeric" min="1" max="60">`, 1)}
<fieldset data-q="time"><legend>What time suits you?</legend><div class="picks-row q-times"></div></fieldset>
<fieldset data-q="meals"><legend>Which meals? <span class="vh">Choose any</span></legend><div class="picks-row">${['Breakfast', 'Tea breaks', 'Lunch', 'Dinner'].map((v) => pick('meals', v, v)).join('')}</div></fieldset>
${field('eat', 'What time will people eat', `<input ${at('eat')} placeholder="For example 1 pm">`, 1)}
<fieldset data-q="extras"><legend>Anything to add?</legend><div class="picks-row adds"></div></fieldset>
<div class="two">${field('name', 'Your name', `<input ${at('name')} autocomplete="name" required>`)}${field('phone', 'Phone number', `<input ${at('phone')} type="tel" autocomplete="tel" required>`)}</div>
${field('email', 'Email address', `<input ${at('email')} type="email" autocomplete="email">`, 1)}
${field('message', 'Message', `<textarea ${at('message')} rows="3" maxlength="1500"></textarea>`, 1)}
<div class="trap" aria-hidden="true"><label for="q-website">Leave this empty</label><input id="q-website" name="website" tabindex="-1" autocomplete="off"></div>
<button class="btn go" type="submit">Send my request</button>
<p class="small"><span class="once">This is a request. Your booking is confirmed when we reply${reply ? `, ${reply}` : ''}. </span>We use your details only to answer you.</p></form>
<div class="done" tabindex="-1" hidden></div>`;
  if (slot) slot.replaceWith(box); else document.body.append(box);
  const form = $('form', box), done = $('.done', box), sum = $('.sum', box), el = (n) => form.elements[n], q = (n) => $(`[data-q="${n}"]`, form);
  const chosen = () => $('input[name=job]:checked', form)?.value || '', ticks = (n) => $$(`input[name="${n}"]:checked`, form).map((x) => x.value);
  let opened = Date.now(), asked = '', worked = null; // worked: the guest's own numbers from a cost guide

  // quick days: the next Friday, Saturday and Sunday
  $('.soon', form).innerHTML = [5, 6, 0].map((day) => { const d = new Date(); d.setDate(d.getDate() + ((day - d.getDay() + 7) % 7)); return [iso(d), d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })]; }).sort().map(([v, l]) => pick('soon', v, v === today() ? `Today, ${l}` : l, 'radio')).join('');
  $('.soon', form).addEventListener('change', (e) => { el('date').value = e.target.value; check('date'); });
  el('date').addEventListener('input', () => $$('input[name=soon]', form).forEach((x) => { x.checked = x.value === el('date').value; }));

  let drawn = '';
  const lay = (fold) => {
    const k = chosen(), j = JOBS[k], has = new Set(j ? j[3] : []);
    if (has.has('when')) has.add('time'); if (['table', 'night', 'dhow'].includes(k)) has.add('soon');
    ['look', 'occasion', 'place', 'date', 'guests', 'soon', 'days', 'time', 'meals', 'eat', 'extras'].forEach((n) => { q(n).hidden = !has.has(n); }); $('[data-pair]', form).hidden = !has.has('date');
    const gala = k === 'party' && el('occasion').value === 'gala', set = gala ? 'gala' : k;
    if (set !== drawn) { drawn = set; $('.q-times', form).innerHTML = (TIMES[k] || []).map((v) => pick('time', v, v, 'radio')).join(''); $('.adds', form).innerHTML = (EXTRAS[set] || []).map((v) => pick('extras', v, v)).join(''); }
    $('legend', q('time')).textContent = k === 'call' ? 'When should we call?' : 'What time suits you?';
    $('label[for=q-date]', form).textContent = k === 'work' ? 'First day' : has.has('soon') ? 'Or another date' : 'Date'; $('label[for=q-email]', form).innerHTML = ['work', 'catering'].includes(k) ? 'Email address, for your quote <i>(optional)</i>' : 'Email address <i>(optional)</i>';
    q('email').hidden = k === 'call'; $('label[for=q-message]', form).innerHTML = k === 'ask' ? 'Your question' : k === 'call' ? 'What is it about? <i>(optional)</i>' : 'Message <i>(optional)</i>';
    $('#q-title').textContent = gala ? 'Plan a gala or awards night' : j ? j[1] : 'Make a booking'; $('button.go', form).textContent = gala ? 'Ask for a quote' : j ? j[2] : 'Send my request'; $('label[for=q-occasion]', form).textContent = gala ? 'What is the occasion?' : 'What are you celebrating?';
    $('.once', form).hidden = ['call', 'ask'].includes(k); const o = has.has('date') && !['table', 'night', 'dhow'].includes(k); if (o) $('label[for=q-date]', form).insertAdjacentHTML('beforeend', ' <i>(if you know it)</i>');
    $('.which', form).hidden = !!fold; $('.chosen', form).hidden = !fold; if (fold) $('.chosen b', form).textContent = j[0];
  };
  form.addEventListener('change', (e) => { if (e.target.name === 'job') { lay(false); check('job'); } if (e.target.name === 'occasion') lay(!$('.chosen', form).hidden); if (e.target.name === 'extras') { if (quote()) $('label[for=q-email]', form).textContent = 'Email address, for your written quote'; else lay(!$('.chosen', form).hidden); if (el('email').hasAttribute('aria-invalid')) check('email'); } hours(); });
  $('.chosen .linkish', form).addEventListener('click', () => { lay(false); $('input[name=job]:checked', form).focus(); });
  // today, a time that has already passed is not offered
  const hours = () => { const h = new Date().getHours(), now = el('date').value === today(); $$('input[name=time]', form).forEach((x) => { const gone = now && ((x.value === 'Lunch' && h >= 15) || (x.value === 'Morning' && h >= 12) || (x.value === 'Afternoon' && h >= 18)); x.disabled = gone; x.closest('.pick').hidden = gone; if (gone) x.checked = false; }); };
  const showForm = () => { done.hidden = true; form.hidden = false; $('.book-call', box).hidden = false; $('#q-title').hidden = false; };
  const preset = ({ type = '', ask = '', pick: want = '', date = '', guests = '', time = '', extra = '', days = '', place = '' }) => {
    const job = jobOf(type); if (job) { $(`input[name=job][value=${job}]`, form).checked = true; if (job === 'party') el('occasion').value = type; } else if (!slot) $$('input[name=job]', form).forEach((x) => { x.checked = false; });
    lay(!!job); if (date) { el('date').value = date; el('date').dispatchEvent(new Event('input')); } if (guests) el('guests').value = guests; if (days) el('days').value = days; if (place) el('place').value = place;
    if (want) $$('input[name=look]', form).forEach((x) => { x.checked = want.split(' ').includes(x.value); }); if (time) $$('input[name=time]', form).forEach((x) => { x.checked = x.value === time; }); if (extra) $$('input[name=extras]', form).forEach((x) => { if (extra.split('|').includes(x.value)) x.checked = true; });
    if (!el('message').value.trim() || el('message').value === asked) { el('message').value = ask; asked = ask; }
    hours();
  };
  const openForm = (o) => { showForm(); el('date').min = today(); preset(o); $$('dialog[open]').forEach((d) => d !== box && d.close());
    if (slot) box.scrollIntoView(); else { if (!box.open) { box.showModal(); try { history.pushState({ booking: 1 }, ''); } catch {} } box.scrollTop = 0; } opened = Date.now(); };
  // the phone's Back button closes the form and keeps the page
  if (!slot) { addEventListener('popstate', () => { if (box.open) box.close(); }); box.addEventListener('close', () => { if (history.state?.booking) history.back(); }); }

  el('date').min = today(); lay(false);
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-enquire]'); if (a) { e.preventDefault(); const o = { ...a.dataset, type: a.dataset.enquire }, same = (t) => (t === 'gala' ? 'gala' : jobOf(t)); if (worked && !o.guests && same(worked.type) === same(o.type)) { o.guests = worked.guests; o.ask = o.ask || worked.ask; o.days = worked.days || ''; } openForm(o); } });

  /* a booking written as one sentence hands its answers to the full form */
  $$('.plan').forEach((f) => {
    // the date reads as words; the browser's own field shows only while someone is typing in it
    const d = $('[name=date]', f), said = $('.said', f), empty = said.textContent; d.min = today(); said.hidden = false; d.parentElement.classList.add('worded');
    const say = () => { said.textContent = d.value ? new Date(`${d.value}T12:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : empty; };
    d.addEventListener('input', say); d.addEventListener('change', say); d.addEventListener('keydown', (e) => { if (e.key !== 'Tab' && e.key !== 'Enter' && e.key !== 'Escape') d.parentElement.classList.add('typing'); }); d.addEventListener('blur', () => d.parentElement.classList.remove('typing'));
    d.addEventListener('click', () => { try { d.showPicker(); } catch { d.parentElement.classList.add('typing'); } });
    f.addEventListener('submit', (e) => { e.preventDefault(); const v = new FormData(f); openForm({ type: v.get('type'), guests: v.get('guests'), date: v.get('date') }); }); });
  if (slot) { const v = Object.fromEntries(new URLSearchParams(location.search)); preset(v); }

  const need = (n) => ({ table: ['date', 'guests'], night: ['date', 'guests'], dhow: ['date', 'guests'], party: ['guests'], work: ['guests'], catering: ['place', 'guests'], ask: ['message'] }[chosen()] || []).includes(n);
  const rules = {
    job: () => (chosen() ? '' : 'Choose what you would like.'),
    place: (v) => (need('place') && v.length < 2 ? 'Tell us the town and area.' : ''),
    date: (v) => (q('date').hidden || $('[data-pair]', form).hidden ? '' : el('date').validity.badInput ? 'Enter a complete date.' : !v && need('date') ? 'Choose a day.' : v && v < today() ? 'Choose today or a later date.' : ''),
    guests: (v) => ($('[data-pair]', form).hidden ? '' : el('guests').validity.badInput || (v && (!/^\d+$/.test(v) || +v < 1 || +v > 5000)) ? 'Enter the number of people as a whole number.' : !v && need('guests') ? 'Tell us how many people. A rough number is fine.' : ''),
    name: (v) => (v.length < 2 ? 'Enter your name.' : ''),
    phone: (v) => { const d = v.replace(/\D/g, ''); return !v ? 'Enter a phone number we can reach you on.' : /[^\d\s()+.-]/.test(v) || d.length < 9 || d.length > 15 ? 'Enter a full phone number, for example 0712 345 678.' : ''; },
    email: (v) => (!v && quote() ? 'Add an email address, so we can send the written quote.' : v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? 'Check the email address. It should look like name@example.com.' : ''),
    message: (v) => (need('message') && v.length < 3 ? 'Write your question.' : ''),
  };
  const quote = () => !q('extras').hidden && ticks('extras').includes('I need a written quote');
  const value = (n) => (n === 'job' ? '' : el(n).value.trim());
  function check(n) { const m = rules[n](value(n)), p = $(`#qe-${n}`); p.textContent = m; p.hidden = !m; const t = n === 'job' ? $('.which', form) : el(n); if (m) t.setAttribute('aria-invalid', 'true'); else t.removeAttribute('aria-invalid'); return m; }
  Object.keys(rules).filter((n) => n !== 'job').forEach((n) => { el(n).addEventListener('blur', () => el(n).value && check(n)); el(n).addEventListener('input', () => { if (el(n).hasAttribute('aria-invalid')) check(n); if (!$('[aria-invalid]', form)) sum.hidden = true; }); });
  const finish = (title, ...nodes) => { done.replaceChildren(make('h2', { textContent: title }), ...nodes); form.hidden = true; $('.book-call', box).hidden = true; $('#q-title').hidden = true; done.hidden = false; if (slot) box.scrollIntoView(); else box.scrollTop = 0; done.focus({ preventScroll: true }); };

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const bad = Object.keys(rules).filter(check); sum.hidden = !bad.length;
    if (bad.length) { sum.textContent = bad.length === 1 ? rules[bad[0]](value(bad[0])) : `Please check ${bad.length} answers below.`; const first = bad[0] === 'job' ? $('input[name=job]', form) : el(bad[0]); if (bad[0] === 'job') lay(false); first.focus({ preventScroll: true }); (first.closest('[data-q]') || first).scrollIntoView({ block: 'center' }); return; }
    if (el('website').value || Date.now() - opened < 900) { sum.textContent = 'Please press the button once more to send.'; sum.hidden = false; sum.scrollIntoView({ block: 'center' }); return; }
    const k = chosen(), j = JOBS[k], has = (n) => !q(n).hidden && !(['date', 'guests'].includes(n) && $('[data-pair]', form).hidden);
    const kind = k === 'party' ? el('occasion').selectedOptions[0].textContent : '';
    const rows = [['Booking', kind ? `${j[0]}: ${kind.toLowerCase()}` : j[0]], ['Where', has('place') && value('place')], [k === 'work' ? 'First day' : 'Date', has('date') && (value('date') ? worded(value('date')) : 'Not decided yet')], ['Days', has('days') && value('days')], ['People', has('guests') && value('guests')], ['Time', has('time') && ticks('time')[0]], ['Coming for', has('look') && ticks('look').map((x) => ({ football: 'Football', karaoke: 'Karaoke', pool: 'Pool', dera: 'Dera Night' }[x])).join(', ')], ['Meals', has('meals') && ticks('meals').join(', ')], ['People eat at', has('eat') && value('eat')], ['Also', has('extras') && ticks('extras').join(', ')], ['Name', value('name')], ['Phone', value('phone')], ['Email', has('email') && value('email')], ['Message', has('message') && value('message')]].filter(([, v]) => v);
    const plain = rows.map(([a, b]) => `${a}: ${b}`).join('\n');
    const d = { name: value('name'), phone: value('phone'), email: has('email') ? value('email') : '', type: k === 'party' ? el('occasion').value : j[4], typeLabel: rows[0][1], date: has('date') ? value('date') : '', guests: has('guests') ? value('guests') : '', message: rows.filter(([a]) => !['Booking', 'Name', 'Phone', 'Email', 'Date', 'People'].includes(a)).map(([a, b]) => (a === 'Message' ? b : `${a}: ${b}`)).join('\n') };
    // WhatsApp is offered only here, after the form is done. It is never required.
    const thanks = (sent) => {
      const parts = d.name.split(/\s+/), who = /^(mr|mrs|ms|miss|dr|prof|eng|hon|rev|mama|baba|mzee|bi|bwana)\.?$/i.test(parts[0]) ? d.name : parts[0], shut = make('button', { type: 'button', className: 'btn alt', textContent: slot ? 'Send another request' : 'Done' });
      shut.onclick = () => { if (slot) { showForm(); box.scrollIntoView(); } else box.close(); };
      const change = make('button', { type: 'button', className: 'linkish', textContent: 'Change my answers' }); change.onclick = () => { showForm(); lay(true); };
      const list = make('dl', { className: 'recap' }, ...rows.map(([a, b]) => make('div', {}, make('dt', { textContent: a }), make('dd', { textContent: b }))));
      const copy = make('button', { type: 'button', className: 'btn alt', textContent: 'Share or copy my request' }); copy.onclick = () => pass(`My request to Dhows Tavern Beach Hotel, Kilifi\n${plain}\nHotel phone: ${shown}`);
      const wants = make('div', { className: 'faster' }, make('h3', { textContent: 'Want a faster reply?' }), make('p', { textContent: 'You can also send this request on WhatsApp. It is up to you.' }), make('div', { className: 'acts' }, make('a', { className: 'btn', target: '_blank', rel: 'noopener', href: `https://wa.me/${wa}?text=${encodeURIComponent(`Hello Dhows Tavern. I would like to make a booking.\n\n${plain}`)}`, textContent: 'Also send on WhatsApp' })));
      const next = sent ? make('p', { textContent: `We will ${k === 'call' ? 'call you' : 'reply'} on ${d.phone}${d.email ? ` or ${d.email}` : ''}${reply ? `, ${reply}` : ''}. Your booking is confirmed when we reply.` })
        : make('p', { className: 'preview-note', textContent: `Design preview: nothing has been emailed yet. On the finished site this goes to ${mail || 'the hotel’s email'} and the guest sees “We have your request.”` });
      finish(sent ? `Thank you, ${who}. We have your request.` : `Thank you, ${who}.`, next, list, wants, make('div', { className: 'acts' }, copy, shut), sent ? '' : change); return true;
    };
    if (!endpoint) { thanks(false); return; }
    const go = $('button.go', form), was = go.textContent; go.disabled = true; go.textContent = 'Sending…';
    try { const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) }); if (!r.ok) throw 0; thanks(true); form.reset(); drawn = ''; asked = ''; }
    catch { sum.textContent = `Your request was not sent. Check your connection and press the button again, or call ${shown}. Everything you typed is still here.`; sum.hidden = false; sum.scrollIntoView({ block: 'center' }); }
    go.disabled = false; go.textContent = was;
  });

  /* what would the food cost? */
  const ksh = (n) => `KSh ${n.toLocaleString('en-GB')}`;
  $$('.guide').forEach((g) => {
    const f = $('form', g), b = $('.g-book', g), s = $('.g-share', g), v = (n) => f.elements[n]; let text = '';
    const sumUp = () => { const n = Math.floor(+v('n').value), days = v('d') ? Math.max(1, Math.floor(+v('d').value) || 1) : 1, parts = ['m', 's', 'k'].map((x) => v(x).selectedOptions[0]).filter((o) => +o.value), each = parts.reduce((t, o) => t + +o.value, 0), ok = n >= 1 && n <= 5000;
      $('.g-total', g).textContent = ok ? ksh(each * n * days) : 'How many people?'; $('.g-each', g).textContent = `${ksh(each)} a person${days > 1 ? ` a day, ${days} days` : ''}`; if (!ok) return;
      text = `${n} people${days > 1 ? `, ${days} days` : ''}: ${parts.map((o) => o.dataset.n).join(' + ')}. About ${ksh(each * n * days)} (${ksh(each)} a person${days > 1 ? ' a day' : ''}) from the menu prices.`; b.dataset.guests = n; if (v('d')) b.dataset.days = days; b.dataset.ask = `Cost guide from the website: ${text}`; };
    f.addEventListener('input', () => { sumUp(); worked = { type: b.dataset.enquire, guests: b.dataset.guests, ask: b.dataset.ask, days: b.dataset.days }; }); f.addEventListener('submit', (e) => e.preventDefault()); s.hidden = false; s.addEventListener('click', () => pass(`Dhows Tavern Beach Hotel, Kilifi. Food cost guide, not a quote.\n${text}\nTo confirm a price: ${shown}`)); sumUp();
  });
  $$('.share').forEach((b) => { b.hidden = false; b.addEventListener('click', () => pass(`${b.dataset.share}\n${/^https?:/.test(location.href) ? location.href.split('#')[0] : ''}`.trim())); });

  /* what's on: past dates disappear */
  $$('.board-on').forEach((b) => { const l = $$('li', b); l.forEach((x) => { x.hidden = x.dataset.until < today(); }); $('.no-shows', b).hidden = l.some((x) => !x.hidden); });

  /* a concept can use these from its own script.js */
  window.Dhows = { book: openForm, toast, share: pass };

  /* the menu: find a dish or drink by name */
  const seek = $('.find-dish');
  if (seek) {
    seek.hidden = false; const box2 = $('input', seek), none = $('.none'), flat = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    box2.addEventListener('input', () => { const w = flat(box2.value.trim()); let n = 0;
      $$('.course').forEach((g) => { let any = 0; $$('.list', g).forEach((l) => { const head = flat($('h3', l).textContent).includes(w); let k = 0; $$('li', l).forEach((li) => { const ok = !w || head || flat($('.dish', li).textContent).includes(w); li.hidden = !ok; k += ok; }); l.hidden = !k; any += k; }); g.hidden = !any; n += any; });
      document.body.classList.toggle('seeking', !!w); none.textContent = !w ? '' : n ? `${n} ${n === 1 ? 'match' : 'matches'}` : `Nothing on the menu matches “${box2.value.trim()}”. Try “octopus” or “mojito”.`; const c = $('.carte'); if (w && (c.getBoundingClientRect().top < 0 || c.getBoundingClientRect().top > 160)) scrollTo({ top: c.getBoundingClientRect().top + scrollY, behavior: 'instant' }); });
  }

}
