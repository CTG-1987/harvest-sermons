/* Transcript viewer for the archive's extra pages. A "View transcript" box (details.tx[data-v]) loads transcripts/c/<video id>.json.gz when it is first opened
   and shows the machine-generated captions; tap a line to open the video at that moment (same viewer as the main page). */
(function(){
var S=document.currentScript||document.querySelector('script[data-base]'),B=S.getAttribute('data-base')||'transcripts/c/',X=S.getAttribute('data-ext')||'.json.gz',C={},ERR='';
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function mmss(s){var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+(m<10?'0':''):'')+m+':'+(x<10?'0':'')+x;}
function readVT(resp){return resp.arrayBuffer().then(function(buf){var u=new Uint8Array(buf);
  if(u.length>2&&u[0]===0x1f&&u[1]===0x8b){if(typeof DecompressionStream==='undefined'){ERR='nogz';throw new Error('nogz');}
    return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).json();}
  return JSON.parse(new TextDecoder().decode(u));});}
function fetchVT(v,cb){if(C[v]){cb(C[v]);return;}ERR='';
  fetch(B+v+X,{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return readVT(r);}).then(function(j){C[v]=j;cb(j);}).catch(function(){cb(null);});}
function render(body,text,tl,vid){
  var n=tl.length>>1;if(tl[1]>0)body.appendChild(document.createTextNode(text.slice(0,tl[1])));
  for(var i=0;i<n;i++){var sec=tl[2*i],a0=tl[2*i+1],z0=i+1<n?tl[2*i+3]:text.length,z1=z0;
    while(z1>a0&&text.charAt(z1-1)==='\n')z1--;
    var an=el('a','tl');an.href='https://www.youtube.com/watch?v='+vid+'&t='+sec+'s';an.target='_blank';an.rel='noopener';an.setAttribute('data-t',sec);an.title='Open the video at '+mmss(sec);
    if(a0===0||text.substr(a0-2,2)==='\n\n')an.appendChild(el('span','tsb',mmss(sec)));
    an.appendChild(document.createTextNode(text.slice(a0,z1)));body.appendChild(an);
    if(z1<z0)body.appendChild(document.createTextNode(text.slice(z1,z0)));}}
document.addEventListener('toggle',function(e){
  var d=e.target;if(!d||!d.classList||!d.classList.contains('tx')||!d.open||d.getAttribute('data-filled')||d.getAttribute('data-busy'))return;
  var vid=d.getAttribute('data-v'),body=d.querySelector('.txbody');if(!vid||!body)return;
  d.setAttribute('data-busy','1');body.textContent='Loading transcript\u2026';
  fetchVT(vid,function(v){
    if(!v){body.textContent=ERR==='nogz'?'This browser is too old to open the compressed transcript. Updating it should fix this.':'Transcript could not be loaded.';d.removeAttribute('data-busy');return;}
    d.setAttribute('data-filled','1');body.textContent='';
    if(!v.transcript){body.textContent='No transcript available for this video yet.';return;}
    var note=v.whole?'Machine-generated captions of the whole recording (the sermon\u2019s start and end were not detected). Wording may contain recognition errors.'
      :'Machine-generated captions, trimmed to the sermon ('+(v.start||'?')+'\u2013'+(v.end||'?')+' of the video). Wording may contain recognition errors.';
    if(v.tl&&v.tl.length>=2){render(body,v.transcript,v.tl,vid);note+=' Tap any line to open the video at that moment.';}
    else body.appendChild(document.createTextNode(v.transcript));
    d.appendChild(el('div','txnote',note));});
},true);
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.tl');if(a&&window.TXSEEK){e.preventDefault();window.TXSEEK(+a.getAttribute('data-t'));}});
})();
