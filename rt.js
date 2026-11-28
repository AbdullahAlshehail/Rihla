// Small template runtime shared by the cashier and the owner page: a board is a <template> plus a class with renderVals().
(function () {
  var inst = {}, hosts = {};
  class DCLogic {
    constructor(p) { this.props = p || {}; this.state = {}; }
    setState(x) { this.state = Object.assign({}, this.state, x); if (this.__name) render(this.__name); }
    forceUpdate() { if (this.__name) render(this.__name); }
  }
  function look(path, scope) { path = path.trim(); if (path === 'true') return true; if (path === 'false') return false; var v = scope, ks = path.split('.'); for (var i = 0; i < ks.length; i++) { if (v == null) return undefined; v = v[ks[i]]; } return v; }
  function attrVal(raw, scope) { var m = /^\s*\{\{([^}]+)\}\}\s*$/.exec(raw); if (m) return look(m[1], scope); return raw.replace(/\{\{([^}]+)\}\}/g, function (_, p) { var v = look(p, scope); return v == null ? '' : v; }); }
  function build(node, scope, parent) {
    if (node.nodeType === 3) { var tx = node.textContent.replace(/\{\{([^}]+)\}\}/g, function (_, p) { var v = look(p, scope); return v == null ? '' : v; }); parent.appendChild(document.createTextNode(window.DC.tr ? window.DC.tr(tx) : tx)); return; }
    if (node.nodeType !== 1) return;
    var tag = node.tagName.toLowerCase(), i, c;
    if (tag === 'sc-if') { if (attrVal(node.getAttribute('value'), scope)) for (c = node.firstChild; c; c = c.nextSibling) build(c, scope, parent); return; }
    if (tag === 'sc-for') { var list = attrVal(node.getAttribute('list'), scope) || [], as = node.getAttribute('as'); list.forEach(function (it, ix) { var sc = Object.assign({}, scope); sc[as] = it; sc.$index = ix; for (var k = node.firstChild; k; k = k.nextSibling) build(k, sc, parent); }); return; }
    var el = document.createElementNS(node.namespaceURI, node.localName); el.__h = {};
    for (i = 0; i < node.attributes.length; i++) {
      var a = node.attributes[i], v = attrVal(a.value, scope);
      if (/^on[a-z]+$/i.test(a.name)) { if (typeof v === 'function') { var ev = a.name.slice(2).toLowerCase(); if (ev === 'change' && tag === 'input') ev = 'input'; el.__h[ev] = v; } continue; }
      if (a.name === 'disabled') { if (v === true || v === 'true') el.setAttribute('disabled', ''); continue; }
      if (a.name === 'value' && tag === 'input') { el.__v = v == null ? '' : String(v); continue; }
      v = v == null ? '' : String(v); if (window.DC.tr && (a.name === 'placeholder' || a.name === 'aria-label' || a.name === 'alt')) v = window.DC.tr(v);
      el.setAttribute(a.name, v);
    }
    parent.appendChild(el); for (c = node.firstChild; c; c = c.nextSibling) build(c, scope, el);
  }
  function wire(el) {
    if (el.nodeType !== 1) return;
    if (!el.__wired) { el.__wired = true; ['click', 'input'].forEach(function (ev) { el.addEventListener(ev, function (e) { var h = el.__h && el.__h[ev]; if (h) h(e); }); }); }
    if (el.localName === 'input' && el.type !== 'file' && el.__v !== undefined && el.value !== el.__v) el.value = el.__v;
    for (var c = el.firstChild; c; c = c.nextSibling) wire(c);
  }
  // patch the live tree in place, so a focused input keeps its focus and caret while typing
  function morph(oldP, newP) {
    var o = oldP.firstChild, n = newP.firstChild;
    while (n) {
      var nn = n.nextSibling;
      if (o && o.nodeType === n.nodeType && (n.nodeType === 3 || (o.localName === n.localName && o.namespaceURI === n.namespaceURI))) {
        if (n.nodeType === 3) { if (o.data !== n.data) o.data = n.data; }
        else {
          var i, at = o.attributes; for (i = at.length - 1; i >= 0; i--) if (!n.hasAttribute(at[i].name)) o.removeAttribute(at[i].name);
          at = n.attributes; for (i = 0; i < at.length; i++) if (o.getAttribute(at[i].name) !== at[i].value) o.setAttribute(at[i].name, at[i].value);
          o.__h = n.__h || {}; if (n.__v !== undefined && o.type !== 'file') { o.__v = n.__v; if (o.value !== n.__v) o.value = n.__v; }
          morph(o, n);
        }
        o = o.nextSibling;
      } else { wire(n); if (o) { var on = o.nextSibling; oldP.replaceChild(n, o); o = on; } else oldP.appendChild(n); }
      n = nn;
    }
    while (o) { var x = o.nextSibling; oldP.removeChild(o); o = x; }
  }
  function render(name) { var h = hosts[name], c = inst[name]; if (!h || !c) return; var vals = c.renderVals(), tmp = document.createElement('div'); for (var k = h.tpl.content.firstChild; k; k = k.nextSibling) build(k, vals, tmp); morph(h.host, tmp); }
  function mount(name, C, host, tpl) { var c = new C({}); inst[name] = c; hosts[name] = { host: host, tpl: tpl }; c.__name = name; render(name); wire(host); return c; }
  window.DCLogic = DCLogic; window.DC = { mount: mount, render: render, inst: inst, tr: null };
})();
