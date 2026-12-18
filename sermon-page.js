/* Sermon page: tap-to-load YouTube player (youtube-nocookie), click-to-seek from the transcript, share button. */
(function(){
var b=document.getElementById('yt'),f=null;
function load(t){if(!b||f)return;var id=b.getAttribute('data-v');f=document.createElement('iframe');
  f.src='https://www.youtube-nocookie.com/embed/'+id+'?rel=0&playsinline=1&autoplay=1&enablejsapi=1'+(t?'&start='+t:'')+'&origin='+encodeURIComponent(location.origin);
  f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.title=b.getAttribute('data-t')||'Sermon video';b.textContent='';b.appendChild(f);}
if(b){var a=b.querySelector('a');if(a)a.addEventListener('click',function(e){e.preventDefault();load(0);});
  window.TXSEEK=function(s){if(f&&f.contentWindow){var w=f.contentWindow;w.postMessage(JSON.stringify({event:'command',func:'seekTo',args:[s,true]}),'*');w.postMessage(JSON.stringify({event:'command',func:'playVideo',args:[]}),'*');}else load(s);
    b.scrollIntoView({behavior:'smooth',block:'center'});};}
var s=document.getElementById('share');
if(s)s.addEventListener('click',function(){var u=s.getAttribute('data-u'),d={title:document.title,url:u};
  if(navigator.share){navigator.share(d).catch(function(){});}
  else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(function(){s.textContent='Link copied';setTimeout(function(){s.textContent='Share this sermon';},2000);});}
  else{window.prompt('Copy this link',u);}});
})();
/* Song and sermon times (flag enable_service_timestamps): buttons with data-seek play the video from that moment; ?t=<seconds>, #sermon or #song-N open the page there. */
(function(){
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-seek]');if(b&&window.TXSEEK){e.preventDefault();window.TXSEEK(+b.getAttribute('data-seek'));}});
var q=/[?&]t=(\d+)/.exec(location.search),h=location.hash,s=null,el=null;
if(q)s=+q[1];else if(h==='#sermon'||/^#song-\d+$/.test(h)){el=document.getElementById(h.slice(1));if(el&&el.hasAttribute('data-seek'))s=+el.getAttribute('data-seek');}
if(s!==null&&window.TXSEEK)window.TXSEEK(s);
})();

/* #transcript (the home page Transcript badge links here): open this page's transcript box (caption, audio or podcast) and load it. */
(function(){function openTx(){if(location.hash!=='#transcript')return;var d=document.querySelector('details.tx');if(!d)return;if(!d.open)d.open=true;if(!d.getAttribute('data-filled')&&!d.getAttribute('data-busy')&&!(d.querySelector('.txbody')||{textContent:''}).textContent.trim())d.dispatchEvent(new Event('toggle'));}
if(document.readyState==='complete')setTimeout(openTx,0);else window.addEventListener('load',function(){setTimeout(openTx,0);});window.addEventListener('hashchange',openTx);})();
