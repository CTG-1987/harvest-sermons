/* Podcast transcript viewer (Harvest only). A "View transcript" box (details.ptx[data-p]) on a sermon page loads
   transcripts/p/<slug>.json.gz when it is first opened and shows the computer transcript made from the church's podcast audio.
   Lines are plain text with their time in the recording (no link: the recording is on the church's podcast site). */
(function(){
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function mmss(s){var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+(m<10?'0':''):'')+m+':'+(x<10?'0':'')+x;}
function readT(resp){return resp.arrayBuffer().then(function(buf){var u=new Uint8Array(buf);
  if(u.length>2&&u[0]===0x1f&&u[1]===0x8b){if(typeof DecompressionStream==='undefined')throw new Error('nogz');
    return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).json();}
  return JSON.parse(new TextDecoder().decode(u));});}
function render(body,text,tl){
  var n=tl.length>>1;if(tl[1]>0)body.appendChild(document.createTextNode(text.slice(0,tl[1])));
  for(var i=0;i<n;i++){var sec=tl[2*i],a0=tl[2*i+1],z0=i+1<n?tl[2*i+3]:text.length,z1=z0;
    while(z1>a0&&text.charAt(z1-1)==='\n')z1--;
    var an=el('span','ptl');
    if(a0===0||text.substr(a0-2,2)==='\n\n')an.appendChild(el('span','tsb',mmss(sec)));
    an.appendChild(document.createTextNode(text.slice(a0,z1)));body.appendChild(an);
    if(z1<z0)body.appendChild(document.createTextNode(text.slice(z1,z0)));}}
document.addEventListener('toggle',function(e){
  var d=e.target;if(!d||!d.classList||!d.classList.contains('ptx')||!d.open||d.getAttribute('data-filled')||d.getAttribute('data-busy'))return;
  var p=d.getAttribute('data-p'),body=d.querySelector('.txbody');if(!p||!body)return;
  d.setAttribute('data-busy','1');body.textContent='Loading transcript\u2026';
  fetch('../transcripts/p/'+p+'.json.gz',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return readT(r);}).then(function(v){
    d.setAttribute('data-filled','1');body.textContent='';
    if(!v||!v.transcript){body.textContent='No transcript available yet.';return;}
    if(v.tl&&v.tl.length>=2)render(body,v.transcript,v.tl);else body.appendChild(document.createTextNode(v.transcript));
    var note=(v.note||"Transcribed from the church's podcast audio by computer")+'. '+(v.whole?'The whole recording is shown (the end of the sermon was not detected).':'Shown from the start of the recording to the end of the sermon ('+(v.end||'?')+').')+' Wording may contain recognition errors.';
    d.appendChild(el('div','txnote',note));
  }).catch(function(){body.textContent='Transcript could not be loaded.';d.removeAttribute('data-busy');});
},true);
})();
