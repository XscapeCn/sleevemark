(() => {
  const artistLink = 'a[href*="/artist/"]';
  const cardSelector = '[data-testid="card-mwp"], [data-encore-id="card"], [data-testid="card"], [data-testid="album-card"]';
  const text = el => el?.textContent.trim() || '';


  const index = new Map();
  let generation=0;
  async function reload() {
    const current=++generation;
    const {feed,saved=[]}=await chrome.storage.local.get(['feed','saved']);
    const rows=feed || [
 {"artist":"Kylie Minogue","album":"Fever","score":3.73,"path":"/release/album/kylie/fever/","date":"2023 · CloudLun"},
 {"artist":"Kraftwerk","album":"The Mix","score":3.47,"path":"/release/album/kraftwerk/the-mix/","date":"Namu · 日期未知"}
];
    if(current!==generation)return;
    index.clear();
    for(const row of [...rows,...saved]) {
      if(validRecord(row)) index.set(albumKey(row.artist,row.album),row);
    }
    schedule();
  }
  function rymLookup(artist,album) {
    for(const key of albumKeys(artist,album)) {
      const row=index.get(key);
      if(row)return {score:row.score.toFixed(2),url:'https://rateyourmusic.com'+row.path,
        note:row.artist+' · '+row.album+' — RYM 历史均分 '+row.score.toFixed(2)+' / 5（'+row.date+'）'};
    }
    const query=new URLSearchParams({searchterm:artist+' '+album,searchtype:'l'});
    return {url:'https://rateyourmusic.com/search?'+query,note:'未收录，点击搜索 RYM · '+artist+' / '+album};
  }
  function attach(active, parent, artist, title, mode) {
    if (!parent || !artist || !title) return;
    const result = rymLookup(artist, title);
    if (mode === 'card' && !result.score) return;
    let badge = parent.querySelector(':scope > a[data-rym-local]');
    if (!badge) {
      badge = document.createElement('a');
      badge.dataset.rymLocal = mode;
      badge.target = '_blank';
      badge.rel = 'noopener noreferrer';
      for (const type of ['click', 'auxclick', 'pointerdown', 'keydown']) {
        badge.addEventListener(type, event => event.stopPropagation());
      }
      if (mode === 'card' && getComputedStyle(parent).position === 'static') {
        parent.classList.add('rym-local-parent');
      }
      parent.append(badge);
    }
    active.add(badge);
    if (badge.title === result.note) return;
    const label = document.createElement('small');
    label.textContent = result.score ? 'RYM' : '搜索 RYM';
    badge.replaceChildren(label, result.score || '');
    badge.href = result.url;
    badge.title = result.note;
    badge.setAttribute('aria-label', result.note);
  }

  function render() {

    const active = new Set();
    const root = document.querySelector('main, [role="main"]') || document.body;
    const heading = root.querySelector('[data-testid="entityTitle"] h1, h1');
    const albumPage = /\/album\/[^/]+\/?$/.test(location.pathname);
    const artistPage = /\/artist\//.test(location.pathname);
    let albumArtist = '';
    if (albumPage && heading) {
      let header = heading.parentElement;
      for (let i = 0; i < 5 && header && header !== root; i++, header = header.parentElement) {
        const link = header.querySelector(artistLink);
        if (!text(link)) continue;
        albumArtist = text(link);
        const actions = root.querySelector('[data-testid="action-bar-row"]');
        const host = actions?.querySelector('[data-testid="play-button"]')?.parentElement;
        const target = host && host.children.length > 1 ? host : link.parentElement;
        attach(active, target, albumArtist, text(heading), 'album');
        break;
      }
    }
    for (const card of root.querySelectorAll(cardSelector)) {
      const album = card.querySelector('a[href*="/album/"]:not([data-rym-local])');
      if (!album || card.closest('a') || album.closest(cardSelector) !== card) continue;
      const title = text(card.querySelector('[data-testid="card-title"], [data-encore-id="cardTitle"]'))
        || text(album.querySelector('span[dir]')) || text(album) || album.getAttribute('aria-label');
      let artist = text(card.querySelector(artistLink));
      if (!artist && card.closest('[data-testid="more-albums-by-artist"]')) artist = albumArtist;
      if (!artist && artistPage) {
        const sub = text(card.querySelector('[data-testid="card-subtitle"], [data-encore-id="cardSubtitle"]'));
        if (!sub || /^(?:\d{4}|Album|EP|Single|Compilation|专辑|单曲)(?:\s*[•·]\s*(?:\d{4}|Album|EP|Single|Compilation|专辑|单曲))*$/i.test(sub)) {
          artist = text(heading);
        }
      }
      attach(active, card, artist, title, 'card');
    }
    for (const badge of document.querySelectorAll('a[data-rym-local]')) {
      if (active.has(badge)) continue;
      badge.parentElement.classList.remove('rym-local-parent');
      badge.remove();
    }

  }

  // Collapse Spotify's bursts of DOM updates into a single pass.
  let timer;
  function schedule() {
    if (timer) return;
    timer = setTimeout(() => { timer = null; render(); }, 140);
  }
  new MutationObserver(records => {
    if (records.some(r => !r.target.parentElement?.closest('a[data-rym-local]') &&
        !r.target.closest?.('a[data-rym-local], footer, [data-testid="now-playing-bar"]'))) schedule();
  }).observe(document.body, {childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ['href']});
  window.navigation?.addEventListener('navigatesuccess', schedule);

  chrome.storage.onChanged.addListener(changes=>{if(changes.feed||changes.saved)reload()});
  reload();
})();
