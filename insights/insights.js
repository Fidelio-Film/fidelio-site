/* Insights page (fidelio.film/insights). Static page on GitHub Pages: it holds only the public
   (publishable) Supabase key. Sign in with Apple (web) -> the one Supabase function
   `app-insights`, which answers TOTALS ONLY and only for Nick's user id. See CONTRACT.md. */
(() => {
  'use strict';
  const SUPABASE_URL = 'https://xtnxvgpbqhzgldrjvvcj.supabase.co';
  const PUBLISHABLE_KEY = 'sb_publishable_PYWU8QQ2-URNjayCOcmeRQ_4cMUpa7G';
  const APPLE_SERVICES_ID = 'film.fidelio.insights'; // Nick's Apple Services ID (fidelio-app #1193). Not a secret; Supabase's Apple Client IDs include it.
  const EMPTY = 'Begins with build 104';

  const $main = document.getElementById('main');
  const $issue = document.getElementById('issue');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => (n == null ? null : Number(n).toLocaleString('en-US'));
  const isNum = (n) => typeof n === 'number' && Number.isFinite(n);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = (iso) => { const d = new Date(`${String(iso).slice(0, 10)}T12:00:00`); return `${MONTHS[d.getMonth()]} ${d.getDate()}`; };

  /* ---- how a change reads: "up 12%", "down 3", "level". Down is grey, never red. ---- */
  function change(now, prev, unit = 'on last week') {
    if (!isNum(now) || !isNum(prev)) return { text: '', dir: 0 };
    if (now === prev) return { text: `level ${unit}`, dir: 0 };
    const dir = now > prev ? 1 : -1;
    const word = dir > 0 ? 'up' : 'down';
    if (prev > 0 && Math.abs(now - prev) / prev >= 0.02) return { text: `${word} ${Math.round(Math.abs(now - prev) / prev * 100)}% ${unit}`, dir };
    return { text: `${word} ${Math.abs(now - prev)} ${unit}`, dir };
  }
  const plural = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;

  /* ---- sections: each returns { reading, body } or null when its data has not begun ---- */
  function section(title, built) {
    return `<section><h2 class="opener">${esc(title)}</h2>${built ? `<p class="reading">${built.reading}</p>${built.body}` : `<p class="reading quiet-reading">${EMPTY}.</p>`}</section>`;
  }

  function thisWeek(d) {
    const t = d.this_week;
    if (!t) return null;
    const cells = [
      ['active_households', 'Active households'],
      ['returning_households', 'Came back'],
      ['new_households', 'New households'],
      ['active_installs', 'Installs in use'],
    ].map(([k, label]) => {
      const v = t[k];
      if (!v || !isNum(v.now)) return `<li><span class="n">&ndash;</span><span class="l">${label}</span><span class="d">${EMPTY}</span></li>`;
      const c = change(v.now, v.prev);
      return `<li><span class="n">${num(v.now)}</span><span class="l">${label}</span><span class="d ${c.dir > 0 ? 'good' : ''}">${esc(c.text) || '&nbsp;'}</span></li>`;
    });
    const r = t.returning_households;
    let reading = 'This week, in four numbers.';
    if (r && isNum(r.now)) {
      const c = change(r.now, r.prev);
      reading = c.text ? `Returning households ${esc(c.text)}.` : `${plural(r.now, 'household', 'households')} came back this week.`;
    }
    return { reading, body: `<ul class="figures">${cells.join('')}</ul>` };
  }

  function whatTheyUse(d) {
    const u = d.use;
    if (!u || !Array.isArray(u.items) || !u.items.length) return null;
    const items = u.items;
    const rows = items.map((it) => {
      if (!isNum(it.now)) return `<li><span class="name">${esc(it.label)}</span><span class="lead"></span><span class="nodata">${EMPTY}</span></li>`;
      const c = change(it.now, it.prev, 'on last week');
      return `<li><span class="name">${esc(it.label)}<span class="sub ${c.dir > 0 ? 'good' : ''}">${esc(c.text)}</span></span><span class="lead"></span><span class="fig">${num(it.now)}</span></li>`;
    });
    const live = items.filter((i) => isNum(i.now)).sort((a, b) => b.now - a.now);
    const top = live[0];
    const reading = top ? `${esc(top.label)} led the week, ${plural(top.now, 'time', 'times')}.` : 'Nothing counted yet.';
    return { reading, body: `<ul class="listing">${rows.join('')}</ul>` };
  }

  function columns(daily) {
    const W = 680, H = 150, padL = 6, padB = 22, padT = 18;
    const max = Math.max(1, ...daily.map((p) => p.n));
    const slot = (W - padL) / daily.length, bw = Math.min(16, slot - 4);
    const y = (n) => padT + (H - padT - padB) * (1 - n / max);
    const bars = daily.map((p, i) => {
      const x = padL + i * slot + (slot - bw) / 2, last = i >= daily.length - 7;
      return `<rect class="col${last ? ' now' : ''}" x="${x.toFixed(1)}" y="${y(p.n).toFixed(1)}" width="${bw.toFixed(1)}" height="${(H - padB - y(p.n)).toFixed(1)}" tabindex="0"><title>${day(p.day)}: ${num(p.n)}</title></rect>`;
    });
    const peak = daily.reduce((m, p, i) => (p.n > daily[m].n ? i : m), 0);
    const px = padL + peak * slot + slot / 2;
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Installs in use each day, last ${daily.length} days">
      <line class="axis" x1="0" x2="${W}" y1="${H - padB}" y2="${H - padB}"/>
      ${bars.join('')}
      <text x="${Math.min(Math.max(px, 14), W - 14)}" y="${y(daily[peak].n) - 5}" text-anchor="middle">${num(daily[peak].n)}</text>
      <text x="${padL}" y="${H - 5}">${day(daily[0].day)}</text>
      <text x="${W}" y="${H - 5}" text-anchor="end">${day(daily[daily.length - 1].day)}</text>
    </svg>
    <p class="legend"><span><i style="background:#b9b3a6"></i>Earlier</span><span><i style="background:var(--ink)"></i>Last seven days</span></p>`;
  }

  function cohortGrid(cohorts) {
    const cols = Math.max(...cohorts.map((c) => (c.returned || []).length));
    const head = ['First opened'].concat(Array.from({ length: cols }, (_, i) => (i === 0 ? 'First week' : `Week ${i + 1}`)));
    const rows = cohorts.map((c) => {
      const cells = [];
      for (let i = 0; i < cols; i++) {
        const p = (c.returned || [])[i];
        if (!isNum(p)) { cells.push('<td class="none"></td>'); continue; }
        const a = Math.max(0.08, p / 100) * 0.9;
        cells.push(`<td style="background:rgba(31,45,74,${a.toFixed(2)});color:${a > 0.5 ? '#f5f1e8' : '#191915'}">${Math.round(p)}%</td>`);
      }
      return `<tr><th class="row" scope="row">${day(c.week)}<span class="small"> ${num(c.size)} homes</span></th>${cells.join('')}</tr>`;
    });
    return `<div class="scroll"><table class="grid"><caption>Households that came back, by the week they first opened Fidelio</caption>
      <thead><tr>${head.map((h, i) => `<th scope="col"${i === 0 ? ' style="text-align:left"' : ''}>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${rows.join('')}</tbody></table></div>`;
  }

  function comeBack(d) {
    const r = d.return;
    if (!r || ((!r.daily || !r.daily.length) && (!r.cohorts || !r.cohorts.length))) return null;
    const wk = r.weekly || [];
    let reading = 'Whether households return after their first week.';
    if (wk.length >= 2) {
      const c = change(wk[wk.length - 1].n, wk[wk.length - 2].n);
      reading = `Weekly installs in use: ${num(wk[wk.length - 1].n)}, ${esc(c.text || 'level on last week')}.`;
    } else if (r.daily && r.daily.length) {
      reading = `${plural(r.daily[r.daily.length - 1].n, 'install', 'installs')} in use on the latest day.`;
    }
    let body = '';
    if (r.daily && r.daily.length) {
      body += columns(r.daily);
      body += `<details><summary>Show the days as a table</summary><table class="listing" style="margin-inline:auto">${r.daily.slice().reverse().map((p) => `<tr><td>${day(p.day)}</td><td style="padding-left:24px;text-align:right">${num(p.n)}</td></tr>`).join('')}</table></details>`;
    }
    body += r.cohorts && r.cohorts.length ? cohortGrid(r.cohorts) : '';
    return { reading, body };
  }

  function doTheyPay(d) {
    const p = d.pay;
    if (!p || !Array.isArray(p.steps) || !p.steps.length) return null;
    const steps = p.steps, top = Math.max(1, steps[0].n || 0);
    const rows = steps.map((s, i) => {
      const of = i > 0 && isNum(steps[i - 1].n) && steps[i - 1].n > 0 ? `${Math.round((s.n / steps[i - 1].n) * 100)}% of ${esc(steps[i - 1].short || 'the step before')}` : '';
      return `<li><div class="top"><span>${esc(s.label)}</span><span class="fig">${num(s.n)}</span></div>
        <div class="bar"><b style="width:${Math.max(s.n ? 1 : 0, (s.n / top) * 100).toFixed(1)}%"></b></div>${of ? `<span class="of">${of}</span>` : ''}</li>`;
    });
    const last = steps[steps.length - 1], viewed = steps[0];
    const reading = `${plural(last.n, 'Founding Member', 'Founding Members')} from ${plural(viewed.n, 'view', 'views')} of the membership page.`;
    const ren = p.renewals && isNum(p.renewals.n) ? `<p class="note">Renewals: ${num(p.renewals.n)}.</p>` : '<p class="note">Renewals begin with the first renewal date.</p>';
    return { reading, body: `<ol class="steps">${rows.join('')}</ol>${ren}` };
  }

  function scanWorks(d) {
    const s = d.scan;
    if (!s || !isNum(s.match_rate)) return null;
    const gate = isNum(s.gate) ? s.gate : 0.9, rate = s.match_rate, pass = rate >= gate;
    const reading = `${Math.round(rate * 1000) / 10}% of scans found their edition, ${pass ? 'above' : 'below'} the ${Math.round(gate * 100)}% gate.`;
    let body = `<div class="meter-head"><span class="big">${(Math.round(rate * 1000) / 10).toFixed(1)}%</span><span class="small">${isNum(s.scans) ? `${num(s.scans)} scans` : ''}</span></div>
      <div class="meter"><div class="track"><div class="fill${pass ? ' pass' : ''}" style="width:${(rate * 100).toFixed(1)}%"></div><div class="gate" style="left:${(gate * 100).toFixed(1)}%"><span>${Math.round(gate * 100)}% gate</span></div></div>
      <div class="ends small"><span>0%</span><span>100%</span></div></div>`;
    if (Array.isArray(s.top_missed) && s.top_missed.length) {
      body += `<div class="missed"><h3>Barcodes we missed most</h3><ul class="listing">${s.top_missed.map((m) =>
        `<li><span class="name"><span class="gtin">${esc(m.gtin)}</span>${m.title ? `<span class="sub">${esc(m.title)}</span>` : ''}</span><span class="lead"></span><span class="fig">${num(m.misses)}</span></li>`).join('')}</ul></div>`;
    }
    return { reading, body };
  }

  function sayings(d) {
    const s = d.say;
    if (!s || ((!s.themes || !s.themes.length) && (!s.latest || !s.latest.length))) return null;
    const themes = (s.themes || []).slice().sort((a, b) => b.n - a.n);
    const total = themes.reduce((a, t) => a + (t.n || 0), 0);
    const reading = themes.length ? `${plural(total, 'message', 'messages')}; most are about ${esc(themes[0].theme.toLowerCase())}.` : 'The latest messages from households.';
    let body = '';
    if (themes.length) body += `<ul class="listing">${themes.map((t) => `<li><span class="name">${esc(t.theme)}</span><span class="lead"></span><span class="fig">${num(t.n)}</span></li>`).join('')}</ul>`;
    if (s.latest && s.latest.length) body += `<div class="panel"><h3>Latest</h3>${s.latest.map((m) => `<blockquote><p>${esc(m.text)}</p><cite>${day(m.at)}</cite></blockquote>`).join('')}</div>`;
    return { reading, body: `<div class="sayings">${body}</div>${'<p class="note">App Store ratings and reviews begin once the app is on the Store.</p>'}` };
  }

  function render(d, preview) {
    const wk = d.week_start && d.week_end ? `${day(d.week_start)} to ${day(d.week_end)}` : null;
    $issue.textContent = wk ? `Insights, week of ${wk}` : 'Insights';
    $main.innerHTML = (preview ? '<p class="preview-band">Layout preview. These are not real figures.</p>' : '') +
      section('This week', thisWeek(d)) + section('What they use', whatTheyUse(d)) + section('Do they come back', comeBack(d)) +
      section('Do they pay', doTheyPay(d)) + section('Does the scan work', scanWorks(d)) + section('What they’re saying', sayings(d));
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
      ${ready ? '' : '<p class="note">Sign in is not switched on yet: it needs the Services ID from Apple.</p>'}</div>`;
    const b = document.getElementById('signin');
    if (ready) b.addEventListener('click', signInWithApple);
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
      const r = await fetch(`${SUPABASE_URL}/functions/v1/app-insights`, { method: 'POST', headers: { apikey: PUBLISHABLE_KEY, authorization: `Bearer ${t}`, 'content-type': 'application/json' }, body: '{}' });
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

  // Layout preview only: a local file defines window.__INSIGHTS_PREVIEW__ before this script runs.
  // The page that ships never loads one, so it cannot show a figure that is not real.
  if (window.__INSIGHTS_PREVIEW__) render(window.__INSIGHTS_PREVIEW__, true);
  else load();
})();
