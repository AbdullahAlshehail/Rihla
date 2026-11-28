// Cashier shell: sign-in, shift opening, calls to the shop service, and the customer showcase. The two boards (sell, close) are mounted once a shift is open.
(function () {
  var API = 'https://kwwzarwilvseehnqcrfq.supabase.co/functions/v1/shop-api2', KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt3d3phcndpbHZzZWVobnFjcmZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxNjc4NDEsImV4cCI6MjA5Mzc0Mzg0MX0.2zxK3fUbQob7msdpbR-ffMmbf-b-0sls8D09X5rFSag', REST = 'https://kwwzarwilvseehnqcrfq.supabase.co/rest/v1';
  var S = window.SHOP = { boot: null, local: {}, products: [], components: {} };
  var tok = null; try { tok = localStorage.getItem('shop_token'); } catch (e) {}
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, attrs, kids) { var n = document.createElement(tag); Object.keys(attrs || {}).forEach(function (k) { if (k === 'text') n.textContent = S.tr(attrs[k]); else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]); else n.setAttribute(k, k === 'placeholder' || k === 'aria-label' ? S.tr(attrs[k]) : attrs[k]); }); (kids || []).forEach(function (c) { if (c) n.appendChild(c); }); return n; }
  var I = window.SHOP_I18N || { full: {}, frag: [] }, IX = { en: 0, ne: 1, tl: 2 }, cache = {}, FM = {}, FRE = null;
  I.frag.forEach(function (f) { FM[f[0]] = f; });
  if (I.frag.length) { var alts = I.frag.map(function (f) { return f[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|');
    // a part is replaced only as whole words, never inside a longer Arabic word
    try { FRE = new RegExp('(?<![\u0600-\u06FF])(?:' + alts + ')(?![\u0600-\u06FF])', 'g'); } catch (e) { FRE = new RegExp('(?:' + alts + ')(?![\u0600-\u06FF])', 'g'); } }
  // the balloon link always opens in English; after sign-in each employee gets his own language (Jack: English or Nepali, Louie: English or Filipino)
  S.lang = 'en'; try { if (location.hash !== '#balloons') S.lang = localStorage.getItem('shop_lang_last') || 'en'; } catch (e) {}
  S.dir = function () { return S.lang === 'ar' ? 'rtl' : 'ltr'; };
  function pick(d) { var v = d[IX[S.lang] + 1]; return v || d[1] || d[0]; }
  S.tr = function (s) {
    if (S.lang === 'ar' || !s) return s;
    if (s.indexOf('\u2063') >= 0) return s.replace(/\u2063/g, '');
    if (!/[\u0600-\u06FF]/.test(s)) return s;
    var k = s.trim(), hit = cache[k];
    if (hit === undefined) { var d = I.full[k]; hit = d ? pick([k].concat(d)) : (FRE ? k.replace(FRE, function (m) { return pick(FM[m]); }) : k); cache[k] = hit; if (/[\u0600-\u06FF]/.test(hit)) (S.missed = S.missed || {})[k] = hit; }
    return s.replace(k, function () { return hit; });
  };
  window.DC.tr = S.tr;
  var LATIN = { 'جاك': 'Jack', 'لوي': 'Louie', 'تجربة': 'Test', 'عبدالله': 'Abdullah' };
  S.who = function (d) { return S.lang === 'ar' ? d : (LATIN[d] || d); };
  S.langs = function () { var n = S.boot && S.boot.user.name; return n === 'jack' ? [['en', 'English'], ['ne', 'नेपाली']] : n === 'louie' ? [['en', 'English'], ['tl', 'Filipino']] : [['en', 'English'], ['ne', 'नेपाली'], ['tl', 'Filipino'], ['ar', 'عربي']]; };
  S.setLang = function (l) { S.lang = l; cache = {}; try { localStorage.setItem('shop_lang_last', l); if (S.boot) localStorage.setItem('shop_lang_' + S.boot.user.name, l); } catch (e) {} Object.keys(window.DC.inst).forEach(function (n) { window.DC.render(n); }); if (S.onLang) S.onLang(); };
  function userLang() { var l = 'en'; try { l = localStorage.getItem('shop_lang_' + S.boot.user.name) || 'en'; } catch (e) {} if (!S.langs().some(function (x) { return x[0] === l; })) l = 'en'; S.lang = l; cache = {}; try { localStorage.setItem('shop_lang_last', l); } catch (e) {} }
  S.pname = function (p) { return S.lang === 'ar' ? p[1] : (p[7] || ('\u2063' + p[1])); };
  S.IC = { water: ['M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z', '#1F6FB2', '#E3EFFA'], drop: ['M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z', '#4A3A8C', '#ECE8F8'],
    tulip: ['M12 21v-9M12 12c-2.500 0-4.500-2-4.500-4.500 1.200 0 2.300.5 3 1.300C10.500 6.500 11 4.500 12 3c1 1.500 1.500 3.500 1.500 5.800.7-.8 1.800-1.300 3-1.300C16.500 10 14.500 12 12 12zM12 18c-1.500-1.500-3.500-2-5-2M12 18c1.500-1.500 3.500-2 5-2', '#B0306A', '#FBE6EF'],
    faux: ['M12 21v-9M12 12c-2.500 0-4.500-2-4.500-4.500 1.200 0 2.300.5 3 1.300C10.500 6.500 11 4.500 12 3c1 1.500 1.500 3.500 1.500 5.800.7-.8 1.800-1.300 3-1.300C16.500 10 14.500 12 12 12zM12 18c-1.500-1.500-3.500-2-5-2M12 18c1.500-1.500 3.500-2 5-2', '#1E7A52', '#E1F3EA'],
    clean: ['M12 3l1.800 4.700 4.700 1.800-4.700 1.800L12 16l-1.800-4.700-4.700-1.800 4.700-1.800L12 3zM18.500 15l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8.8-2.200z', '#1E7A52', '#E1F3EA'],
    star: ['M12 3.500l2.600 5.300 5.900.9-4.300 4.100 1 5.800L12 16.900l-5.200 2.700 1-5.800-4.300-4.100 5.900-.9L12 3.500z', '#A97F12', '#FBF1D6'],
    wrap: ['M6 4l6 16 6-16M6 4c2 1.500 4 2 6 2s4-.5 6-2M9.400 12h5.200', '#6E1F3A', '#F9ECEF'],
    gift: ['M4 10h16v10H4V10zM3 7h18v3H3V7zM12 7v13M12 7c-1.500-3-5-3-5-1s3 1 5 1zM12 7c1.500-3 5-3 5-1s-3 1-5 1z', '#8A5A00', '#FBF1D6'],
    box: ['M4 8l8-4 8 4v9l-8 4-8-4V8zM4 8l8 4 8-4M12 12v9', '#1F4B7A', '#E8EFF8'],
    ribbon: ['M12 12L5 7.500v9L12 12zM12 12l7-4.500v9L12 12zM12 12l-2.500 8M12 12l2.500 8', '#B0306A', '#FBE6EF'],
    helium: ['M9 8h6v12a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V8zM10 8V6a2 2 0 0 1 4 0v2M12 4V2.500M10.500 2.500h3', '#8A6200', '#FFF1BF'],
    balloon: ['M12 3c3.300 0 6 2.900 6 6.500S15.300 16 12 16s-6-2.900-6-6.500S8.700 3 12 3zM12 16l-1 2h2l-1-2zM12 18c0 1.500 1.500 1.500 1.500 3', '#4A3A8C', '#ECE8F8'],
    number: ['M12 3c3.300 0 6 2.900 6 6.500S15.300 16 12 16s-6-2.900-6-6.500S8.700 3 12 3zM10.800 8l1.700-1.200v5.700M12 16v5', '#A97F12', '#FBF1D6'],
    heart: ['M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z', '#C62839', '#FCE4E6'],
    vase: ['M9 3h6M10 3c0 3-4 5-4 10a6 6 0 0 0 12 0c0-5-4-7-4-10M7 12h10', '#0F6B6B', '#DFF2F2'],
    card: ['M4 6h16v12H4V6zM4 7l8 6 8-6', '#8A3A0B', '#FDEBDD'],
    plus: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v8M8 12h8', '#5A5560', '#EEEAF0'],
    tag: ['M3 12V4h8l10 10-8 8L3 12zM7.500 8.500h.01', '#A97F12', '#FBF1D6'],
    clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', '#1F6FB2', '#E3EFFA'],
    chat: ['M4 5h16v11H9l-5 4V5z', '#1E7A52', '#E1F3EA'],
    cash: ['M3 7h18v10H3V7zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM6 10v4M18 10v4', '#1E7A52', '#E1F3EA'],
    sell: ['M3 4h18v13H3V4zM7 21h10M12 17v4M7 9h10M7 13h5', '#6E1F3A', '#F9ECEF'],
    person: ['M9 4a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM3 20v-1.500a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4V20M19 8v6M16 11h6', '#6E1F3A', '#F9ECEF'],
    truck: ['M4 8l8-4 8 4v9l-8 4-8-4V8zM4 8l8 4 8-4M12 12v9', '#1E7A52', '#E1F3EA'],
    count: ['M8 4h8v3H8V4zM6 5.500H5v15h14v-15h-1M8.500 13l2.500 2.500 4.500-5', '#4A3A8C', '#ECE8F8'],
    door: ['M5 21V4h10v17M3 21h18M15 7h4v14M11.500 12.500h.01', '#1F6FB2', '#E3EFFA'],
    lock: ['M6 11h12v9H6v-9zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', '#8C1D18', '#F9DEDC'],
    fix: ['M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6', '#8A3A0B', '#FDEBDD'] };
  S.IC.camera = ['M4 8h3l1.500-2h7L17 8h3v11H4V8zM12 10.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', '#1F4B7A', '#E8EFF8'];
  // a photo from the tablet camera, made small enough to send
  S.photo = function (file) { return new Promise(function (res, rej) { var img = new Image(), url = URL.createObjectURL(file); img.onload = function () { var k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.72)); }; img.onerror = function () { URL.revokeObjectURL(url); var e = new Error('bad_photo'); e.code = 'bad_photo'; rej(e); }; img.src = url; }); };
  S.fridge = function (file, when) { return S.photo(file).then(function (d) { return S.api('fridge.photo', { photo: d, when: when }); }); };
  // #balloons opens the balloon count alone, with no shift: a one-off count each employee fills from this link
  S.balloons = location.hash === '#balloons';
  S.team = null;
  S.loadTeam = function () { if (!tok) return; fetch(API.replace('shop-api', 'shop-team'), { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + KEY, 'apikey': KEY, 'x-shop-token': tok }, body: '{}' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && j.pct !== undefined) { S.team = j.pct; if (window.DC.inst.Main) window.DC.render('Main'); } }).catch(function () {}); };
  // flowers are counted every Monday when the shop opens, before selling starts
  function bday(at) { return new Date(Date.parse(at) - 2 * 3600e3).toISOString().slice(0, 10); }
  S.countDue = function () { var b = S.boot; if (!b || !b.counts || !b.counts.flowers) return false; var m = b.counts.flowers.mine; return b.dow === 1 && (!m || bday(m) !== b.day); };
  var busyN = 0;
  function busy(on) { busyN = Math.max(0, busyN + (on ? 1 : -1)); $('busy').hidden = busyN === 0; }
  var toastT = null;
  S.toast = function (msg, bad) { var t = $('toast'); t.textContent = S.tr(msg); t.className = bad ? 'bad' : ''; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, bad ? 7000 : 3500); };
  S.api = function (op, body, quiet) {
    if (!quiet) { $('busy').firstElementChild.textContent = S.tr('جاري الحفظ…'); busy(true); }
    var h = { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + KEY, 'apikey': KEY }; if (tok) h['x-shop-token'] = tok;
    return fetch(API, { method: 'POST', headers: h, body: JSON.stringify(Object.assign({}, body || {}, { op: op })) }).then(function (r) {
      return r.json().catch(function () { return { error: 'server' }; }).then(function (j) { if (!r.ok || j.error) { var e = new Error(j.error || 'server'); e.code = j.error || 'server'; throw e; } return j; });
    }, function () { var e = new Error('network'); e.code = 'network'; throw e; }).finally(function () { if (!quiet) busy(false); });
  };
  var MSG = { network: 'ما فيه اتصال بالنت. ما انحفظ شي، جرّب مرة ثانية.', auth: 'انتهت الجلسة. سجّل دخولك من جديد.', no_shift: 'ما فيه وردية مفتوحة. افتح وردية أول.', bad_photo: 'الصورة ما تنفع. صوّرها مرة ثانية.', bad_phone: 'رقم الجوال مو صحيح.', too_large: 'الصورة كبيرة. صوّرها مرة ثانية.', shift_already_open: 'عندك وردية مفتوحة.', cash_first: 'عدّ الكاش أول.' };
  S.fail = function (e) { var c = e && e.code; S.toast(MSG[c] || 'صار خطأ وما انحفظ. جرّب مرة ثانية.', true); if (c === 'auth') { setTok(null); setTimeout(function () { location.reload(); }, 1800); } if (c === 'no_shift') setTimeout(function () { location.reload(); }, 1800); };
  function setTok(t) { tok = t; try { if (t) localStorage.setItem('shop_token', t); else localStorage.removeItem('shop_token'); } catch (e) {} }
  S.fmtTime = function (at) { try { return new Date(at).toLocaleTimeString(S.lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US', { timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
  S.fmtDay = function (at) { try { return new Date(at).toLocaleDateString(S.lang === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-US', { timeZone: 'Asia/Riyadh', weekday: 'long' }) + ' ' + S.fmtTime(at); } catch (e) { return ''; } };
  S.saleRow = function (s) { return { no: s.id, time: S.fmtTime(s.at), items: s.items_text, amount: Number(s.total), pay: S.payLabel(s), note: s.note || '', contract: s.kind === 'contract', voided: !!s.voided }; };
  S.payLabel = function (s) { var p = s.pay_split; return p ? Object.keys(p).map(function (k) { return k + ' ' + p[k]; }).join(' + ') : s.pay_method; };
  S.ref = function () { var a = new Uint8Array(12); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); };
  S.saveLocal = function () { try { if (S.boot && S.boot.shift) localStorage.setItem('shop_local', JSON.stringify({ shift: S.boot.shift.id, tasks: S.local.tasks, asked: S.local.asked })); } catch (e) {} };
  S.logout = function () { S.api('logout', {}, true).catch(function () {}).then(function () { setTok(null); location.reload(); }); };
  S.closed = function () { try { localStorage.removeItem('shop_local'); } catch (e) {} S.isClosed = true; };

  /* ---------- sign-in and shift opening ---------- */
  var gate = $('gate');
  function card(kids) { gate.textContent = ''; gate.appendChild(el('div', { class: 'card', dir: S.dir() }, [el('div', { class: 'brand', text: '\u2063أموريا' })].concat(kids))); gate.hidden = false; $('stage').hidden = true; }
  function setNote(n, msg, bad) { n.textContent = S.tr(msg); n.className = bad ? 'note bad' : 'note'; }
  function langRow(again) { return el('div', { class: 'langs' }, S.langs().map(function (l) { return el('button', { type: 'button', class: 'lang', 'aria-pressed': String(S.lang === l[0]), text: '\u2063' + l[1], onclick: function () { S.setLang(l[0]); again(); } }); })); }
  function note(msg, bad) { return el('p', { class: bad ? 'note bad' : 'note', text: msg }); }
  function loginScreen(err) {
    card([el('h1', { text: 'دخول الموظف' }), note('جاري التحميل…')]);
    S.api('users', {}, true).then(function (r) {
      var picked = null, pass = el('input', { type: 'password', id: 'pw', autocomplete: 'current-password', placeholder: 'كلمة السر', 'aria-label': 'كلمة السر' });
      var msg = note(err || 'اختر اسمك واكتب كلمة السر.', !!err), btns = el('div', { class: 'who' });
      var go = el('button', { type: 'submit', class: 'primary', text: 'دخول' });
      // the owner's trial account: it shows only when the page is opened with #try, and nothing done with it counts in any figure
      if (location.hash === '#try') r.users.push({ name: 'qa_staff', display: 'تجربة' });
      r.users.forEach(function (u) { var b = el('button', { type: 'button', class: 'pick', text: S.who(u.display), 'aria-pressed': 'false', onclick: function () { picked = u.name; Array.prototype.forEach.call(btns.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); pass.focus(); } }); btns.appendChild(b); });
      var form = el('form', { onsubmit: function (ev) { ev.preventDefault(); if (!picked) { setNote(msg, 'اختر اسمك أول.', true); return; } if (!pass.value) { setNote(msg, 'اكتب كلمة السر.', true); return; }
        go.disabled = true; S.api('login', { name: picked, password: pass.value, role: 'staff' }).then(function (j) { setTok(j.token); start(); }, function (e) { go.disabled = false; pass.value = ''; setNote(msg, e.code === 'locked' ? 'محاولات كثيرة غلط. انتظر 15 دقيقة.' : e.code === 'network' ? MSG.network : 'الاسم أو كلمة السر غلط.', true); }); } }, [btns, pass, go]);
      card([el('h1', { text: 'دخول الموظف' }), msg, form]);
    }, function () { card([el('h1', { text: 'دخول الموظف' }), note(MSG.network, true), el('button', { type: 'button', class: 'primary', text: 'جرّب مرة ثانية', onclick: function () { loginScreen(); } })]); });
  }
  function openScreen(other) {
    var b = S.boot, exp = b.drawer ? b.drawer.expected : null, known = exp !== null && exp !== undefined && !other;
    var cash = el('input', { type: 'text', inputmode: 'none', readonly: '', 'data-pad': 'num', id: 'opencash', placeholder: '0', dir: 'ltr', 'aria-label': 'الكاش في الدرج' });
    cash.addEventListener('input', function () { cash.value = cash.value.replace(/\D/g, '').slice(0, 5); });
    var msg = note(known ? 'عدّ الكاش اللي في الدرج. لو نفس المبلغ اضغط «مطابق». من هنا يبدأ حضورك.' : 'عدّ الكاش اللي في الدرج الحين واكتبه. من هنا يبدأ حضورك.');
    var go = el('button', { type: 'submit', class: 'primary', text: known ? 'مطابق · افتح الوردية' : 'افتح الوردية' });
    function send(v) { go.disabled = true; S.api('shift.open', { opening_cash: v }).then(function () { fridgeScreen(); }, function (e) { go.disabled = false; if (e.code === 'shift_already_open') { start(); return; } setNote(msg, MSG[e.code] || 'ما انفتحت الوردية. جرّب مرة ثانية.', true); }); }
    var form = el('form', { onsubmit: function (ev) { ev.preventDefault(); if (known) { send(exp); return; } if (cash.value === '') { setNote(msg, 'اكتب مبلغ الكاش في الدرج (لو فاضي اكتب 0).', true); return; } send(parseInt(cash.value, 10)); } },
      known ? [el('div', { class: 'drawer' }, [el('span', { text: 'المفروض في الدرج' }), el('b', { text: '⁣' + exp + ' ' + S.tr('ر.س') })]), go, el('button', { type: 'button', class: 'ghost', text: 'المبلغ مختلف', onclick: function () { openScreen(true); } })]
        : [el('label', { for: 'opencash', text: 'الكاش في الدرج (ر.س)' }), cash, go]);
    card([langRow(function () { openScreen(other); }), el('h1', { text: 'أهلاً ' + S.who(b.user.display) }), msg, form, el('button', { type: 'button', class: 'link', text: 'مو أنت؟ خروج', onclick: S.logout })]);
  }

  // right after opening: one photo of the flower fridge, so the owner sees how the shift found it
  function fridgeScreen() {
    var msg = note('صورة وحدة للثلاجة كلها قبل ما تبدأ.'), inp = el('input', { type: 'file', accept: 'image/*', capture: 'environment', id: 'fridgein', 'aria-label': 'صوّر ثلاجة الورد', style: 'position:absolute;opacity:0;width:1px;height:1px' });
    var lab = el('label', { for: 'fridgein', class: 'primary aslabel', text: 'افتح الكاميرا' });
    inp.addEventListener('change', function () { var f = inp.files && inp.files[0]; if (!f) return; S.fridge(f, 'open').then(function () { S.toast('انحفظت الصورة'); start(); }, function () { setNote(msg, 'ما انحفظت الصورة. جرّب مرة ثانية.', true); inp.value = ''; }); });
    card([el('h1', { text: 'صوّر ثلاجة الورد' }), msg, inp, lab, el('button', { type: 'button', class: 'link', text: 'بعدين', onclick: function () { start(); } })]);
  }

  /* ---------- own keypad and text sheet: numbers never open the tablet keyboard, and text is typed in a sheet at the top so the page does not move ---------- */
  var pad = { t: null, sel: null, mode: null, v: '' };
  var PADL = { gprice: 'السعر', spprice: 'السعر', price: 'السعر', bprice: 'سعر البوكيه', newprice: 'السعر الجديد', rtotal: 'إجمالي فاتورة المورد', mada: 'الإجمالي من جهاز مدى', lq: 'جوال العميل أو اسمه', ocolor: 'اللون', part: 'المبلغ الأول', cphone: 'جوال العميل', cname: 'اسم العميل', lphone: 'جوال العميل', lname: 'اسم العميل', lnote: 'ملاحظة' };
  function padTarget() { if (pad.sel) { var n = document.querySelector(pad.sel); if (n) pad.t = n; } return pad.t; }
  function padDraw() {
    var tel = pad.mode === 'tel'; $('pad-pre').textContent = tel ? '+966 ' : ''; $('pad-val').textContent = pad.v || (tel ? '5XXXXXXXX' : '0'); $('pad-val').className = pad.v ? '' : 'dim';
    var n = ''; if (tel && pad.v && !/^5\d{8}$/.test(pad.v)) n = pad.v[0] !== '5' ? 'الرقم يبدأ بـ 5' : 'باقي ' + (9 - pad.v.length) + ' أرقام'; $('pad-note').textContent = S.tr(n);
  }
  function padPush(v) { var t = padTarget(); if (!t) return; t.value = v; t.dispatchEvent(new Event('input', { bubbles: true })); t = padTarget(); pad.v = t ? t.value : v; if (pad.mode === 'text') { if ($('pad-in').value !== pad.v) $('pad-in').value = pad.v; } else padDraw(); }
  function padOpen(t) {
    var mode = t.getAttribute('data-pad'), lf = t.id ? document.querySelector('label[for="' + t.id + '"]') : null;
    pad.t = t; pad.sel = t.id ? '#' + t.id : t.getAttribute('data-k') ? 'input[data-k="' + t.getAttribute('data-k') + '"]' : null; pad.mode = mode; pad.v = t.value || '';
    $('pad-label').textContent = S.tr(PADL[t.id] || t.getAttribute('aria-label') || (lf ? lf.textContent : '') || t.getAttribute('placeholder') || '');
    $('pad-ok').textContent = S.tr('تم'); $('pad-next').textContent = S.tr('التالي'); $('pad-next').hidden = !padNext(); $('pad').className = mode === 'text' ? 'text' : 'num'; var ck = $('pad-keys').children[9]; ck.setAttribute('data-k', mode === 'dec' ? '.' : 'C'); ck.textContent = mode === 'dec' ? '.' : 'C'; $('pad').setAttribute('dir', S.dir()); $('pad').hidden = false;
    if (mode === 'text') { var i = $('pad-in'); i.value = pad.v; i.setAttribute('dir', t.getAttribute('dir') || S.dir()); i.setAttribute('placeholder', t.getAttribute('placeholder') || ''); i.focus(); } else padDraw();
  }
  // counting goes field by field: «next» saves this number and opens the one after it
  function padNext() { var t = padTarget(); if (!t || !t.hasAttribute('data-seq')) return null; var l = Array.prototype.filter.call(document.querySelectorAll('input[data-pad][data-seq]'), function (x) { return x.offsetParent !== null && !x.disabled; }), i = l.indexOf(t); return i >= 0 && l[i + 1] ? l[i + 1] : null; }
  function padClose() { if ($('pad').hidden) return; $('pad-in').blur(); $('pad').hidden = true; pad.t = null; pad.sel = null; }
  function padInit() {
    var keys = $('pad-keys'); ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '<'].forEach(function (k) { keys.appendChild(el('button', { type: 'button', class: 'k' + (k === 'C' || k === '<' ? ' f' : ''), 'data-k': k, text: '⁣' + (k === '<' ? '⌫' : k) })); });
    keys.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-k]') : null; if (!b) return; var k = b.getAttribute('data-k'); padPush(k === 'C' ? '' : k === '<' ? pad.v.slice(0, -1) : pad.v + k); });
    $('pad-in').addEventListener('input', function () { padPush($('pad-in').value); });
    $('pad-in').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); padClose(); } });
    $('pad-ok').addEventListener('click', padClose); $('pad-x').addEventListener('click', padClose);
    $('pad-next').addEventListener('click', function () { var n = padNext(); if (n) { n.scrollIntoView({ block: 'center' }); padOpen(n); } else padClose(); });
    $('pad').addEventListener('click', function (e) { if (e.target === $('pad')) padClose(); });
    document.addEventListener('click', function (e) { var t = e.target; if (t && t.matches && t.matches('input[data-pad]') && !t.disabled) { e.preventDefault(); padOpen(t); } });
  }
  S.padClose = padClose;

  /* ---------- the guide: the day in three steps, and the four things that come up during it ---------- */
  var GUIDE = [['يومك في 3 خطوات', [
      ['door', '1 · افتح الوردية', ['عدّ الكاش اللي في الدرج.', 'نفس المبلغ اللي على الشاشة؟ اضغط «مطابق».', 'مختلف؟ اضغط «المبلغ مختلف» واكتب اللي عدّيته.', 'صوّر ثلاجة الورد في بداية الوردية ونهايتها.']],
      ['sell', '2 · بيع', ['اضغط الورد واختر العدد.', 'أضف التغليف والكرت والبالون.', 'اضغط الدفع واختر كاش أو مدى أو تحويل.', 'جزء كاش وجزء مدى؟ اضغط «الدفع بطريقتين».']],
      ['lock', '3 · قفّل الوردية', ['المحل: علّم المهام اللي سويتها والورد اللي رميته.', 'النواقص والعملاء: اضغط الناقص، واضغط سبب كل عميل طلع بدون شراء.', 'الكاش ومدى: عدّ الدرج، واكتب إجمالي جهاز مدى.']]]],
    ['خلال اليوم', [
      ['person', 'عميل ما اشترى', ['اضغط «سجّل عميل» فوق.', 'اكتب جواله أو اسمه ووش كان يبي.']],
      ['truck', 'وصل المورد', ['افتح «المخزون» واختر المورد.', 'سجّل كم ربطة من كل نوع.', 'اكتب إجمالي الفاتورة بالهلل وصوّرها.', 'ما عطاك فاتورة أو فيه نقص؟ اكتب ملاحظة.']],
      ['count', 'جرد الورد', ['كل يوم اثنين أول ما تفتح: صوّر الثلاجة وعدّ الورد.', 'اكتب عدد السيقان من كل نوع.', 'عدّك ما يشوفه الموظف الثاني.']],
      ['fix', 'غلطت في بيعة؟', ['افتح «المبيعات» واضغط «تعديل» على البيعة.', 'اكتب الصحيح. المالك يوافق عليه.']]]]];
  S.guide = function () {
    var box = $('guide'); box.textContent = ''; box.setAttribute('dir', S.dir());
    var inner = el('div', { class: 'gwrap' }, [el('div', { class: 'ghead' }, [el('h1', { text: 'الدليل' }), el('button', { type: 'button', class: 'ghost', text: 'إغلاق', onclick: function () { box.hidden = true; box.textContent = ''; } })])]);
    GUIDE.forEach(function (g) {
      inner.appendChild(el('h2', { text: g[0] }));
      inner.appendChild(el('div', { class: 'ggrid' }, g[1].map(function (c) { var i = S.IC[c[0]], svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('width', '30'); svg.setAttribute('height', '30'); svg.setAttribute('fill', 'none'); svg.setAttribute('stroke', i[1]); svg.setAttribute('stroke-width', '1.8'); svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round'); p.setAttribute('d', i[0]); svg.appendChild(p);
        var ic = el('span', { class: 'gic', style: 'background:' + i[2] }); ic.appendChild(svg);
        return el('div', { class: 'gcard' }, [el('div', { class: 'gtop' }, [ic, el('h3', { text: c[1] })]), el('ul', {}, c[2].map(function (l) { return el('li', { text: l }); }))]); })));
    });
    box.appendChild(inner); box.hidden = false; box.scrollTop = 0;
  };

  /* ---------- a customer noted without a sale: asked, will come back, or left a number ---------- */
  var WANT = ['ورد', 'بوكيه جاهز', 'بالونات', 'هدية', 'طلب لمناسبة', 'يسأل عن الأسعار'];
  S.lead = function () {
    var want = null, box = $('lead');
    var phone = el('input', { type: 'text', inputmode: 'none', readonly: '', 'data-pad': 'tel', id: 'lphone', dir: 'ltr', placeholder: '5XXXXXXXX', 'aria-label': 'جوال العميل' });
    phone.addEventListener('input', function () { var v = phone.value.replace(/\D/g, ''); if (v.indexOf('966') === 0) v = v.slice(3); phone.value = v.replace(/^0+/, '').slice(0, 9); });
    var name = el('input', { type: 'text', inputmode: 'none', readonly: '', 'data-pad': 'text', id: 'lname', placeholder: 'الاسم', 'aria-label': 'اسم العميل' });
    name.addEventListener('input', function () { name.value = name.value.slice(0, 40); });
    var more = el('input', { type: 'text', inputmode: 'none', readonly: '', 'data-pad': 'text', id: 'lnote', placeholder: 'ملاحظة (اختياري)', 'aria-label': 'ملاحظة' });
    more.addEventListener('input', function () { more.value = more.value.slice(0, 160); });
    var chips = el('div', { class: 'chips' }, WANT.map(function (w) { var c = el('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', text: w, onclick: function () { want = want === w ? null : w; Array.prototype.forEach.call(chips.children, function (x) { x.setAttribute('aria-pressed', String(x === c && want === w)); }); } }); return c; }));
    var msg = note('اكتب الجوال أو الاسم، واحد منهم يكفي.');
    var save = el('button', { type: 'button', class: 'primary', text: 'احفظ العميل', onclick: function () {
      var p = phone.value, n = name.value.trim(); if (p && !/^5\d{8}$/.test(p)) { setNote(msg, 'رقم الجوال مو صحيح.', true); return; } if (!p && n.length < 2) { setNote(msg, 'اكتب الجوال أو الاسم، واحد منهم يكفي.', true); return; }
      save.disabled = true; S.api('lead.create', { phone: p || null, name: n || null, want: want, note: more.value.trim() || null }).then(function () { box.hidden = true; box.textContent = ''; S.toast('انحفظ العميل'); }, function (e) { save.disabled = false; setNote(msg, MSG[e.code] || 'صار خطأ وما انحفظ. جرّب مرة ثانية.', true); }); } });
    box.textContent = ''; box.setAttribute('dir', S.dir());
    box.appendChild(el('div', { class: 'card wide', dir: S.dir() }, [el('h1', { text: 'سجّل عميل بدون بيعة' }), msg,
      el('div', { class: 'two' }, [el('div', {}, [el('label', { for: 'lphone', text: 'جوال العميل' }), phone]), el('div', {}, [el('label', { for: 'lname', text: 'اسم العميل' }), name])]),
      el('label', { text: 'وش كان يبي؟' }), chips, more,
      el('div', { class: 'two' }, [el('button', { type: 'button', class: 'ghost', text: 'إلغاء', onclick: function () { box.hidden = true; box.textContent = ''; } }), save])]));
    box.hidden = false;
  };

  /* ---------- the boards ---------- */
  var BOARDS = [['Main', 1180, 780], ['Close', 1180, 780], ['Count', 1180, 780]], cur = 'Main';
  // the board is drawn 1000 wide and scaled to the screen's width, so text is large on a tablet; each screen scrolls inside when it is short
  var MINW = 1000, MINH = 540, MAXW = 1400;
  var base = { w: 0, h: 0 };
  function fit() {
    var vw = document.documentElement.clientWidth || window.innerWidth, vh = window.innerHeight, ae = document.activeElement;
    // the tablet keyboard makes the window shorter on some devices: the board is never re-scaled for it
    if (ae && ae.tagName === 'INPUT' && ae.type !== 'file' && !ae.readOnly && base.w === vw && vh < base.h) return;
    base.w = vw; base.h = vh;
    var s = Math.min(vw / MINW, vh / MINH), W = Math.min(MAXW, Math.floor(vw / s)), H = Math.floor(vh / s), st = $('stage');
    // the balloon count is filled on a phone: drawn at the phone's own width, not scaled down
    if (S.balloons) { s = 1; W = vw; H = vh; }
    st.style.height = vh + 'px'; st.style.top = '0px';
    BOARDS.forEach(function (b) { var wrap = $('wrap-' + b[0]), host = $('board-' + b[0]); host.style.width = W + 'px'; host.style.height = H + 'px'; host.style.transform = 'scale(' + s + ')'; wrap.style.width = (W * s) + 'px'; wrap.style.height = (H * s) + 'px'; });
  }
  function show(name) { cur = name; BOARDS.forEach(function (b) { $('wrap-' + b[0]).style.display = b[0] === name ? 'block' : 'none'; }); if (window.DC.inst[name]) window.DC.render(name); }
  S.show = show;
  function startApp() {
    var hs = location.hash; if (hs !== '#classic' && hs !== '#close') { location.replace('sell.html'); return; }
    gate.hidden = true; $('stage').hidden = false;
    var nb = el('a', { href: 'sell.html', style: 'position:fixed;z-index:50;left:50%;top:6px;transform:translateX(-50%);background:#6E1F3A;color:#fff;padding:7px 16px;border-radius:18px;font:600 15px system-ui;text-decoration:none', text: 'الكاشير الجديد' }); document.body.appendChild(nb);
    try { var l = JSON.parse(localStorage.getItem('shop_local') || 'null'); S.local = l && l.shift === S.boot.shift.id ? l : {}; } catch (e) { S.local = {}; }
    BOARDS.forEach(function (b) { window.DC.mount(b[0], S.components[b[0]], $('board-' + b[0]), $('tpl-' + b[0])); });
    fit(); show(location.hash === '#close' ? 'Close' : S.countDue() ? 'Count' : 'Main');
    loadProducts(); S.loadTeam();
  }
  function loadProducts() {
    fetch(REST + '/products?select=code,name,name_en,price,sale_price,size,category,color,image_url&published=eq.true&order=display_order.asc.nullslast,code.asc&limit=1000', { headers: { 'Authorization': 'Bearer ' + KEY, 'apikey': KEY } })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
        S.products = (rows || []).filter(function (p) { return p.code && p.image_url && Number(p.sale_price || p.price) > 0; }).map(function (p) { var img = String(p.image_url); if (!/^https?:/.test(img)) img = 'https://amoriaksa.com/' + img.replace(/^\/+/, ''); return [String(p.code), String(p.name || ''), Number(p.sale_price || p.price), img, p.category || '', p.size || '', p.color || '', p.name_en ? String(p.name_en) : '']; });
        if (window.DC.inst.Main) window.DC.render('Main');
      }).catch(function () {});
  }
  function start() {
    card([note('جاري التحميل…')]);
    S.api('boot', { vp: window.innerWidth + 'x' + window.innerHeight + '@' + (window.devicePixelRatio || 1) + (window.matchMedia && (window.matchMedia('(display-mode: fullscreen)').matches || window.matchMedia('(display-mode: standalone)').matches) ? ' app' : ' tab') }, true).then(function (b) {
      if (b.user.role !== 'staff') { setTok(null); loginScreen('هذي صفحة الموظفين.'); return; }
      S.boot = b; userLang(); if (S.balloons) { gate.hidden = true; $('stage').hidden = false; window.DC.mount('Count', S.components.Count, $('board-Count'), $('tpl-Count')); fit(); show('Count'); return; } if (!b.shift) openScreen(); else startApp();
    }, function (e) { if (e.code === 'network') { card([note(MSG.network, true), el('button', { type: 'button', class: 'primary', text: 'جرّب مرة ثانية', onclick: start })]); return; } setTok(null); loginScreen(e.code === 'auth' ? '' : ''); });
  }
  document.addEventListener('click', function (e) { var a = e.target.closest ? e.target.closest('a[href$=".dc.html"]') : null; if (!a) return; e.preventDefault(); if (S.isClosed) return; show(a.getAttribute('href').replace('.dc.html', '')); });
  window.addEventListener('resize', fit); window.addEventListener('orientationchange', function () { setTimeout(fit, 250); });

  /* ---------- showcase: full-screen swipe through the site's bouquets, to show a customer ---------- */
  var sc = { list: [], i: 0, add: null };
  function scGo(i) { var track = $('sc-track'); sc.i = Math.max(0, Math.min(sc.list.length - 1, i)); var n = track.children[sc.i]; if (n) n.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); scInfo(); }
  function scInfo() { var p = sc.list[sc.i]; if (!p) return; $('sc-name').textContent = S.tr(S.pname(p)); $('sc-price').textContent = S.tr(p[2] + ' ر.س'); $('sc-code').textContent = p[0] + (p[5] ? ' · ' + S.tr(p[5]) : ''); $('sc-add').textContent = S.tr('أضف للفاتورة'); $('sc-close').textContent = S.tr('إغلاق'); $('show').setAttribute('dir', S.dir()); $('sc-count').textContent = (sc.i + 1) + ' / ' + sc.list.length; }
  S.showcase = function (list, add) {
    if (!list.length) return; sc.list = list; sc.i = 0; sc.add = add; var track = $('sc-track'); track.textContent = '';
    list.forEach(function (p) { track.appendChild(el('div', { class: 'slide' }, [el('img', { src: p[3], alt: p[1], loading: 'lazy', decoding: 'async' })])); });
    $('show').hidden = false; track.scrollLeft = 0; scInfo();
  };
  function scInit() {
    var track = $('sc-track'), t = null;
    track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(function () { var w = track.clientWidth || 1, i = Math.round(Math.abs(track.scrollLeft) / w); if (i !== sc.i) { sc.i = Math.max(0, Math.min(sc.list.length - 1, i)); scInfo(); } }, 80); });
    $('sc-next').addEventListener('click', function () { scGo(sc.i + 1); }); $('sc-prev').addEventListener('click', function () { scGo(sc.i - 1); });
    $('sc-close').addEventListener('click', function () { $('show').hidden = true; $('sc-track').textContent = ''; });
    $('sc-add').addEventListener('click', function () { var p = sc.list[sc.i]; if (p && sc.add) { sc.add(p[0]); S.toast(S.tr('انضاف للفاتورة') + ': ' + S.tr(S.pname(p))); } });
  }

  document.addEventListener('DOMContentLoaded', function () {
    scInit(); padInit();
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
    if (tok) start(); else loginScreen();
  });
})();

