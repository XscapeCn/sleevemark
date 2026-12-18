importScripts('keys.js');
let task;
async function update() {
  const {last=0,sync=true} = await chrome.storage.local.get(['last','sync']);
  if(!sync || Date.now()-last<86400000) return;
  const res=await fetch('https://sleevemark.xscape918.chatgpt.site/ratings.json',{
    credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(5000)
  });
  if(!res.ok) return;
  const rows=await res.json();
  if(Array.isArray(rows) && rows.length>0 && rows.length<=5000 && rows.every(validRecord) &&
     (await chrome.storage.local.get('sync')).sync!==false) {
    await chrome.storage.local.set({feed:rows,last:Date.now()});
  }
}
function refresh(){
  task ??= update().catch(()=>{}).finally(()=>{task=null});
}
chrome.runtime.onInstalled.addListener(refresh);
chrome.runtime.onStartup.addListener(refresh);
chrome.storage.onChanged.addListener(changes=>{if(changes.sync?.newValue)refresh()});
