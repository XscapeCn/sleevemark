function albumKey(artist, title) {
  function norm(value) {
    return value.normalize('NFKD').toLowerCase().replace(/&/g,'and').replace(/[^\p{L}\p{N}]/gu,'');
  }
  const a = norm(artist), t = norm(title);
  return a && t ? a + '/' + t : '';
}
function albumKeys(artist, title) {
  const base = title.replace(/\s*(?:[([]|[-–—]\s+)(?=[^()[\]]*(?:remaster|deluxe|expanded|anniversary|bonus track|special edition))[^()[\]]+[)\]]?$/i,'').trim();
  return [...new Set([albumKey(artist,title), albumKey(artist,base)].filter(Boolean))];
}
function validRecord(r) {
  return !!r && typeof r.artist==='string' && typeof r.album==='string' &&
    r.artist.length<=250 && r.album.length<=350 && !!albumKey(r.artist,r.album) &&
    typeof r.path==='string' && /^\/release\/[^\s?#\\]+$/.test(r.path) &&
    new URL(r.path,'https://rateyourmusic.com').pathname.startsWith('/release/') &&
    typeof r.date==='string' && r.date.length<=60 && Number.isFinite(r.score) && r.score>=0.5 && r.score<=5;
}