window.SHOP.components.Main=(function(){class Component extends DCLogic {
  constructor(props) {
    super(props);
    const B = window.SHOP.boot, LC = window.SHOP.local || {};
    const st0 = { jouri: 0, baby: 0, chrys: 0, casa: 0, exo: 0 };
    Object.keys(B.stock || {}).forEach((k) => { st0[k] = B.stock[k]; });
    const edits = {}; (B.edits || []).forEach((e) => { edits[e.sale_id] = { kind: e.kind, price: e.payload && e.payload.price, pay: e.payload && e.payload.pay, reason: e.reason, status: e.status }; });
    const cd = {}; (B.contracts || []).forEach((c) => { if (c.k) cd[c.k] = c.used || 'تم'; });
    this.state = Object.assign({
      screen: 'sell', last: null, busy: false, outAsk: false,
      tasks: LC.tasks || { water: false, display: false, clean: false },
      sales: (B.sales || []).map(window.SHOP.saleRow),
      edits: edits, orders: [],
      contractsDone: cd, payAsk: null, asked: LC.asked || 0, custQ: '', custSel: null, hist: [],
      editing: null, editKind: null, editPrice: '', editPay: null, editReason: null, sentNo: null,
      stock: st0,
      ready: (B.ready || []).map((r) => Object.assign({}, r, { id: String(r.id), name: r.name === 'بوكيه جاهز' ? 'بوكيه جاهز #' + r.id : r.name })),
      recv: { sup: null, b: {}, f: {}, total: '', photo: '', noInv: false, note: '' }, lastRecv: null,
      siteCat: 'all', siteSize: 'all', siteColor: 'all', siteQ: '', siteN: 24
    }, this.form());
  }
  form() {
    // one ticket = a map of item key -> quantity. Keys: f: flower stems, w: wrapping, b: box, v: vase, h: helium colour, n: foil colour + character, c: card design, p: website product
    return { ref: window.SHOP.ref(), cat: 'top', items: {}, selF: null, spPrice: null, giftPrice: null, foil: 'gold', occ: 'all', air: false, bsec: 'color', otherColor: '', build: false, buildPrice: null, buildPhoto: null, contract: null,
      price: null, discOpen: false, reason: null, phone: '', custName: '', redeem: false, coupon: null, couponOpen: false, couponText: '', couponErr: false, orderNo: null, method: null, tender: null, split: false, m2: null, part: '' };
  }
  renderVals() {
    const st = this.state, B0 = window.SHOP.boot, LIM = (B0.settings || {}).limits || {};
    const fail = (e) => { this.setState({ busy: false }); window.SHOP.fail(e); };
    const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    /* ---------- catalogue: sample names, prices, costs and stock. The owner enters the real ones once; sales then count the stock down ---------- */
    // flowers: [key, name, price per stem, cost per stem, photo]. Prices are what the shop actually charged in the Marn sales record (Mar to Aug 2026):
    // جوري 7, كرزنتمم 10, إكزوتيك 15. Costs are the last price per stem on the supplier invoices. بيبي جوري and كازابلانكا prices are placeholders the owner confirms.
    const F = [['jouri', 'جوري', 7, 2.2, 'img/f2-jouri.jpg'], ['baby', 'بيبي جوري', 8, 3.6, 'img/f2-baby.jpg'], ['chrys', 'كرزنتمم', 10, 1.9, 'img/f2-chrys.jpg'],
      ['casa', 'كازابلانكا', 45, 8, 'img/f2-casa.jpg'], ['exo', 'إكزوتيك', 15, 7, 'img/f2-exo.jpg']];
    // سبيشل: a flower the shop does not normally stock (peony and the like). The employee enters the price per stem; each price is its own line.
    // ورد آخر: any flower outside the counted list, so a ready bouquet or an order always has its full contents on record
    const OTHER = ['other', 'ورد آخر', 10, 4, 'img/f2-mix.jpg'];
    // سنجل روز: one jouri stem sold with its own wrap and ribbon at a fixed price (10 in the Marn record, where it is "Single Gory Rose"). It comes out of the jouri stock.
    const SINGLE = ['single', 'سنجل روز', 10, 3.7, 'img/f2-jouri.jpg'];
    // gifts and chocolate: placeholder items and prices until the owner sends the real list and photos
    const GF = [];
    const GP_PRICES = [25, 50, 75, 100, 150];
    // the two weekly contracts: the staff prepare each one every week from the contracts tab; it is invoiced, not paid at the counter
    const K = [['wc', 'White & Case', '4 فازات', 990], ['malqa', 'عبدالكريم · الملقا', 'تنسيق أسبوعي', 250]];
    // coupons are created by the owner; a coupon takes its percentage off flowers, wrapping and bouquets only
    // the cashier only knows coupons the owner created with the shop as their place of use; a website-only coupon never shows here
    const COUPONS = {}; (B0.coupons || []).forEach((c) => { COUPONS[c.code] = [c.pct, '']; });
    const SPECIAL_IMG = 'img/f2-special.jpg', SP_PRICES = [20, 30, 40, 60, 70];
    // [key, name, price, cost, stock or null when it is not counted]
    // two wraps only, as the owner decided: standard and luxury. A big bouquet takes two.
    const W = [['w:std', 'تغليف عادي', 25, 8, null], ['w:lux', 'تغليف لاكجري', 35, 11, null]];
    // gift wrapping is its own group; its prices are placeholders until the owner sets them
    const GW = [['g:std', 'تغليف هدية عادي', 25, 7, null], ['g:lux', 'تغليف هدية لاكجري', 35, 10, null]];
    const SHOT = "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 90'%3E%3Crect width='160' height='90' fill='%23F4E8EB'/%3E%3Crect x='60' y='30' width='40' height='30' rx='5' fill='none' stroke='%236E1F3A' stroke-width='2.5'/%3E%3Ccircle cx='80' cy='45' r='8' fill='none' stroke='%236E1F3A' stroke-width='2.5'/%3E%3Cpath d='M72 30l3-6h10l3 6' fill='none' stroke='%236E1F3A' stroke-width='2.5' stroke-linejoin='round'/%3E%3C/svg%3E";
    // boxes and vases: names, prices and unit costs are from the owner's stock sheet (المخزون الرسمي); the counts are samples until the shop is recounted
    const B = [['b:s', 'بوكس صغير', 10, 4.2, null], ['b:m', 'بوكس وسط', 14, 5.6, null], ['b:l', 'بوكس كبير', 14, 5.6, null]];
    const V = [['v:gs', 'فازة زجاج صغير', 20, 4, null], ['v:gl', 'فازة زجاج كبير', 48, 8, null], ['v:wd', 'فازة أبيض بدوائر', 67, 33.3, null], ['v:lg', 'فازة كبير', 92, 45.8, null]];
    const PR = (window.SHOP.boot.settings || {}).prices || {}, prOf = (k, d) => (PR[k] !== undefined && PR[k] !== null && PR[k] !== '' && !isNaN(Number(PR[k])) ? Number(PR[k]) : d);
    [B, V].forEach((a) => a.forEach((x) => { x[2] = prOf(x[0], x[2]); }));
    const KG = (window.SHOP_CATALOG || []).map((x) => [x[0], x[1], prOf(x[0], x[2]), x[3], x[4], x[5] || '']), kp = (k) => (KG.find((x) => x[0] === k) || [])[2];
    // helium: [key, name, fill, edge, stock]
    const H = [['red', 'أحمر', '#C62839', '#9C1F2D', null], ['pink', 'وردي', '#F2A7BD', '#D9819A', null], ['white', 'أبيض', '#FFFFFF', '#BDB2A6', null], ['gold', 'ذهبي', '#D9B24C', '#B08D2E', null], ['silver', 'فضي', '#C9CCD1', '#9EA2A8', null], ['blue', 'أزرق', '#4A7FC1', '#365F94', null], ['green', 'أخضر', '#5E9E6B', '#44784F', null], ['black', 'أسود', '#2B2326', '#111111', null]];
    const FOIL = { gold: ['ذهبي', '#F6E7B8', '#B08D2E'], silver: ['فضي', '#E9EBEE', '#8D9299'], rose: ['روز جولد', '#F6D9D2', '#C98B7E'] };
    const foilStock = (col, ch) => 50;
    // the card designs are the ones on the website (94 designs); cards are printed on demand, so no stock
    const C = [['birthday-01', 'عيد ميلاد', 'birthday', 'img/card-birthday-01.jpg'], ['birthday-03', 'عيد ميلاد', 'birthday', 'img/card-birthday-03.jpg'], ['love-01', 'حب وذكرى', 'love', 'img/card-love-01.jpg'], ['love-03', 'حب وذكرى', 'love', 'img/card-love-03.jpg'], ['newborn-01', 'مولود جديد', 'newborn', 'img/card-newborn-01.jpg'],
      ['mother-01', 'الأم', 'mother', 'img/card-mother-01.jpg'], ['graduation-01', 'تخرج', 'graduation', 'img/card-graduation-01.jpg'], ['recovery-01', 'سلامة', 'recovery', 'img/card-recovery-01.jpg'], ['thanks-01', 'شكر', 'thanks', 'img/card-thanks-01.jpg'], ['eid-01', 'عيد', 'eid', 'img/card-eid-01.jpg']];
    const OCC = [['all', 'الكل'], ['birthday', 'عيد ميلاد'], ['love', 'حب وذكرى'], ['newborn', 'مولود جديد'], ['mother', 'الأم'], ['graduation', 'تخرج'], ['recovery', 'سلامة'], ['thanks', 'شكر'], ['eid', 'عيد']];
    // website products (real names and prices on 20 Nov): to show a customer, or when they ask for one by its code
    const P = window.SHOP.products;
    const PAYS = ['كاش', 'مدى', 'STC Pay', 'تحويل'];
    const HELIUM = 8, AIR = 3, FOILP = 45, CARDP = 10;
    // occasion foil balloons: [key, name, price, shape, colour, sample stock]. The list and prices are examples until the shop is counted; 45 is the Marn price of the large occasion balloon.
    const OB = [['o:hbd', 'Happy Birthday', 45, 'round', '#D9B24C', 50], ['o:bday', 'عيد ميلاد نجمة', 45, 'star', '#F2A7BD', 50], ['o:heart', 'قلب أحمر', 45, 'heart', '#C62839', 50], ['o:love', 'Love', 45, 'heart', '#F2A7BD', 50],
      ['o:boy', 'مولود ولد', 45, 'round', '#4A7FC1', 50], ['o:girl', 'مولودة بنت', 45, 'round', '#F2A7BD', 50], ['o:reveal', 'كشف جنس الجنين', 60, 'round', '#2B2326', 50], ['o:grad', 'تخرج', 45, 'star', '#D9B24C', 50]];
    const SHAPES = { round: 'M22 2c9.4 0 17 8.5 17 19s-7.6 20-17 20S5 31.5 5 21 12.6 2 22 2z', heart: 'M22 40C10 31 4 23 4 14.500000000000002 4 8 9 4 14 4c3.500000000000001 0 6.5 2 8 5 1.5-3 4.5-5 8-5 5 0 10 4 10 10.5C40 23 34 31 22 40z', star: 'M22 2l5.6 12.4L41 16l-10 9.300000000000002L33.8 39 22 32.2 10.200000000000001 39 13 25.3 3 16l13.4-1.6L22 2z' };
    // stems in one bunch as the suppliers sell it (from the supplier invoice records); the owner can change each one
    const BUNCH = { jouri: 10, baby: 10, chrys: 10, casa: 10, exo: 1 };
    const DAILY = { jouri: 50, baby: 10, chrys: 15, casa: 3, exo: 8 };   // sample average stems used per day
    const SUPPLIERS = ['Luxury', 'ورد نجد', 'عماد', 'محمد', 'مورد ثاني'];
    const NOPHOTO = "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23F4E8EB'/%3E%3Cpath d='M80 96l-14-30h28l-14 30z' fill='none' stroke='%236E1F3A' stroke-width='3' stroke-linejoin='round'/%3E%3Ccircle cx='68' cy='52' r='10' fill='%236E1F3A'/%3E%3Ccircle cx='92' cy='52' r='10' fill='%236E1F3A'/%3E%3Ccircle cx='80' cy='40' r='10' fill='%23B3243B'/%3E%3C/svg%3E";
    const on = { bg: '#F4E8EB', border: '#6E1F3A', color: '#4A1326' };
    const off = { bg: '#FFFFFF', border: '#D9CEC3', color: '#1F1418' };
    const pickStyle = (sel) => (sel ? on : off);
    const orderMode = st.orderNo !== null, buildMode = !!st.build, contractMode = st.contract !== null, quiet = orderMode || buildMode || contractMode;

    /* ---------- the ticket ---------- */
    const touch = { price: null, reason: null, redeem: false };
    const q = (k) => st.items[k] || 0;
    const setItem = (k, d, max, extra) => () => {
      const v = Math.max(0, Math.min(max === null || max === undefined ? 200 : max, q(k) + d));
      const items = Object.assign({}, st.items); if (v) items[k] = v; else delete items[k];
      this.setState(Object.assign({ items: items }, touch, extra || {}));
    };
    const setAbs = (k, v) => () => { const items = Object.assign({}, st.items); if (v) items[k] = v; else delete items[k]; this.setState(Object.assign({ items: items }, touch)); };
    const lines = [], parts = [];
    const push = (k, label, unit, max, free, show) => { const n = q(k); if (!n) return 0; const text = n > 1 ? label + ' × ' + n : label; lines.push({ label: text + (free ? ' (مجاني)' : ''), name: (show || label) + (free ? ' (مجاني)' : ''), qty: n, unit: fmt(unit), amount: fmt(n * unit), canStep: true, dec: setItem(k, -1, max), inc: setItem(k, 1, max) }); parts.push(text); return n; };

    let softVal = 0, hardVal = 0, cost = 0, topProduct = 0, addCount = 0;
    let cushion = 0;
    st.ready.forEach((r) => { const n = push('r:' + r.id, r.name, r.price, r.left); if (n) { softVal += n * r.price; cost += n * r.cost; topProduct = Math.max(topProduct, r.price); cushion += n * Math.max(0, r.price - (r.base || r.price)); } });
    P.forEach((p) => { const n = push('p:' + p[0], p[1], p[2], 20, false, window.SHOP.pname(p)); if (n) { softVal += n * p[2]; cost += n * p[2] * 0.45; topProduct = Math.max(topProduct, p[2]); } });
    let flowersVal = 0, stems = 0;
    F.concat([OTHER]).forEach((f) => { const n = q('f:' + f[0]); if (n) { flowersVal += n * f[2]; cost += n * f[3]; stems += n; lines.push({ label: f[1] + ' × ' + n, name: f[1], qty: n, unit: String(f[2]), amount: fmt(n * f[2]), canStep: true, dec: setItem('f:' + f[0], -1, 200), inc: setItem('f:' + f[0], 1, 200) }); parts.push(f[1] + ' × ' + n); } });
    const nSingle = push('f:single', SINGLE[1], SINGLE[2], 200); let singleVal = nSingle * SINGLE[2]; cost += nSingle * SINGLE[3];
    let spCount = 0;
    Object.keys(st.items).filter((k) => k.indexOf('s:') === 0).sort((x, y) => parseInt(x.slice(2), 10) - parseInt(y.slice(2), 10)).forEach((k) => { const p = parseInt(k.slice(2), 10), n = q(k); flowersVal += n * p; cost += n * p * 0.5; stems += n; spCount += n; lines.push({ label: 'ورد سبيشل ' + p + ' ر.س × ' + n, name: 'ورد سبيشل', qty: n, unit: String(p), amount: fmt(n * p), canStep: true, dec: setItem(k, -1, 100), inc: setItem(k, 1, 100) }); parts.push('ورد سبيشل (' + p + ' ر.س) × ' + n); });
    const greens = stems ? Math.max(5, Math.round(flowersVal * 0.08)) : 0;
    if (greens) { lines.push({ label: 'جرينز (تنحسب لحالها)', name: 'جرينز (تنحسب لحالها)', qty: '', unit: '', amount: fmt(greens), canStep: false }); cost += greens * 0.4; }
    let wrapVal = 0, hasWrap = false;
    W.forEach((w) => { const n = push(w[0], w[1], w[2], buildMode ? 1 : 10); if (n) { wrapVal += n * w[2]; cost += n * w[3]; hasWrap = true; } });
    GW.forEach((w) => { const n = push(w[0], w[1], w[2], 10); if (n) { hardVal += n * w[2]; cost += n * w[3]; } });
    softVal += flowersVal + greens + wrapVal; hardVal += singleVal;
    GF.forEach((g) => { const n = push(g[0], g[1], g[2], 20); if (n) { hardVal += n * g[2]; cost += n * g[3]; } });
    Object.keys(st.items).filter((k) => k.indexOf('x:p:') === 0).sort().forEach((k) => { const p = parseInt(k.slice(4), 10), n = push(k, 'هدية ' + p + ' ر.س', p, 20); hardVal += n * p; cost += n * p * 0.55; });
    B.concat(V).forEach((x) => { const n = push(x[0], x[1], x[2], x[4]); if (n) { hardVal += n * x[2]; cost += n * x[3]; hasWrap = true; } });
    KG.forEach((x) => { if (x[2] === null || /^(b|v):/.test(x[0])) return; const n = push(x[0], x[1], x[2], 50); if (n) { hardVal += n * x[2]; cost += n * x[2] * 0.5; } });
    H.forEach((h) => { const n = push('h:' + h[0], 'هيليوم ' + h[1], HELIUM, h[4]); if (n) { hardVal += n * HELIUM; cost += n * 2.5; addCount += n; } });
    H.forEach((h) => { const n = push('a:' + h[0], 'بالون هواء ' + h[1], AIR, h[4]); if (n) { hardVal += n * AIR; cost += n * 0.5; addCount += n; } });
    Object.keys(st.items).filter((k) => k.indexOf('hx:') === 0 || k.indexOf('ax:') === 0).sort().forEach((k) => { const air = k[0] === 'a', unit = air ? AIR : HELIUM; const n = push(k, (air ? 'بالون هواء ' : 'هيليوم ') + k.slice(3), unit, 50); hardVal += n * unit; cost += n * (air ? 0.5 : 2.5); addCount += n; });
    OB.forEach((o) => { const n = push(o[0], 'بالون ' + o[1], o[2], o[5]); if (n) { hardVal += n * o[2]; cost += n * 6; addCount += n; } });
    Object.keys(st.items).filter((k) => k.indexOf('n:') === 0).sort().forEach((k) => { const a = k.split(':'), isDigit = /\d/.test(a[2]); const n = push(k, (isDigit ? 'بالون رقم ' : 'بالون حرف ') + a[2] + ' ' + FOIL[a[1]][0], FOILP, foilStock(a[1], a[2])); hardVal += n * FOILP; cost += n * 5.7; addCount += n; });
    // same rule as the website and the WhatsApp assistant: the card is free with a bouquet of 300 or more
    const cardFree = topProduct >= 300 || (flowersVal + greens + wrapVal) >= 300;
    C.forEach((c) => { const unit = cardFree ? 0 : CARDP; const n = push('c:' + c[0], 'كرت ' + c[1], unit, 5, cardFree); if (n) { hardVal += n * unit; cost += n * 0.7; addCount += n; } });

    const ref = softVal + hardVal;
    const empty = lines.length === 0;
    const limit = (LIM.discount_pct ?? 30) / 100, markup = LIM.min_markup ?? 1.8;
    // counted goods (boxes, vases, balloons, cards) are never discounted: the limit applies to flowers, wrapping and bouquets only
    const floor = Math.ceil(Math.max(softVal * (1 - limit) + hardVal, cost * markup));
    // a coupon replaces the employee's own discount: it never stacks with a manual price or with the balance
    const cp = st.coupon && COUPONS[st.coupon] ? COUPONS[st.coupon] : null;
    const cdisc = cp ? Math.round(softVal * cp[0] / 100) : 0;
    const price = cp ? ref - cdisc : (st.price === null ? ref : st.price);
    const diff = ref - price;
    let level = 'green';
    if (!empty && !cp && price < ref) level = price >= floor ? 'yellow' : 'red';
    const G = { green: ['#E3F1E7', '#1E5B36', '#1E5B36'], yellow: ['#FBEFC9', '#6B4E00', '#A07400'], red: ['#F9DEDC', '#8C1D18', '#8C1D18'] }[level];
    let guardMsg = 'السعر كامل';
    if (level === 'green' && price > ref) guardMsg = 'أعلى من المحسوب بـ ' + fmt(price - ref) + ' ر.س';
    else if (level === 'yellow') guardMsg = 'خصم ' + fmt(diff) + ' ر.س · ' + (diff <= cushion ? 'من مجال البوكيه الجاهز' : st.reason ? 'يوصل للمالك' : 'اختر السبب');
    else if (level === 'red') guardMsg = 'ما ينزل عن ' + fmt(floor) + ' ر.س';
    const digits = st.phone;
    const phoneOk = /^5\d{8}$/.test(digits);
    const needPhone = !empty && diff > 5 && !phoneOk;
    // a ready bouquet is priced a little above its contents on purpose: a discount inside that room needs no reason, but it is still reported
    const needReason = level === 'yellow' && !st.reason && diff > cushion;
    // the limit is hard: nobody is asked for approval while the customer waits
    const blocked = level === 'red';
    const payOff = empty || needPhone || needReason || blocked;
    let payHint = '';
    if (blocked) payHint = 'أقل سعر ' + fmt(floor) + ' ر.س';
    else if (needReason) payHint = 'اختر سبب الخصم';
    else if (needPhone) payHint = 'الخصم يحتاج جوال العميل';

    // رصيد أموريا, same rules as the WhatsApp assistant: the balance belongs to the phone number;
    // spend up to 20% of a sale of 150 or more; earn 10% of what the customer actually pays, on sales from 100.
    const balance = 0;
    const canRedeem = balance > 0 && price >= 150 && !cp;
    const used = canRedeem && st.redeem ? Math.floor(Math.min(balance, price * 0.2)) : 0;
    const payable = price - used;
    const earn = 0;
    const balanceMsg = used ? 'انخصم ' + used + ' ر.س من رصيده' : (canRedeem ? 'رصيده ' + balance + ' ر.س' : cp ? 'رصيده ' + balance + ' ر.س · ما يجتمع مع الكوبون' : 'رصيده ' + balance + ' ر.س · ينصرف على بيعة 150 وفوق');

    // what this ticket takes out of the fridge and off the display
    const stockAfter = () => { const s = Object.assign({}, st.stock); F.forEach((f) => { s[f[0]] = (s[f[0]] || 0) - q('f:' + f[0]); }); s.jouri = s.jouri - q('f:single'); return s; };
    // what the service takes out of stock: flower stems by kind, plus every counted item on the ticket
    const usedStock = () => { const u = {}; F.forEach((f) => { if (q('f:' + f[0])) u[f[0]] = q('f:' + f[0]); }); if (q('f:single')) u.jouri = (u.jouri || 0) + q('f:single'); Object.keys(st.items).forEach((k) => { if (!/^(f|r|p|s|c|n|x):/.test(k) && /^[a-z:]{2,20}$/.test(k)) u[k] = st.items[k]; }); return u; };
    const usedReady = () => { const u = {}; st.ready.forEach((r) => { if (q('r:' + r.id)) u[r.id] = q('r:' + r.id); }); return u; };
    const sendItems = () => Object.assign({ _ref: st.ref }, st.items);
    const readyAfter = () => st.ready.map((r) => Object.assign({}, r, { left: r.left - q('r:' + r.id) })).filter((r) => r.left > 0);

    /* ---------- payment ---------- */
    const isCash = st.method === 'كاش';
    const tenderOpts = [payable].concat([50, 100, 200, 500].map((r) => Math.ceil((payable + 1) / r) * r)).filter((v, i, arr) => arr.indexOf(v) === i).slice(0, 5);
    const tender = st.tender === null || st.tender < payable ? payable : st.tender;
    // two ways to pay: the first amount is typed, the rest goes on the second way by itself, and both are saved with the sale
    const part = parseInt(String(st.part).replace(/\D/g, ''), 10), partOk = !!st.split && !isNaN(part) && part > 0 && part < payable, rest = partOk ? Math.round((payable - part) * 100) / 100 : 0;
    const splitOk = partOk && !!st.method && !!st.m2 && st.m2 !== st.method, splitBad = !!st.split && !splitOk;
    const payLabel = splitOk ? st.method + ' ' + fmt(part) + ' + ' + st.m2 + ' ' + fmt(rest) : st.method;
    const confirmSale = () => {
      if (!st.method || payOff || st.busy || splitBad) return;
      const notes = [];
      if (isCash && !st.split && tender > payable) notes.push('رجّع للعميل ' + fmt(tender - payable) + ' ر.س');
      if (diff > 0) notes.push(cp ? 'كوبون ' + st.coupon + ': خصم ' + fmt(diff) + ' ر.س' : 'الخصم ' + fmt(diff) + ' ر.س تسجّل باسمك');
      const RS = { bargain: 'مساومة', regular: 'عميل دائم', qty: 'كمية', comp: 'تعويض' };
      let note = '';
      if (diff > 0) note = cp ? 'كوبون ' + st.coupon + ' · خصم ' + fmt(diff) + ' ر.س' : 'خصم ' + fmt(diff) + ' ر.س' + (st.reason ? ' · ' + RS[st.reason] : '');
      const method = payLabel, itemsText = parts.join(' · '), after = stockAfter(), rAfter = readyAfter();
      this.setState({ busy: true });
      window.SHOP.api('sale.create', { kind: 'sale', items: sendItems(), items_text: itemsText, ref_total: ref, total: payable, discount: Math.max(0, diff), discount_reason: st.reason ? RS[st.reason] : null, coupon: cp ? st.coupon : null,
        pay_method: st.method, pay_split: splitOk ? { [st.method]: part, [st.m2]: rest } : null, cust_phone: phoneOk ? digits : null, cust_name: st.custName.trim() || null, note: note || null, stock: usedStock(), ready_used: usedReady() })
        .then((r) => { const sale = { no: r.id, time: window.SHOP.fmtTime(r.at), items: itemsText, amount: payable, pay: method, note: note };
          this.setState(Object.assign(this.form(), { busy: false, screen: 'done', sales: [sale].concat(st.sales), stock: after, ready: rAfter, last: { line: 'بيعة #' + r.id + ' · ' + fmt(payable) + ' ر.س · ' + method, notes: notes } })); })
        .catch(fail);
    };

    /* ---------- today's sales and correction requests ---------- */
    // A saved sale is never edited directly: a correction is a request the owner approves; the original stays on record.
    const applied = (s) => { const e = st.edits[s.no]; if (!e || e.status !== 'approved') return s; if (e.kind === 'void') return Object.assign({}, s, { voided: true }); if (e.kind === 'price') return Object.assign({}, s, { amount: e.price }); if (e.kind === 'pay') return Object.assign({}, s, { pay: e.pay }); return s; };
    const liveSales = st.sales.map(applied);
    const sold = liveSales.reduce((t, s) => t + (s.voided || s.contract ? 0 : s.amount), 0);
    const changeText = (s, e) => e.kind === 'price' ? 'السعر ' + fmt(s.amount) + ' ← ' + fmt(e.price) : e.kind === 'pay' ? 'الدفع ' + s.pay + ' ← ' + e.pay : e.kind === 'items' ? 'تصحيح المحتوى' : 'إلغاء البيعة';
    const saleRows = st.sales.map((s) => {
      const e = st.edits[s.no], live = applied(s);
      let note = s.note || '', noteColor = '#6B5E63', locked = false, btnLabel = 'تعديل';
      if (e && e.status === 'pending') { note = 'بانتظار المالك: ' + changeText(s, e); noteColor = '#6B4E00'; locked = true; btnLabel = 'معلّق'; }
      else if (e && e.status === 'approved') { note = (e.kind === 'void' ? 'ملغاة' : 'تعدّلت') + ' · بموافقة المالك'; noteColor = '#1E5B36'; locked = e.kind === 'void'; if (locked) btnLabel = 'ملغاة'; }
      else if (e && e.status === 'declined') { note = 'المالك رفض التعديل: ' + changeText(s, e); noteColor = '#8C1D18'; }
      const sel = st.editing === s.no;
      return { no: s.no, time: s.time, items: s.items, amount: fmt(live.amount), pay: live.pay, deco: live.voided ? 'line-through' : 'none',
        hasNote: !!note, note: note, noteColor: noteColor, locked: locked, btnLabel: btnLabel,
        border: sel ? '#6E1F3A' : '#E9E1D8', btnBorder: locked ? '#E9E1D8' : '#1F1418', btnColor: locked ? '#6B5E63' : '#1F1418',
        edit: () => { if (!locked) this.setState({ editing: s.no, editKind: null, editPrice: '', editPay: null, editReason: null, sentNo: null }); } };
    });
    const cur = st.editing !== null ? liveSales.find((s) => s.no === st.editing) : null;
    const newPrice = parseInt(st.editPrice, 10);
    const priceOk = st.editKind === 'price' && !isNaN(newPrice) && cur && newPrice !== cur.amount;
    const payOk = st.editKind === 'pay' && st.editPay && cur && st.editPay !== cur.pay;
    const valueOk = priceOk || payOk || st.editKind === 'items' || st.editKind === 'void';
    const sendOff = !(cur && valueOk && st.editReason);
    const draft = cur && st.editKind ? { kind: st.editKind, price: newPrice, pay: st.editPay, reason: st.editReason } : null;
    let editSummary = 'اختر وش الغلط';
    if (st.editKind && !valueOk) editSummary = st.editKind === 'price' ? 'اكتب السعر الصحيح' : 'اختر طريقة الدفع الصحيحة';
    else if (st.editKind && !st.editReason) editSummary = 'اختر السبب';
    else if (draft && valueOk) editSummary = changeText(cur, draft) + ' · ما يتغير شي إلا بعد موافقة المالك';
    const sentSale = st.sentNo !== null ? st.sales.find((s) => s.no === st.sentNo) : null;
    const sentEdit = sentSale ? st.edits[sentSale.no] : null;
    const decide = (status) => () => { if (!sentEdit) return; this.setState({ edits: Object.assign({}, st.edits, { [sentSale.no]: Object.assign({}, sentEdit, { status: status }) }), sentNo: null }); };
    const KINDS = [['price', 'السعر'], ['pay', 'طريقة الدفع'], ['items', 'المحتوى'], ['void', 'إلغاء البيعة']];
    const REASONS = [['typo', 'غلطة إدخال'], ['changed', 'العميل غيّر رأيه'], ['refund', 'رجّعنا له المبلغ']];

    /* ---------- orders (site, WhatsApp and shop deliveries are one list) ---------- */
    const setOrder = (no, patch) => this.setState({ orders: st.orders.map((o) => (o.no === no ? Object.assign({}, o, patch) : o)) });
    // an order moves one way: new -> preparing -> ready -> handed over. It cannot be ready before its flowers are recorded, and it cannot be handed over unpaid.
    const STEP = { new: ['جديد', 'ابدأ التجهيز', 'prep'], prep: ['جاري التجهيز', 'جاهز', 'ready'], ready: ['جاهز', 'تم التسليم', 'done'], done: ['تسلّم', '', null] };
    const rank = { 'اليوم': 0, 'بكرة': 1 };
    // an order paid at handover becomes a sale in today's list, with the method the customer used, so the cash and Mada totals stay right
    const collect = (o, method) => () => this.setState({ payAsk: null, saleNo: st.saleNo + 1,
      sales: [{ no: st.saleNo, time: 'الحين', items: 'طلب #' + o.no + ' · ' + o.title, amount: o.amount, pay: method }].concat(st.sales),
      orders: st.orders.map((x) => (x.no === o.no ? Object.assign({}, x, { status: 'done', paid: true, doneAt: 'تسلّم الحين · سارة · دفع ' + method + ' · بيعة #' + st.saleNo }) : x)) });
    const orderRows = st.orders.slice().sort((x, y) => (x.status === 'done') - (y.status === 'done') || rank[x.day] - rank[y.day]).map((o) => {
      const sp = STEP[o.status], done = o.status === 'done';
      const needPay = o.status === 'ready' && !o.paid;
      const nextOff = o.status === 'prep' && !o.used;
      const hot = o.urgent && !done;
      return { no: o.no, src: o.src, title: o.title, mode: o.mode, cust: o.cust, phone: o.phone, amount: fmt(o.amount), status: sp[0],
        day: o.day, time: o.time, left: done ? 'تسلّم' : o.left,
        dueBg: done ? '#F1EAE2' : hot ? '#F9DEDC' : o.day === 'اليوم' ? '#FBEFC9' : '#F1EAE2', dueColor: done ? '#6B5E63' : hot ? '#8C1D18' : o.day === 'اليوم' ? '#6B4E00' : '#3A2F28',
        border: hot ? '#8C1D18' : '#E9E1D8', cardBg: done ? '#FBF8F4' : '#FFFFFF',
        pay: o.paid ? 'مدفوع' : 'يدفع عند الاستلام', payColor: o.paid ? '#1E5B36' : '#8C1D18', payBg: o.paid ? '#E3F1E7' : '#F9DEDC',
        used: o.used ? 'الورد: ' + o.used : (o.status === 'prep' ? 'سجّل الورد قبل ما تعلّمه جاهز' : 'الورد ما تسجّل'),
        usedColor: o.used ? '#3A2F28' : (o.status === 'prep' ? '#8C1D18' : '#6B5E63'),
        isDone: done, isOpen: !done, doneLine: o.doneAt || '', askPay: !done && st.payAsk === o.no, showActions: !done && st.payAsk !== o.no,
        payCash: collect(o, 'كاش'), payMada: collect(o, 'مدى'), payBack: () => this.setState({ payAsk: null }),
        recordLabel: o.used ? 'عدّل الورد' : 'سجّل الورد',
        record: () => this.setState(Object.assign(this.form(), { screen: 'sell', cat: 'flowers', orderNo: o.no })),
        nextLabel: needPay ? 'استلم ' + fmt(o.amount) + ' وسلّم' : sp[1], nextOff: nextOff, nextBg: nextOff ? '#E9E1D8' : '#6E1F3A', nextColor: nextOff ? '#6B5E63' : '#FFFFFF',
        next: () => { if (nextOff || !sp[2]) return; if (needPay) { this.setState({ payAsk: o.no }); return; } setOrder(o.no, sp[2] === 'done' ? { status: 'done', doneAt: 'تسلّم الحين · سارة' } : { status: sp[2] }); } };
    });
    const orderNow = orderMode ? st.orders.find((o) => o.no === st.orderNo) : null;
    const kNow = contractMode ? K.find((k) => k[0] === st.contract) : null;

    // The target is weekly, because one day swings from 91 to 1,950. Over the last 13 weeks the shop's own sales (contracts left out)
    // averaged 2,885 a week; 3,000 was reached in 5 of those weeks and 3,400 in 3. Sunday to Wednesday of this sample week are the real 1,434.
    const TG = (B0.settings || {}).targets || {};
    const openedH = new Date(new Date(B0.shift.opened_at).getTime() + 3 * 3600e3).getUTCHours(), dayShift = openedH >= 5 && openedH < 14;
    const GOAL = Number(TG[B0.user.name]) || Number(dayShift ? TG.week_day : TG.week_evening) || 3000;
    const bootSold = (B0.sales || []).filter((x) => !x.voided && x.kind !== 'contract').reduce((t, x) => t + Number(x.total), 0);
    const weekBefore = Math.max(0, (B0.week || []).reduce((t, x) => t + x.total, 0) - bootSold), week = weekBefore + sold;
    const NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const todayIx = B0.dow, daysLeft = 6 - todayIx, d0 = new Date(B0.day + 'T00:00:00Z');   // the business day (5 am to 5 am Riyadh time) comes from the service
    const dayKey = (i) => new Date(d0.getTime() + (i - todayIx) * 864e5).toISOString().slice(0, 10);
    const byDay = {}; (B0.week || []).forEach((x) => { byDay[String(x.d).slice(0, 10)] = x.total; });
    const dayVals = NAMES.map((nm, i) => (i > todayIx ? null : i === todayIx ? Math.max(0, (byDay[dayKey(i)] || 0) - bootSold) + sold : (byDay[dayKey(i)] || 0)));
    const mine = liveSales.filter((x) => !x.voided && !x.contract);
    const discs = mine.map((x) => { const m = /^خصم (\d+)/.exec(x.note || ''); return m ? parseInt(m[1], 10) : 0; }).filter((v) => v > 0);
    const discSum = discs.reduce((a, b) => a + b, 0), discPct = sold + discSum ? discSum / (sold + discSum) * 100 : 0, discHigh = discPct > 6;
    // the owner writes these tasks and what each one means; the flower count is a step of the shift close, not a task
    const T = [['water', 'تغيير ماء الورد', 'كل سطل وفازة فيها ورد، وقص طرف السيقان'], ['display', 'ترتيب واجهة العرض', 'شيل الذابل وعبّي الأماكن الفاضية'], ['clean', 'تنظيف طاولة التنسيق', 'الطاولة والأرضية والمقصات']];
    const R = [['bargain', 'مساومة'], ['regular', 'عميل دائم'], ['qty', 'كمية'], ['comp', 'تعويض']];
    const cat = quiet && st.cat !== 'flowers' && st.cat !== 'wrap' ? 'flowers' : st.cat;
    const cats = {}; ['top', 'flowers', 'ready', 'wrap', 'vases', 'balloons', 'cards', 'gifts', 'contracts', 'site', 'arr', 'party'].forEach((k) => { const s = cat === k; cats[k] = { on: s, bg: s ? '#1F1418' : '#FFFFFF', border: s ? '#1F1418' : '#E9E1D8', color: s ? '#FFFFFF' : '#1F1418', pick: () => this.setState({ cat: k }) }; });
    // the best sellers tab stands apart from the rest
    Object.keys(cats).forEach((k) => { if (cats[k].on) { cats[k].bg = '#F9ECEF'; cats[k].border = '#6E1F3A'; cats[k].color = '#4A1326'; } });
    cats.top.bg = cats.top.on ? '#E9BE3F' : '#FBEFC9'; cats.top.border = cats.top.on ? '#A97F12' : '#E2B93B'; cats.top.color = cats.top.on ? '#1F1418' : '#5A4000';
    const selFlower = F.concat([OTHER, SINGLE]).find((f) => f[0] === st.selF) || null;
    // A ready bouquet is displayed about 10% above its contents (rounded to a price ending in 5 or 9), so the employee has room to give a discount
    // without going below what the contents are worth. He may set another price, but not above +25% and not below the floor.
    const suggest = (v) => { let x = Math.ceil(v * 1.1 / 5) * 5; if (x % 10 === 0) x -= 1; return x; };
    const bSug = suggest(ref), bCap = Math.ceil(ref * 1.25);
    const bPrice = st.buildPrice === null ? bSug : st.buildPrice;
    const buildOff = empty || stems === 0 || !st.buildPhoto || bPrice < floor || bPrice > bCap;
    const setWrapOne = (k) => () => { const items = Object.assign({}, st.items); W.forEach((w) => { delete items[w[0]]; }); if (k) items[k] = 1; this.setState(Object.assign({ items: items }, touch)); };
    const onBuildFile = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const rd = new FileReader();
      rd.onload = () => { const im = new Image();
        im.onload = () => { const k = Math.min(1, 640 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); this.setState({ buildPhoto: cv.toDataURL('image/jpeg', 0.82) }); };
        im.onerror = () => this.setState({ buildPhoto: rd.result }); im.src = rd.result; };
      rd.readAsDataURL(f); };
    /* ---------- receiving a delivery ---------- */
    const rv = st.recv, rb = (k) => rv.b[k] || 0;
    const setRecv = (patch) => this.setState({ recv: Object.assign({}, rv, patch) });
    const rsOv = (k) => { const v = (rv.s || {})[k]; return v === undefined || v === null ? null : (parseInt(v, 10) || 0); }, stemOf = (k) => { const o = rsOv(k); return o === null ? rb(k) * BUNCH[k] : o; };
    const recvStems = F.map((f) => [f, stemOf(f[0])]).filter((x) => x[1] > 0);
    const ICON = (inner) => "data:image/svg+xml;utf8," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'><rect width='48' height='48' rx='10' fill='#EAF3EC'/>" + inner + "</svg>");
    // drawn stand-ins until the owner's own photos replace them
    const FILL = [['greens', 'جرينز', ICON("<path d='M24 42V20' stroke='#2F6B45' stroke-width='2.4' stroke-linecap='round'/><path d='M24 30c-9 0-13-6-13-14 9 0 13 6 13 14zM24 24c8 0 12-5 12-13-8 0-12 5-12 13z' fill='#5E9E6B'/>")],
      ['gyp', 'جبسوفيليا', ICON("<path d='M24 42V26M24 30l-9-10M24 30l9-11M24 26l-3-13M24 26l5-12' stroke='#2F6B45' stroke-width='1.6' stroke-linecap='round' fill='none'/><g fill='#FFFFFF' stroke='#B9C9BD' stroke-width='1'><circle cx='15' cy='19' r='3.2'/><circle cx='33' cy='18' r='3.2'/><circle cx='21' cy='12' r='3.2'/><circle cx='29' cy='13' r='3.2'/><circle cx='24' cy='21' r='2.6'/><circle cx='10' cy='26' r='2.4'/><circle cx='38' cy='26' r='2.4'/></g>")],
      ['euc', 'يوكالبتوس', ICON("<path d='M24 43V8' stroke='#4E7A6A' stroke-width='2' stroke-linecap='round'/><g fill='#8FB8A8' stroke='#4E7A6A' stroke-width='1'><ellipse cx='17' cy='14' rx='6' ry='4.5'/><ellipse cx='31' cy='18' rx='6' ry='4.5'/><ellipse cx='17' cy='24' rx='6' ry='4.5'/><ellipse cx='31' cy='29' rx='6' ry='4.5'/><ellipse cx='18' cy='35' rx='5.5' ry='4'/></g>")],
      ['lav', 'لافندر', 'img/cat/40.jpg'],
      ['other', 'حشوة ثانية', ICON("<path d='M24 42V22M24 30l-8-8M24 27l8-8' stroke='#2F6B45' stroke-width='2' stroke-linecap='round' fill='none'/><g fill='#C9A3B0'><circle cx='24' cy='16' r='5'/><circle cx='14' cy='20' r='4'/><circle cx='34' cy='17' r='4'/></g>")]];
    const rf = (k) => (rv.f || {})[k] || 0, recvFill = FILL.filter((x) => rf(x[0]) > 0);
    // the supplier does not always hand the invoice over with the delivery: the delivery is still recorded, and the owner matches the invoice later
    const recvNothing = recvStems.length === 0 && recvFill.length === 0;
    const recvOff = !rv.sup || recvNothing || (!rv.noInv && (!rv.total || !rv.photo)) || (rv.noInv && String(rv.note || '').trim().length < 3);
    // one drawn icon and one soft colour per kind of goods, so a tile is recognised before it is read
    const IC = { wrap: { icon: 'M6 4l6 16 6-16M6 4c2 1.5 4 2 6 2s4-.5 6-2M9.4 12h5.2', tint: '#F9ECEF', ink: '#6E1F3A' },
      giftwrap: { icon: 'M4 10h16v10H4V10zM3 7h18v3H3V7zM12 7v13M12 7c-1.5-3-5-3-5-1s3 1 5 1zM12 7c1.5-3 5-3 5-1s-3 1-5 1z', tint: '#FBF1D6', ink: '#6B4E00' },
      box: { icon: 'M4 8l8-4 8 4v9l-8 4-8-4V8zM4 8l8 4 8-4M12 12v9', tint: '#E8EFF8', ink: '#1F4B7A' },
      vase: { icon: 'M9 3h6M10 3c0 3-4 5-4 10a6 6 0 0 0 12 0c0-5-4-7-4-10M7 12h10', tint: '#E6F2EA', ink: '#1E5B36' },
      gift: { icon: 'M4 10h16v10H4V10zM3 7h18v3H3V7zM12 7v13M12 7c-1.5-3-5-3-5-1s3 1 5 1zM12 7c1.5-3 5-3 5-1s-3 1-5 1z', tint: '#FDEBDD', ink: '#8A3A0B' },
      card: { icon: 'M4 6h16v12H4V6zM4 7l8 6 8-6', tint: '#FDEBDD', ink: '#8A3A0B' },
      balloon: { icon: 'M12 3c3.3 0 6 2.9 6 6.5S15.300 16 12 16s-6-2.900-6-6.500S8.700 3 12 3zM12 16l-1 2h2l-1-2zM12 18c0 1.500 1.500 1.500 1.500 3', tint: '#ECE8F8', ink: '#4A3A8C' } };
    const deco = (k) => (o) => Object.assign(o, IC[k]);
    const goods = (x) => { const n = q(x[0]), left = x[4] === null ? null : x[4] - n, out = left !== null && left <= 0; return { name: x[1], price: x[2], stock: left === null ? '' : 'باقي ' + left, qty: n, inCart: n > 0, off: out, opacity: out && !n ? 0.45 : 1, border: n ? '#6E1F3A' : '#E9E1D8', add: setItem(x[0], 1, x[4]) }; };
    const key = (ch) => { const k = 'n:' + st.foil + ':' + ch, left = foilStock(st.foil, ch) - q(k), n = q(k), out = left <= 0; return { ch: ch, left: left, off: out, add: setItem(k, 1, foilStock(st.foil, ch)), bg: n ? '#6E1F3A' : (out ? '#F6F2EC' : FOIL[st.foil][1]), border: n ? '#6E1F3A' : (out ? '#E9E1D8' : FOIL[st.foil][2]), color: n ? '#FFFFFF' : (out ? '#9A8F93' : '#1F1418') }; };
    const cardCount = C.reduce((t, c) => t + q('c:' + c[0]), 0), heliumCount = H.reduce((t, h) => t + q('h:' + h[0]), 0);
    const ftile = (f) => { const n = q('f:' + f[0]), sel = st.selF === f[0]; const isJ = f[0] === 'jouri' || f[0] === 'single';
      const left = isJ ? st.stock.jouri - q('f:jouri') - q('f:single') : st.stock[f[0]] - n;
      return { name: f[1], priceText: f[2] + ' ر.س', left: f[0] === 'single' ? 'مع تغليفها' : (left > 0 ? 'باقي ' + left : ''), leftColor: '#6B5E63', qty: n, inCart: n > 0, sel: sel, img: f[4], border: sel ? '#6E1F3A' : (n ? '#C9A3B0' : '#E9E1D8'), bg: sel ? '#FDF6F8' : '#FFFFFF', tap: setItem('f:' + f[0], 1, 200, { selF: f[0] }) }; };
    // sample customers (made up). The balance belongs to the phone number; the name is optional and only helps the search.
    const CUSTS = [['نورة', '551234567', 22, '14 يناير', 4, '2 نوفمبر', [['بيعة 179 ر.س · 2 نوفمبر', '+18'], ['انصرف في بيعة 210 ر.س · 12 أكتوبر', '-15'], ['بيعة 190 ر.س · 12 أكتوبر', '+19']]],
      ['نورة العتيبي', '504412208', 38, '3 يناير', 6, '8 نوفمبر', [['بيعة 380 ر.س · 8 نوفمبر', '+38']]], ['فهد', '535515520', 0, '', 2, '20 سبتمبر', [['انتهى وما انصرف · 19 نوفمبر', '-12']]], ['سلطان', '556009031', 31, '28 ديسمبر', 3, '29 أكتوبر', [['بيعة 310 ر.س · 29 أكتوبر', '+31']]]];
    const cq = st.custQ.trim(), cqDigits = cq.replace(/\D/g, '').replace(/^0+/, '');
    const custHits = cq.length < 2 ? [] : CUSTS.filter((c) => (/^[\d\s+]+$/.test(cq) ? cqDigits.length >= 3 && c[1].indexOf(cqDigits) >= 0 : c[0].indexOf(cq) >= 0));
    const custOne = st.custSel ? CUSTS.find((c) => c[1] === st.custSel) : custHits.length === 1 ? custHits[0] : null;
    const sellish = st.screen === 'sell' || st.screen === 'pay' || st.screen === 'done';
    const nav = (act) => ({ bg: act ? '#F4E8EB' : 'transparent', color: act ? '#4A1326' : '#3A2F28', cur: act ? 'page' : 'false' });
    const leave = { editing: null, sentNo: null };
    const go = (screen, extra) => () => this.setState(Object.assign({ screen: screen, hist: st.hist.concat([st.screen]).slice(-10) }, leave, extra || {}));

    return {
      isSell: st.screen === 'sell', isPay: st.screen === 'pay', isDone: st.screen === 'done', isSales: st.screen === 'sales', isOrders: st.screen === 'orders', isShift: st.screen === 'shift', isCust: st.screen === 'cust',
      navSell: nav(sellish), navOrders: nav(st.screen === 'orders'), navSales: nav(st.screen === 'sales'), navShift: nav(st.screen === 'shift'), navStock: nav(st.screen === 'stock'), navCust: nav(st.screen === 'cust'),
      goCust: go('cust'),
      isStock: st.screen === 'stock', goStock: go('stock'),
      goSell: go('sell'),
      canBack: st.screen !== 'sell' || quiet || cat !== 'top',
      back: () => { if (st.screen === 'sell') { this.setState(quiet ? Object.assign(this.form(), orderMode ? { screen: 'orders' } : buildMode ? { cat: 'ready' } : { cat: 'contracts' }) : { cat: 'top' }); return; }
        const h = st.hist.slice(); let prev = h.pop() || 'sell'; if (st.screen === 'pay' || st.screen === 'done' || prev === 'pay' || prev === 'done') prev = 'sell'; this.setState(Object.assign({ screen: prev, hist: h }, leave)); },
      goOrders: go('orders', quiet ? this.form() : {}),
      goSales: go('sales'),
      goShift: go('shift'),
      ordersOpen: st.orders.filter((o) => o.status !== 'done').length,
      soldToday: fmt(sold), weekSold: fmt(week), goalText: fmt(GOAL), goalPct: Math.min(100, Math.round(week / GOAL * 100)) + '%',
      leadOpen: () => window.SHOP.lead(),
      userLabel: window.SHOP.who(B0.user.display) + ' · ' + window.SHOP.fmtTime(B0.shift.opened_at),
      uiDir: window.SHOP.dir(), uiLang: window.SHOP.lang,
      langs: window.SHOP.langs().map((l) => { const on_ = l[0] === window.SHOP.lang; return { label: '⁣' + l[1], on: on_, bg: on_ ? '#6E1F3A' : '#FFFFFF', border: on_ ? '#6E1F3A' : '#D9CEC3', color: on_ ? '#FFFFFF' : '#1F1418', pick: () => window.SHOP.setLang(l[0]) }; }),
      logoutLabel: st.outAsk ? 'تأكيد الخروج' : 'خروج', logoutBg: st.outAsk ? '#1F1418' : '#FFFFFF', logoutColor: st.outAsk ? '#FFFFFF' : '#3A2F28',
      logout: () => { if (st.outAsk) { window.SHOP.logout(); return; } this.setState({ outAsk: true }); setTimeout(() => this.setState({ outAsk: false }), 3500); },
      goalHint: week < GOAL ? 'باقي ' + fmt(GOAL - week) + ' ر.س على هدفك' : 'وصلت هدفك هالأسبوع',
      goalPerDay: week >= GOAL ? 'زيادة ' + fmt(week - GOAL) + ' ر.س فوق الهدف. كمّل على نفس المستوى.' : daysLeft > 0 ? 'باقي ' + (daysLeft + 1) + ' أيام بالأسبوع: ' + fmt(Math.ceil((GOAL - week) / (daysLeft + 1))) + ' ر.س باليوم توصّلك.' : 'اليوم آخر يوم بالأسبوع.',
      goalBg: week < GOAL ? '#F4E8EB' : '#E3F1E7', goalColor: week < GOAL ? '#4A1326' : '#1E5B36',
      goalBar: Math.min(100, Math.round(week / GOAL * 100)) + '%', goalBarColor: week < GOAL ? '#6E1F3A' : '#1E5B36',
      goalSteps: [[0.7, 'المستوى 1'], [0.85, 'المستوى 2'], [1, 'الهدف']].map((x) => { const v = x[0] === 1 ? GOAL : Math.round(GOAL * x[0] / 50) * 50, hit = week >= v; return { label: x[1], value: fmt(v) + ' ر.س', state: hit ? 'وصلته' : 'باقي ' + fmt(v - week), color: hit ? '#1E5B36' : '#6B5E63', weight: hit ? 700 : 400 }; }),
      weekDays: (() => { const mx = Math.max.apply(null, dayVals.map((v) => v || 0).concat([1])); return NAMES.map((nm, i) => { const v = dayVals[i], today = i === todayIx, none = v === null; return { name: nm, val: none ? '' : fmt(v), h: none ? 22 : Math.max(6, Math.round(v / mx * 96)), bg: none ? 'transparent' : today ? '#6E1F3A' : '#C9A3B0', edge: none ? '1.5px dashed #D9CEC3' : '0', weight: today ? 700 : 400, valColor: today ? '#1F1418' : '#6B5E63', labelColor: today ? '#1F1418' : '#6B5E63' }; }); })(),
      endSteps: [['المحل', 'المهام والورد اللي انرمى'], ['النواقص والعملاء', 'وش ناقص، ومن طلع بدون شراء'], ['الكاش ومدى', 'عدّ الدرج وقفّل']].map((x, i) => ({ n: i + 1, a: x[0], b: x[1] })),
      tasks: T.map((t) => { const d = !!st.tasks[t[0]]; return { label: t[1], how: t[2], done: d, border: d ? '#6E1F3A' : '#9A8F93', bg: d ? '#6E1F3A' : '#FFFFFF', deco: d ? 'line-through' : 'none', color: d ? '#6B5E63' : '#1F1418', toggle: () => this.setState({ tasks: Object.assign({}, st.tasks, { [t[0]]: !d }) }) }; }),
      tasksDone: T.filter((t) => st.tasks[t[0]]).length + ' من ' + T.length, tasksColor: T.every((t) => st.tasks[t[0]]) ? '#1E5B36' : '#6B4E00',
      asked: st.asked, askPlus: () => this.setState({ asked: st.asked + 1 }), askMinus: () => this.setState({ asked: Math.max(0, st.asked - 1) }),
      myStats: (() => { const withAdd = mine.filter((x) => /كرت|هيليوم|بالون|شوكولاتة|هدية/.test(x.items)).length; return [['بيعك اليوم', fmt(sold) + ' ر.س'], ['فواتيرك', String(mine.length)], ['متوسط الفاتورة', (mine.length ? fmt(sold / mine.length) : '0') + ' ر.س'], ['فيها إضافة', withAdd + ' من ' + mine.length]].map((x) => ({ label: x[0], value: x[1] })); })(),
      tips: [['اعرض اللاكجري قبل العادي', '+10 ر.س'], ['اقترح 20 وردة بدل 10', '+70 ر.س'], ['كرت وبالون مع كل بوكيه', '+17 ر.س'], ['البوكيه الجاهز بسعره المعروض', 'بدون خصم']].map((x) => ({ a: x[0], b: x[1] })),
      discLine: discs.length ? discs.length + (discs.length === 1 ? ' خصم' : ' خصومات') + ' · ' + fmt(discSum) + ' ر.س' : 'ما خصمت شي اليوم',
      discPctText: discs.length ? Math.round(discPct * 10) / 10 + '%\u200E من بيعك' : '',
      discMsg: discHigh ? 'خصوماتك عالية. كل ريال تخصمه ينقص من بيعك، وكل خصم مسجّل باسمك.' : 'ضمن الطبيعي. المعدل المقبول لين 6%\u200E من البيع.',
      discBg: discHigh ? '#F9DEDC' : '#E3F1E7', discColor: discHigh ? '#8C1D18' : '#1E5B36', discTag: discHigh ? 'عالية' : 'طبيعي',

      isOrderMode: orderMode || contractMode, isBuildMode: buildMode, isSaleMode: !quiet, orderNo: st.orderNo, orderTitle: kNow ? 'عقد ' + kNow[1] + ' · ' + kNow[2] : orderNow ? orderNow.title : '',
      orderBanner: kNow ? 'عقد ' + kNow[1] + ' · سجّل الورد اللي استخدمته هالأسبوع' : 'الطلب #' + st.orderNo + ' · سجّل الورد اللي استخدمته فيه',
      saveOrderLabel: kNow ? 'تم التجهيز والتسليم' : 'حفظ الورد المستخدم',
      catCols: quiet ? 2 : 6, countDue: window.SHOP.countDue(),
      teamPct: window.SHOP.team === null || window.SHOP.team === undefined ? '—' : window.SHOP.team + '%', teamBar: Math.min(100, Math.max(0, window.SHOP.team || 0)) + '%',
      teamHint: window.SHOP.team === null || window.SHOP.team === undefined ? '' : window.SHOP.team >= 100 ? 'وصلنا هدف المحل هالأسبوع. كمّلوا.' : 'باقي ' + (100 - window.SHOP.team) + '% على هدف المحل. كل بيعة منك تقرّبنا.', hasTeamHint: window.SHOP.team !== null && window.SHOP.team !== undefined, guideOpen: () => window.SHOP.guide(), cat: cats, showTabs: !buildMode,
      tabTop: cat === 'top', tabGifts: cat === 'gifts', tabContracts: cat === 'contracts',
      tabFlowers: cat === 'flowers', tabReady: cat === 'ready', tabWrap: cat === 'wrap', tabVases: false, tabK: !quiet && ['vases', 'arr', 'party', 'gifts', 'flowers'].indexOf(cat) >= 0, kFlex: cat === 'flowers' ? '0 0 auto' : '1',
      kItems: KG.filter((x) => x[3] === cat && x[0] !== 'k:c07').map((x) => { const n = q(x[0]), no = x[2] === null; return { name: x[1], priceText: no ? 'بدون سعر' : fmt(x[2]) + ' ر.س', priceColor: no ? '#8C1D18' : '#6E1F3A', img: x[4], hasImg: !!x[4], noImg: !x[4], tag: x[5], hasTag: !!x[5], tagBg: x[5] === 'إيجار' ? '#1F4B7A' : '#1F1418', qty: n, inCart: n > 0, off: no, opacity: no ? 0.55 : 1, border: n ? '#6E1F3A' : '#E9E1D8', add: setItem(x[0], 1, 50) }; }), tabBalloons: cat === 'balloons', tabCards: cat === 'cards', tabSite: cat === 'site',
      flowers: [F[0]].concat(quiet ? [] : [SINGLE]).concat(F.slice(1)).map(ftile)
        .concat(quiet ? [{ name: OTHER[1], priceText: 'نوع ثاني', left: '', leftColor: '#6B5E63', qty: q('f:other'), inCart: q('f:other') > 0, sel: st.selF === 'other', img: OTHER[4], border: st.selF === 'other' ? '#6E1F3A' : (q('f:other') ? '#C9A3B0' : '#E9E1D8'), bg: st.selF === 'other' ? '#FDF6F8' : '#FFFFFF', tap: setItem('f:other', 1, 200, { selF: 'other' }) }] : [{ name: 'سبيشل', priceText: 'تحدد سعره', left: '', leftColor: '#6B5E63', qty: spCount, inCart: spCount > 0, sel: st.selF === 'special', img: SPECIAL_IMG, border: st.selF === 'special' ? '#6E1F3A' : (spCount ? '#C9A3B0' : '#E9E1D8'), bg: st.selF === 'special' ? '#FDF6F8' : '#FFFFFF', tap: () => this.setState({ selF: 'special' }) }]),
      // what the shop sells most often, from the Marn record: jouri, single rose, chrysanthemum, the three bouquet wraps, the card and the helium balloon
      topFlowers: [F[0], SINGLE, F[2], F[1]].map(ftile),
      topAdds: ((a) => a.map((o, i) => Object.assign(o, IC[i < W.length ? 'wrap' : i === W.length ? 'card' : 'balloon'])))(W.map((w) => { const n = q(w[0]); return { name: w[1], price: w[2], hint: 'الكبير ياخذ 2', qty: n, inCart: n > 0, border: n ? '#6E1F3A' : '#E9E1D8', add: setItem(w[0], 1, 10) }; })
        .concat([{ name: 'كرت', price: CARDP, hint: 'تختار شكله', qty: cardCount, inCart: cardCount > 0, border: cardCount ? '#6E1F3A' : '#E9E1D8', add: () => this.setState({ cat: 'cards' }) },
          { name: 'بالون هيليوم', price: HELIUM, hint: 'تختار لونه', qty: heliumCount, inCart: heliumCount > 0, border: heliumCount ? '#6E1F3A' : '#E9E1D8', add: () => this.setState({ cat: 'balloons', air: false, bsec: 'color' }) }])),
      giftItems: GF.map((g) => { const n = q(g[0]); return { name: g[1], price: g[2], qty: n, inCart: n > 0, border: n ? '#6E1F3A' : '#E9E1D8', add: setItem(g[0], 1, 20) }; }).map(deco('gift')),
      gp: { priceVal: st.giftPrice === null ? '' : String(st.giftPrice), qty: st.giftPrice === null ? 0 : q('x:p:' + st.giftPrice),
        onPrice: (e) => { const v = parseInt(String(e.target.value).replace(/\D/g, ''), 10); this.setState({ giftPrice: isNaN(v) ? null : Math.min(2000, v) }); },
        minus: st.giftPrice === null ? () => {} : setItem('x:p:' + st.giftPrice, -1, 20), plus: st.giftPrice === null || st.giftPrice < 5 ? () => {} : setItem('x:p:' + st.giftPrice, 1, 20),
        prices: GP_PRICES.map((p) => { const on_ = st.giftPrice === p, c = pickStyle(on_); return { n: p, on: on_, bg: c.bg, border: c.border, color: c.color, pick: () => { const items = Object.assign({}, st.items); if (!items['x:p:' + p]) items['x:p:' + p] = 1; this.setState(Object.assign({ items: items, giftPrice: p }, touch)); } }; }) },
      contracts: K.map((k) => { const d = st.contractsDone[k[0]]; return { name: k[1], what: k[2], price: fmt(k[3]), day: 'أسبوعي', left: d ? 'تم' : 'هالأسبوع',
        dueBg: d ? '#E3F1E7' : '#FBEFC9', dueColor: d ? '#1E5B36' : '#6B4E00', border: d ? '#E9E1D8' : '#E9E1D8',
        state: d ? 'تجهّز هالأسبوع · ' + d : 'هالأسبوع: ما تجهّز للحين', stateColor: d ? '#1E5B36' : '#8C1D18',
        off: !!d, btn: d ? 'تم هالأسبوع' : 'جهّز وسجّل الورد', btnBg: d ? '#E9E1D8' : '#6E1F3A', btnColor: d ? '#6B5E63' : '#FFFFFF',
        start: () => { if (!d) this.setState(Object.assign(this.form(), { cat: 'flowers', contract: k[0] })); } }; }),
      hasSelF: !!selFlower, selSpecial: st.selF === 'special' && !quiet,
      selF: selFlower ? { name: selFlower[1], qty: q('f:' + selFlower[0]), minus: setItem('f:' + selFlower[0], -1, 200), plus: setItem('f:' + selFlower[0], 1, 200),
        quick: [5, 10, 15, 20, 30, 50].map((n) => { const s = q('f:' + selFlower[0]) === n, c = pickStyle(s); return { n: n, on: s, bg: c.bg, border: c.border, color: c.color, pick: setAbs('f:' + selFlower[0], n) }; }) } : { name: '', qty: 0, quick: [] },
      sp: { priceVal: st.spPrice === null ? '' : String(st.spPrice), hasPrice: st.spPrice !== null, qty: st.spPrice === null ? 0 : q('s:' + st.spPrice),
        onPrice: (e) => { const v = parseInt(String(e.target.value).replace(/\D/g, ''), 10); this.setState({ spPrice: isNaN(v) ? null : Math.min(500, v) }); },
        minus: st.spPrice === null ? () => {} : setItem('s:' + st.spPrice, -1, 100), plus: st.spPrice === null || st.spPrice < 10 ? () => {} : setItem('s:' + st.spPrice, 1, 100),
        prices: SP_PRICES.map((p) => { const s = st.spPrice === p, c = pickStyle(s); return { n: p, on: s, bg: c.bg, border: c.border, color: c.color, pick: () => { const items = Object.assign({}, st.items); if (!items['s:' + p]) items['s:' + p] = 1; this.setState(Object.assign({ items: items, spPrice: p }, touch)); } }; }) },
      wraps: W.map(goods).map(deco('wrap')), gifts: GW.map(goods).map(deco('giftwrap')), boxes: KG.filter((x) => x[3] === 'wrap').map((x) => { const n = q(x[0]); return Object.assign({ name: x[1], price: x[2], stock: '', qty: n, inCart: n > 0, off: false, opacity: 1, border: n ? '#6E1F3A' : '#E9E1D8', add: setItem(x[0], 1, 50) }, IC.giftwrap); }), vases: V.map(goods).map(deco('vase')), hasReady: st.ready.length > 0, shot: SHOT,
      helium: H.map((h) => { const k = (st.air ? 'a:' : 'h:') + h[0], n = q(k); return { name: h[1], aria: (st.air ? 'هواء ' : 'هيليوم ') + h[1], fill: h[2], edge: h[3], qty: n, inCart: n > 0, border: n ? '#6E1F3A' : '#E9E1D8', add: setItem(k, 1, h[4]) }; }),
      balloonKinds: [[false, 'هيليوم · ' + HELIUM + ' ر.س'], [true, 'هواء · ' + AIR + ' ر.س']].map((x) => { const s = st.air === x[0], c = pickStyle(s); return { label: x[1], on: s, bg: c.bg, border: c.border, color: c.color, pick: () => this.setState({ air: x[0] }) }; }),
      bsecs: [['color', 'ألوان عادية', 'هيليوم 8 · هواء 3'], ['foil', 'أرقام وحروف', FOILP + ' ر.س'], ['occ', 'مناسبات', 'ميلاد · قلب · مولود']].map((x) => { const on_ = st.bsec === x[0]; return { label: x[1], sub: x[2], on: on_, bg: on_ ? '#6E1F3A' : '#FFFFFF', border: on_ ? '#6E1F3A' : '#D9CEC3', color: on_ ? '#FFFFFF' : '#1F1418', subColor: on_ ? '#F0DCE2' : '#6B5E63', pick: () => this.setState({ bsec: x[0] }) }; }),
      isBColor: st.bsec === 'color', isBFoil: st.bsec === 'foil', isBOcc: st.bsec === 'occ',
      otherColor: st.otherColor, onOtherColor: (e) => this.setState({ otherColor: String(e.target.value).slice(0, 14) }),
      otherColorOff: st.otherColor.trim().length < 2, otherColorBg: st.otherColor.trim().length < 2 ? '#E9E1D8' : '#1F1418', otherColorFg: st.otherColor.trim().length < 2 ? '#6B5E63' : '#FFFFFF',
      addOtherColor: () => { const nm = st.otherColor.trim(); if (nm.length < 2) return; const k = (st.air ? 'ax:' : 'hx:') + nm, items = Object.assign({}, st.items); items[k] = (items[k] || 0) + 1; this.setState(Object.assign({ items: items }, touch)); },
      occBalloons: OB.map((o) => { const n = q(o[0]), out = false; return { name: o[1], price: o[2], path: SHAPES[o[3]], fill: o[4], left: '', leftColor: '#6B5E63', qty: n, inCart: n > 0, off: out, opacity: out && !n ? 0.5 : 1, border: n ? '#6E1F3A' : '#E9E1D8', add: setItem(o[0], 1, o[5]) }; }),
      foilColors: Object.keys(FOIL).map((k) => ({ label: FOIL[k][0], on: st.foil === k, bg: FOIL[k][1], border: st.foil === k ? '#1F1418' : 'transparent', pick: () => this.setState({ foil: k }) })),
      digits: '0123456789'.split('').map(key), letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(key),
      occasions: OCC.map((o) => { const s = st.occ === o[0]; return { label: o[1], on: s, bg: s ? '#1F1418' : '#FFFFFF', border: s ? '#1F1418' : '#D9CEC3', color: s ? '#FFFFFF' : '#1F1418', pick: () => this.setState({ occ: o[0] }) }; }),
      cards: (st.occ === 'all' && kp('k:c07') !== null && kp('k:c07') !== undefined ? [{ name: 'كرت إهداء' + ' · ' + kp('k:c07') + ' ' + 'ر.س', img: 'img/cat/86.jpg', qty: q('k:c07'), inCart: q('k:c07') > 0, border: q('k:c07') ? '#6E1F3A' : '#E9E1D8', add: setItem('k:c07', 1, 20) }] : []).concat(C.filter((c) => st.occ === 'all' || c[2] === st.occ).map((c) => { const n = q('c:' + c[0]); return { name: c[1], img: c[3], qty: n, inCart: n > 0, border: n ? '#6E1F3A' : '#E9E1D8', add: setItem('c:' + c[0], 1, 5) }; })),
      products: (() => { const sq = st.siteQ.trim().toLowerCase(); const SITE = P.filter((p) => (st.siteCat === 'all' || p[4] === st.siteCat) && (st.siteSize === 'all' || p[5] === st.siteSize) && (st.siteColor === 'all' || p[6] === st.siteColor) && (!sq || p[0].toLowerCase().indexOf(sq) >= 0 || p[1].toLowerCase().indexOf(sq) >= 0 || p[7].toLowerCase().indexOf(sq) >= 0)); this.__site = SITE;
        return SITE.slice(0, st.siteN).map((p) => { const n = q('p:' + p[0]); return { name: window.SHOP.pname(p), code: p[0], price: fmt(p[2]), img: p[3], qty: n, inCart: n > 0, border: n ? '#6E1F3A' : '#E9E1D8', add: setItem('p:' + p[0], 1, 20) }; }); })(),
      siteCount: (this.__site || []).length + ' منتج', siteMore: (this.__site || []).length > st.siteN, siteMoreGo: () => this.setState({ siteN: st.siteN + 24 }),
      siteEmpty: (this.__site || []).length === 0, siteEmptyMsg: P.length ? 'ما فيه منتج بهالفلتر. غيّر الفلتر أو امسح البحث.' : 'جاري تحميل منتجات الموقع…',
      siteQ: st.siteQ, onSiteQ: (e) => this.setState({ siteQ: String(e.target.value).slice(0, 30), siteN: 24 }),
      siteShow: () => window.SHOP.showcase(this.__site || [], (code) => { const items = Object.assign({}, this.state.items); items['p:' + code] = Math.min(20, (items['p:' + code] || 0) + 1); this.setState({ items: items, price: null, reason: null, redeem: false }); }),
      siteChips: [['siteCat', [['all', 'الكل'], ['بوكيهات ورد', 'بوكيهات'], ['فازات ورد', 'فازات'], ['هدايا', 'هدايا']]], ['siteSize', [['all', 'كل المقاسات'], ['صغير', 'صغير'], ['وسط', 'وسط'], ['كبير', 'كبير'], ['فاخر', 'فاخر']]], ['siteColor', [['all', 'كل الألوان'], ['red', 'أحمر'], ['pink', 'وردي'], ['white', 'أبيض'], ['purple', 'بنفسجي'], ['yellow', 'أصفر']]]]
        .reduce((a, g) => a.concat(g[1].map((c, i) => { const on_ = st[g[0]] === c[0]; return { label: c[1], on: on_, bg: on_ ? '#1F1418' : '#FFFFFF', border: on_ ? '#1F1418' : '#D9CEC3', color: on_ ? '#FFFFFF' : '#1F1418', gap: i === g[1].length - 1 ? '14px' : '0', pick: () => this.setState({ [g[0]]: c[0], siteN: 24 }) }; })), []),
      readyList: st.ready.map((r) => { const n = q('r:' + r.id), out = r.left - n <= 0; return { name: r.name, recipe: r.recipe, price: fmt(r.price), img: r.img, left: 'معروض ' + r.left, qty: n, inCart: n > 0, off: out, opacity: 1, border: n ? '#6E1F3A' : '#E9E1D8', add: setItem('r:' + r.id, 1, r.left) }; }),
      startBuild: () => this.setState(Object.assign(this.form(), { build: true, cat: 'flowers' })),

      ticketTitle: buildMode ? 'بوكيه جاهز جديد' : contractMode ? 'عقد ' + kNow[1] : orderMode ? 'الطلب #' + st.orderNo : 'الفاتورة' + (lines.length > 3 ? ' · ' + lines.length + ' بنود' : ''),
      canClear: quiet || !empty, clearLabel: quiet ? 'إلغاء' : 'تفريغ',
      clearTicket: () => this.setState(Object.assign(this.form(), orderMode ? { screen: 'orders' } : buildMode ? { cat: 'ready' } : contractMode ? { cat: 'contracts' } : { cat: st.cat })),
      showRecent: empty && !quiet, hasLines: !empty,
      recent: liveSales.filter((s) => !s.voided).slice(0, 4).map((s) => ({ no: s.no, time: s.time, items: s.items, amount: fmt(s.amount), pay: s.pay })),
      lines: quiet ? lines.map((l) => Object.assign({}, l, { amount: '', unit: '' })) : lines,
      piecesText: (() => { const n = lines.reduce((t, l) => t + (typeof l.qty === 'number' ? l.qty : 0), 0); return n + (n === 1 ? ' قطعة' : ' قطع'); })(),
      showTotals: !empty && !quiet, showOrderSave: orderMode || contractMode, showBuildSave: buildMode,
      buildPriceVal: empty ? '' : String(bPrice), onBuildPrice: (e) => { const v = parseInt(String(e.target.value).replace(/\D/g, ''), 10); this.setState({ buildPrice: isNaN(v) ? null : Math.min(9999, v) }); },
      buildCalc: fmt(ref), buildHasCalc: !empty,
      buildChips: [['المحسوب', ref], ['المقترح', bSug]].map((x) => { const on_ = bPrice === x[1], c = pickStyle(on_); return { label: x[0] + ' ' + fmt(x[1]), on: on_, bg: c.bg, border: c.border, color: c.color, pick: () => this.setState({ buildPrice: x[1] }) }; }),
      buildHint: empty ? 'اختر الورد بالعدد، وبعدها التغليف' : bPrice > bCap ? 'أعلى سعر مسموح ' + fmt(bCap) + ' ر.س' : bPrice > ref ? 'فيه ' + fmt(bPrice - ref) + ' ر.س مجال تخصمها للعميل' : bPrice === ref ? 'بدون مجال للخصم' : 'أقل من المحسوب بـ ' + fmt(ref - bPrice) + ' ر.س · يوصل للمالك',
      buildHintColor: !empty && (bPrice > bCap || bPrice < ref) ? '#8C1D18' : '#3A2F28',
      saveBuildLabel: stems === 0 ? 'سجّل الورد أول' : bPrice < floor ? 'أقل سعر ' + fmt(floor) + ' ر.س' : bPrice > bCap ? 'أعلى سعر ' + fmt(bCap) + ' ر.س' : !st.buildPhoto ? 'صوّر البوكيه أول' : 'حفظ في الجاهزة',
      buildHasPhoto: !!st.buildPhoto, buildNoPhoto: !st.buildPhoto, buildPhotoImg: st.buildPhoto || '', onBuildFile: onBuildFile,
      buildPhotoClear: () => this.setState({ buildPhoto: null }),
      buildWraps: [[null, 'بدون تغليف', '']].concat(W.map((w) => [w[0], w[1], w[2] + ' ر.س'])).map((w) => { const on_ = w[0] ? q(w[0]) > 0 : !W.some((x) => q(x[0]) > 0), c = pickStyle(on_); return { label: w[1], price: w[2], on: on_, bg: c.bg, border: c.border, color: c.color, pick: setWrapOne(w[0]) }; }),
      saveBuildOff: buildOff, saveBuildBg: buildOff ? '#E9E1D8' : '#6E1F3A', saveBuildColor: buildOff ? '#6B5E63' : '#FFFFFF',
      saveBuild: () => { if (buildOff || st.busy) return; const photo = st.buildPhoto, recipe = parts.join(' · '), price = bPrice, base = ref, c = cost, after = stockAfter(); this.setState({ busy: true });
        window.SHOP.api('ready.create', { name: 'بوكيه جاهز', price: price, base: base, cost: Math.round(c * 100) / 100, recipe: recipe, items: st.items, photo: photo, stock: usedStock() })
          .then((r) => this.setState(Object.assign(this.form(), { busy: false, cat: 'ready', stock: after, ready: st.ready.concat([{ id: String(r.id), name: 'بوكيه جاهز #' + r.id, price: price, base: base, cost: c, recipe: recipe, img: photo, left: 1 }]) }))).catch(fail); },
      saveOrderOff: empty, saveOrderBg: empty ? '#E9E1D8' : '#6E1F3A', saveOrderColor: empty ? '#6B5E63' : '#FFFFFF',
      saveOrder: () => {
        if (kNow) { if (!stems || st.busy) return; const used = parts.join(' · '), k = kNow, after = stockAfter(); this.setState({ busy: true });
          window.SHOP.api('sale.create', { kind: 'contract', items: Object.assign({ contract: k[0] }, sendItems()), items_text: 'عقد ' + k[1] + ' · ' + used, ref_total: k[3], total: k[3], discount: 0, pay_method: 'فاتورة عقد', stock: usedStock() })
            .then((r) => this.setState(Object.assign(this.form(), { busy: false, cat: 'contracts', stock: after, contractsDone: Object.assign({}, st.contractsDone, { [k[0]]: used }),
              sales: [{ no: r.id, time: window.SHOP.fmtTime(r.at), items: 'عقد ' + k[1] + ' · ' + used, amount: k[3], pay: 'فاتورة عقد', contract: true }].concat(st.sales) }))).catch(fail); return; }
        if (empty || !orderNow) return; this.setState(Object.assign(this.form(), { screen: 'orders', stock: stockAfter(), orders: st.orders.map((o) => (o.no === st.orderNo ? Object.assign({}, o, { used: parts.join(' · ') }) : o)) })); },
      ref: fmt(ref),
      discOpen: !cp && (st.discOpen || st.price !== null), discClosed: !cp && !(st.discOpen || st.price !== null),
      openDisc: () => this.setState({ discOpen: true }),
      couponIdle: !cp && !st.couponOpen && st.price === null, couponEntry: !cp && st.couponOpen, couponOn: !!cp,
      openCoupon: () => this.setState({ couponOpen: true, couponErr: false }), couponText: st.couponText,
      onCoupon: (e) => this.setState({ couponText: String(e.target.value).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12), couponErr: false }),
      applyCoupon: () => { if (COUPONS[st.couponText]) this.setState({ coupon: st.couponText, couponOpen: false, couponErr: false, price: null, discOpen: false, reason: null, redeem: false }); else this.setState({ couponErr: true }); },
      removeCoupon: () => this.setState({ coupon: null, couponText: '' }),
      couponBorder: st.couponErr ? '#8C1D18' : '#D9CEC3', couponHintColor: st.couponErr ? '#8C1D18' : '#6B5E63',
      couponHint: st.couponErr ? 'الكود مو موجود، أو مو للمحل، أو منتهي' : 'اكتب الكود مثل ما هو عند العميل',
      couponMsg: cp ? 'كوبون ' + st.coupon + ' · خصم ' + fmt(cdisc) + ' ر.س' : '',
      priceVal: String(price),
      onPrice: (e) => { const v = parseInt(String(e.target.value).replace(/\D/g, ''), 10); this.setState({ price: isNaN(v) ? null : Math.min(99999, v), discOpen: true, reason: null, redeem: false }); },
      less5: () => this.setState({ price: Math.max(floor, price - 5), reason: null, redeem: false }),
      less10: () => this.setState({ price: Math.max(floor, price - 10), reason: null, redeem: false }),
      resetPrice: () => this.setState(Object.assign({ discOpen: false }, touch)),
      guardBg: G[0], guardText: G[1], guardBorder: G[2], guardMsg: guardMsg,
      isYellow: level === 'yellow', isRed: level === 'red', floorText: fmt(floor), limitLine: level === 'red' ? '' : 'الحد ' + fmt(floor),
      toFloor: () => this.setState({ price: floor, reason: null, redeem: false }),
      reasons: R.map((r) => { const sel = st.reason === r[0], c = pickStyle(sel); return { label: r[1], on: sel, bg: c.bg, border: c.border, color: c.color, pick: () => this.setState({ reason: r[0] }) }; }),
      phone: st.phone, onPhone: (e) => { let v = String(e.target.value).replace(/[^\d]/g, ''); if (v.indexOf('966') === 0) v = v.slice(3); v = v.replace(/^0+/, ''); this.setState({ phone: v.slice(0, 9), redeem: false }); },
      phoneLabel: needPhone ? 'جوال العميل (مطلوب مع الخصم)' : 'جوال العميل',
      phonePlaceholder: '5XXXXXXXX',
      phoneNote: st.phone && !phoneOk ? (st.phone[0] !== '5' ? 'الرقم يبدأ بـ 5' : 'باقي ' + (9 - st.phone.length) + ' أرقام') : needPhone ? 'الخصم يحتاج جوال العميل' : '',
      hasPhoneNote: (!!st.phone && !phoneOk) || needPhone,
      custName: st.custName, onCustName: (e) => this.setState({ custName: String(e.target.value).slice(0, 30) }),
      phoneBorder: needPhone ? '#8C1D18' : '#D9CEC3',
      hasBalance: balance > 0, balanceMsg: balanceMsg, canRedeem: canRedeem,
      redeemOn: !!used, redeemLabel: used ? 'تراجع' : 'استخدم الرصيد',
      redeemBg: used ? '#6E1F3A' : '#FFFFFF', redeemColor: used ? '#FFFFFF' : '#6E1F3A',
      toggleRedeem: () => this.setState({ redeem: !st.redeem }),
      showTryHint: false,
      payOff: payOff, payBg: payOff ? '#E9E1D8' : '#6E1F3A', payColor: payOff ? '#6B5E63' : '#FFFFFF',
      payableText: fmt(payable), payHint: payHint, hasPayHint: !!payHint,
      goPay: () => { if (!payOff) this.setState({ screen: 'pay', method: null, tender: null, split: false, m2: null, part: '' }); },

      saleNo: '', backToSell: () => this.setState({ screen: 'sell' }),
      paySummary: parts.slice(0, 2).join(' · ') + (parts.length > 2 ? ' · +' + (parts.length - 2) : '') + (earn ? ' · ينضاف له رصيد ' + earn : ''),
      methods: PAYS.map((m) => { const sel = st.method === m; return { label: m, on: sel, bg: sel ? '#F4E8EB' : '#FFFFFF', border: sel ? '#6E1F3A' : '#D9CEC3', color: sel ? '#4A1326' : '#1F1418', pick: () => this.setState({ method: m, tender: null, m2: st.m2 === m ? null : st.m2 }) }; }),
      isCash: isCash && !st.split,
      splitOn: !!st.split, splitToggle: () => this.setState({ split: !st.split, m2: null, part: '', tender: null }),
      splitBg: st.split ? '#6E1F3A' : '#FFFFFF', splitBorder: st.split ? '#6E1F3A' : '#1F1418', splitColor: st.split ? '#FFFFFF' : '#1F1418',
      methodsTitle: st.split ? 'الطريقة الأولى' : 'طريقة الدفع',
      splitNeedM1: !!st.split && !st.method, splitHasM1: !!st.split && !!st.method, partLabel: st.method ? 'المبلغ الأول' + ' · ' + st.method : '',
      part: st.part, onPart: (e) => this.setState({ part: String(e.target.value).replace(/\D/g, '').slice(0, 5) }), partBorder: st.part && !partOk ? '#8C1D18' : '#D9CEC3',
      partQuick: [50, 100, 150, 200, 300, 500].filter((v) => v < payable).slice(0, 4).map((v) => { const on_ = part === v, c = pickStyle(on_); return { n: v, on: on_, bg: c.bg, border: c.border, color: c.color, pick: () => this.setState({ part: String(v) }) }; }),
      partNote: st.part && !partOk ? 'المبلغ الأول لازم يكون أقل من ' + fmt(payable) : '', hasPartNote: !!st.part && !partOk,
      restShown: partOk, restText: fmt(rest),
      m2s: PAYS.filter((m) => m !== st.method).map((m) => { const on_ = st.m2 === m, c = pickStyle(on_); return { label: m, on: on_, bg: c.bg, border: c.border, color: c.color, pick: () => this.setState({ m2: m }) }; }),
      splitDone: splitOk, splitLine: splitOk ? payLabel : '', splitTotal: fmt(payable),
      tenders: tenderOpts.map((v, i) => { const sel = tender === v, c = pickStyle(sel); return { label: i === 0 ? 'بالضبط' : fmt(v), on: sel, bg: c.bg, border: c.border, color: c.color, pick: () => this.setState({ tender: v }) }; }),
      change: fmt(tender - payable),
      confirmOff: !st.method || splitBad, confirmBg: st.method && !splitBad ? '#6E1F3A' : '#E9E1D8', confirmColor: st.method && !splitBad ? '#FFFFFF' : '#6B5E63',
      confirmLabel: splitBad ? (!st.method ? 'اختر الطريقة الأولى من فوق' : !partOk ? 'اكتب المبلغ الأول' : 'اختر طريقة الباقي') : st.method ? 'تأكيد البيعة · ' + payLabel : 'اختر طريقة الدفع',
      confirmSale: confirmSale,
      doneLine: st.last ? st.last.line : '', doneNotes: st.last ? st.last.notes : [],

      saleRows: saleRows,
      editIdle: st.editing === null && st.sentNo === null, editForm: st.editing !== null, editSent: st.sentNo !== null && st.editing === null,
      editNo: st.editing, editCurrent: cur ? fmt(cur.amount) + ' ر.س · ' + cur.pay : '',
      editKinds: KINDS.map((k) => { const sel = st.editKind === k[0], c = pickStyle(sel); return { label: k[1], on: sel, bg: c.bg, border: c.border, color: c.color, pick: () => this.setState({ editKind: k[0], editPrice: '', editPay: null }) }; }),
      kindPrice: st.editKind === 'price', kindPay: st.editKind === 'pay', kindItems: st.editKind === 'items', kindVoid: st.editKind === 'void', kindChosen: !!st.editKind,
      editPrice: st.editPrice, onEditPrice: (e) => this.setState({ editPrice: String(e.target.value).replace(/\D/g, '').slice(0, 5) }),
      editPays: PAYS.map((p) => { const sel = st.editPay === p, c = pickStyle(sel); return { label: p, on: sel, bg: c.bg, border: c.border, color: c.color, pick: () => this.setState({ editPay: p }) }; }),
      editReasons: REASONS.map((x) => { const sel = st.editReason === x[0], c = pickStyle(sel); return { label: x[1], on: sel, bg: c.bg, border: c.border, color: c.color, pick: () => this.setState({ editReason: x[0] }) }; }),
      editSummary: editSummary, sendOff: sendOff, sendBg: sendOff ? '#E9E1D8' : '#6E1F3A', sendColor: sendOff ? '#6B5E63' : '#FFFFFF',
      sendEdit: () => { if (sendOff || st.busy) return; const no = cur.no, d = draft; this.setState({ busy: true });
        window.SHOP.api('edit.request', { sale_id: no, kind: d.kind, payload: { price: d.kind === 'price' ? d.price : undefined, pay: d.kind === 'pay' ? d.pay : undefined }, reason: (REASONS.find((x) => x[0] === d.reason) || [])[1] || d.reason })
          .then(() => this.setState({ busy: false, edits: Object.assign({}, st.edits, { [no]: Object.assign({ status: 'pending' }, d) }), sentNo: no, editing: null })).catch(fail); },
      cancelEdit: () => this.setState({ editing: null }),
      sentNo: st.sentNo, sentChange: sentSale && sentEdit ? changeText(sentSale, sentEdit) : '',
      ownerApprove: decide('approved'), ownerDecline: decide('declined'),

      recvSuppliers: SUPPLIERS.map((s) => { const on = rv.sup === s, c = pickStyle(on); return { label: s, on: on, bg: c.bg, border: c.border, color: c.color, pick: () => setRecv({ sup: s }) }; }),
      recvRows: F.map((f) => { const n = rb(f[0]), per = BUNCH[f[0]]; return { name: f[1], img: f[4], n: n, border: n ? '#6E1F3A' : '#E9E1D8',
        per: per === 1 ? 'ينعد بالحبة' : 'الربطة = ' + per + ' ساق', unit: per === 1 ? 'حبة' : (n === 2 ? 'ربطتين' : n >= 3 && n <= 10 ? 'ربطات' : 'ربطة'),
        stems: n ? '= ' + n * per + ' ساق' : '—', stemsBg: n ? '#F4E8EB' : 'transparent', stemsColor: n ? '#4A1326' : '#9A8F93',
        sk: 'rs:' + f[0], sv: rsOv(f[0]) === null ? (n ? String(n * per) : '') : String((rv.s || {})[f[0]]), sEdited: rsOv(f[0]) !== null && rsOv(f[0]) !== n * per, sBorder: rsOv(f[0]) !== null && rsOv(f[0]) !== n * per ? '#A07400' : '#D9CEC3', sBg: rsOv(f[0]) !== null && rsOv(f[0]) !== n * per ? '#FBEFC9' : '#FFFFFF', sUnit: per === 1 ? 'حبة' : 'ساق', sLab: f[1] + ' · ' + 'عدد السيقان',
        onS: (e) => setRecv({ s: Object.assign({}, rv.s || {}, { [f[0]]: String(e.target.value).replace(/\D/g, '').slice(0, 4) }) }),
        minus: () => setRecv({ b: Object.assign({}, rv.b, { [f[0]]: Math.max(0, n - 1) }), s: Object.assign({}, rv.s || {}, { [f[0]]: null }) }), plus: () => setRecv({ b: Object.assign({}, rv.b, { [f[0]]: Math.min(99, n + 1) }), s: Object.assign({}, rv.s || {}, { [f[0]]: null }) }) }; }),
      recvFillers: FILL.map((x) => { const n = rf(x[0]); return { name: x[1], img: x[2], n: n, border: n ? '#6E1F3A' : '#E9E1D8', minus: () => setRecv({ f: Object.assign({}, rv.f, { [x[0]]: Math.max(0, n - 1) }) }), plus: () => setRecv({ f: Object.assign({}, rv.f, { [x[0]]: Math.min(30, n + 1) }) }) }; }),
      recvTotal: rv.total, onRecvTotal: (e) => setRecv({ total: String(e.target.value).replace(/[^\d.]/g, '').replace(/^(\d*\.\d{0,2}).*$/, '$1').slice(0, 8) }),
      recvNote: rv.note || '', onRecvNote: (e) => setRecv({ note: String(e.target.value).slice(0, 160) }), recvNotePh: rv.noInv ? 'ليش المورد ما عطاك فاتورة؟' : 'ملاحظة (اختياري): نقص، ربطة مختلفة، عدد بالساق', recvNoteBorder: rv.noInv && String(rv.note || '').trim().length < 3 ? '#8C1D18' : '#D9CEC3',
      recvTotalLabel: rv.noInv ? 'المبلغ لو تعرفه' : 'إجمالي الفاتورة',
      recvPhotoOn: !!rv.photo, recvPhotoLabel: rv.photo ? 'انصوّرت الفاتورة · غيّرها' : 'صوّر فاتورة المورد', recvPhotoBg: rv.photo ? '#E3F1E7' : '#FBF8F4', recvPhotoBorder: rv.photo ? '#1E5B36' : '#D9CEC3',
      onRecvFile: (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const rd = new FileReader();
        rd.onload = () => { const im = new Image();
          im.onload = () => { const k = Math.min(1, 1200 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); this.setState({ recv: Object.assign({}, this.state.recv, { photo: cv.toDataURL('image/jpeg', 0.7), noInv: false }) }); };
          im.onerror = () => window.SHOP.toast('الصورة ما تنفع. صوّرها مرة ثانية.', true); im.src = rd.result; };
        rd.readAsDataURL(f); },
      recvNoInvOn: rv.noInv, recvNoInv: () => setRecv({ noInv: !rv.noInv, photo: '' }), recvNoInvBg: rv.noInv ? '#FBEFC9' : '#FBF8F4', recvNoInvBorder: rv.noInv ? '#A07400' : '#D9CEC3',
      saveRecvOff: recvOff, saveRecvBg: recvOff ? '#E9E1D8' : '#6E1F3A', saveRecvColor: recvOff ? '#6B5E63' : '#FFFFFF',
      saveRecvLabel: !rv.sup ? 'اختر المورد' : recvNothing ? 'حدد وش استلمت' : rv.noInv ? (String(rv.note || '').trim().length < 3 ? 'اكتب ليش ما عطاك فاتورة' : 'حفظ بدون فاتورة') : !rv.total ? 'اكتب إجمالي الفاتورة' : !rv.photo ? 'صوّر الفاتورة أول' : 'حفظ الاستلام',
      saveRecv: () => { if (recvOff || st.busy) return; const stock = {}; recvStems.forEach((x) => { stock[x[0][0]] = x[1]; }); recvFill.forEach((x) => { stock['fill:' + x[0]] = rf(x[0]); });
        const what = recvStems.map((x) => x[0][1] + ' ' + (BUNCH[x[0][0]] > 1 ? rb(x[0][0]) + ' ربطة = ' : '') + x[1] + (BUNCH[x[0][0]] > 1 ? ' ساق' : '') + (BUNCH[x[0][0]] > 1 && x[1] !== rb(x[0][0]) * BUNCH[x[0][0]] ? ' (معدّل)' : '')).concat(recvFill.map((x) => x[1] + ' ' + rf(x[0]) + ' ربطة')).join(' · ');
        const sup = rv.sup, total = rv.total, noInv = rv.noInv; this.setState({ busy: true });
        window.SHOP.api('receipt.create', { supplier: sup, items: { bunches: rv.b, stems: Object.fromEntries(recvStems.map((x) => [x[0][0], x[1]])), fillers: rv.f, text: what, note: String(rv.note || '').trim() || null }, total: total === '' ? null : parseFloat(total), photo: noInv ? '' : rv.photo, stock: stock })
          .then((r) => this.setState({ busy: false, stock: Object.assign({ jouri: 0, baby: 0, chrys: 0, casa: 0, exo: 0 }, r.stock || {}), recv: { sup: null, b: {}, f: {}, total: '', photo: '', noInv: false, note: '' },
            lastRecv: 'انحفظ استلام ' + sup + (total ? ' بـ ' + fmt(parseInt(total, 10)) + ' ر.س' : '') + ': ' + what + '. ' + (noInv ? 'بدون فاتورة: المالك يطابقها لما توصل.' : 'صورة الفاتورة محفوظة للمالك.') })).catch(fail); },
      fillersLine: FILL.map((x) => x[1] + ' ' + Math.max(0, st.stock['fill:' + x[0]] || 0)).join(' · '),
      stockRows: F.map((f) => { const n = st.stock[f[0]] || 0, days = n / DAILY[f[0]], low = n > 0 && days < 1.5; return { name: f[1], qty: n > 0 ? n : '—', pct: Math.max(2, Math.min(100, Math.round(n / (DAILY[f[0]] * 4) * 100))) + '%', bar: low ? '#8C1D18' : '#6E1F3A', cover: n <= 0 ? 'ينتظر الجرد' : days < 1 ? 'أقل من يوم' : Math.round(days) <= 1 ? 'يكفي يوم' : Math.round(days) === 2 ? 'يكفي يومين' : 'يكفي ' + Math.round(days) + ' أيام', coverColor: low ? '#8C1D18' : '#6B5E63' }; }),
      hasLastRecv: !!st.lastRecv, lastRecv: st.lastRecv || '',

      orderRows: orderRows,
      custQ: st.custQ, onCustQ: (e) => this.setState({ custQ: String(e.target.value).slice(0, 24), custSel: null }),
      custResults: custHits.map((c) => ({ name: c[0], phone: '0' + c[1], bal: c[2] + ' ر.س', on: custOne && custOne[1] === c[1], border: custOne && custOne[1] === c[1] ? '#6E1F3A' : '#E9E1D8', pick: () => this.setState({ custSel: c[1] }) })),
      custHasResults: custHits.length > 1, custFound: !!custOne, custNone: st.custQ.trim().length >= 3 && custHits.length === 0,
      cust: custOne ? { name: custOne[0], phone: '0' + custOne[1], bal: custOne[2], can: custOne[2] ? 'يصرفه كامل على بيعة ' + fmt(Math.max(150, custOne[2] * 5)) + ' ر.س وفوق' : 'ما عنده رصيد الحين', exp: custOne[3], visits: custOne[4], last: custOne[5], moves: custOne[6].map((m) => ({ t: m[0], v: m[1], color: m[1][0] === '+' ? '#1E5B36' : '#8C1D18' })) } : { name: '', phone: '', bal: 0, can: '', exp: '', visits: '', last: '', moves: [] },
      custToSale: () => { if (custOne) this.setState(Object.assign(this.form(), { screen: 'sell', phone: custOne[1], custName: custOne[0], hist: st.hist.concat(['cust']) })); },
      loyRules: [['1 · ينضاف', 'يشتري بـ 200 ر.س ويتسجّل جواله: ينضاف له 20 ر.س (10% من اللي دفعه).'], ['2 · يرجع ويصرف', 'في بيعة 150 ر.س وفوق تضغط «استخدم الرصيد»، وينخصم لين 20% من البيعة.'], ['3 · له مدة', 'الرصيد صالح 60 يوم، وهو نفسه في المحل والواتساب والموقع.']].map((x) => ({ a: x[0], b: x[1] })),
      couponList: Object.keys(COUPONS).map((k) => ({ code: k, what: 'خصم ' + COUPONS[k][0] + '%\u200E على الورد والتغليف والبوكيهات', who: COUPONS[k][1] }))
    };
  }
}

