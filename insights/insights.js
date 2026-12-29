/* Insights page (fidelio.film/insights). Static page on GitHub Pages: it holds only the public
   (publishable) Supabase key. Sign in with Apple (web) -> the one Supabase function
   `app-insights`, which answers TOTALS ONLY and only for Nick's user id. See CONTRACT.md. */
(() => {
  'use strict';
  const SUPABASE_URL = 'https://xtnxvgpbqhzgldrjvvcj.supabase.co';
  const PUBLISHABLE_KEY = 'sb_publishable_PYWU8QQ2-URNjayCOcmeRQ_4cMUpa7G';
  const APPLE_SERVICES_ID = 'film.fidelio.insights'; // Nick's Apple Services ID (fidelio-app #1193). Not a secret; Supabase's Apple Client IDs include it.
  const EMPTY = 'Begins when members open build 107';

  const $main = document.getElementById('main');
  const $issue = document.getElementById('issue');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => (n == null ? null : Number(n).toLocaleString('en-US'));
  const isNum = (n) => typeof n === 'number' && Number.isFinite(n);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = (iso) => { const d = new Date(`${String(iso).slice(0, 10)}T12:00:00`); return `${MONTHS[d.getMonth()]} ${d.getDate()}`; };


  /* ---- the rows (order 2170): app-insights answers {"rows":[{day, metric, value}]}, daily totals from app.insights_daily ---- */
  // The metrics the page knows, with the words it uses. A metric not listed here is ignored, never shown raw.
  const METRICS = {
    members_active: { label: 'Members active', one: 'member active', many: 'members active', where: '' },
    library_copies: { label: 'Copies in Libraries', one: 'copy in members’ Libraries', many: 'copies in members’ Libraries' },
    wishlist_rows: { label: 'Wishlist entries', one: 'wishlist entry', many: 'wishlist entries' },
    lobby_cards: { label: 'Lobby Cards', one: 'Lobby Card made', many: 'Lobby Cards made' },
    follows: { label: 'Follows', one: 'follow', many: 'follows' },
    film_societies: { label: 'Film Societies', one: 'Film Society', many: 'Film Societies' },
    letterboxd_films_saved: { label: 'Letterboxd films saved', one: 'Letterboxd film saved', many: 'Letterboxd films saved' },
    house_memberships_live: { label: 'House Memberships', one: 'House Membership live', many: 'House Memberships live' },
    feedback_total: { label: 'Messages', one: 'message from members', many: 'messages from members' },
    ideas_total: { label: 'Ideas', one: 'idea from members', many: 'ideas from members' },
  };
  const DAY_MS = 86400000;
  const dayMs = (iso) => Date.parse(`${String(iso).slice(0, 10)}T12:00:00Z`);

  /* One series per metric: [{day, value}] oldest first, one value a day (the last row of a day wins). */
  function seriesOf(rows) {
    const by = {};
    (Array.isArray(rows) ? rows : []).forEach((r) => {
      if (!r || !METRICS[r.metric] || !isNum(Number(r.value)) || r.value === null || !/^\d{4}-\d{2}-\d{2}/.test(String(r.day))) return;
      (by[r.metric] = by[r.metric] || {})[String(r.day).slice(0, 10)] = Number(r.value);
    });
    const out = {};
    Object.keys(by).forEach((m) => { out[m] = Object.keys(by[m]).sort().map((dd) => ({ day: dd, value: by[m][dd] })); });
    return out;
  }

  /* The latest value, and its change from 7 days earlier (the last day on or before it). With under a week of days the change is
     from the first day there is, and says so ("since Dec 8"): never a made-up week. */
  function figureOf(series) {
    if (!series || !series.length) return null;
    const last = series[series.length - 1];
    let from = null;
    const target = dayMs(last.day) - 7 * DAY_MS;
    for (const p of series) if (dayMs(p.day) <= target) from = p;
    let unit = 'on last week';
    if (!from && series.length > 1) { from = series[0]; unit = `since ${day(from.day)}`; }
    return { now: last.value, day: last.day, prev: from ? from.value : null, unit, series };
  }
  const delta = (f) => {
    if (!f || !isNum(f.prev)) return { text: '', dir: 0 };
    const d = f.now - f.prev;
    if (d === 0) return { text: f.unit.startsWith('since') ? `unchanged ${f.unit}` : 'the same as last week', dir: 0 };
    return { text: `${d > 0 ? 'up' : 'down'} ${num(Math.abs(d))} ${f.unit}`, dir: d > 0 ? 1 : -1 };
  };
  const nounOf = (m, n) => (n === 1 ? METRICS[m].one : METRICS[m].many);
  const phrase = (m, f) => { const c = delta(f); return `${num(f.now)} ${nounOf(m, f.now)}${c.text ? `, ${c.text}` : ''}`; };

  /* A small ink line of the days there are; drawn once 3 or more days exist. 2px stroke, an ink dot on the latest day, no axes. */
  function spark(series, label) {
    if (!series || series.length < 3) return '';
    const W = 88, H = 26, padX = 4, padY = 5;
    const vs = series.map((p) => p.value), lo = Math.min(...vs), hi = Math.max(...vs);
    const x = (i) => padX + (i / (series.length - 1)) * (W - 2 * padX);
    const y = (v) => (hi === lo ? H / 2 : padY + (H - 2 * padY) * (1 - (v - lo) / (hi - lo)));
    const pts = series.map((p, i) => `${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
    const li = series.length - 1;
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}: ${num(vs[0])} on ${day(series[0].day)} to ${num(vs[li])} on ${day(series[li].day)}"><polyline points="${pts}"/><circle cx="${x(li).toFixed(1)}" cy="${y(vs[li]).toFixed(1)}" r="2.5"/></svg>`;
  }

  /* ---- sections: each returns { reading, body } or null when its data has not begun ---- */
  function section(title, built, empty = `${EMPTY}.`) {
    return `<section${built ? '' : ' class="empty"'}><h2 class="opener">${esc(title)}</h2>${built ? `<p class="reading">${built.reading}</p>${built.body}` : `<p class="reading quiet-reading">${empty}</p>`}</section>`;
  }

  function thisWeek(F) {
    const keys = ['members_active', 'library_copies', 'house_memberships_live', 'feedback_total'];
    if (!keys.some((k) => F[k])) return null;
    const cells = keys.map((k) => {
      const f = F[k], label = METRICS[k].label;
      if (!f) return `<li><span class="n">&ndash;</span><span class="l">${esc(label)}</span><span class="d">&nbsp;</span></li>`;
      const c = delta(f);
      return `<li><span class="n">${num(f.now)}</span><span class="l">${esc(label)}</span><span class="d ${c.dir > 0 ? 'good' : ''}">${esc(c.text) || '&nbsp;'}</span>${spark(f.series, label)}</li>`;
    });
    const lead = keys.find((k) => F[k]);
    return { reading: `${esc(phrase(lead, F[lead]))}.`, body: `<ul class="figures">${cells.join('')}</ul>${keys.some((k) => !F[k]) ? `<p class="note">A dash begins when members open build 107.</p>` : ''}` };
  }

  function listing(F, keys) {
    const rows = keys.map((k) => {
      const f = F[k], label = METRICS[k].label;
      if (!f) return `<li><span class="name">${esc(label)}</span><span class="lead"></span><span class="nodata">&ndash;</span></li>`;
      const c = delta(f);
      return `<li><span class="name">${esc(label)}${c.text ? `<span class="sub ${c.dir > 0 ? 'good' : ''}">${esc(c.text)}</span>` : ''}</span><span class="lead"></span>${spark(f.series, label)}<span class="fig">${num(f.now)}</span></li>`;
    });
    return `<ul class="listing">${rows.join('')}</ul>${keys.some((k) => !F[k]) ? `<p class="note">A dash begins when members open build 107.</p>` : ''}`;
  }

  function whatTheyUse(F) {
    const keys = ['library_copies', 'wishlist_rows', 'lobby_cards', 'follows', 'film_societies', 'letterboxd_films_saved'];
    const lead = keys.find((k) => F[k]);
    if (!lead) return null;
    return { reading: `${esc(phrase(lead, F[lead]))}.`, body: listing(F, keys) };
  }

  /* Tutorial picks (order 2200): which path a member chose on the first-run picker, or skipped it. Totals only, one count a day per path in app.insights_daily
     (the phone sends one word, no member and no install number is kept beside it). Not in METRICS: a day's count is not a running total, so the page reads these rows
     itself. A path's row is the words the member read on the card; the page shows the days from the first day any pick was counted, never the days before it. */
  const PICKS = [
    { metric: 'tutorial_cinephile', label: 'I log every film I watch' },
    { metric: 'tutorial_collector', label: 'I’ve been buying discs for years' },
    { metric: 'tutorial_casual', label: 'I’ve got discs lying around' },
    { metric: 'tutorial_host', label: 'I want to watch with friends' },
    { metric: 'tutorial_filmmaker', label: 'I make films' },
    { metric: 'tutorial_skip', label: 'Just let me in', skipped: true },
  ];
  const PICK_DAYS = 7;

  function tutorialPicks(rows) {
    const known = {}; // day -> { metric: count }, for the days the rows name at all
    const picked = {};
    (Array.isArray(rows) ? rows : []).forEach((r) => {
      if (!r || r.value === null || !isNum(Number(r.value)) || !/^\d{4}-\d{2}-\d{2}/.test(String(r.day))) return;
      const d = String(r.day).slice(0, 10);
      known[d] = known[d] || {};
      if (PICKS.some((p) => p.metric === r.metric)) { picked[d] = true; known[d][r.metric] = Number(r.value); }
    });
    const first = Object.keys(picked).sort()[0];
    if (!first) return null;
    // the days since the first pick, as far as the rows go (a day with no row for a path is a day nobody chose it)
    const all = Object.keys(known).filter((d) => d >= first).sort();
    const days = all.slice(-PICK_DAYS).reverse();
    const sum = (m) => all.reduce((t, d) => t + (known[d][m] || 0), 0);
    const paths = PICKS.filter((p) => !p.skipped);
    const chose = paths.reduce((t, p) => t + sum(p.metric), 0);
    const skipped = sum('tutorial_skip');
    const top = paths.map((p) => ({ p, n: sum(p.metric) })).sort((a, b) => b.n - a.n)[0];
    const reading = chose
      ? `${num(chose)} ${chose === 1 ? 'member has' : 'members have'} chosen a path since ${day(first)}; most chose “${esc(top.p.label)}”.`
      : `${num(skipped)} ${skipped === 1 ? 'member has' : 'members have'} skipped the picker since ${day(first)}; no one has chosen a path yet.`;
    const head = `<tr><th class="row" scope="col"><span class="small">Path</span></th><th scope="col">Total</th>${days.map((d) => `<th scope="col">${esc(day(d))}</th>`).join('')}</tr>`;
    const line = (p) => `<tr${p.skipped ? ' class="skipped"' : ''}><th class="row" scope="row">${esc(p.label)}</th><td class="tot">${num(sum(p.metric))}</td>${days.map((d) => `<td>${num(known[d][p.metric] || 0)}</td>`).join('')}</tr>`;
    const dayTotal = (d) => PICKS.reduce((t, p) => t + (known[d][p.metric] || 0), 0);
    const foot = `<tr class="all"><th class="row" scope="row">All</th><td class="tot">${num(chose + skipped)}</td>${days.map((d) => `<td>${num(dayTotal(d))}</td>`).join('')}</tr>`;
    return { reading, body: `<div class="scroll"><table class="picks"><caption class="sr">Tutorial picks, per day and in total</caption><thead>${head}</thead><tbody>${PICKS.map(line).join('')}</tbody><tfoot>${foot}</tfoot></table></div><p class="note">The first-run picker, counted once for each phone that sees it. Skipped is “Just let me in”. A day is a UTC day.</p>` };
  }

  function doTheyPay(F) {
    const f = F.house_memberships_live;
    if (!f) return null;
    return { reading: `${esc(phrase('house_memberships_live', f))}.`, body: listing(F, ['house_memberships_live']) + '<p class="note">Free days and renewals will be added here.</p>' };
  }

  /* What they're saying: the counts from the rows; the themes and the latest messages when the function sends them (order 2171). */
  function sayings(F, d) {
    const themes = (d.themes || (d.say && d.say.themes) || []).filter((t) => t && t.theme && isNum(t.n)).sort((a, b) => b.n - a.n);
    const latest = (d.latest || (d.say && d.say.latest) || []).filter((m) => m && m.text);
    if (!F.feedback_total && !F.ideas_total && !themes.length && !latest.length) return null;
    const lead = F.feedback_total ? 'feedback_total' : F.ideas_total ? 'ideas_total' : null;
    const reading = lead ? `${esc(phrase(lead, F[lead]))}.` : 'The latest messages from households.';
    let body = '';
    const counts = ['feedback_total', 'ideas_total'].filter((k) => F[k]);
    if (counts.length) body += listing(F, counts);
    if (themes.length) body += `<h3>What the messages are about</h3><ul class="listing">${themes.map((t) => `<li><span class="name">${esc(t.theme)}</span><span class="lead"></span><span class="fig">${num(t.n)}</span></li>`).join('')}</ul>`;
    if (latest.length) body += `<div class="panel"><h3>Latest</h3>${latest.map((m) => `<blockquote><p>${esc(m.text)}</p><cite>${m.at || m.day || m.date ? day(m.at || m.day || m.date) : ''}</cite></blockquote>`).join('')}</div>`;
    return { reading, body: `<div class="sayings">${body}</div><p class="note">App Store ratings and reviews begin once the app is on the Store.</p>` };
  }

  function render(d, preview) {
    const S = seriesOf(d.rows), F = {};
    Object.keys(S).forEach((m) => { F[m] = figureOf(S[m]); });
    const latestDay = Object.keys(F).map((m) => F[m].day).sort().pop();
    $issue.textContent = latestDay ? `Insights, to ${day(latestDay)}` : 'Insights';
    $main.innerHTML = (preview ? '<p class="preview-band">Layout preview. These are not real figures.</p>' : '') +
      section('This week', thisWeek(F)) + section('What they use', whatTheyUse(F)) + section('Tutorial picks', tutorialPicks(d.rows), 'Begins when members first see the tutorials.') + section('Do they come back', null) +
      section('Do they pay', doTheyPay(F)) + section('Does the scan work', null) + section('What they’re saying', sayings(F, d));
  }

  /* ---- sign in and fetch ---- */
  const APPLE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>';
  const token = { get: () => sessionStorage.getItem('insights_token'), set: (t) => sessionStorage.setItem('insights_token', t), clear: () => sessionStorage.removeItem('insights_token') };

  function signedOut(note) {
    const ready = Boolean(APPLE_SERVICES_ID);
    $issue.textContent = 'Insights';
    $main.innerHTML = `<div class="gate-screen"><h1 class="opener">This page is private</h1>
      <p class="reading">${note ? esc(note) : 'Sign in with the Apple ID Fidelio knows you by.'}</p>
      <button class="signin" id="signin" ${ready ? '' : 'disabled'}>${APPLE_SVG}Sign in with Apple</button>
      <p class="reading">Or have a one-time link mailed to your own address.</p>
      <button class="signin" id="maillink">Email me a sign-in link</button><p class="note" id="mailnote"></p>
      ${ready ? '' : '<p class="note">Sign in with Apple is not switched on yet: it needs the Services ID from Apple.</p>'}</div>`;
    const b = document.getElementById('signin');
    if (ready) b.addEventListener('click', signInWithApple);
    const mb = document.getElementById('maillink');
    mb.addEventListener('click', async () => {
      mb.disabled = true;
      try { await fetch(`${SUPABASE_URL}/functions/v1/app-insights-login`, { method: 'POST', headers: { apikey: PUBLISHABLE_KEY, 'content-type': 'application/json' }, body: '{}' }); } catch (e) { /* the answer is the same either way */ }
      document.getElementById('mailnote').textContent = 'If this page knows your address, a link is on its way. Open it on this device. It works once.';
      setTimeout(() => { mb.disabled = false; }, 60000);
    });
  }

  async function signInWithApple() {
    try {
      await new Promise((ok, no) => { if (window.AppleID) return ok(); const s = document.createElement('script'); s.src = 'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
      // Apple puts the nonce it is given into the id_token as is. Supabase wants the raw nonce in the request and the SHA-256 (hex) in the token, so Apple gets the hash.
      const nonce = crypto.randomUUID();
      const hashed = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce)))).map((b) => b.toString(16).padStart(2, '0')).join('');
      window.AppleID.auth.init({ clientId: APPLE_SERVICES_ID, scope: '', redirectURI: `${location.origin}/insights/`, state: 'insights', nonce: hashed, usePopup: true });
      const res = await window.AppleID.auth.signIn();
      const r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=id_token`, { method: 'POST', headers: { apikey: PUBLISHABLE_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ provider: 'apple', id_token: res.authorization.id_token, nonce }) });
      if (!r.ok) throw new Error('auth');
      token.set((await r.json()).access_token);
      load();
    } catch (e) {
      if (e && e.error === 'popup_closed_by_user') return;
      signedOut('Sign in did not finish. Try again.');
    }
  }

  async function load() {
    const t = token.get();
    if (!t) return signedOut();
    $main.innerHTML = '<p class="status">Reading the week.</p>';
    try {
      const r = await fetch(`${SUPABASE_URL}/functions/v1/app-insights`, { method: 'POST', headers: { apikey: PUBLISHABLE_KEY, authorization: `Bearer ${t}`, 'content-type': 'application/json' }, body: JSON.stringify({ days: 90 }) });
      if (r.status === 401) { token.clear(); return signedOut('Your sign-in ended. Sign in again.'); }
      if (r.status === 403) { token.clear(); return signedOut('This page is private.'); }
      if (!r.ok) throw new Error(String(r.status));
      render(await r.json(), false);
    } catch (e) {
      $main.innerHTML = '<p class="status">The numbers could not be loaded. Reload to try again.</p>';
    }
  }

  /* A development token can be passed once in the address fragment (#token=...); it is
     moved into session storage and removed from the address at once. Nothing is sent with it
     except to the function, which decides who may read. */
  const m = /(?:^#|&)token=([^&]+)/.exec(location.hash);
  if (m) { token.set(decodeURIComponent(m[1])); history.replaceState(null, '', location.pathname); }
  /* The one-time mailed link (app-insights-login) lands here as #access_token=...&...: same move, same clearing of the address. */
  const ma = /(?:^#|&)access_token=([^&]+)/.exec(location.hash);
  if (ma) { token.set(decodeURIComponent(ma[1])); history.replaceState(null, '', location.pathname); }

  // Layout preview only: a local file defines window.__INSIGHTS_PREVIEW__ before this script runs.
  // The page that ships never loads one, so it cannot show a figure that is not real.
  if (window.__INSIGHTS_PREVIEW__) render(window.__INSIGHTS_PREVIEW__, true);
  else load();
})();
