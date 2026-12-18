const q=s=>document.querySelector(s);
const say=s=>q('#status').textContent=s;
let path;
async function refresh() {
  const {saved=[],feed,sync=true}=await chrome.storage.local.get(['saved','feed','sync']);
  q('#total').textContent='公开示例 '+(feed?.length??2)+' 张　·　个人保存 '+saved.length+' 张';
  q('#clear').disabled=!saved.length;
  q('#sync').disabled=false;
  q('#sync').checked=sync;
}
function readPage() {
  if(location.origin!=='https://rateyourmusic.com'||!location.pathname.startsWith('/release/'))return null;
  const value=selector=>{
    const el=document.querySelector(selector);
    return (el?.getAttribute('content')||el?.textContent||'').trim();
  };
  const score=value('[itemprop="aggregateRating"] [itemprop="ratingValue"]')||value('.avg_rating');
  return {path:location.pathname,artist:value('.album_info .artist, [itemprop="byArtist"] .artist, .album_artist .artist, .album_artist'),
    album:value('.album_title, h1.album_title, [itemprop="album"] [itemprop="name"]'),
    score:parseFloat(score.replace(',','.'))};
}
q('#read').onclick=async()=>{
  try {
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(!tab?.url?.startsWith('https://rateyourmusic.com/release/'))return say('请先打开 rateyourmusic.com 的专辑详情页。');
    const [{result:r}]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:readPage});
    if(!r || !Number.isFinite(r.score) || r.score<0.5 || r.score>5)return say('未读到社区均分，请确认页面正常加载。');
    path=r.path;
    q('#artist').value=r.artist;q('#album').value=r.album;q('#score').value=r.score.toFixed(2);
    q('form').hidden=false;q('#read').hidden=true;q('#help').hidden=true;
    say('请核对名称和社区均分。相同艺人和专辑会更新原记录。');
  }catch{say('无法读取此页，请确认扩展可访问当前标签页。')}
};
q('form').onsubmit=async e=>{
  e.preventDefault();
  const row={artist:q('#artist').value.trim(),album:q('#album').value.trim(),score:q('#score').valueAsNumber,path,
    date:new Date().toISOString().slice(0,10)+' · 本机保存'};
  if(!validRecord(row))return say('请检查名称和评分。');
  const {saved=[]}=await chrome.storage.local.get('saved');
  const id=albumKey(row.artist,row.album);
  try {
    await chrome.storage.local.set({saved:[...saved.filter(r=>albumKey(r.artist,r.album)!==id),row]});
    await refresh();say('已保存，Spotify 页面会自动更新。');
  }catch{say('未能保存，请检查本机存储空间。')}
};
q('#sync').onchange=()=>chrome.storage.local.set({sync:q('#sync').checked});
q('#clear').onclick=async()=>{
  if(!confirm('清空本机保存的全部专辑评分？'))return;
  await chrome.storage.local.remove('saved');await refresh();say('已清空。');
};
refresh();
