// Meet the Papa Bears: reads intros from a Google Sheet published as CSV.
// Set data-csv (published CSV link) and data-form (Google Form link) on <section id="meet">.
// Only rows whose "Approved" column says yes are shown.
(function () {
  var sec = document.getElementById('meet');
  if (!sec) return;
  var grid = document.getElementById('bears');
  var csvUrl = sec.getAttribute('data-csv');
  var formUrl = sec.getAttribute('data-form');
  var btn = document.getElementById('meet-form');
  if (formUrl) { btn.href = formUrl; btn.hidden = false; }
  else document.getElementById('meet-soon').hidden = false;

  function parseCSV(text) {
    var rows = [], row = [], f = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
        else f += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(f); rows.push(row); row = []; f = '';
      } else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  }

  // Columns are found by keywords in the form's question titles.
  var KEYS = {
    name: ['name'], grades: ['grade'], since: ['since', 'year'],
    help: ['favorite', 'help'], about: ['about'], fun: ['fun'], photo: ['photo'], approved: ['approved']
  };
  function colIndex(head, words) {
    for (var i = 0; i < head.length; i++) {
      var h = head[i].toLowerCase();
      for (var j = 0; j < words.length; j++) if (h.indexOf(words[j]) !== -1) return i;
    }
    return -1;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function initials(name) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
  }

  // A photo can be any image link, or a Google Drive link shared as "Anyone with the link".
  function photoUrl(v) {
    if (!v) return '';
    var m = v.match(/(?:id=|\/d\/)([\w-]{20,})/);
    if (m) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w400';
    return /^https:\/\//.test(v) ? v : '';
  }

  function render(rows) {
    if (rows.length < 2) return;
    var head = rows[0], idx = {};
    for (var k in KEYS) idx[k] = colIndex(head, KEYS[k]);
    if (idx.name < 0) return;
    var get = function (r, k) { return idx[k] < 0 ? '' : (r[idx[k]] || '').trim(); };
    var shown = 0;
    rows.slice(1).forEach(function (r) {
      var name = get(r, 'name');
      if (!name || !/^y/i.test(get(r, 'approved'))) return;
      var card = el('article', 'bear');
      var top = el('div', 'bear-top');
      var av = el('span', 'bear-avatar', initials(name));
      var src = photoUrl(get(r, 'photo'));
      if (src) {
        var img = new Image();
        img.alt = ''; img.loading = 'lazy'; img.src = src;
        img.onload = function () { av.textContent = ''; av.appendChild(img); av.classList.add('has-photo'); };
      }
      top.appendChild(av);
      var who = el('div');
      who.appendChild(el('h3', null, name));
      var meta = [];
      if (get(r, 'since')) meta.push('Papa Bear since ' + get(r, 'since'));
      if (get(r, 'grades')) meta.push('Kids in ' + get(r, 'grades'));
      if (meta.length) who.appendChild(el('p', 'bear-meta', meta.join(' · ')));
      top.appendChild(who);
      card.appendChild(top);
      if (get(r, 'about')) card.appendChild(el('p', null, get(r, 'about')));
      if (get(r, 'help')) {
        var p = el('p', 'bear-line'); p.appendChild(el('strong', null, 'Favorite way to help: ')); p.appendChild(document.createTextNode(get(r, 'help'))); card.appendChild(p);
      }
      if (get(r, 'fun')) {
        var f = el('p', 'bear-line'); f.appendChild(el('strong', null, 'Fun fact: ')); f.appendChild(document.createTextNode(get(r, 'fun'))); card.appendChild(f);
      }
      grid.appendChild(card);
      shown++;
    });
    if (shown) sec.classList.add('has-bears');
  }

  if (csvUrl) {
    fetch(csvUrl).then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (t) { if (t) render(parseCSV(t)); })
      .catch(function () {});
  }
})();
