const q=s=>document.querySelector(s);
const samples=[
 ['Fever','Kylie Minogue','3.73','#233dbc','#b1e2fa','2023','kylie/fever'],
 ['The Mix','Kraftwerk','3.47','#ce4220','#ffe4b5','日期未知','kraftwerk/the-mix']
];
let i=0;
function showCover(){
 const [title,artist,score,tone,ink,date,path]=samples[i];
 q('#title').textContent=title;
 q('#artist').textContent=artist;
 q('strong').textContent=score;
 q('#date').textContent=date;
 q('.badge').href='https://rateyourmusic.com/release/album/'+path+'/';
 q('#art').style.setProperty('--tone',tone);
 q('#art').style.setProperty('--ink',ink);
 q('.pattern').replaceChildren();
 for(let j=0;j<36;j++){
  const ring=document.createElement('div');
  ring.style.transform=i?'translate(20%,'+(j*4-104)+'%) rotate(-25deg)':'translate(17%,-36%) rotate('+j*4+'deg)';
  q('.pattern').append(ring);
 }
}
q('.controls button').onclick=()=>{i=1-i;showCover()};
showCover();