return Component;})();
window.SHOP.components.Close=(function(){class Component extends DCLogic {
  constructor(props) {
    super(props);
    const B = window.SHOP.boot, sh = B.shift || {}, LC = window.SHOP.local || {}, settled0 = sh.tries > 0 && (sh.cash_ok || sh.tries >= 3);
    this.state = { step: 1, busy: false, tasks: LC.tasks || { water: false, display: false, clean: false }, asked: LC.asked || 0,
      why: {}, askNote: '', cash: sh.tries > 0 && sh.cash_counted !== null ? String(sh.cash_counted) : '', cashLocked: sh.tries > 0, cashOk: sh.tries > 0 ? !!sh.cash_ok : null, mc: null, tries: sh.tries || 0, cashWhy: '', mada: '',
      waste: {}, locked: false, fridge: false,
      // shortages are one shared list for both shifts: an item stays on it until the owner marks it bought, so nobody reports it twice
      shorts: (B.shortages || []).map((s) => ({ cat: s.cat, note: s.note, who: window.SHOP.fmtDay(s.at) + ' · ' + window.SHOP.who(s.who) })), added: [], pick: null, sel: [], shortNote: '' };
    if (settled0) window.SHOP.api('shift.madacheck', { mada: 0 }, true).then((m) => this.setState({ mc: m })).catch(() => {});
  }
  renderVals() {
    const st = this.state, B = window.SHOP.boot, IC = window.SHOP.IC;
    window.SHOP.local.tasks = st.tasks; window.SHOP.local.asked = st.asked; window.SHOP.saveLocal();
    const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const fail = (e) => { this.setState({ busy: false }); window.SHOP.fail(e); };
    const ic = (k) => ({ icon: IC[k][0], ink: IC[k][1], tint: IC[k][2] });
    const MAXTRY = 3, mc = st.mc || { total: 0, other: 0, should: 0, opening: 0 };
    const num = (s) => { const v = parseInt(String(s).replace(/\D/g, ''), 10); return isNaN(v) ? null : v; };
    const cash = num(st.cash), mada = num(st.mada);
    /* ---------- step 1: the shop: the shift's tasks, and the flowers thrown away ---------- */
    const T = [['water', 'تغيير ماء الورد', 'كل سطل وفازة، وقص طرف السيقان', 'water'], ['display', 'ترتيب واجهة العرض', 'شيل الذابل وعبّي الفاضي', 'tulip'], ['clean', 'تنظيف طاولة التنسيق', 'الطاولة والأرضية والمقصات', 'clean']];
    const tasksDone = T.filter((t) => st.tasks[t[0]]).length;
    const S = [['jouri', 'جوري', 'img/f2-jouri.jpg'], ['baby', 'بيبي جوري', 'img/f2-baby.jpg'], ['chrys', 'كرزنتمم', 'img/f2-chrys.jpg'], ['casa', 'كازابلانكا', 'img/f2-casa.jpg'], ['exo', 'إكزوتيك', 'img/f2-exo.jpg']];
    const wq = (k) => st.waste[k] || 0;
    const setW = (k, dlt) => () => this.setState({ waste: Object.assign({}, st.waste, { [k]: Math.max(0, Math.min(300, wq(k) + dlt)) }) });
    const wasteTotal = S.reduce((t, s) => t + wq(s[0]), 0);
    /* ---------- step 2: what the shop is short of, and the customers who left without buying ---------- */
    const CATDEF = { 'تغليف بوكيهات': ['عادي', 'لاكجري', 'أحمر', 'وردي', 'أبيض', 'بيج', 'أسود'], 'تغليف هدايا': ['أحمر', 'وردي', 'أبيض', 'بيج', 'ذهبي'], 'بوكسات': ['صغير', 'وسط', 'كبير'], 'شرايط': ['أحمر', 'وردي', 'أبيض', 'ذهبي', 'أسود'],
      'هيليوم': ['أسطوانة خلصت', 'أسطوانة قربت تخلص', 'الثنتين خلصوا'], 'بالونات عادية': ['أحمر', 'وردي', 'أبيض', 'ذهبي', 'فضي', 'أزرق', 'أسود', 'لون ثاني'], 'بالونات أرقام وحروف': ['أرقام', 'حروف', 'ذهبي', 'فضي', 'روز جولد'],
      'بالونات مناسبات': ['عيد ميلاد', 'قلب', 'مولود', 'كشف جنس', 'تخرج'], 'ورد صناعي': ['أحمر', 'وردي', 'أبيض'], 'فازات': ['زجاج صغير', 'زجاج كبير', 'أبيض بدوائر', 'كبير'], 'كروت': ['عيد ميلاد', 'حب', 'مولود', 'تخرج', 'شكر'], 'شي ثاني': [] };
    const CATIC = { 'تغليف بوكيهات': 'wrap', 'تغليف هدايا': 'gift', 'بوكسات': 'box', 'شرايط': 'ribbon', 'هيليوم': 'helium', 'بالونات عادية': 'balloon', 'بالونات أرقام وحروف': 'number', 'بالونات مناسبات': 'heart', 'ورد صناعي': 'faux', 'فازات': 'vase', 'كروت': 'card', 'شي ثاني': 'plus' };
    const CATS = Object.keys(CATDEF), other = st.pick === 'شي ثاني';
    const taken = (c) => c !== 'شي ثاني' && (st.shorts.some((s) => s.cat === c) || st.added.some((s) => s.cat === c));
    const noteNow = st.sel.concat(st.shortNote.trim() ? [st.shortNote.trim()] : []).join('، ');
    const addOff = !st.pick || noteNow.length < 2;
    // one tap on a reason is one customer: the reasons are the count
    const WHY = [['price', 'السعر غالي', 'tag'], ['kind', 'نوع ورد مو موجود', 'tulip'], ['color', 'لون مو موجود', 'drop'], ['ready', 'ما عجبه الجاهز', 'wrap'], ['gift', 'يبي هدية مو عندنا', 'gift'], ['time', 'الوقت ما ناسبه', 'clock'], ['ask', 'يسأل ويرجع', 'chat'], ['other', 'سبب ثاني', 'plus']];
    const yq = (k) => st.why[k] || 0, nb = WHY.reduce((t, w) => t + yq(w[0]), 0);
    const setY = (k, dlt) => () => this.setState({ why: Object.assign({}, st.why, { [k]: Math.max(0, Math.min(99, yq(k) + dlt)) }) });
    /* ---------- step 3: cash and Mada ---------- */
    // The count can be redone, up to three confirmations. While it can still be redone the screen never says how much is off or in which direction.
    const okCash = st.cashOk === true, lastTry = st.tries >= MAXTRY;
    const cashSettled = st.cashLocked && (okCash || lastTry);
    const cashNeedWhy = st.cashLocked && !okCash && lastTry;
    const cashDone = cashSettled && (!cashNeedWhy || st.cashWhy.trim().length >= 3);
    let cashMsg = '', cashSub = '', cashTone = 'green';
    if (st.cashLocked && okCash) { cashMsg = 'الكاش متزن'; cashSub = 'يطابق المسجّل في الكاشير.'; }
    else if (st.cashLocked && !lastTry) { cashMsg = 'ما يطابق المسجّل'; cashSub = 'عدّ مرة ثانية. باقي لك ' + (MAXTRY - st.tries === 1 ? 'عدّة وحدة' : 'عدّتين') + '.'; cashTone = 'red'; }
    else if (st.cashLocked) { cashMsg = 'ما طابق بعد 3 عدّات'; cashSub = 'الفرق يتسجّل للمالك مع سببك. تقدر تكمل التقفيل.'; cashTone = 'red'; }
    const TONE = { green: ['#E3F1E7', '#1E5B36'], red: ['#F9DEDC', '#8C1D18'], yellow: ['#FBEFC9', '#6B4E00'] };
    const canRecount = st.cashLocked && !lastTry;
    const md = mada === null ? 0 : mada - mc.should;
    // once the count is settled nothing can be changed, so the whole sum is shown: opening cash + cash sales = what the drawer should hold
    const cashSales = mc.total - mc.should - mc.other, cashShould = mc.opening + cashSales, cd = cash === null ? 0 : cash - cashShould, showSum = cashSettled && !!st.mc;
    if (showSum && !okCash) { cashMsg = (cd < 0 ? 'الكاش ناقص ' : 'الكاش زايد ') + fmt(Math.abs(cd)) + ' ر.س'; cashSub = 'الفرق يتسجّل للمالك مع سببك. تقدر تكمل التقفيل.'; }
    const cashBtnOff = cash === null && !st.cashLocked;
    /* ---------- the track ---------- */
    const ok = [true, true, cashDone && mada !== null];
    const step = st.step, stepOk = ok[step - 1], allOk = ok.every((x) => x);
    let hint = '';
    if (step === 1) hint = 'المهام: ' + tasksDone + ' من ' + T.length + ' · ' + 'ورد انرمى: ' + wasteTotal;
    else if (step === 2) hint = 'نواقص جديدة: ' + st.added.length + ' · ' + 'ما اشتروا: ' + nb;
    else hint = !st.cashLocked ? 'عدّ الكاش وأكّده' : !cashSettled ? 'أعد عد الكاش' : !cashDone ? 'اكتب سبب فرق الكاش' : mada === null ? 'اكتب إجمالي مدى من الجهاز' : 'كل شي جاهز. بعد التقفيل ما يتعدل شي';
    const STEPS = [['المحل', 'clean'], ['النواقص والعملاء', 'box'], ['الكاش ومدى', 'cash']];
    const lock = () => { if (!allOk || st.busy) return; this.setState({ busy: true });
      const waste = {}; S.forEach((s) => { if (wq(s[0])) waste[s[0]] = wq(s[0]); });
      window.SHOP.api('shift.close', { no_buy: nb, reasons: st.why, note: st.askNote.trim() || null, cash_reason: st.cashWhy.trim() || null, mada: mada, waste: waste, count: null, shortages: st.added, tasks: st.tasks, asked: st.asked })
        .then(() => { window.SHOP.closed(); this.setState({ busy: false, locked: true }); }).catch(fail); };
    return {
      uiDir: window.SHOP.dir(), uiLang: window.SHOP.lang,
      open: !st.locked, locked: st.locked, who: window.SHOP.who(B.user.display) + ' · ' + window.SHOP.fmtTime(B.shift.opened_at),
      steps: STEPS.map((x, i) => { const n = i + 1, cur = n === step, done = n < step, k = ic(x[1]);
        return { label: x[0], mark: done ? '✓' : String(n), cur: cur ? 'step' : 'false', go: () => this.setState({ step: n }),
          bg: cur ? '#6E1F3A' : '#FFFFFF', border: cur ? '#6E1F3A' : done ? '#1E5B36' : '#E9E1D8', color: cur ? '#FFFFFF' : '#1F1418', dot: cur ? '#FFFFFF' : done ? '#E3F1E7' : '#F1EAE2', dotColor: cur ? '#6E1F3A' : done ? '#1E5B36' : '#6B5E63' }; }),
      is1: step === 1, is2: step === 2, is3: step === 3,
      hint: hint, hintColor: stepOk ? '#1E5B36' : '#8C1D18',
      prevOff: step === 1, prevColor: step === 1 ? '#9A8F93' : '#1F1418', prevBorder: step === 1 ? '#E9E1D8' : '#1F1418', prev: () => { if (step > 1) this.setState({ step: step - 1 }); },
      nextLabel: step === 3 ? 'قفّل الوردية' : 'التالي', nextOff: step === 3 ? !allOk : false, nextBg: (step === 3 ? allOk : true) ? '#6E1F3A' : '#E9E1D8', nextColor: (step === 3 ? allOk : true) ? '#FFFFFF' : '#6B5E63',
      next: () => { if (step === 3) { lock(); return; } this.setState({ step: step + 1 }); },

      tasks: T.map((t) => { const d = !!st.tasks[t[0]], k = ic(t[3]); return { label: t[1], how: t[2], done: d, icon: k.icon, ink: k.ink, tint: k.tint, border: d ? '#1E5B36' : '#E9E1D8', bg: d ? '#F1F8F3' : '#FFFFFF', boxBg: d ? '#1E5B36' : '#FFFFFF', boxBorder: d ? '#1E5B36' : '#B8ADB1', toggle: () => this.setState({ tasks: Object.assign({}, st.tasks, { [t[0]]: !d }) }) }; }),
      cam: ic('camera'), fridgeDone: st.fridge, fridgeTodo: !st.fridge, fridgeBorder: st.fridge ? '#1E5B36' : '#E9E1D8', fridgeBg: st.fridge ? '#F1F8F3' : '#FFFFFF', fridgeSub: st.fridge ? 'تم التصوير' : 'صورة وحدة للثلاجة كلها قبل ما تقفّل',
      onFridge: (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; window.SHOP.fridge(f, 'close').then(() => { this.setState({ fridge: true }); window.SHOP.toast('انحفظت الصورة'); }, () => window.SHOP.toast('ما انحفظت الصورة. جرّب مرة ثانية.', true)); },
      star: ic('star'), asked: st.asked, askPlus: () => this.setState({ asked: st.asked + 1 }), askMinus: () => this.setState({ asked: Math.max(0, st.asked - 1) }),
      stock: S.map((s) => { const n = wq(s[0]); return { name: s[1], img: s[2], waste: n, color: n ? '#8C1D18' : '#9A8F93', border: n ? '#E7B4B0' : '#E9E1D8', minus: setW(s[0], -1), plus: setW(s[0], 1), plus5: setW(s[0], 5) }; }),

      shortCats: CATS.map((c) => { const off = taken(c), on = st.pick === c, k = ic(CATIC[c]), ph = (window.SHOP_SHORT || {})[c] || ''; return { img: ph, hasImg: !!ph, noImg: !ph, dim: off ? 0.45 : 1, label: c, tag: off, on: on, off: off, icon: k.icon, ink: off ? '#9A8F93' : k.ink, tint: off ? '#F1EAE2' : k.tint, bg: on ? '#FDF6F8' : '#FFFFFF', border: on ? '#6E1F3A' : '#E9E1D8', color: off ? '#9A8F93' : '#1F1418', edge: on ? '2px' : '1.5px', pick: () => { if (!off) this.setState({ pick: on ? null : c, sel: [], shortNote: '' }); } }; }),
      shortPicking: !!st.pick, shortIsOther: other, shortPickLabel: st.pick || '',
      shortNote: st.shortNote, onShortNote: (e) => this.setState({ shortNote: String(e.target.value).slice(0, 80) }),
      shortQuick: (st.pick ? CATDEF[st.pick].concat(st.pick === 'هيليوم' || other ? [] : ['خلص كله', 'باقي شوي']) : []).map((k) => { const on = st.sel.indexOf(k) >= 0; return { label: k, on: on, bg: on ? '#F4E8EB' : '#FFFFFF', border: on ? '#6E1F3A' : '#D9CEC3', color: on ? '#4A1326' : '#1F1418', pick: () => this.setState({ sel: on ? st.sel.filter((x) => x !== k) : st.sel.concat([k]) }) }; }),
      addShortOff: addOff, addShortBg: addOff ? '#E9E1D8' : '#6E1F3A', addShortColor: addOff ? '#6B5E63' : '#FFFFFF',
      addShort: () => { if (!addOff) this.setState({ added: st.added.concat([{ cat: st.pick, note: noteNow }]), pick: null, sel: [], shortNote: '' }); },
      shortList: st.shorts.map((s) => { const k = ic(CATIC[s.cat] || 'plus'); return { what: s.cat, note: s.note, who: s.who, icon: k.icon, ink: k.ink, tint: k.tint, bg: '#FBF8F4', isNew: false }; })
        .concat(st.added.map((s, i) => { const k = ic(CATIC[s.cat] || 'plus'); return { what: s.cat, note: s.note, who: 'الحين', icon: k.icon, ink: k.ink, tint: k.tint, bg: '#F4E8EB', isNew: true, remove: () => this.setState({ added: st.added.filter((x, j) => j !== i) }) }; })),
      shortEmpty: st.shorts.length + st.added.length === 0,

      nbText: String(nb), nbColor: nb ? '#6E1F3A' : '#9A8F93',
      whyOpts: WHY.map((w) => { const n = yq(w[0]), k = ic(w[2]); return { label: w[1], n: n, has: n > 0, icon: k.icon, ink: k.ink, tint: k.tint, border: n ? '#6E1F3A' : '#E9E1D8', bg: n ? '#FDF6F8' : '#FFFFFF', plus: setY(w[0], 1), minus: setY(w[0], -1) }; }),
      askNote: st.askNote, onAskNote: (e) => this.setState({ askNote: String(e.target.value).slice(0, 140) }),

      openingText: fmt(Number((B.shift || {}).opening_cash || 0)),
      cash: st.cash, onCash: (e) => this.setState({ cash: String(e.target.value).replace(/\D/g, '').slice(0, 6) }),
      cashLocked: st.cashLocked, cashInputBg: st.cashLocked ? '#F6F2EC' : '#FFFFFF',
      cashBtnOff: cashBtnOff || (st.cashLocked && !canRecount),
      cashBtnLabel: !st.cashLocked ? 'تأكيد العد' : canRecount ? 'أعد العد' : 'تأكّد',
      cashBtnBg: !st.cashLocked ? (cash === null ? '#E9E1D8' : '#6E1F3A') : canRecount ? '#FFFFFF' : '#E9E1D8',
      cashBtnColor: !st.cashLocked ? (cash === null ? '#6B5E63' : '#FFFFFF') : canRecount ? '#1F1418' : '#6B5E63',
      cashBtnEdge: st.cashLocked && canRecount ? '1.5px solid #1F1418' : '0',
      cashBtn: () => { if (st.busy) return; if (!st.cashLocked) { if (cash === null) return; this.setState({ busy: true });
          window.SHOP.api('shift.cashcheck', { counted: cash }).then((r) => { this.setState({ busy: false, cashLocked: true, tries: r.tries, cashOk: r.ok }); if (r.ok || r.tries >= MAXTRY) return window.SHOP.api('shift.madacheck', { mada: 0 }, true).then((m) => this.setState({ mc: m })); }).catch(fail); }
        else if (canRecount) this.setState({ cashLocked: false, cash: '', mada: '', cashOk: null, mc: null }); },
      cashShown: st.cashLocked, cashMsg: cashMsg, cashSub: cashSub, cashBg: TONE[cashTone][0], cashColor: TONE[cashTone][1],
      cashSum: showSum, cashRows: [['كاش البداية', mc.opening, 0], ['كاش مبيعات الوردية', cashSales, 0], ['المفروض في الدرج', cashShould, 1], ['عدّيت', cash === null ? 0 : cash, 0]].map((m) => ({ name: m[0], value: fmt(m[1]) + ' ر.س', weight: m[2] ? 700 : 400, line: m[2] ? '1px solid #1F1418' : '0' })),
      cashNeedWhy: cashNeedWhy, cashWhy: st.cashWhy, onCashWhy: (e) => this.setState({ cashWhy: String(e.target.value).slice(0, 140) }), cashWhyBorder: cashNeedWhy && st.cashWhy.trim().length < 3 ? '#8C1D18' : '#D9CEC3',
      madaWait: !cashSettled, madaOpen: cashSettled, madaOpacity: cashSettled ? 1 : 0.6,
      madaCalc: [['مبيعات الوردية كلها', mc.total, 0], ['منها كاش', cashSales, 0]].concat(mc.other ? [['منها STC Pay وتحويل', mc.other, 0]] : []).concat([['منها مدى (المسجّل في الكاشير)', mc.should, 1]])
        .map((m) => ({ name: m[0], value: fmt(m[1]) + ' ر.س', weight: m[2] ? 700 : 400, line: m[2] ? '1px solid #1F1418' : '0' })),
      mada: st.mada, onMada: (e) => this.setState({ mada: String(e.target.value).replace(/\D/g, '').slice(0, 6) }),
      madaShown: mada !== null && !!st.mc,
      madaMsg: md === 0 ? 'مدى مطابق' : (md > 0 ? 'جهاز مدى أكثر بـ ' : 'جهاز مدى أقل بـ ') + fmt(Math.abs(md)) + ' ر.س',
      madaSub: md === 0 ? 'جهاز مدى يطابق المسجّل في الكاشير.' : md > 0 ? 'فيه بيعة مدى ما تسجلت، أو تسجلت كاش أو تحويل بالغلط. راجع المبيعات، ولو بقى الفرق يتسجّل للمالك.' : 'فيه بيعة تسجلت مدى وهي كاش أو تحويل. راجع المبيعات، ولو بقى الفرق يتسجّل للمالك.',
      madaBg: md === 0 ? '#E3F1E7' : '#FBEFC9', madaColor: md === 0 ? '#1E5B36' : '#6B4E00',

      lockedLine: 'تالف: ' + wasteTotal + ' ساق · ما اشتروا: ' + nb + ' · نواقص جديدة: ' + st.added.length + ' · المهام: ' + tasksDone + ' من ' + T.length,
      logout: () => window.SHOP.logout()
    };
  }
}

return Component;})();
window.SHOP.components.Count=(function(){class Component extends DCLogic {
  constructor(props) {
    super(props);
    const B = window.SHOP.boot; let d = {};
    // an unfinished count is kept on the tablet for its own employee only, and wiped the moment it is saved
    try { d = JSON.parse(localStorage.getItem('shop_count_' + B.user.name) || '{}') || {}; } catch (e) {}
    this.state = { bsec: 'num', bcol: 'gold', fl: d.fl || {}, bl: d.bl || {}, busy: false, sure: false, done: null, counts: B.counts || { flowers: { mine: null }, balloons: { mine: null } } };
  }
  renderVals() {
    const st = this.state, B = window.SHOP.boot, IC = window.SHOP.IC, BM = !!window.SHOP.balloons;
    try { localStorage.setItem('shop_count_' + B.user.name, JSON.stringify({ fl: st.fl, bl: st.bl })); } catch (e) {}
    const num = (s) => { const v = parseInt(String(s === undefined ? '' : s).replace(/\D/g, ''), 10); return isNaN(v) ? 0 : v; };
    const LEAF = "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 36'%3E%3Crect width='36' height='36' fill='%23E3F1E7'/%3E%3Cpath d='M9 27C9 16 16 9 27 9c0 11-7 18-18 18z' fill='%235E9E6B'/%3E%3Cpath d='M9 27L21 15' stroke='%231E5B36' stroke-width='2'/%3E%3C/svg%3E";
    /* ---------- flowers: one number for each kind, the stems in the fridge; fillers and lavender by the bunch ---------- */
    const FL = [['jouri', 'جوري', 'ساق', 'img/f2-jouri.jpg'], ['baby', 'بيبي جوري', 'ساق', 'img/f2-baby.jpg'], ['chrys', 'كرزنتمم', 'ساق', 'img/f2-chrys.jpg'], ['casa', 'كازابلانكا', 'ساق', 'img/f2-casa.jpg'], ['exo', 'إكزوتيك', 'حبة', 'img/f2-exo.jpg'],
      ['fill:greens', 'جرينز', 'ربطة', LEAF], ['fill:gyp', 'جبسوفيليا', 'ربطة', LEAF], ['fill:euc', 'يوكالبتوس', 'ربطة', LEAF], ['fill:lav', 'لافندر', 'ربطة', 'img/cat/40.jpg'], ['fill:other', 'حشوة ثانية', 'ربطة', LEAF]];
    const fv = (k) => st.fl[k] === undefined ? '' : st.fl[k];
    const setF = (k) => (e) => this.setState({ sure: false, fl: Object.assign({}, st.fl, { [k]: String(e.target.value).replace(/\D/g, '').slice(0, 4) }) });
    const flItems = () => { const o = {}; FL.forEach((f) => { o[f[0]] = num(fv(f[0])); }); return o; };
    const flSum = FL.slice(0, 5).reduce((t, f) => t + num(fv(f[0])), 0), flAll = FL.reduce((t, f) => t + num(fv(f[0])), 0);
    /* ---------- balloons: number and letter balloons, how many of each in each colour ---------- */
    const FOIL = [['gold', 'ذهبي', '#D9B24C'], ['silver', 'فضي', '#B5BAC2'], ['rose', 'روز جولد', '#D9A092']];
    const bv = (k) => st.bl[k] === undefined ? '' : st.bl[k];
    const setB = (k) => (e) => this.setState({ sure: false, bl: Object.assign({}, st.bl, { [k]: String(e.target.value).replace(/\D/g, '').slice(0, 4) }) });
    const cell = (k, label) => ({ k: k, label: label, v: bv(k), on: setB(k), border: bv(k) === '' ? '#D9CEC3' : '#1E5B36', bg: bv(k) === '' ? '#FFFFFF' : '#F1F8F3' });
    const DIG = '0123456789'.split(''), LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const blItems = () => { const o = {}; DIG.forEach((d) => FOIL.forEach((c) => { o['n:' + c[0] + ':' + d] = num(bv('n:' + c[0] + ':' + d)); })); LET.forEach((d) => FOIL.forEach((c) => { const k = 'l:' + c[0] + ':' + d.toLowerCase(); o[k] = num(bv(k)); })); return o; };
    const secSum = (p) => { const o = blItems(); return Object.keys(o).filter((k) => k.indexOf(p) === 0).reduce((t, k) => t + o[k], 0); }, blSum = secSum('n:') + secSum('l:');
    /* ---------- saving: the numbers leave the screen; nobody on the staff side sees a saved count again ---------- */
    const sum = BM ? blSum : flAll, kind = BM ? 'balloons' : 'flowers';
    const save = () => { if (st.busy) return; if (sum === 0 && !st.sure) { this.setState({ sure: true }); return; }
      this.setState({ busy: true });
      window.SHOP.api('count.submit', { kind: kind, items: BM ? blItems() : flItems() }).then((r) => {
        const counts = Object.assign({}, st.counts, { [kind]: { mine: r.at, due: false } }); window.SHOP.boot.counts = counts;
        this.setState(Object.assign({ busy: false, sure: false, counts: counts, done: r.at }, BM ? { bl: {} } : { fl: {} }));
        window.SHOP.toast(BM ? 'انحفظ عدّ البالونات' : 'انحفظ عدّ الورد'); }, (e) => { this.setState({ busy: false }); window.SHOP.fail(e); }); };
    const c = st.counts[kind] || {}, i = IC[BM ? 'balloon' : 'tulip'], due = !BM && window.SHOP.countDue();
    const pill = (on) => ({ bg: on ? '#6E1F3A' : '#FFFFFF', border: on ? '#6E1F3A' : '#D9CEC3', color: on ? '#FFFFFF' : '#1F1418', subColor: on ? '#F0DCE2' : '#6B5E63' });
    // on a phone one colour is shown at a time: a big card per number or letter, with − and + and the count to tap and type
    const colName = (FOIL.find((x) => x[0] === st.bcol) || FOIL[0])[1], pfx = st.bsec === 'num' ? 'n' : 'l';
    const step = (k, d) => () => this.setState({ sure: false, bl: Object.assign({}, st.bl, { [k]: String(Math.max(0, Math.min(9999, num(bv(k)) + d))) }) });
    const cards = (st.bsec === 'num' ? DIG : LET).map((d) => { const k = pfx + ':' + st.bcol + ':' + d.toLowerCase(), v = bv(k), n = num(v);
      return { d: d, k: k, v: v, on: setB(k), minus: step(k, -1), plus: step(k, 1), label: (pfx === 'n' ? 'رقم' : 'حرف') + ' ' + d + ' · ' + colName, border: v === '' ? '#E9E1D8' : '#1E5B36', bg: v === '' ? '#FFFFFF' : '#F1F8F3' }; });
    const colSum = (c) => { const o = blItems(); return Object.keys(o).filter((k) => k.indexOf(pfx + ':' + c + ':') === 0).reduce((t, k) => t + o[k], 0); };
    return {
      uiDir: window.SHOP.dir(), uiLang: window.SHOP.lang,
      title: BM ? 'عدّ البالونات' : 'عدّ الورد', icon: i[0], ink: i[1], tint: i[2],
      last: c.mine ? 'آخر عدّ لك: ' + window.SHOP.fmtDay(c.mine) : 'ما عدّيت للحين',
      due: due, dueLine: 'اليوم الاثنين: عدّ الورد اللي في الثلاجة قبل ما تبدأ البيع.',
      backLabel: BM ? 'خروج' : 'رجوع للكاشير', back: () => { if (BM) window.SHOP.logout(); else window.SHOP.show('Main'); },
      isFlowers: !BM, isBalloons: BM,
      justSaved: !!st.done, savedLine: st.done ? 'انحفظ عدّك ' + window.SHOP.fmtTime(st.done) + ' · ' + 'المالك يطابقه. تقدر تعدّ مرة ثانية لو غلطت.' : '',
      flowers: FL.map((f) => { const v = fv(f[0]); return { name: f[1], img: f[3], unit: f[2], k: f[0], v: v, on: setF(f[0]), lab: f[1] + ' · ' + 'العدد', border: v === '' ? '#D9CEC3' : '#1E5B36', bg: v === '' ? '#FFFFFF' : '#F1F8F3' }; }),
      bsecs: [['num', 'أرقام', 'n:'], ['let', 'حروف', 'l:']].map((x) => { const on = st.bsec === x[0], p = pill(on); return { label: x[1], sub: String(secSum(x[2])), on: on, bg: p.bg, border: p.border, color: p.color, subColor: p.subColor, pick: () => this.setState({ bsec: x[0] }) }; }),
      cols: FOIL.map((x) => { const on = st.bcol === x[0]; return { label: x[1], dot: x[2], sub: String(colSum(x[0])), on: on, bg: on ? '#1F1418' : '#FFFFFF', border: on ? '#1F1418' : '#D9CEC3', color: on ? '#FFFFFF' : '#1F1418', pick: () => this.setState({ bcol: x[0] }) }; }),
      cards: cards, gridHint: (st.bsec === 'num' ? 'عدّ الأرقام' : 'عدّ الحروف') + ' · ' + colName,
      langs: window.SHOP.langs().map((l) => { const on = window.SHOP.lang === l[0]; return { label: '\u2063' + l[1], on: on, bg: on ? '#6E1F3A' : '#FFFFFF', border: on ? '#6E1F3A' : '#D9CEC3', color: on ? '#FFFFFF' : '#1F1418', pick: () => window.SHOP.setLang(l[0]) }; }),
      mainPad: BM ? '12px 14px' : '12px 24px', headPad: BM ? '0 14px' : '0 24px',
      sumLine: BM ? 'مجموع البالونات: ' + blSum : 'مجموع الورد: ' + flSum + ' ' + 'ساق',
      saveLabel: st.sure ? 'كله صفر؟ اضغط مرة ثانية للتأكيد' : BM ? 'احفظ عدّ البالونات' : 'احفظ عدّ الورد', saveBg: st.sure ? '#8C1D18' : '#6E1F3A', save: save
    };
  }
}

return Component;})();
