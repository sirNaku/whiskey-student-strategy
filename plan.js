/* Whiskey Student strategy site: the live calendar.
   Reads data/plan.json, which the Whiskey Student app publishes (Plan → Calendar → Publish plan).
   It holds titles, platforms and dates only; scripts and shot lists stay in the app. */
(function (root) {
  var PILLAR_KEY = { 'Tasting & Reviews': 'tasting', 'Learning Journey POV': 'journey', 'Head-to-Head': 'h2h', 'Education & How-To': 'edu', 'History & Heritage': 'history', 'Distillery Visits': 'visits' };
  var W1 = '2026-11-30'; // Monday of week 1 of the 12-week plan (posting starts Nov 30)
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function parse(s) { var p = s.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12)); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function addDays(d, n) { var x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x; }
  function monday(s) { var d = parse(s); return addDays(d, -((d.getUTCDay() + 6) % 7)); }
  function fmt(s, withDow) { if (!s) return ''; var d = parse(s); return (withDow === false ? '' : DOW[d.getUTCDay()] + ', ') + MON[d.getUTCMonth()] + ' ' + d.getUTCDate(); }
  function fmtLong(s) { if (!s) return ''; var d = parse(s); return DOW[d.getUTCDay()] + ', ' + MON[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear(); }
  function fmtTime(t) { if (!t || t.indexOf(':') < 0) return t || ''; var p = t.split(':'), h = +p[0]; return (((h + 11) % 12) + 1) + ':' + p[1] + (h < 12 ? ' am' : ' pm'); }
  function dot(p) { return p ? '<span class="pdot p-' + (PILLAR_KEY[p] || 'none') + '" aria-hidden="true"></span>' : ''; }
  function dateOf(i) { return i.platform === 'Shoot' ? i.shootDate : (i.postDate || i.shootDate); }
  function todayIso() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  function renderWeeks(items, today) {
    today = today || todayIso();
    var groups = {};
    items.filter(dateOf).forEach(function (i) { var m = iso(monday(dateOf(i))); (groups[m] = groups[m] || []).push(i); });
    var keys = Object.keys(groups).sort();
    if (!keys.length) return '<p class="lede">Nothing on the calendar yet.</p>';
    var nav = '<nav class="weeks" aria-label="Weeks">' + keys.map(function (k) {
      var n = Math.round((parse(k) - parse(W1)) / 6048e5) + 1;
      return '<a href="#w-' + k + '"' + (k === iso(monday(today)) ? ' class="now"' : '') + '>' + (n >= 1 && n <= 12 ? 'Wk ' + n : n === 0 ? 'Prep' : fmt(k, false)) + '</a>';
    }).join('') + '</nav>';
    var html = keys.map(function (k) {
      var list = groups[k].slice().sort(function (a, b) { return (dateOf(a) + (a.time || '')).localeCompare(dateOf(b) + (b.time || '')); });
      var n = Math.round((parse(k) - parse(W1)) / 6048e5) + 1;
      var theme = (list.filter(function (i) { return i.theme; })[0] || {}).theme || '';
      var isNow = k === iso(monday(today));
      var rows = list.map(function (i) {
        var shoot = i.platform === 'Shoot';
        var href = 'post.html?id=' + encodeURIComponent(i.id);
        return '<tr class="' + (shoot ? 'shoot' : 'p-' + (PILLAR_KEY[i.pillar] || 'none')) + (dateOf(i) < today ? ' past' : '') + '">' +
          '<td class="d">' + esc(fmt(dateOf(i))) + '</td><td class="t">' + esc(shoot ? 'Shoot' : fmtTime(i.time)) + '</td>' +
          '<td class="pl">' + esc(shoot ? 'Shoot day' : i.platform) + '</td>' +
          '<td>' + dot(i.pillar) + '<a class="post-link" href="' + href + '">' + esc(i.title) + '</a>' + (i.series ? '<span class="n">' + esc(i.series) + '</span>' : '') + '</td></tr>';
      }).join('');
      return '<section class="week' + (isNow ? ' is-now' : '') + '" id="w-' + k + '"><h2>' + (n >= 1 && n <= 12 ? 'Week ' + n + ' ' : n === 0 ? 'Getting ready ' : '') +
        '<span class="wk-meta">Week of ' + esc(fmt(k, false)) + (theme ? ' · ' + esc(theme) : '') + (isNow ? ' · this week' : '') + '</span></h2>' +
        '<div class="tw"><table class="cal"><thead><tr><th>Date</th><th>Time</th><th>Platform</th><th>Content</th></tr></thead><tbody>' + rows + '</tbody></table></div></section>';
    }).join('');
    return nav + html;
  }

  function renderUpcoming(items, today) {
    today = today || todayIso();
    var list = items.filter(function (i) { return i.platform === 'YouTube' && i.postDate && i.postDate >= today; })
      .sort(function (a, b) { return a.postDate.localeCompare(b.postDate); }).slice(0, 12);
    if (!list.length) return '<p class="muted">No YouTube videos scheduled yet.</p>';
    return '<div class="tw"><table class="cal"><tbody>' + list.map(function (i) {
      return '<tr class="p-' + (PILLAR_KEY[i.pillar] || 'none') + '"><td class="d">' + esc(fmt(i.postDate)) + '</td><td>' + dot(i.pillar) +
        '<a class="post-link" href="post.html?id=' + encodeURIComponent(i.id) + '">' + esc(i.title) + '</a></td></tr>';
    }).join('') + '</tbody></table></div>';
  }

  function renderPost(i) {
    if (!i) return '<h1>Post not found</h1><p class="lede">It may have been removed or renamed in the app. <a href="calendar.html">Back to the calendar</a>.</p>';
    var shoot = i.platform === 'Shoot';
    var rows = [
      ['Platform', shoot ? 'Shoot day' : i.platform],
      ['Pillar', i.pillar],
      ['Series', i.series],
      ['Shoot date', fmtLong(i.shootDate)],
      ['Post date', i.postDate ? fmtLong(i.postDate) + (i.time ? ' at ' + fmtTime(i.time) : '') : ''],
      ['Week', i.theme ? i.theme : ''],
    ].filter(function (r) { return r[1]; });
    var wk = dateOf(i) ? iso(monday(dateOf(i))) : '';
    return '<p class="crumb"><a href="calendar.html' + (wk ? '#w-' + wk : '') + '">← Calendar</a></p>' +
      '<h1>' + (i.pillar ? dot(i.pillar) : '') + esc(i.title) + '</h1>' +
      '<dl class="post-facts">' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<p class="muted small">The script and shot list for this post are kept in the Whiskey Student app.</p>';
  }

  var api = { renderWeeks: renderWeeks, renderUpcoming: renderUpcoming, renderPost: renderPost };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.WSPlan = api;

  // In the browser: load the latest plan and fill whichever containers this page has.
  function load() {
    var weeks = document.getElementById('weeks'), up = document.getElementById('upcoming'), post = document.getElementById('post');
    if (!weeks && !up && !post) return;
    fetch('data/plan.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
      var items = data.items || [];
      if (weeks) {
        var first = !location.hash;
        weeks.innerHTML = renderWeeks(items);
        var stamp = document.getElementById('updated');
        if (stamp && data.updated) stamp.textContent = 'Last published from the app ' + new Date(data.updated).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + '.';
        var target = location.hash ? document.getElementById(location.hash.slice(1)) : (first ? document.querySelector('.week.is-now') : null);
        if (target) target.scrollIntoView({ block: 'start' });
      }
      if (up) up.innerHTML = renderUpcoming(items);
      if (post) {
        var id = new URLSearchParams(location.search).get('id');
        var item = items.filter(function (x) { return x.id === id; })[0];
        post.innerHTML = renderPost(item);
        if (item) document.title = item.title + ' · The Whiskey Student';
      }
    }).catch(function () {
      if (post) post.innerHTML = '<h1>Couldn’t load the plan</h1><p class="lede">Check your connection and reload. <a href="calendar.html">Back to the calendar</a>.</p>';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})(this);
