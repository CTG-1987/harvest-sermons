/* Cross-network preacher links (flag link_preachers_cross_network). Adds "Also on <other network> (N sermons)" on a preacher's section of preachers.html. */
(function(){
var X={"scott-vanarendonk":[["Catalyst Sermons",298,"https://reformedsermonarchive.org/catalyst-sermons/preachers.html#scott-vanarendonk"]],"greg-tenbrink":[["Catalyst Sermons",19,"https://reformedsermonarchive.org/catalyst-sermons/preachers.html#greg-tenbrink"]],"doug-hoeve":[["Catalyst Sermons",3,"https://reformedsermonarchive.org/catalyst-sermons/preachers.html#doug-hoeve"]],"tim-vink":[["Catalyst Sermons",5,"https://reformedsermonarchive.org/catalyst-sermons/preachers.html#tim-vink"]],"john-nyitray":[["Catalyst Sermons",3,"https://reformedsermonarchive.org/catalyst-sermons/preachers.html#john-nyitray"]],"doug-baker":[["Catalyst Sermons",50,"https://reformedsermonarchive.org/catalyst-sermons/preachers.html#doug-baker"]],"greg-alderman":[["Catalyst Sermons",2,"https://reformedsermonarchive.org/catalyst-sermons/preachers.html#greg-alderman"],["Horizon Sermons",3,"https://reformedsermonarchive.org/horizon-sermons/preachers.html#greg-alderman"],["Pacific Northwest Sermons",2,"https://reformedsermonarchive.org/pacific-northwest-sermons/preachers.html#greg-alderman"],["Grow Sermons",3,"https://reformedsermonarchive.org/grow-sermons/preachers.html#greg-alderman"]],"branson-parler":[["Catalyst Sermons",53,"https://reformedsermonarchive.org/catalyst-sermons/preachers.html#branson-parler"]],"dan-ackerman":[["Catalyst Sermons",3,"https://reformedsermonarchive.org/catalyst-sermons/preachers.html#dan-ackerman"]],"paul-burmeister":[["Catalyst Sermons",57,"https://reformedsermonarchive.org/catalyst-sermons/preachers.html#paul-burmeister"]],"matthew-wohlford":[["Pacific Northwest Sermons",136,"https://reformedsermonarchive.org/pacific-northwest-sermons/preachers.html#matthew-wohlford"]],"tim-brown":[["Pacific Northwest Sermons",1,"https://reformedsermonarchive.org/pacific-northwest-sermons/preachers.html#tim-brown"],["Grow Sermons",1,"https://reformedsermonarchive.org/grow-sermons/preachers.html#tim-brown"]],"matt-wohlford":[["Pacific Northwest Sermons",55,"https://reformedsermonarchive.org/pacific-northwest-sermons/preachers.html#matt-wohlford"]],"ron-lugten":[["Upper Mississippi Valley Sermons",90,"https://reformedsermonarchive.org/upper-mississippi-valley-sermons/preachers.html#ron-lugten"]]};
if(!/preachers\.html$/.test(location.pathname))return;
function slugAt(){try{return decodeURIComponent((location.hash||'').replace(/^#/,''));}catch(e){return '';}}
function put(){var s=slugAt(),x=X[s],v=document.getElementById('view');if(!v)return;var old=v.querySelector('p.xnet');
  if(!x){if(old)old.parentNode.removeChild(old);return;}
  var h=v.querySelector('h2');if(!h||h.textContent.indexOf(' \u2014 ')<0)return;
  if(old){if(old.getAttribute('data-s')===s)return;old.parentNode.removeChild(old);}
  var p=document.createElement('p');p.className='kv xnet';p.setAttribute('data-s',s);
  var L=(typeof x[0]==='string')?[x]:x;for(var i=0;i<L.length;i++){var y=L[i];
  var a=document.createElement('a');a.href=y[2];a.textContent='Also on '+y[0]+' ('+y[1]+' sermon'+(y[1]===1?'':'s')+') \u2192';
  a.style.fontWeight='600';a.style.display='inline-block';a.style.padding='6px 12px 6px 0';p.appendChild(a);}
  h.parentNode.insertBefore(p,h.nextSibling);}
var pend=false;function later(){if(pend)return;pend=true;setTimeout(function(){pend=false;try{put();}catch(e){}},0);}
function start(){put();window.addEventListener('hashchange',later);
  var v=document.getElementById('view');if(v&&window.MutationObserver)new MutationObserver(later).observe(v,{childList:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
