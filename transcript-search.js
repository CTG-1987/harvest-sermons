/* Transcript search (flag enable_page_transcript_search, Harvest only).
   1) On list pages (church, preacher, series, standards) it adds "Transcript matches" to the page search box: Pagefind is asked for the sermons listed on the page (filter vid = those video ids).
   2) On a sermon page it is a find-in-transcript bar: highlights, "n of N", next/previous, scroll to each match. Clicking a highlighted line still opens the video at that moment. */
(function(){
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function mmss(s){var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+(m<10?'0':''):'')+m+':'+(x<10?'0':'')+x;}
var PFP=null,PFM=null,PFERR=false;
function load(pf){
  if(PFP)return PFP;
  PFP=new Promise(function(res){
    try{var imp=new Function('u','return import(u)');
      imp(new URL(pf,document.baseURI).href).then(function(m){return m.options({excerptLength:30}).then(function(){return m.filters();}).then(function(){PFM=m;res(m);});}).catch(function(){PFERR=true;res(null);});
    }catch(e){PFERR=true;res(null);}});
  return PFP;}
function dec(s){if(!/[&<]/.test(s))return s;try{var t=document.createElement('textarea');t.innerHTML=s.replace(/</g,'&lt;');return t.value;}catch(e){return s;}}
function snippet(parent,ex){
  var parts=String(ex||'').split(/(<mark>|<\/mark>)/),on=false;
  parts.forEach(function(p){if(p==='<mark>'){on=true;return;}if(p==='</mark>'){on=false;return;}if(!p)return;var t=dec(p);parent.appendChild(on?el('mark',null,t):document.createTextNode(t));});}
window.PSTS={
  warm:function(pf){load(pf);},
  run:function(q,items,sec,head,note,pf,alive){
    var byV={},vids=[];items.forEach(function(it){if(it.v&&!byV[it.v]){byV[it.v]=it;vids.push(it.v);}});
    if(!vids.length){note.textContent='No transcripts here.';return;}
    load(pf).then(function(m){
      if(!alive())return;if(!m){note.textContent='Transcript search is unavailable right now.';return;}
      return m.search(q,{filters:{vid:{any:vids}}}).then(function(res){
        if(!alive())return;var rs=res.results||[],pos=0,seen={},groups=[],shown=0;
        var counts=(res.filters&&res.filters.vid)||{},nS=0;for(var v in counts)if(counts[v]>0&&byV[v])nS++;
        head.textContent=rs.length?('Transcript matches'+(nS?' \u2014 '+nS+' sermon'+(nS===1?'':'s'):'')):'No transcript matches';
        note.textContent=rs.length?'':'Nothing in the transcripts of these sermons.';
        var list=el('div');sec.appendChild(list);
        function more(){
          var want=10,batch=[];
          while(pos<rs.length&&batch.length<want*2){batch.push(rs[pos++]);}
          if(!batch.length)return Promise.resolve();
          return Promise.all(batch.map(function(r){return r.data();})).then(function(ds){
            if(!alive())return;
            ds.forEach(function(d){var m1=/\/v\/([^/]+)\//.exec(d.url||'')||[],vid=m1[1]||(d.meta&&d.meta.title)||'';if(!byV[vid])return;
              if(seen[vid]){seen[vid].extra++;return;}
              var it=byV[vid],href=it.sp?it.h+(it.h.indexOf('?')<0?'?':'&')+'q='+encodeURIComponent(q)+'#transcript':it.h,c=PSU.card(it,{href:href}),sn=el('div','pn');
              snippet(sn,d.excerpt);c.appendChild(sn);
              if(it.sp){var go=el('a',null,'Open at this match \u2192');go.href=href;go.style.cssText='display:inline-block;padding:10px 0;font-weight:600';c.appendChild(go);}
              seen[vid]={extra:0};list.appendChild(c);shown++;});
            var old=sec.querySelector('.pm');if(old)old.remove();
            if(pos<rs.length){var b=el('button','pm','Show more transcript matches');b.type='button';b.addEventListener('click',function(){b.disabled=true;more();});sec.appendChild(b);}
          });}
        return more();
      });
    }).catch(function(){if(alive())note.textContent='Transcript search is unavailable right now.';});
  }};
/* ---- find in one transcript (sermon pages) ---- */
var K=document.getElementById('tsq');
if(!K||K.getAttribute('data-kind')!=='sermon')return;
var det=document.querySelector('details.tx[data-v]'),body=det&&det.querySelector('.txbody');
if(!det||!body)return;
var css='.tsq{position:sticky;top:0;z-index:30;background:var(--bg,#fff);padding:8px 0 6px;margin:6px 0}'
+'.tsq .ti{display:flex;gap:8px}.tsq input{flex:1;min-width:0;font:inherit;font-size:16px;min-height:48px;padding:8px 12px;border:1px solid var(--line,#ccc);border-radius:10px;background:#fff;color:inherit;-webkit-appearance:none}'
+'.tsq button{font:inherit;font-weight:600;min-height:48px;min-width:56px;padding:0 12px;border:1px solid var(--accent,#8a5a2b);border-radius:10px;background:#fff;color:var(--accent,#8a5a2b);cursor:pointer}.tsq button:disabled{opacity:.4;cursor:default}'
+'.tsq .ts{font-size:.85rem;color:var(--muted,#666);margin:6px 0 0;min-height:1.3em}'
+'.txbody mark.tm{background:#ffe08a;color:inherit;border-radius:3px;padding:0}.txbody mark.tm.cur{background:#ff9f43;outline:2px solid #c2410c}';
var sty=el('style');sty.textContent=css;document.head.appendChild(sty);
K.hidden=false;K.className='tsq';K.setAttribute('role','search');
var inp=el('input'),prev=el('button',null,'\u2039 Prev'),next=el('button',null,'Next \u203a'),row=el('div','ti'),stat=el('div','ts');
inp.type='search';inp.placeholder='Find in this transcript';inp.setAttribute('aria-label','Find in this transcript');inp.setAttribute('enterkeyhint','search');inp.setAttribute('autocomplete','off');inp.setAttribute('autocapitalize','none');inp.setAttribute('spellcheck','false');
prev.type='button';next.type='button';prev.disabled=next.disabled=true;prev.setAttribute('aria-label','Previous match');next.setAttribute('aria-label','Next match');stat.setAttribute('role','status');stat.setAttribute('aria-live','polite');
row.appendChild(inp);row.appendChild(prev);row.appendChild(next);K.appendChild(row);K.appendChild(stat);
stat.textContent='Type a word or phrase to find it in the transcript.';
var groups=[],cur=-1,DEB=0,wasQ='';
function clearMarks(){document.querySelectorAll('mark.tm').forEach(function(m){var p=m.parentNode;if(!p)return;while(m.firstChild)p.insertBefore(m.firstChild,m);p.removeChild(m);p.normalize();});groups=[];cur=-1;}
function textNodes(){var w=document.createTreeWalker(body,NodeFilter.SHOW_TEXT,null),a=[],n;while((n=w.nextNode())){var p=n.parentNode;if(p&&p.closest&&p.closest('.tsb'))continue;a.push(n);}return a;}
function pat(w){var e=w.replace(/[.*+?^$|(){}\[\]\\]/g,'\\$&').replace(/['\u2019]/g,"['\u2019]?");return e;}
function stem(w){var b=w.toLowerCase().replace(/['\u2019]/g,'');if(b.length>=5){var s=b.replace(/(ing|ed|es|s|e|ly)$/,'');if(s.length>=4)return s;}return b;}
function build(words,anyw){var ps=words.map(function(w){return '\\b'+pat(stem(w))+'[a-z\u2019\']*';});
  return new RegExp(anyw?ps.join('|'):ps.join('[^a-z0-9]+'),'gi');}
function find(q){
  clearMarks();var words=q.split(/[^A-Za-z0-9'\u2019]+/).filter(Boolean);
  if(!words.length){stat.textContent='Type a word or phrase to find it in the transcript.';prev.disabled=next.disabled=true;return;}
  var nodes=textNodes(),full='',segs=[];nodes.forEach(function(n){segs.push({n:n,s:full.length});full+=n.nodeValue;});
  var note='',ms=[],re=build(words,false),m;
  function collect(){ms=[];var r;while((r=re.exec(full))&&ms.length<3000){if(!r[0].length){re.lastIndex++;continue;}ms.push([r.index,r.index+r[0].length]);}}
  collect();
  if(!ms.length&&words.length>1){re=build(words.filter(function(w){return w.length>2;}).length?words.filter(function(w){return w.length>2;}):words,true);collect();if(ms.length)note=' (no exact phrase; showing the individual words)';}
  if(!ms.length){stat.textContent='No matches for \u201c'+q+'\u201d in this transcript.';prev.disabled=next.disabled=true;return;}
  var ops=new Map();
  ms.forEach(function(mm,idx){segs.forEach(function(sg){var a=Math.max(mm[0],sg.s),b=Math.min(mm[1],sg.s+sg.n.nodeValue.length);if(b>a){if(!ops.has(sg.n))ops.set(sg.n,[]);ops.get(sg.n).push([a-sg.s,b-sg.s,idx]);}});});
  var gr=[];
  ops.forEach(function(list,node){list.sort(function(x,y){return y[0]-x[0];});
    list.forEach(function(o){var mid=node.splitText(o[0]);mid.splitText(o[1]-o[0]);var mk=el('mark','tm');mid.parentNode.insertBefore(mk,mid);mk.appendChild(mid);(gr[o[2]]=gr[o[2]]||[]).push(mk);});});
  groups=gr.filter(Boolean);groups.forEach(function(g){g.sort(function(a,b){return a.compareDocumentPosition(b)&4?-1:1;});});
  groups.sort(function(a,b){return a[0].compareDocumentPosition(b[0])&4?-1:1;});
  prev.disabled=next.disabled=groups.length<2;show(0,false,note);
}
function show(i,page,note){
  if(!groups.length)return;cur=(i+groups.length)%groups.length;
  document.querySelectorAll('mark.tm.cur').forEach(function(m){m.classList.remove('cur');});
  groups[cur].forEach(function(m){m.classList.add('cur');});
  var m0=groups[cur][0],a=m0.closest&&m0.closest('a.tl'),t=a?+a.getAttribute('data-t'):null;
  stat.textContent=(cur+1)+' of '+groups.length+(t!=null&&!isNaN(t)?' \u00b7 at '+mmss(t):'')+(note||'')+' \u00b7 tap a line to play from there';
  var br=body.getBoundingClientRect(),mr=m0.getBoundingClientRect();body.scrollTop+=mr.top-br.top-body.clientHeight/2;
  var r2=m0.getBoundingClientRect();if(r2.top<90||r2.bottom>window.innerHeight-20)m0.scrollIntoView({block:'center'});
}
function ensure(cb){
  if(det.getAttribute('data-filled')){cb(true);return;}
  stat.textContent='Loading the transcript\u2026';det.open=true;var n=0,iv=setInterval(function(){n++;
    if(det.getAttribute('data-filled')){clearInterval(iv);cb(true);}
    else if(n>160||(det.querySelector('.txbody')&&/could not be loaded|No transcript available|too old/.test(body.textContent)&&!det.getAttribute('data-busy'))){clearInterval(iv);stat.textContent='The transcript could not be loaded, so it can\u2019t be searched right now.';cb(false);}},150);}
function go(page){var q=inp.value.trim();wasQ=q;if(q.length<2){clearMarks();prev.disabled=next.disabled=true;stat.textContent=q?'Keep typing\u2026':'Type a word or phrase to find it in the transcript.';return;}
  ensure(function(ok){if(!ok||inp.value.trim()!==q)return;find(q);if(page&&groups.length){K.scrollIntoView({block:'start'});}});}
inp.addEventListener('input',function(){clearTimeout(DEB);DEB=setTimeout(function(){go(false);},220);});
inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();if(groups.length&&inp.value.trim()===wasQ)show(cur+(e.shiftKey?-1:1),true);else{clearTimeout(DEB);go(true);}}});
next.addEventListener('click',function(){show(cur+1,true);});prev.addEventListener('click',function(){show(cur-1,true);});
try{var q0=new URLSearchParams(location.search).get('q');if(q0){inp.value=q0;go(true);}}catch(e){}
})();
