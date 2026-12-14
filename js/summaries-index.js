(function () {
  'use strict';
  var root = document.getElementById('si-root');
  if (!root) return;
  var mode = root.getAttribute('data-mode') || 'summaries';
  var countEl = document.getElementById('si-count');
  var listEl = document.getElementById('si-list');
  var moreBtn = document.getElementById('si-more');
  var searchEl = document.getElementById('si-search');
  var typeEl = document.getElementById('si-type');
  var catEl = document.getElementById('si-cat');
  var state = { q: '', type: -1, cat: -1, shown: 0, group: '' };
  var PER = 60;
  var data = null;
  var norm = function (s) {
    return (s || '').toLowerCase().normalize('NFKD')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  };

  function load() {
    return fetch('data/summaries-index.json').then(function (r) {
      if (!r.ok) throw new Error('load');
      return r.json();
    }).then(function (d) { data = d; return d; });
  }

  function rows() {
    var q = norm(state.q).trim();
    var out = [];
    for (var i = 0; i < data.items.length; i++) {
      var r = data.items[i];
      if (state.type >= 0 && r[3] !== state.type) continue;
      if (state.cat >= 0 && r[2] !== state.cat) continue;
      if (state.group) {
        var gname = mode === 'categories' ? data.cats[r[2]] : r[1];
        if (norm(gname) !== norm(state.group)) continue;
      }
      if (q && norm(r[0] + ' ' + r[1]).indexOf(q) === -1) continue;
      out.push(r);
    }
    return out;
  }

  function label(r) {
    var a = document.createElement('a');
    a.className = 'si-item';
    a.href = r[4];
    var t = document.createElement('strong');
    t.textContent = r[0];
    var m = document.createElement('span');
    m.className = 'si-meta';
    var parts = [];
    if (r[1]) parts.push(r[1]);
    if (r[3] >= 0) parts.push(data.types[r[3]]);
    m.textContent = parts.join(' · ');
    a.appendChild(t);
    if (m.textContent) a.appendChild(m);
    return a;
  }

  function render() {
    if (!data) return;
    var all = rows();
    if (countEl) countEl.textContent = all.length + ' من ' + data.count + ' خلاصة';
    listEl.textContent = '';
    var slice = all.slice(0, state.shown + PER);
    var frag = document.createDocumentFragment();
    for (var i = 0; i < slice.length; i++) frag.appendChild(label(slice[i]));
    listEl.appendChild(frag);
    state.shown = slice.length;
    if (moreBtn) {
      moreBtn.hidden = slice.length >= all.length;
      moreBtn.textContent = 'عرض المزيد (' + (all.length - slice.length) + ')';
    }
    if (!all.length) {
      var p = document.createElement('p');
      p.className = 'meta';
      p.textContent = 'لا توجد نتائج. جرّب كلمة أقصر.';
      listEl.appendChild(p);
    }
  }

  function fillSelects() {
    if (typeEl) {
      data.types.forEach(function (t, i) {
        var o = document.createElement('option');
        o.value = String(i); o.textContent = t;
        typeEl.appendChild(o);
      });
    }
    if (catEl) {
      data.cats.forEach(function (c, i) {
        var o = document.createElement('option');
        o.value = String(i); o.textContent = c;
        catEl.appendChild(o);
      });
    }
  }

  function groups() {
    var isCat = mode === 'categories';
    var map = {};
    data.items.forEach(function (r) {
      var name = isCat ? data.cats[r[2]] : r[1];
      if (!name) return;
      map[name] = (map[name] || 0) + 1;
    });
    return Object.keys(map).sort(function (a, b) {
      return map[b] - map[a] || a.localeCompare(b, 'ar');
    }).map(function (n) { return [n, map[n]]; });
  }

  function renderGroups() {
    var list = groups();
    if (countEl) countEl.textContent = list.length + (mode === 'authors' ? ' مؤلفًا' : ' تصنيفًا');
    listEl.textContent = '';
    var frag = document.createDocumentFragment();
    list.forEach(function (g) {
      var a = document.createElement('a');
      a.className = 'si-item';
      a.href = '#';
      var t = document.createElement('strong');
      t.textContent = g[0];
      var m = document.createElement('span');
      m.className = 'si-meta';
      m.textContent = g[1] + ' خلاصة';
      a.appendChild(t); a.appendChild(m);
      a.addEventListener('click', function (e) {
        e.preventDefault();
        state.group = g[0]; state.shown = 0;
        root.setAttribute('data-mode', 'summaries');
        document.body.classList.add('si-filtered');
        render();
        var back = document.getElementById('si-back');
        if (back) back.hidden = false;
        window.scrollTo(0, 0);
      });
      frag.appendChild(a);
    });
    listEl.appendChild(frag);
  }

  load().then(function () {
    fillSelects();
    if (mode === 'summaries') { state.shown = 0; render(); }
    else renderGroups();
  }).catch(function () {
    if (countEl) countEl.textContent = 'تعذر تحميل الفهرس. جرّب تحديث الصفحة.';
  });

  if (searchEl) searchEl.addEventListener('input', function () { state.q = searchEl.value; state.shown = 0; render(); });
  if (typeEl) typeEl.addEventListener('change', function () { state.type = Number(typeEl.value); state.shown = 0; render(); });
  if (catEl) catEl.addEventListener('change', function () { state.cat = Number(catEl.value); state.shown = 0; render(); });
  if (moreBtn) moreBtn.addEventListener('click', function () { render(); });
  var back = document.getElementById('si-back');
  if (back) back.addEventListener('click', function (e) {
    e.preventDefault();
    state.group = ''; state.shown = 0;
    root.setAttribute('data-mode', mode);
    back.hidden = true;
    if (mode === 'summaries') render(); else renderGroups();
  });
})();
