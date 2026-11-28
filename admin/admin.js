// Owner page. Nothing about the shop is in this file: every number arrives from the shop service after the owner signs in.
(function () {
  var API = 'https://kwwzarwilvseehnqcrfq.supabase.co/functions/v1/shop-api';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt3d3phcndpbHZzZWVobnFjcmZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxNjc4NDEsImV4cCI6MjA5Mzc0Mzg0MX0.2zxK3fUbQob7msdpbR-ffMmbf-b-0sls8D09X5rFSag';
  var tok = null; try { tok = sessionStorage.getItem('shop_owner'); } catch (e) {}
  var root = document.getElementById('root'), range = 'today', tab = 'live', D = null, timer = null, bundle = null;
  function el(tag, attrs, kids) { var n = document.createElement(tag); Object.keys(attrs || {}).forEach(function (k) { var v = attrs[k]; if (v === null || v === undefined || v === false) return; if (k === 'text') n.textContent = v; else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else n.setAttribute(k, v); }); (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return n; }
  function api(op, body) {
    var h = { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + KEY, 'apikey': KEY }; if (tok) h['x-shop-token'] = tok;
    return fetch(API, { method: 'POST', headers: h, body: JSON.stringify(Object.assign({}, body || {}, { op: op })) }).then(function (r) { return r.json().catch(function () { return { error: 'server' }; }).then(function (j) { if (!r.ok || j.error) { var e = new Error(j.error || 'server'); e.code = j.error || 'server'; throw e; } return j; }); }, function () { var e = new Error('network'); e.code = 'network'; throw e; });
  }
  function setTok(t) { tok = t; try { if (t) sessionStorage.setItem('shop_owner', t); else sessionStorage.removeItem('shop_owner'); } catch (e) {} }
  var fmt = function (n) { n = Math.round(Number(n) || 0); return (n < 0 ? '-' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var tm = function (at) { return new Date(at).toLocaleTimeString('ar-SA-u-nu-latn', { timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit' }); };
  var dy = function (at) { return new Date(at).toLocaleDateString('ar-SA-u-nu-latn-ca-gregory', { timeZone: 'Asia/Riyadh', weekday: 'long', day: 'numeric', month: 'long' }); };
  var dur = function (a, b) { var m = Math.max(0, Math.round((new Date(b) - new Date(a)) / 60000)); return Math.floor(m / 60) + ' س ' + (m % 60) + ' د'; };
  var WHY = { price: 'السعر غالي', kind: 'نوع ورد مو موجود', color: 'لون مو موجود', ready: 'ما عجبه الجاهز', gift: 'يبي شوكولاتة أو هدية', time: 'التوصيل أو الوقت', ask: 'يسأل ويرجع', other: 'سبب ثاني' };
  var ITEM = { jouri: 'جوري', baby: 'بيبي جوري', chrys: 'كرزنتمم', casa: 'كازابلانكا', exo: 'إكزوتيك', 'fill:greens': 'جرينز', 'fill:gyp': 'جبسوفيليا', 'fill:euc': 'يوكالبتوس', 'fill:other': 'حشوة ثانية', 'w:std': 'تغليف عادي', 'w:lux': 'تغليف لاكجري', 'g:std': 'تغليف هدية عادي', 'g:lux': 'تغليف هدية لاكجري', 'b:s': 'بوكس صغير', 'b:m': 'بوكس وسط', 'b:l': 'بوكس كبير', 'v:gs': 'فازة زجاج صغير', 'v:gl': 'فازة زجاج كبير', 'v:wd': 'فازة أبيض بدوائر', 'v:lg': 'فازة كبير' };
  var itemName = function (k) { if (ITEM[k]) return ITEM[k]; if (k.indexOf('h:') === 0) return 'هيليوم ' + k.slice(2); if (k.indexOf('a:') === 0) return 'بالون هواء ' + k.slice(2); if (k.indexOf('o:') === 0) return 'بالون مناسبة ' + k.slice(2); return k; };
  function fail(e) { if (e.code === 'auth' || e.code === 'forbidden') { setTok(null); login('انتهت الجلسة. ادخل من جديد.'); return; } toast(e.code === 'network' ? 'ما فيه اتصال بالنت.' : 'ما تم. جرّب مرة ثانية.', true); }
  var toastT = null;
  function toast(msg, bad) { var t = document.getElementById('toast'); t.textContent = msg; t.className = bad ? 'bad' : ''; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 4000); }

  function login(err) {
    clearInterval(timer); root.textContent = '';
    var pass = el('input', { type: 'password', autocomplete: 'current-password', placeholder: 'كلمة سر المالك', 'aria-label': 'كلمة سر المالك' });
    var msg = el('p', { class: err ? 'note bad' : 'note', text: err || 'هذي الصفحة للمالك فقط.' });
    var go = el('button', { type: 'submit', class: 'primary', text: 'دخول' });
    root.appendChild(el('div', { class: 'gate' }, [el('div', { class: 'brand', text: 'أموريا' }), el('h1', { text: 'لوحة المالك' }), msg,
      el('form', { onsubmit: function (ev) { ev.preventDefault(); if (!pass.value) return; go.disabled = true; api('login', { name: 'owner', password: pass.value, role: 'owner' }).then(function (j) { setTok(j.token); load(); }, function (e) { go.disabled = false; pass.value = ''; msg.className = 'note bad'; msg.textContent = e.code === 'locked' ? 'محاولات كثيرة غلط. انتظر 15 دقيقة.' : e.code === 'network' ? 'ما فيه اتصال بالنت.' : 'كلمة السر غلط.'; }); } }, [pass, go])]));
  }
  function load(silent) {
    if (!silent && !D) { root.textContent = ''; root.appendChild(el('p', { class: 'note pad', text: 'جاري التحميل…' })); }
    api('owner.live', { range: range }).then(function (j) { D = j; if (tab === 'live') render(); }, fail);
    clearInterval(timer); timer = setInterval(function () { if (tab === 'live' && !document.hidden) api('owner.live', { range: range }).then(function (j) { D = j; if (tab === 'live' && !document.querySelector('input:focus, select:focus')) render(); }, function () {}); }, 60000);
  }
  function card(title, kids, extra) { return el('section', { class: 'card' }, [el('div', { class: 'ch' }, [el('h2', { text: title }), extra || null])].concat(kids)); }
  function row(a, b, cls) { return el('div', { class: 'row ' + (cls || '') }, [el('span', { text: a }), el('b', { text: b })]); }
  function empty(t) { return el('p', { class: 'empty', text: t }); }

  function render() {
    var U = {}; D.users.forEach(function (u) { U[u.id] = u; });
    var real = function (uid) { return U[uid] && !U[uid].is_test; }, nm = function (uid) { return U[uid] ? U[uid].display : '—'; };
    var sales = D.sales.filter(function (s) { return real(s.user_id); }), live = sales.filter(function (s) { return !s.voided && s.kind !== 'contract'; });
    var total = live.reduce(function (t, s) { return t + Number(s.total); }, 0), disc = live.reduce(function (t, s) { return t + Number(s.discount || 0); }, 0);
    root.textContent = '';
    var chips = el('div', { class: 'chips' }, [['today', 'اليوم'], ['yesterday', 'أمس'], ['week', 'هالأسبوع']].map(function (r) { return el('button', { type: 'button', class: 'chip', 'aria-pressed': String(range === r[0]), text: r[1], onclick: function () { range = r[0]; D = null; load(); } }); }));
    root.appendChild(el('header', { class: 'top' }, [el('div', { class: 'brand sm', text: 'أموريا' }), el('div', { class: 'tabs' }, [tabBtn('live', 'المتابعة'), tabBtn('insight', 'التحليل'), tabBtn('set', 'الإعدادات')]), el('button', { type: 'button', class: 'link', text: 'خروج', onclick: function () { api('logout').catch(function () {}).then(function () { setTok(null); D = null; login(); }); } })]));
    var main = el('main', {}); root.appendChild(main);
    if (tab === 'set') return settings(main, U);
    if (tab === 'insight') return insight(main);
    main.appendChild(chips);

    // sales
    var byU = {}, byP = {}; live.forEach(function (s) { byU[s.user_id] = byU[s.user_id] || { t: 0, n: 0, d: 0 }; byU[s.user_id].t += Number(s.total); byU[s.user_id].n++; byU[s.user_id].d += Number(s.discount || 0); if (s.pay_split) Object.keys(s.pay_split).forEach(function (k) { byP[k] = (byP[k] || 0) + Number(s.pay_split[k]); }); else byP[s.pay_method] = (byP[s.pay_method] || 0) + Number(s.total); });
    var payOf = function (s) { return s.pay_split ? Object.keys(s.pay_split).map(function (k) { return k + ' ' + fmt(s.pay_split[k]); }).join(' + ') : s.pay_method; };
    main.appendChild(card('المبيعات', [
      el('div', { class: 'hero' }, [el('span', { class: 'big', text: fmt(total) }), el('span', { text: 'ر.س · ' + live.length + ' فاتورة · متوسط ' + (live.length ? fmt(total / live.length) : 0) })]),
      el('div', { class: 'grid2' }, Object.keys(byU).map(function (u) { return row(nm(u), fmt(byU[u].t) + ' ر.س · ' + byU[u].n + ' فاتورة'); }).concat(Object.keys(byP).map(function (p) { return row(p, fmt(byP[p]) + ' ر.س', 'soft'); }))),
      disc ? row('الخصومات', fmt(disc) + ' ر.س (' + (Math.round(disc / (total + disc) * 1000) / 10) + '%)', 'warn') : null,
      live.length ? null : empty('ما فيه مبيعات في هالفترة.')
    ]));

    // attendance and shifts
    var shifts = D.shifts.filter(function (s) { return real(s.user_id); });
    main.appendChild(card('الحضور والورديات', shifts.length ? shifts.map(function (s) {
      var c = s.close || {}, open = !s.closed_at, bits = [];
      if (!open) { bits.push(el('span', { class: c.cash_ok ? 'tag ok' : 'tag bad', text: c.auto ? 'ما قفّل الوردية' : c.cash_ok ? 'الكاش متزن' : 'فرق كاش ' + fmt(c.cash_diff) + ' ر.س' })); if (!c.auto) bits.push(el('span', { class: Number(c.mada_diff) === 0 ? 'tag ok' : 'tag warn', text: Number(c.mada_diff) === 0 ? 'مدى مطابق' : 'فرق مدى ' + fmt(c.mada_diff) + ' ر.س' })); if (c.tries > 1) bits.push(el('span', { class: 'tag', text: 'عدّ الكاش ' + c.tries + ' مرات' })); }
      var det = [];
      if (!open && !c.auto) {
        det.push(row('بيع الوردية', fmt(c.sales_total) + ' ر.س · ' + (c.sales_count || 0) + ' فاتورة', 'soft'));
        det.push(row('كاش البداية ← المعدود', fmt(s.opening_cash) + ' ← ' + fmt(c.cash_counted) + ' (المفروض ' + fmt(c.cash_expected) + ')', 'soft'));
        if (c.mada_recorded !== undefined) det.push(row('مدى: الجهاز ← المسجّل في الكاشير', fmt(c.mada_entered) + ' ← ' + fmt(c.mada_recorded), Number(c.mada_diff) ? 'warn' : 'soft'));
        if (c.open_expected !== undefined && c.open_expected !== null && Number(c.open_diff) !== 0) det.push(row('فتح الوردية بمبلغ مختلف', 'المفروض ' + fmt(c.open_expected) + ' · فتح بـ ' + fmt(s.opening_cash), 'warn'));
        if (c.cash_reason) det.push(row('سبب فرق الكاش', c.cash_reason, 'soft'));
        det.push(row('دخلوا وما اشتروا', String(c.no_buy || 0) + (c.reasons && Object.keys(c.reasons).length ? ' · ' + Object.keys(c.reasons).filter(function (k) { return c.reasons[k]; }).map(function (k) { return (WHY[k] || k) + ' ' + c.reasons[k]; }).join('، ') : ''), 'soft'));
        if (c.waste && Object.keys(c.waste).length) det.push(row('التالف', Object.keys(c.waste).map(function (k) { return itemName(k) + ' ' + c.waste[k]; }).join('، '), 'soft'));
        if (c.count) det.push(row('جرد', Object.keys(c.count).map(function (k) { return itemName(k) + ' ' + c.count[k]; }).join('، '), 'soft'));
        if (c.tasks) det.push(row('المهام', [['water', 'ماء الورد'], ['display', 'الواجهة'], ['clean', 'الطاولة']].map(function (t) { return t[1] + (c.tasks[t[0]] ? ' ✓' : ' ✗'); }).join(' · ') + ' · طلب تقييم قوقل: ' + (c.asked || 0), 'soft'));
        if (c.note) det.push(row('ملاحظات', c.note, 'soft'));
      } else if (open) { var oc = s.close || {};
        det.push(row('كاش البداية', fmt(s.opening_cash) + ' ر.س' + (oc.open_expected !== undefined && oc.open_expected !== null && Number(oc.open_diff) !== 0 ? ' · المفروض ' + fmt(oc.open_expected) + ' (فرق ' + fmt(oc.open_diff) + ')' : ''), oc.open_diff ? 'warn' : 'soft'));
        det.push(el('button', { type: 'button', class: 'ghost sm', text: 'صحّح كاش البداية', onclick: function () { var v = window.prompt('كاش البداية الصحيح (ر.س)', String(s.opening_cash)); if (v === null) return; v = parseInt(String(v).replace(/\D/g, ''), 10); if (isNaN(v)) return; api('owner.shift.opening', { id: s.id, amount: v }).then(function () { load(true); }, fail); } })); }
      return el('div', { class: 'shift' }, [
        el('div', { class: 'sh1' }, [el('b', { text: nm(s.user_id) }), el('span', { text: dy(s.opened_at) })]),
        el('div', { class: 'sh2' }, [el('span', { text: 'حضر ' + tm(s.opened_at) }), el('span', { text: open ? 'الوردية مفتوحة الحين' : 'انصرف ' + tm(s.closed_at) }), el('b', { text: dur(s.opened_at, open ? D.server_time : s.closed_at) })]),
        bits.length ? el('div', { class: 'tags' }, bits) : null
      ].concat(det));
    }) : [empty('ما أحد فتح وردية في هالفترة.')]));

    // correction requests
    var pend = D.edits.filter(function (e) { return e.status === 'pending' && real(e.user_id); });
    if (pend.length) main.appendChild(card('طلبات تعديل تنتظرك', pend.map(function (e) {
      var s = e.shop_sales || {}, what = e.kind === 'void' ? 'إلغاء البيعة' : e.kind === 'price' ? 'السعر ' + fmt(s.total) + ' ← ' + fmt((e.payload || {}).price) : e.kind === 'pay' ? 'الدفع ' + s.pay_method + ' ← ' + (e.payload || {}).pay : 'تصحيح المحتوى';
      var act = function (st) { return function () { api('owner.edit.decide', { id: e.id, status: st }).then(function () { toast(st === 'approved' ? 'تمت الموافقة' : 'انرفض'); load(true); }, fail); }; };
      return el('div', { class: 'req' }, [el('b', { text: 'بيعة #' + e.sale_id + ' · ' + what }), el('span', { text: (s.items_text || '') }), el('span', { class: 'muted', text: nm(e.user_id) + ' · ' + tm(e.at) + (e.reason ? ' · السبب: ' + e.reason : '') }),
        el('div', { class: 'acts' }, [el('button', { type: 'button', class: 'primary sm', text: 'وافق', onclick: act('approved') }), el('button', { type: 'button', class: 'ghost sm', text: 'ارفض', onclick: act('declined') })])]);
    })));

    // shortages
    var shorts = D.shortages.filter(function (s) { return s.status === 'open' && real(s.user_id); });
    main.appendChild(card('نواقص بلّغوا عنها', shorts.length ? shorts.map(function (s) {
      return el('div', { class: 'req line' }, [el('div', { class: 'grow' }, [el('b', { text: s.cat + ' · ' + s.note }), el('span', { class: 'muted', text: nm(s.user_id) + ' · ' + dy(s.at) + ' ' + tm(s.at) })]),
        el('button', { type: 'button', class: 'ghost sm', text: 'جبته', onclick: function () { api('owner.shortage.bought', { id: s.id }).then(function () { load(true); }, fail); } })]);
    }) : [empty('ما فيه نواقص مفتوحة.')]));

    // customers noted without a sale
    var leads = (D.leads || []).filter(function (l) { return real(l.user_id); });
    main.appendChild(card('عملاء تسجلوا بدون بيعة', leads.length ? leads.map(function (l) {
      return el('div', { class: 'req line' }, [el('div', { class: 'grow' }, [el('b', { text: (l.name || 'بدون اسم') + (l.phone ? ' · 0' + l.phone : '') }), el('span', { class: 'muted', text: [l.want, l.note, nm(l.user_id), (range !== 'today' ? dy(l.at) + ' ' : '') + tm(l.at)].filter(Boolean).join(' · ') })])]);
    }) : [empty('ما فيه عملاء مسجلين في هالفترة.')]));

    // counts: each employee counts without seeing the other's numbers; here they sit side by side
    var CN = { jouri: 'جوري', baby: 'بيبي جوري', chrys: 'كرزنتمم', casa: 'كازابلانكا', exo: 'إكزوتيك', 'fill:greens': 'جرينز', 'fill:gyp': 'جبسوفيليا', 'fill:euc': 'يوكالبتوس', 'fill:other': 'حشوة ثانية', 'fill:lav': 'لافندر' };
    var FC = { gold: 'ذهبي', silver: 'فضي', rose: 'روز جولد' }, LC = { red: 'أحمر', pink: 'وردي', white: 'أبيض', gold: 'ذهبي', silver: 'فضي', blue: 'أزرق', green: 'أخضر', black: 'أسود', yellow: 'أصفر', orange: 'برتقالي', purple: 'بنفسجي', other: 'لون ثاني' }, OC = { hbd: 'عيد ميلاد', heart: 'قلب', baby: 'مولود', grad: 'تخرج', home: 'منزل مبارك', nat: 'اليوم الوطني', bride: 'عروس', other: 'مناسبة ثانية' };
    var cname = function (k) { var p = k.split(':'); if (CN[k]) return CN[k]; if (p[0] === 'n') return 'رقم ' + p[2] + ' ' + (FC[p[1]] || p[1]); if (p[0] === 'l') return 'حرف ' + String(p[2]).toUpperCase() + ' ' + (FC[p[1]] || p[1]); if (p[0] === 'c') return 'بالون ' + (LC[p[1]] || p[1]); if (p[0] === 'o') return 'مناسبات · ' + (OC[p[1]] || p[1]); return k; };
    ['flowers', 'balloons'].forEach(function (kind) {
      var all = (D.counts || []).filter(function (c) { return c.kind === kind && real(c.user_id); }), isF = kind === 'flowers', title = isF ? 'مطابقة جرد الورد' : 'مطابقة جرد البالونات';
      var latest = {}; all.filter(function (c) { return c.status === 'new'; }).forEach(function (c) { if (!latest[c.user_id]) latest[c.user_id] = c; });
      var cs = Object.keys(latest).map(function (u) { return latest[u]; }).sort(function (a, b) { return a.at < b.at ? -1 : 1; }), lastOk = all.filter(function (c) { return c.status === 'approved'; })[0];
      if (!cs.length) { main.appendChild(card(title, [empty(lastOk ? 'ما فيه عدّ جديد. آخر عدّ معتمد: ' + nm(lastOk.user_id) + ' · ' + dy(lastOk.at) : 'ما أحد عدّ للحين.')])); return; }
      var keys = {}, bad = 0; cs.forEach(function (c) { Object.keys(c.items).forEach(function (k) { keys[k] = 1; }); });
      var rows = Object.keys(keys).filter(function (k) { return isF || cs.some(function (c) { return Number(c.items[k] || 0) > 0; }); }).map(function (k) {
        var cells = [el('th', { text: cname(k) })], sig = [];
        cs.forEach(function (c) { var v = Number(c.items[k] || 0), bk = Number((c.book || {})[k] || 0), d = v - bk; sig.push(isF ? d : v);
          cells.push(el('td', { class: isF && d ? 'warnc' : '', text: isF ? fmt(v) + ' · الدفتر ' + fmt(bk) + (d ? ' · فرق ' + (d > 0 ? '+' : '−') + fmt(Math.abs(d)) : '') : fmt(v) })); });
        var differ = cs.length > 1 && sig.some(function (x) { return x !== sig[0]; }); if (differ) bad++;
        if (cs.length > 1) cells.push(el('td', { class: differ ? 'warnc' : '', text: differ ? 'مختلف' : 'متطابق' }));
        return el('tr', {}, cells); });
      var head = ['الصنف'].concat(cs.map(function (c) { return nm(c.user_id) + ' · ' + dy(c.at) + ' ' + tm(c.at); })).concat(cs.length > 1 ? ['المطابقة'] : []);
      var verdict = cs.length < 2 ? 'عدّ موظف واحد بس. لما يعدّ الثاني تطلع المطابقة.' : bad ? 'فيه ' + bad + ' صنف مختلف بين العدّين.' : 'العدّين متطابقين.';
      main.appendChild(card(title, [el('p', { class: bad ? 'muted warnt' : 'muted', text: verdict }),
        el('div', { class: 'scroll' }, [el('table', { class: 'tbl' }, [el('thead', {}, [el('tr', {}, head.map(function (h) { return el('th', { text: h }); }))]), el('tbody', {}, rows)])]),
        el('div', { class: 'grid2' }, cs.map(function (c) { return el('button', { type: 'button', class: 'ghost sm', text: 'اعتمد عدّ ' + nm(c.user_id), onclick: function () { if (!window.confirm('تعتمد عدّ ' + nm(c.user_id) + '؟' + (isF ? ' رصيد الورد يصير على هالعدّ.' : ''))) return; api('owner.count.approve', { id: c.id }).then(function () { load(true); }, fail); } }); })),
        isF ? el('p', { class: 'muted', text: 'الدفتر = المفروض موجود وقت العدّ حسب الاستلام والبيع والتالف. لما تعتمد عدّ يصير هو الرصيد، والفرق يتسجل في «فرق الجرد».' }) : null]));
    });

    // the flower fridge, photographed at the start and the end of each shift
    var fr = (D.fridge || []).filter(function (f) { return real(f.user_id); }), frBox = el('div', { class: 'shot' });
    main.appendChild(card('صور ثلاجة الورد', fr.length ? fr.map(function (f) {
      return el('div', { class: 'req line' }, [el('div', { class: 'grow' }, [el('b', { text: nm(f.user_id) + ' · ' + (f.kind === 'fridge_close' ? 'نهاية الوردية' : 'بداية الوردية') }), el('span', { class: 'muted', text: (range !== 'today' ? dy(f.at) + ' ' : '') + tm(f.at) })]),
        el('button', { type: 'button', class: 'ghost sm', text: 'عرض', onclick: function () { api('owner.file', { id: f.id }).then(function (x) { frBox.textContent = ''; if (/^data:image\/(jpeg|png|webp);base64,/.test(x.data)) frBox.appendChild(el('img', { src: x.data, alt: 'ثلاجة الورد', style: 'max-width:100%;border-radius:12px' })); }, fail); } })]);
    }).concat([frBox]) : [empty('ما فيه صور في هالفترة.')]));

    // sales list
    main.appendChild(card('الفواتير', sales.length ? sales.map(function (s) {
      var meta = [tm(s.at), nm(s.user_id), payOf(s)]; if (range !== 'today') meta.unshift(dy(s.at));
      var extra = []; if (Number(s.discount) > 0) extra.push('خصم ' + fmt(s.discount) + (s.discount_reason ? ' (' + s.discount_reason + ')' : '') + (s.coupon ? ' · كوبون ' + s.coupon : '')); if (s.cust_phone) extra.push((s.cust_name ? s.cust_name + ' · ' : '') + '0' + s.cust_phone); if (s.voided) extra.push('ملغاة'); if (s.kind === 'contract') extra.push('عقد · ما ينحسب في بيع المحل');
      return el('div', { class: 'sale' + (s.voided ? ' void' : '') }, [el('div', { class: 'grow' }, [el('b', { text: '#' + s.id + ' · ' + (s.items_text || '') }), el('span', { class: 'muted', text: meta.join(' · ') }), extra.length ? el('span', { class: 'muted warnt', text: extra.join(' · ') }) : null]), el('b', { class: 'amt', text: fmt(s.total) })]);
    }) : [empty('ما فيه فواتير.')]));

    // receipts
    var rc = D.receipts.filter(function (r) { return real(r.user_id); });
    main.appendChild(card('استلام الورد', rc.length ? rc.map(function (r) {
      var box = el('div', { class: 'photo' });
      return el('div', { class: 'req' }, [el('b', { text: r.supplier + (r.total !== null ? ' · ' + (Number(r.total) % 1 ? Number(r.total).toFixed(2) : fmt(r.total)) + ' ر.س' : '') }), el('span', { text: (r.items && r.items.text) || '' }), r.items && r.items.note ? el('span', { class: 'muted warnt', text: 'ملاحظة الموظف: ' + r.items.note }) : null, el('span', { class: 'muted', text: nm(r.user_id) + ' · ' + dy(r.at) + ' ' + tm(r.at) }),
        r.file_id ? el('button', { type: 'button', class: 'ghost sm', text: 'صورة الفاتورة', onclick: function () { api('owner.file', { id: r.file_id }).then(function (f) { box.textContent = ''; if (/^data:image\/(jpeg|png|webp);base64,/.test(f.data)) box.appendChild(el('img', { src: f.data, alt: 'فاتورة المورد' })); }, fail); } }) : el('span', { class: 'tag warn', text: 'بدون فاتورة · تنتظر المطابقة' }), box]);
    }) : [empty('ما فيه استلام في هالفترة.')]));

    // the month's flower statement: opening, received, sold, waste, count difference, balance
    var FL = ['jouri', 'baby', 'chrys', 'casa', 'exo', 'fill:greens', 'fill:gyp', 'fill:euc', 'fill:other'], COST = { jouri: 2.2, baby: 3.6, chrys: 1.9, casa: 8, exo: 7 };
    var MV = {}, bal = {}; (D.stock_month || []).forEach(function (r) { MV[r.item] = MV[r.item] || {}; MV[r.item][r.kind] = (MV[r.item][r.kind] || 0) + Number(r.qty); }); D.stock.forEach(function (x) { bal[x.item] = Number(x.qty); });
    var g = function (it, k) { return (MV[it] || {})[k] || 0; }, cSold = 0, cWaste = 0, cRecv = 0, cDiff = 0;
    var rowsM = FL.filter(function (it) { return MV[it] || bal[it]; }).map(function (it) {
      var recv = g(it, 'receive'), sold = -(g(it, 'sale') + g(it, 'order') + g(it, 'contract') + g(it, 'build')), waste = -g(it, 'waste'), diff = g(it, 'count'), now = bal[it] || 0;
      var moved = Object.keys(MV[it] || {}).reduce(function (t, k) { return t + MV[it][k]; }, 0), start = now - moved + g(it, 'open');
      var c = COST[it] || 0; cSold += sold * c; cWaste += waste * c; cRecv += recv * c; cDiff += diff * c;
      return [itemName(it), fmt(start), fmt(recv), fmt(sold), fmt(waste), (diff > 0 ? '+' : '') + fmt(diff), fmt(now)];
    });
    var monthName = new Date(D.month_from).toLocaleDateString('ar-SA-u-nu-latn-ca-gregory', { timeZone: 'Asia/Riyadh', month: 'long' });
    var tbl = el('table', { class: 'tbl' }, [el('thead', {}, [el('tr', {}, ['الصنف', 'أول المدة', 'استلمنا', 'بعنا', 'تالف', 'فرق الجرد', 'الرصيد'].map(function (h) { return el('th', { text: h }); }))]), el('tbody', {}, rowsM.map(function (r) { return el('tr', {}, r.map(function (c, i) { return el(i ? 'td' : 'th', { text: c, class: i === 5 && c !== '0' ? 'warnc' : '' }); })); }))]);
    var others = Object.keys(MV).filter(function (it) { return FL.indexOf(it) < 0; }).map(function (it) { return itemName(it) + ' ' + fmt(-(g(it, 'sale') + g(it, 'order') + g(it, 'contract') + g(it, 'build'))); });
    main.appendChild(card('جرد الورد · ' + monthName, rowsM.length ? [
      el('p', { class: 'muted', text: 'الورد بالساق والحشوات بالربطة. الرصيد = أول المدة + المستلم − المباع − التالف ± فرق الجرد. أول جرد يسوونه يصير هو «أول المدة».' }),
      el('div', { class: 'scroll' }, [tbl]),
      row('تكلفة الورد المباع (تقدير)', fmt(cSold) + ' ر.س', 'soft'), row('قيمة التالف (تقدير)', fmt(cWaste) + ' ر.س', cWaste ? 'warn' : 'soft'), row('قيمة المستلم (تقدير)', fmt(cRecv) + ' ر.س', 'soft'), cDiff ? row('قيمة فرق الجرد (تقدير)', fmt(cDiff) + ' ر.س', 'warn') : null,
      el('p', { class: 'muted', text: 'التقدير بآخر سعر مورد للساق عندي: جوري 2.2، بيبي جوري 3.6، كرزنتمم 1.9، كازابلانكا 8 (ربطة 10 سيقان بحوالي 80)، إكزوتيك 7. عطني أسعارك وأعدلها.' }),
      others.length ? el('p', { class: 'muted', text: 'مباع من غير الورد هالشهر: ' + others.join(' · ') }) : null
    ] : [empty('ما فيه حركة ورد هالشهر للحين.')]));
    var rd = D.ready.filter(function (r) { return real(r.user_id); });
    if (rd.length) main.appendChild(card('بوكيهات جاهزة معروضة', rd.map(function (r) { return el('div', { class: 'req' }, [el('b', { text: (r.name === 'بوكيه جاهز' ? 'بوكيه جاهز #' + r.id : r.name) + ' · ' + fmt(r.price) + ' ر.س' }), el('span', { text: r.recipe || '' }), el('span', { class: 'muted', text: 'المحسوب ' + fmt(r.base) + ' ر.س · ' + nm(r.user_id) + ' · ' + dy(r.at) })]); })));
    main.appendChild(el('p', { class: 'muted center', text: 'آخر تحديث ' + tm(D.server_time) + ' · يتحدث كل دقيقة' }));
  }
  function tabBtn(k, label) { return el('button', { type: 'button', class: 'tab', 'aria-pressed': String(tab === k), text: label, onclick: function () { tab = k; if (D) render(); } }); }

  function settings(main, U) {
    var staff = D.users.filter(function (u) { return (!u.is_test || u.name === 'qa_staff') && u.active; });
    var sel = el('select', { 'aria-label': 'الحساب' }, staff.map(function (u) { return el('option', { value: u.name, text: u.name === 'qa_staff' ? 'حساب التجربة (لك أنت)' : u.display + (u.role === 'owner' ? ' (المالك)' : '') }); }));
    var p1 = el('input', { type: 'password', autocomplete: 'new-password', placeholder: 'كلمة السر الجديدة (6 أحرف وأكثر)', 'aria-label': 'كلمة السر الجديدة' });
    main.appendChild(card('كلمات السر', [el('p', { class: 'muted', text: 'خل لكل موظف كلمة سر تخصه، عشان ما أحد يفتح وردية باسم غيره. تغيير الكلمة يطلّع الموظف من التابلت.' }),
      el('form', { class: 'form', onsubmit: function (ev) { ev.preventDefault(); if (p1.value.length < 6) { toast('كلمة السر قصيرة.', true); return; } api('owner.setpass', { name: sel.value, password: p1.value }).then(function () { p1.value = ''; toast('تغيّرت كلمة السر'); }, fail); } }, [sel, p1, el('button', { type: 'submit', class: 'primary sm', text: 'غيّر' })])]));
    var tg = (D.settings || {}).targets || {}, a = el('input', { type: 'text', inputmode: 'numeric', value: String(tg.week_shop || (Number(tg.week_day || 0) + Number(tg.week_evening || 0)) || ''), 'aria-label': 'هدف المحل بالأسبوع' });
    main.appendChild(card('هدف المحل بالأسبوع', [el('p', { class: 'muted', text: 'هدف واحد للمحل كله، من الأحد إلى السبت. الموظف يشوفه نسبة بس (مثلا 62%) ويشوف بيعه هو، وما يطلع له أي مبلغ عن بيع المحل.' }),
      el('form', { class: 'form', onsubmit: function (ev) { ev.preventDefault(); var x = parseInt(String(a.value).replace(/\D/g, ''), 10); if (!(x > 0)) { toast('اكتب المبلغ.', true); return; } api('owner.settings.set', { key: 'targets', value: { week_shop: x } }).then(function () { toast('انحفظ الهدف'); load(true); }, fail); } },
        [el('label', {}, ['الهدف (ر.س)', a]), el('button', { type: 'submit', class: 'primary sm', text: 'حفظ' })])]));
    // catalogue prices: every item from the shop's photos; an item with no price shows in the cashier but cannot be sold
    var PR = (D.settings || {}).prices || {}, inputs = {}, TABN = { vases: 'فازات وبوكسات', arr: 'تنسيقات ومناسبات', party: 'مستلزمات حفلات', gifts: 'هدايا', wrap: 'تغليف وشرايط', cards: 'كروت', flowers: 'ورد' }, groups = {};
    (window.SHOP_CATALOG || []).forEach(function (x) { (groups[x[3]] = groups[x[3]] || []).push(x); });
    var kids = [el('p', { class: 'muted', text: 'اكتب سعر كل صنف واضغط حفظ. الصنف اللي بدون سعر يطلع في الكاشير بس ما ينباع. السعر الجديد يطبق من دخول الموظف الجاي.' })];
    Object.keys(TABN).forEach(function (t) { if (!groups[t]) return; kids.push(el('h3', { class: 'ph', text: TABN[t] }));
      kids.push(el('div', { class: 'prices' }, groups[t].map(function (x) { var v = PR[x[0]] !== undefined && PR[x[0]] !== null && PR[x[0]] !== '' ? PR[x[0]] : x[2];
        var inp = inputs[x[0]] = el('input', { type: 'text', inputmode: 'numeric', value: v === null || v === undefined ? '' : String(v), placeholder: 'السعر', 'aria-label': 'سعر ' + x[1] });
        return el('label', { class: 'pr' }, [x[4] ? el('img', { src: x[4], alt: '', loading: 'lazy' }) : el('span', { class: 'noimg' }), el('span', { class: 'pn', text: x[1] }), inp]); }))); });
    kids.push(el('button', { type: 'button', class: 'primary sm', text: 'حفظ الأسعار', onclick: function () { var out = {}; Object.keys(inputs).forEach(function (k) { var n = parseFloat(String(inputs[k].value).replace(/[^\d.]/g, '')); if (!isNaN(n) && n >= 0) out[k] = n; });
      api('owner.settings.set', { key: 'prices', value: out }).then(function () { toast('انحفظت الأسعار'); load(true); }, fail); } }));
    main.appendChild(card('أسعار الكتالوج', kids));
  }

  // the analysis boards (history, profit and loss, statements) are stored on the service and load only after sign-in
  var IB = [], icur = null;
  function insight(main) {
    var bar = el('div', { class: 'chips' }), stage = el('div', { class: 'istage' }), holder = document.getElementById('tpls');
    main.appendChild(el('p', { class: 'muted', text: 'التحليل مبني على سجل المبيعات والمصاريف لين 20 نوفمبر. صفحتا الولاء ورسائل المالك نموذج لين يتربط البوت.' })); main.appendChild(bar); main.appendChild(stage);
    function draw() {
      bar.textContent = ''; stage.textContent = '';
      IB.forEach(function (b) { bar.appendChild(el('button', { type: 'button', class: 'chip', 'aria-pressed': String(icur === b[0]), text: b[1], onclick: function () { icur = b[0]; draw(); } })); });
      var b = IB.filter(function (x) { return x[0] === icur; })[0]; if (!b) return;
      var s = Math.min(1, (stage.clientWidth || document.documentElement.clientWidth - 24) / b[2]);
      var host = el('div', { class: 'ib', style: 'width:' + b[2] + 'px;height:' + b[3] + 'px;transform:scale(' + s + ')' }), wrap = el('div', { class: 'iw', style: 'width:' + (b[2] * s) + 'px;height:' + (b[3] * s) + 'px' }, [host]);
      stage.appendChild(wrap); window.DC.mount(b[0], window.__OWNER.components[b[0]], host, document.getElementById('tpl-' + b[0]));
    }
    stage.addEventListener('click', function (e) { var a = e.target.closest ? e.target.closest('a[href$=".dc.html"]') : null; if (!a) return; e.preventDefault(); var n = a.getAttribute('href').replace('.dc.html', ''); if (IB.some(function (x) { return x[0] === n; })) { icur = n; draw(); window.scrollTo(0, 0); } });
    if (bundle) { draw(); return; }
    stage.appendChild(el('p', { class: 'note pad', text: 'جاري التحميل…' }));
    api('owner.bundle').then(function (j) {
      if (!j.content) { stage.textContent = ''; stage.appendChild(empty('التحليل ما ترفع للحين.')); return; }
      var b = JSON.parse(j.content); holder.innerHTML = b.tpl; IB = b.boards; icur = IB[0][0];
      var sc = document.createElement('script'); sc.src = URL.createObjectURL(new Blob([b.js], { type: 'text/javascript' })); sc.onload = function () { bundle = true; draw(); }; document.body.appendChild(sc);
    }, fail);
  }

  if (tok) load(); else login();
})();
