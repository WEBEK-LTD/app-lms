/* Flora Admin › Delivery › Zones: the two-pane tree editor (country › city › area). */
(function () {
  'use strict';
  var box = document.querySelector('[data-yf-zones]');
  if (!box || !window.yfZones) return;
  var C = window.yfZones, T = C.i18n || {};
  var form = box.querySelector('[data-yf-zones-form]');
  var jsonField = box.querySelector('[data-yf-zones-json]');
  var treeEl = box.querySelector('[data-yf-zones-tree]');
  var emptyEl = box.querySelector('[data-yf-zones-empty]');
  var editEl = box.querySelector('[data-yf-zones-edit]');
  var searchEl = box.querySelector('[data-yf-zones-search]');
  var statusEl = box.querySelector('[data-yf-zones-status]');
  var statusText = statusEl ? statusEl.textContent : '';
  var TYPES = ['country', 'city', 'area'];
  var KEYS = ['price', 'free_over', 'min_order', 'lead_minutes', 'same_day', 'next_day', 'cutoff'];
  var tree = [], sel = null, dirty = false, query = '';

  function fmt(s) { var a = arguments, i = 0; return String(s || '').replace(/%(\d+\$)?[sd]/g, function () { i++; return a[i] !== undefined ? a[i] : ''; }); }
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k === 'on') Object.keys(v).forEach(function (ev) { el.addEventListener(ev, v[ev]); });
      else if (k === 'class') el.className = v;
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function icon(path) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 -960 960 960'); svg.setAttribute('width', '16'); svg.setAttribute('height', '16');
    svg.setAttribute('fill', 'currentColor'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'yl-ic');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', path); svg.appendChild(p);
    return svg;
  }
  var IC = {
    caret: 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z',
    plus: 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z',
    up: 'M440-160v-487L216-423l-56-57 320-320 320 320-56 57-224-224v487h-80Z',
    down: 'M440-800v487L216-537l-56 57 320 320 320-320-56-57-224 224v-487h-80Z',
    trash: 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360Z'
  };

  function slug(s) {
    s = String(s || '').toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return s.replace(/[’']/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
  }
  function uniqueId(base, siblings, self) {
    base = base || 'zone';
    var id = base, n = 2;
    var taken = function (x) { return siblings.some(function (s) { return s !== self && s.id === x; }); };
    while (taken(id)) id = base + '-' + (n++);
    return id;
  }
  function blankName() { var o = {}; C.langs.forEach(function (l) { o[l.code] = ''; }); return o; }
  function norm(n, depth) {
    n = n && typeof n === 'object' ? n : {};
    var name = blankName(), note = blankName();
    if (typeof n.name === 'string') name[C.main] = n.name;
    else if (n.name) Object.keys(name).forEach(function (k) { name[k] = String(n.name[k] || ''); });
    if (n.note) Object.keys(note).forEach(function (k) { note[k] = String(n.note[k] || ''); });
    var out = {
      id: String(n.id || ''), type: TYPES[Math.min(2, depth)], name: name, enabled: n.enabled !== false && n.enabled !== 0 && n.enabled !== '0',
      price: num(n.price), free_over: num(n.free_over), min_order: num(n.min_order), lead_minutes: num(n.lead_minutes),
      same_day: tri(n.same_day), next_day: tri(n.next_day), cutoff: /^([01]\d|2[0-3]):[0-5]\d$/.test(n.cutoff || '') ? n.cutoff : '',
      note: note, children: []
    };
    if (depth === 0) out.code = String(n.code || C.country || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
    if (depth < 2 && Array.isArray(n.children)) out.children = n.children.map(function (c) { return norm(c, depth + 1); });
    return out;
  }
  function num(v) { if (v === null || v === undefined || String(v).trim() === '' || isNaN(parseFloat(String(v).replace(',', '.')))) return null; return Math.max(0, parseFloat(String(v).replace(',', '.'))); }
  function tri(v) { return v === true || v === 1 || v === '1' || v === 'yes' ? true : (v === false || v === 0 || v === '0' || v === 'no' ? false : null); }
  function nameOf(n) {
    if (!n) return '';
    if (n.name[C.main]) return n.name[C.main];
    for (var k in n.name) if (n.name[k]) return n.name[k];
    return '—';
  }
  function serialise() {
    return JSON.stringify(tree, function (k, v) { return k.charAt(0) === '_' ? undefined : v; });
  }

  // Index: node → {parent, depth, list}.
  var idx = new Map();
  function reindex() {
    idx = new Map();
    (function walk(list, parent, depth) {
      list.forEach(function (n) { idx.set(n, { parent: parent, depth: depth, list: list }); walk(n.children || [], n, depth + 1); });
    })(tree, null, 0);
  }
  function ancestors(n) { var out = [], p = idx.get(n) ? idx.get(n).parent : null; while (p) { out.push(p); p = idx.get(p).parent; } return out; }
  function pathOf(n) { return ancestors(n).reverse().concat([n]).map(function (x) { return x.id; }).join('/'); }
  function inherited(n, key) {
    var a = ancestors(n);
    for (var i = 0; i < a.length; i++) {
      var v = a[i][key];
      if (key === 'cutoff' ? v : (v !== null && v !== undefined)) return { v: v, from: nameOf(a[i]) };
    }
    var d = { price: 0, free_over: 0, min_order: 0, lead_minutes: C.defaults.prep, same_day: true, next_day: true, cutoff: C.defaults.cutoff };
    return { v: d[key], from: '' };
  }
  function show(key, v) {
    if (key === 'same_day' || key === 'next_day') return v ? T.yes : T.no;
    if (key === 'lead_minutes') return v + ' ' + T.min;
    if (key === 'cutoff') return v || T.none;
    if ((key === 'free_over' || key === 'min_order') && !v) return T.none;
    if (key === 'price' && !v) return T.free;
    return v + ' ' + C.currency;
  }

  function setDirty(on) {
    dirty = on;
    if (statusEl) { statusEl.textContent = on ? T.unsaved : statusText; statusEl.classList.toggle('yf-dz__dirty', on); }
  }
  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = T.leaveAsk; return T.leaveAsk; } });
  form.addEventListener('submit', function () { jsonField.value = serialise(); setDirty(false); });

  function matches(n) {
    if (!query) return true;
    for (var k in n.name) if (String(n.name[k]).toLowerCase().indexOf(query) !== -1) return true;
    return n.id.indexOf(query) !== -1;
  }
  function visible(n) { return matches(n) || (n.children || []).some(visible); }

  // ---- The tree (start pane) ----
  function renderTree() {
    reindex();
    treeEl.innerHTML = '';
    emptyEl.hidden = tree.length > 0;
    (function walk(list, parentUl, depth) {
      list.forEach(function (n) {
        if (!visible(n)) return;
        var kids = n.children || [], hasKids = kids.length > 0 && depth < 2;
        var open = hasKids && (n._open || !!query);
        var price = n.price !== null ? show('price', n.price) : '';
        var li = h('li', { role: 'treeitem', 'aria-level': depth + 1, 'aria-selected': n === sel ? 'true' : 'false', 'aria-expanded': hasKids ? String(open) : null, class: 'yf-dz__node' + (n.enabled ? '' : ' is-off') + (n === sel ? ' is-sel' : '') });
        var row = h('div', { class: 'yf-dz__row', style: '--d:' + depth });
        row.appendChild(hasKids
          ? h('button', { type: 'button', class: 'yf-dz__caret' + (open ? ' is-open' : ''), 'aria-label': nameOf(n), tabindex: '-1', on: { click: function () { n._open = !open; renderTree(); } } }, [icon(IC.caret)])
          : h('span', { class: 'yf-dz__caret is-leaf', 'aria-hidden': 'true' }));
        var btn = h('button', { type: 'button', class: 'yf-dz__pick', 'data-node': '1', on: { click: function () { select(n); }, keydown: function (e) { treeKey(e, n, hasKids, open); } } }, [
          h('span', { class: 'yf-dz__name', text: nameOf(n) }),
          h('span', { class: 'yf-dz__meta' }, [
            !n.enabled ? h('span', { class: 'yf-pill b', text: T.off }) : null,
            price ? h('span', { class: 'yf-pill', text: price }) : null,
            hasKids ? h('span', { class: 'yf-dz__count', text: fmt(T.children, kids.length) }) : null
          ])
        ]);
        row.appendChild(btn);
        li.appendChild(row);
        parentUl.appendChild(li);
        if (open) {
          var ul = h('ul', { role: 'group' });
          li.appendChild(ul);
          walk(kids, ul, depth + 1);
        }
      });
    })(tree, treeEl, 0);
  }
  function treeKey(e, n, hasKids, open) {
    var all = Array.prototype.slice.call(treeEl.querySelectorAll('[data-node]'));
    var i = all.indexOf(e.currentTarget);
    if (e.key === 'ArrowDown' && all[i + 1]) { e.preventDefault(); all[i + 1].focus(); }
    else if (e.key === 'ArrowUp' && all[i - 1]) { e.preventDefault(); all[i - 1].focus(); }
    else if (e.key === 'ArrowRight' && hasKids && !open) { e.preventDefault(); n._open = true; renderTree(); focusNode(n); }
    else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (hasKids && open) { n._open = false; renderTree(); focusNode(n); }
      else { var p = idx.get(n).parent; if (p) focusNode(p); }
    }
  }
  function focusNode(n) {
    var items = treeEl.querySelectorAll('.yf-dz__node');
    var all = [];
    (function walk(list, depth) { list.forEach(function (x) { if (!visible(x)) return; all.push(x); if ((x._open || query) && depth < 2) walk(x.children || [], depth + 1); }); })(tree, 0);
    var i = all.indexOf(n);
    if (i !== -1 && items[i]) { var b = items[i].querySelector('[data-node]'); if (b) b.focus(); }
  }
  function select(n) {
    sel = n;
    ancestors(n).forEach(function (a) { a._open = true; });
    renderTree();
    renderEdit();
  }

  // ---- The form (end pane) ----
  function field(label, help, control, wide) {
    var c = control.matches && control.matches('input,select,textarea') ? control : (control.querySelector ? control.querySelector('input,select,textarea') : null);
    if (c && !c.getAttribute('aria-label')) c.setAttribute('aria-label', label);
    return h('div', { class: 'yf-dz__f' + (wide ? ' wide' : '') }, [
      h('label', { class: 'yf-dz__lb' }, [h('b', { text: label }), help ? h('span', { text: help }) : null]),
      control
    ]);
  }
  function langInputs(n, key, area) {
    var wrap = h('div', { class: 'yf-dz__langs' });
    C.langs.forEach(function (l) {
      var attrs = { class: 'yl-field', dir: l.dir, lang: l.code, value: n[key][l.code] || '', 'aria-label': l.name, placeholder: l.name, on: { input: function (e) {
        n[key][l.code] = e.target.value;
        if (key === 'name') {
          if (n._new && l.code === C.main) { var info = idx.get(n); n.id = uniqueId(slug(e.target.value), info ? info.list : [], n); var pe = editEl.querySelector('[data-yf-path]'); if (pe) pe.textContent = pathOf(n); }
          renderTree();
        }
        setDirty(true);
      } } };
      wrap.appendChild(h('div', { class: 'yf-dz__lang' }, [h('span', { class: 'yf-dz__code', text: l.code.toUpperCase(), 'aria-hidden': 'true' }), area ? h('textarea', Object.assign(attrs, { rows: 2 })) : h('input', attrs)]));
      if (area) wrap.lastChild.lastChild.value = n[key][l.code] || '';
    });
    return wrap;
  }
  function numInput(n, key, step) {
    var inh = inherited(n, key);
    return h('div', { class: 'yl-unit' }, [
      h('input', { class: 'yl-field', type: 'number', min: '0', step: step || 'any', value: n[key] === null ? '' : n[key], placeholder: fmt(T.inherited, show(key, inh.v)), on: { input: function (e) { n[key] = num(e.target.value); setDirty(true); renderTreeSoon(); } } }),
      h('span', { text: key === 'lead_minutes' ? T.min : C.currency })
    ]);
  }
  function triSelect(n, key) {
    var inh = inherited(n, key);
    var s = h('select', { class: 'yl-field', on: { change: function (e) { n[key] = e.target.value === '' ? null : e.target.value === '1'; setDirty(true); } } }, [
      h('option', { value: '', text: T.inherit + ' (' + show(key, inh.v) + ')' }),
      h('option', { value: '1', text: T.yes }),
      h('option', { value: '0', text: T.no })
    ]);
    s.value = n[key] === null ? '' : (n[key] ? '1' : '0');
    return s;
  }
  var soon = null;
  function renderTreeSoon() { clearTimeout(soon); soon = setTimeout(renderTree, 250); }

  function renderEdit() {
    editEl.innerHTML = '';
    if (!sel || !idx.has(sel)) {
      editEl.appendChild(h('div', { class: 'yl-empty' }, [h('b', { text: T.pick })]));
      return;
    }
    var n = sel, info = idx.get(n), depth = info.depth;
    var crumbs = ancestors(n).reverse().map(nameOf).concat([nameOf(n)]).join(' › ');
    editEl.appendChild(h('div', { class: 'yf-dz__head' }, [
      h('div', {}, [h('span', { class: 'yf-dz__type', text: T[TYPES[depth]] }), h('h2', { class: 'yl-h2', text: crumbs })]),
      h('div', { class: 'yf-dz__acts' }, [
        h('button', { type: 'button', class: 'yl-btn ghost yl-icon-btn', title: T.up, 'aria-label': T.up, disabled: info.list.indexOf(n) === 0 ? true : null, on: { click: function () { move(n, -1); } } }, [icon(IC.up)]),
        h('button', { type: 'button', class: 'yl-btn ghost yl-icon-btn', title: T.down, 'aria-label': T.down, disabled: info.list.indexOf(n) === info.list.length - 1 ? true : null, on: { click: function () { move(n, 1); } } }, [icon(IC.down)]),
        h('button', { type: 'button', class: 'yl-btn danger', on: { click: function () { remove(n); } } }, [icon(IC.trash), T.remove])
      ])
    ]));

    var grid = h('div', { class: 'yf-dz__grid' });
    grid.appendChild(field(T.name, '', langInputs(n, 'name', false), true));
    var tg = h('input', { type: 'checkbox', class: 'yl-tg', role: 'switch', checked: n.enabled, 'aria-label': T.enabled, on: { change: function (e) { n.enabled = e.target.checked; setDirty(true); renderTree(); } } });
    grid.appendChild(field(T.enabled, '', tg));
    if (depth === 0) {
      grid.appendChild(field(T.code, T.codeHelp, h('input', { class: 'yl-field mono', maxlength: '2', value: n.code || '', on: { input: function (e) { n.code = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2); setDirty(true); } } })));
    }
    grid.appendChild(field(T.path, '', h('code', { class: 'yf-dz__path', 'data-yf-path': '1', text: pathOf(n) })));
    editEl.appendChild(grid);

    editEl.appendChild(h('div', { class: 'yl-sec' }, [h('h3', { class: 'yl-h2', text: T.values }), h('div', { class: 'sd', text: T.valuesHelp })]));
    var vals = h('div', { class: 'yf-dz__grid yf-dz__grid--3' });
    vals.appendChild(field(T.price, '', numInput(n, 'price')));
    vals.appendChild(field(T.freeOver, '', numInput(n, 'free_over')));
    vals.appendChild(field(T.minOrder, '', numInput(n, 'min_order')));
    vals.appendChild(field(T.lead, T.leadHelp, numInput(n, 'lead_minutes', '5')));
    vals.appendChild(field(T.sameDay, '', triSelect(n, 'same_day')));
    vals.appendChild(field(T.nextDay, '', triSelect(n, 'next_day')));
    var inhCut = inherited(n, 'cutoff');
    var cut = h('input', { class: 'yl-field', type: 'time', value: n.cutoff || '', title: fmt(T.inherited, show('cutoff', inhCut.v)), on: { input: function (e) { n.cutoff = e.target.value; setDirty(true); } } });
    vals.appendChild(field(T.cutoff, fmt(T.inherited, show('cutoff', inhCut.v)), cut));
    editEl.appendChild(vals);
    editEl.appendChild(field(T.note, T.noteHelp, langInputs(n, 'note', true), true));

    if (depth < 2) {
      var childType = TYPES[depth + 1];
      editEl.appendChild(h('div', { class: 'yl-sec' }, [h('h3', { class: 'yl-h2', text: T.structure })]));
      var list = h('ul', { class: 'yf-dz__kids' });
      (n.children || []).forEach(function (c) {
        list.appendChild(h('li', {}, [h('button', { type: 'button', class: 'yf-dz__kid' + (c.enabled ? '' : ' is-off'), on: { click: function () { n._open = true; select(c); } } }, [
          h('span', { text: nameOf(c) }), c.price !== null ? h('span', { class: 'yf-pill', text: show('price', c.price) }) : null
        ])]));
      });
      editEl.appendChild(list);
      editEl.appendChild(h('button', { type: 'button', class: 'yl-btn', on: { click: function () { add(n, depth + 1); } } }, [icon(IC.plus), childType === 'city' ? T.addCity : T.addArea]));
      var ta = h('textarea', { class: 'yl-field', rows: '5', placeholder: 'Guéliz | 30\nHivernage | 30\nMédina / Médina / المدينة القديمة | 40' });
      var bulk = h('details', { class: 'yf-dz__bulk' }, [
        h('summary', { text: T.bulk }),
        h('p', { class: 'yl-mut', text: T.bulkHelp }),
        ta,
        h('button', { type: 'button', class: 'yl-btn', on: { click: function () { var k = bulkAdd(n, depth + 1, ta.value); if (k) { ta.value = ''; n._open = true; renderTree(); renderEdit(); say(fmt(T.bulkDone, k)); } } } }, [T.bulkAdd])
      ]);
      editEl.appendChild(bulk);
    }
  }
  function say(msg) { if (statusEl) { statusEl.textContent = msg; setTimeout(function () { if (dirty) statusEl.textContent = T.unsaved; }, 2500); } }

  // ---- Changes ----
  function make(depth, nameText) {
    var n = norm({ name: '' }, depth);
    n.name[C.main] = nameText || '';
    n._new = true;
    return n;
  }
  function add(parent, depth) {
    var list = parent ? parent.children : tree;
    var label = depth === 0 ? T.newCountry : (depth === 1 ? T.newCity : T.newArea);
    var n = make(depth, label);
    n.id = uniqueId(slug(label), list, n);
    list.push(n);
    if (parent) parent._open = true;
    setDirty(true);
    select(n);
    var first = editEl.querySelector('.yf-dz__langs input');
    if (first) { first.focus(); first.select(); }
  }
  function bulkAdd(parent, depth, text) {
    var count = 0;
    String(text || '').split(/\r?\n/).forEach(function (line) {
      var parts = line.split('|'), names = parts[0].split(' / ').map(function (s) { return s.trim(); });
      if (!names[0]) return;
      var n = make(depth, '');
      var codes = C.langs.map(function (l) { return l.code; });
      names.forEach(function (nm, i) { var c = i === 0 ? C.main : codes.filter(function (x) { return x !== C.main; })[i - 1]; if (c) n.name[c] = nm; });
      if (parts[1] !== undefined) n.price = num(parts[1]);
      n.id = uniqueId(slug(names[0]), parent.children, n);
      delete n._new;
      parent.children.push(n);
      count++;
    });
    if (count) setDirty(true);
    return count;
  }
  function move(n, by) {
    var list = idx.get(n).list, i = list.indexOf(n), j = i + by;
    if (j < 0 || j >= list.length) return;
    list.splice(i, 1); list.splice(j, 0, n);
    setDirty(true);
    renderTree(); renderEdit(); focusNode(n);
  }
  function remove(n) {
    if (!window.confirm(fmt(T.removeAsk, nameOf(n)))) return;
    var info = idx.get(n), list = info.list;
    list.splice(list.indexOf(n), 1);
    sel = info.parent;
    setDirty(true);
    renderTree(); renderEdit();
  }

  // ---- Toolbar ----
  box.querySelector('[data-yf-zones-add-country]').addEventListener('click', function () { add(null, 0); });
  if (searchEl) searchEl.addEventListener('input', function () { query = searchEl.value.trim().toLowerCase(); renderTree(); });
  box.querySelector('[data-yf-zones-export]').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify({ type: 'yalla-flora-zones', version: 1, zones: JSON.parse(serialise()) }, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'delivery-zones-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.parentNode.removeChild(a); }, 500);
  });
  var imp = box.querySelector('[data-yf-zones-import]');
  if (imp) imp.addEventListener('change', function () {
    var f = imp.files && imp.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var data;
      try { data = JSON.parse(String(r.result)); } catch (e) { data = null; }
      var list = Array.isArray(data) ? data : (data && Array.isArray(data.zones) ? data.zones : null);
      imp.value = '';
      if (!list) { window.alert(T.importBad); return; }
      if (!window.confirm(T.importAsk)) return;
      tree = list.map(function (n) { return norm(n, 0); });
      sel = null; setDirty(true); renderTree(); renderEdit(); say(T.imported);
    };
    r.readAsText(f);
  });

  // ---- Start ----
  var start;
  try { start = JSON.parse(jsonField.value || '[]'); } catch (e) { start = []; }
  tree = (Array.isArray(start) ? start : []).map(function (n) { return norm(n, 0); });
  if (tree[0]) tree[0]._open = true;
  renderTree();
  renderEdit();
})();
