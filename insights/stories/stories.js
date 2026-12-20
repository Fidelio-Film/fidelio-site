/* Stories edit page (fidelio.film/insights/stories): Nick only. Static page on GitHub Pages; it holds only the public (publishable)
   Supabase key and reuses the sign-in made on /insights/ (same tab storage). Everything it shows or saves goes through the one function
   `app-story-edit`, which answers only for Nick's user id. Order 2784 item 10. */
(() => {
  'use strict';
  const SUPABASE_URL = 'https://xtnxvgpbqhzgldrjvvcj.supabase.co';
  const PUBLISHABLE_KEY = 'sb_publishable_PYWU8QQ2-URNjayCOcmeRQ_4cMUpa7G';
  const TAGS = ['Rumored', 'Announced', 'Pre-order', 'Out'];  // the four tags Data's story edit accepts; blank clears the tag
  const $main = document.getElementById('main');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const token = { get: () => sessionStorage.getItem('insights_token'), clear: () => sessionStorage.removeItem('insights_token') };

  function signedOut(note) {
    $main.innerHTML = `<div class="gate-screen"><h1 class="opener">This page is private</h1>
      <p class="reading">${esc(note || 'Sign in on the Insights page first, then come back here.')}</p>
      <a class="btn" href="/insights/">Go to Insights to sign in</a></div>`;
  }

  async function call(body) {
    const t = token.get();
    if (!t) { signedOut(); throw new Error('signed-out'); }
    const r = await fetch(`${SUPABASE_URL}/functions/v1/app-story-edit`, { method: 'POST', headers: { apikey: PUBLISHABLE_KEY, authorization: `Bearer ${t}`, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (r.status === 401) { token.clear(); signedOut('Your sign-in ended. Sign in again.'); throw new Error('signed-out'); }
    if (r.status === 403) { token.clear(); signedOut('This page is private.'); throw new Error('signed-out'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'It did not work. Try again.');
    return j;
  }

  const KINDS = { announced: 'Announced', preorder_open: 'Pre-order', out_today: 'Out today', price_drop: 'Price drop', sale: 'Sale', new_date: 'New date', slate: 'Slate', review: 'Review' };
  const row = (s, i) => `<li><span class="t"><span class="h">${esc(s.headline || '(no headline)')}</span><span class="m">${esc(s.day || '')} · ${esc(KINDS[s.kind] || s.kind || '')}${s.label ? ' · ' + esc(s.label) : ''}${s.edited ? ' · edited' : ''}</span></span><button class="btn quiet" data-i="${i}">Edit</button></li>`;
  function list(res, stories) {
    res.innerHTML = stories.map(row).join('');
    res.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => open(stories[Number(b.dataset.i)].id)));
  }

  // The page opens on the newest stories, an Edit button beside each (Nick, 19 Dec 2026); the box above narrows it to a title, a link or an id.
  function findScreen(note) {
    $main.innerHTML = `<h1 class="opener">Stories</h1>
      <form class="find" id="f"><input id="q" type="search" placeholder="Find by title, story link or id" autocomplete="off" aria-label="Find a story"><button class="btn" type="submit">Find</button></form>
      <p class="${note && note.err ? 'msg err' : 'msg'}" id="note">${esc(note && note.text)}</p><ul class="results" id="res"></ul>`;
    const q = document.getElementById('q'), res = document.getElementById('res'), nt = document.getElementById('note');
    const say = (text, err) => { nt.className = err ? 'msg err' : 'msg'; nt.textContent = text; };
    async function feed() {
      if (!(note && note.text)) say('Reading the newest stories.');
      try {
        const { stories = [] } = await call({ op: 'recent' });
        if (!(note && note.text)) say(stories.length ? '' : 'No live story yet.');
        list(res, stories);
      } catch (err) { if (err.message !== 'signed-out') say(err.message, true); }
    }
    document.getElementById('f').addEventListener('submit', async (e) => {
      e.preventDefault();
      note = null;
      if (!q.value.trim()) return feed();
      say('Looking.'); res.innerHTML = '';
      try {
        const { stories = [] } = await call({ op: 'find', q: q.value });
        say(stories.length ? '' : 'No story matches that.');
        list(res, stories);
      } catch (err) { if (err.message !== 'signed-out') say(err.message, true); }
    });
    feed();
  }

  async function open(id) {
    $main.innerHTML = '<p class="status">Opening.</p>';
    try { editScreen((await call({ op: 'get', id })).story); }
    catch (err) { if (err.message !== 'signed-out') findScreen({ err: true, text: err.message }); }
  }

  function editScreen(s, note) {
    const tags = TAGS.includes(s.tag) || !s.tag ? TAGS : TAGS.concat([s.tag]);
    $main.innerHTML = `<button class="back" id="back">← All stories</button>
      <div class="edit"><h1 class="opener">Edit story</h1>
      <p class="reading">${esc(s.kind || '')}${s.live === false ? ' · withdrawn or not live' : ''}${s.edited && s.edited.at ? ` · last edited ${esc(String(s.edited.at).slice(0, 16).replace('T', ' '))}` : ''}</p>
      <label for="headline">Headline</label><input id="headline" value="${esc(s.headline)}" maxlength="140">
      <label for="text">Text</label><textarea id="text">${esc(s.text)}</textarea>
      <label for="picture">Picture (a https address)</label><input id="picture" value="${esc(s.picture)}">${s.picture ? `<img class="pic" src="${esc(s.picture)}" alt="">` : ''}
      <label for="editions">Editions attached (ids, separated by commas)</label><input id="editions" value="${esc((s.editions || []).join(', '))}">
      <label for="tag">Tag</label><select id="tag"><option value=""${s.tag ? '' : ' selected'}>(no tag)</option>${tags.map((t) => `<option${t === s.tag ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>
      <div class="actions"><button class="btn" id="save">Update</button><button class="btn quiet" id="withdraw">Withdraw story</button><span id="note" class="${note && note.err ? 'msg err' : 'msg'}">${esc(note && note.text)}</span></div></div>`;
    const $ = (id) => document.getElementById(id), nt = $('note');
    $('back').addEventListener('click', () => findScreen());
    $('save').addEventListener('click', async () => {
      const fields = {};
      const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      const eds = $('editions').value.split(',').map((x) => x.trim()).filter(Boolean);
      if ($('headline').value.trim() !== (s.headline || '')) fields.headline = $('headline').value;
      if ($('text').value.trim() !== (s.text || '').trim()) fields.text = $('text').value;
      if ($('picture').value.trim() !== (s.picture || '')) fields.picture = $('picture').value;
      if (!same(eds, s.editions || [])) fields.editions = eds;
      if ($('tag').value !== (s.tag || '')) fields.tag = $('tag').value || null;
      if (!Object.keys(fields).length) { nt.className = 'msg'; nt.textContent = 'Nothing changed.'; return; }
      nt.className = 'msg'; nt.textContent = 'Saving.';
      try { editScreen((await call({ op: 'save', id: s.id, fields })).story, { text: 'Saved. It shows in the app now.' }); }
      catch (err) { if (err.message !== 'signed-out') { nt.className = 'msg err'; nt.textContent = err.message; } }
    });
    $('withdraw').addEventListener('click', async () => {
      if (!confirm('Withdraw this story? It leaves the app.')) return;
      try { editScreen((await call({ op: 'withdraw', id: s.id })).story, { text: 'Withdrawn.' }); }
      catch (err) { if (err.message !== 'signed-out') { nt.className = 'msg err'; nt.textContent = err.message; } }
    });
  }

  token.get() ? findScreen() : signedOut();
})();
