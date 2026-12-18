/* Page search box (flag enable_page_search): one box that searches the sermons listed on this page by title, scripture passage and song title.
   Runs in the browser from data already on the page; nothing is sent anywhere. */
(function(){
var S=document.currentScript,PF=S.getAttribute('data-pf')||'',XU=S.getAttribute('data-x')||'',XL=S.getAttribute('data-xl')||'',META=S.getAttribute('data-meta')!=='0',box=document.getElementById('psq');
if(!box)return;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function norm(s){s=String(s==null?'':s).toLowerCase();try{s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(e){}return s.replace(/[\u2018\u2019']/g,'');}
function wl(s){return norm(s).split(/[^a-z0-9]+/).filter(Boolean);}
function wmatch(tw,qw){for(var i=0;i<qw.length;i++){var ok=false;for(var j=0;j<tw.length;j++)if(tw[j].indexOf(qw[i])===0){ok=true;break;}if(!ok)return false;}return qw.length>0;}
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function dnice(n,ap){var s=String(n);if(s.length!==8)return '';return(ap?'\u2248 ':'')+MON[+s.slice(4,6)-1]+' '+(+s.slice(6))+', '+s.slice(0,4);}
/* ---- Bible books: loose matching of book names, abbreviations and chapter/verse ranges ---- */
var BK=[[0,'Genesis','gen ge gn'],[0,'Exodus','exod exo ex'],[0,'Leviticus','lev le lv'],[0,'Numbers','num nu nm nb'],[0,'Deuteronomy','deut deu dt'],[0,'Joshua','josh jos'],[0,'Judges','judg jdg jg'],[0,'Ruth','rth ru'],
[1,'Samuel','sam sa sm'],[2,'Samuel','sam sa sm'],[1,'Kings','kgs ki kg'],[2,'Kings','kgs ki kg'],[1,'Chronicles','chron chr ch'],[2,'Chronicles','chron chr ch'],[0,'Ezra','ezr'],[0,'Nehemiah','neh ne'],[0,'Esther','esth est'],[0,'Job','jb'],
[0,'Psalms','psalm ps psa pss pslm'],[0,'Proverbs','prov pro prv pr'],[0,'Ecclesiastes','eccles eccl ecc'],[0,'Song of Solomon','songofsolomon sos'],[0,'Isaiah','isa is'],[0,'Jeremiah','jer je jr'],[0,'Lamentations','lam la'],[0,'Ezekiel','ezek eze ezk'],
[0,'Daniel','dan da dn'],[0,'Hosea','hos ho'],[0,'Joel','jl'],[0,'Amos','am'],[0,'Obadiah','obad ob'],[0,'Jonah','jon jnh'],[0,'Micah','mic mc'],[0,'Nahum','nah na'],[0,'Habakkuk','hab hb'],[0,'Zephaniah','zeph zep zp'],[0,'Haggai','hag hg'],
[0,'Zechariah','zech zec zc'],[0,'Malachi','mal ml'],[0,'Matthew','matt mat mt'],[0,'Mark','mrk mar mk'],[0,'Luke','luk lk'],[0,'John','jhn jn'],[0,'Acts','act ac'],[0,'Romans','rom ro rm'],[1,'Corinthians','cor co'],[2,'Corinthians','cor co'],
[0,'Galatians','gal ga'],[0,'Ephesians','eph ephes'],[0,'Philippians','phil php pp'],[0,'Colossians','col'],[1,'Thessalonians','thess thes th'],[2,'Thessalonians','thess thes th'],[1,'Timothy','tim ti'],[2,'Timothy','tim ti'],[0,'Titus','tit'],
[0,'Philemon','phlm phm'],[0,'Hebrews','heb'],[0,'James','jas jm'],[1,'Peter','pet pe pt'],[2,'Peter','pet pe pt'],[1,'John','jhn jn'],[2,'John','jhn jn'],[3,'John','jhn jn'],[0,'Jude','jud'],[0,'Revelation','rev revelations re']];
var KEYS={},NAMES=[];
BK.forEach(function(b,i){var pre=b[0]?b[0]+' ':'',nm=b[1].toLowerCase().replace(/ /g,'');NAMES[i]=(b[0]?b[0]+' ':'')+b[1];KEYS[pre+nm]=i;b[2].split(' ').forEach(function(a){if(!(pre+a in KEYS))KEYS[pre+a]=i;});});
var NUMW={'1':1,'i':1,'1st':1,'first':1,'2':2,'ii':2,'2nd':2,'second':2,'3':3,'iii':3,'3rd':3,'third':3};
function spec(sp){var out=[],t=sp.match(/\d+|[:\-,;]/g)||[],i=0,sep='',lastV=false;
  while(i<t.length){var x=t[i];if(!/^\d/.test(x)){if(x===','||x===';')sep=x;if(x===';')lastV=false;i++;continue;}
    var n=+x;i++;
    if(t[i]===':'&&/^\d/.test(t[i+1]||'')){var c=n,v=+t[i+1],c2=c,v2=v;i+=2;
      if(t[i]==='-'&&/^\d/.test(t[i+1]||'')){var m=+t[i+1];i+=2;if(t[i]===':'&&/^\d/.test(t[i+1]||'')){c2=m;v2=+t[i+1];i+=2;}else v2=m;}
      out.push([c,v,c2,v2]);lastV=true;}
    else if(lastV&&sep===','&&out.length){var cc=out[out.length-1][2],v3=n,v4=n;if(t[i]==='-'&&/^\d/.test(t[i+1]||'')){v4=+t[i+1];i+=2;}out.push([cc,v3,cc,v4]);}
    else{var d=n;if(t[i]==='-'&&/^\d/.test(t[i+1]||'')){d=+t[i+1];i+=2;}out.push([n,0,d,0]);lastV=false;}
    sep='';}
  return out;}
function refsOf(str,isQ){
  var s=norm(str).replace(/[\u2013\u2014\u2212]/g,'-').replace(/song\s+of\s+(solomon|songs)/g,'songofsolomon'),re=/(^|[^a-z0-9])(?:([123]|iii|ii|i|1st|2nd|3rd|first|second|third)\s*\.?\s*)?([a-z]{2,})\.?/g,m,hits=[];
  while((m=re.exec(s))){
    var num=m[2]?NUMW[m[2]]:0,nm=m[3],end=re.lastIndex,start=m.index+m[1].length,bs=null;
    if(num&&KEYS[num+' '+nm]!=null)bs=[KEYS[num+' '+nm]];
    else{num=0;if(KEYS[nm]!=null&&BK[KEYS[nm]][0]===0)bs=[KEYS[nm]];else if(m[2]&&KEYS[nm]!=null){}
      if(!bs&&m[2]&&KEYS[NUMW[m[2]]+' '+nm]!=null)bs=[KEYS[NUMW[m[2]]+' '+nm]];}
    if(!bs&&isQ&&nm.length>=3){var pre=m[2]?NUMW[m[2]]:0,c=[];BK.forEach(function(b,i){if(b[0]===pre&&b[1].toLowerCase().replace(/ /g,'').indexOf(nm)===0)c.push(i);});if(c.length)bs=c;}
    if(!bs)continue;
    if(nm.length<=2&&!/^\s*\d/.test(s.slice(end)))continue;
    hits.push({b:bs,s:end,st:m[2]&&NUMW[m[2]]&&bs.length?start:start});}
  var out=[];
  for(var k=0;k<hits.length;k++){var to=k+1<hits.length?hits[k+1].st:s.length,sp=spec(s.slice(hits[k].s,to));out.push({b:hits[k].b,sp:sp.length?sp:[[0,0,0,0]]});}
  return out;}
function refMatch(q,r){
  for(var a=0;a<q.length;a++)for(var b=0;b<r.length;b++){
    var ok=false;for(var i=0;i<q[a].b.length&&!ok;i++)if(r[b].b.indexOf(q[a].b[i])>=0)ok=true;if(!ok)continue;
    for(var x=0;x<q[a].sp.length;x++)for(var y=0;y<r[b].sp.length;y++){
      var qs=q[a].sp[x],rs=r[b].sp[y];
      if(!qs[0]||!rs[0])return true;
      if(qs[2]<rs[0]||rs[2]<qs[0])continue;
      if(qs[1]&&rs[1]&&qs[0]===qs[2]&&rs[0]===rs[2]&&(qs[3]<rs[1]||rs[3]<qs[1]))continue;
      return true;}}
  return false;}
/* ---- matching and results ---- */
var CSS='.psq{margin:14px 0;padding:12px;border:1px solid var(--line,#ddd);border-radius:12px;background:var(--card,#fff)}'
+'.psq .pl{display:block;font-weight:700;margin:0 0 6px}'
+'.psq .pi{display:flex;gap:8px}'
+'.psq input{flex:1;min-width:0;font:inherit;font-size:16px;min-height:48px;padding:8px 12px;border:1px solid var(--line,#ccc);border-radius:10px;background:#fff;color:inherit;-webkit-appearance:none}'
+'.psq button{font:inherit;font-weight:600;min-height:48px;min-width:48px;padding:0 14px;border:1px solid var(--accent,#8a5a2b);border-radius:10px;background:#fff;color:var(--accent,#8a5a2b);cursor:pointer}'
+'.psq .pst{font-size:.85rem;color:var(--muted,#666);margin:8px 0 0}'
+'.psq h3{font-size:1rem;margin:14px 0 6px}'
+'.psq .rc{margin:8px 0}'
+'.psq mark{background:#ffe08a;color:inherit;border-radius:3px;padding:0 1px}'
+'.psq .pw{font-size:.85rem;margin:3px 0;color:var(--ink,#222)}.psq .pw b{color:var(--accent,#8a5a2b)}'
+'.psq .pn{font-size:.9rem;margin:3px 0;color:var(--ink,#222);overflow-wrap:anywhere}'
+'.psq .pm{display:block;width:100%;margin-top:8px}';
var st=el('style');st.textContent=CSS;document.head.appendChild(st);
box.className='psq';box.setAttribute('role','search');
var lab=el('label','pl','Search'),row=el('div','pi'),inp=el('input'),clr=el('button',null,'Clear'),stat=el('div','pst'),out=el('div'),secM=el('div'),secT=el('div');
inp.type='search';inp.id='psqin';inp.setAttribute('enterkeyhint','search');inp.setAttribute('autocomplete','off');inp.setAttribute('autocapitalize','none');inp.setAttribute('spellcheck','false');
lab.setAttribute('for','psqin');clr.type='button';clr.hidden=true;stat.setAttribute('role','status');stat.setAttribute('aria-live','polite');
row.appendChild(inp);row.appendChild(clr);box.appendChild(lab);box.appendChild(row);box.appendChild(stat);out.appendChild(secM);out.appendChild(secT);box.appendChild(out);
var ctx=null,anyV=false,shownM=10,lastQ='',tok=0,DEB=0,XP=null;
function context(){var c=window.PSV?window.PSV():null;if(!c||!c.items||!c.items.length)return null;return c;}
function refresh(){
  var c=context();ctx=c;if(!c){box.hidden=true;return;}
  anyV=!!(XU&&c.items.some(function(i){return i.v;}));
  box.hidden=false;lab.textContent='Search '+(c.label||'these sermons');
  inp.placeholder=(META?'Title, scripture, song'+(anyV?' or '+XL:''):XL.charAt(0).toUpperCase()+XL.slice(1));
  if(!inp.value)stat.textContent=c.items.length+' sermon'+(c.items.length===1?'':'s')+' here'+(anyV?'; '+c.items.filter(function(i){return i.v;}).length+' with a '+XL:'')+'. Try a title, "John 3", "Romans" or a song name.';
}
window.PSR=function(){refresh();if(inp.value.trim())run();};
window.PSROWS=function(rows,o){o=o||{};var sg=window.SG||{},tx=o.tx||null;return rows.map(function(r){var slug=r[8]||'',sp=!!(window.SPON&&slug),vm=/[?&]v=([A-Za-z0-9_-]{11})/.exec(r[3]||''),v=(vm&&tx&&tx[vm[1]])?vm[1]:'';
  return{d:r[0],ap:r[7],t:r[2]||'(untitled)',c:o.church===false?'':((window.CH&&window.CH[r[1]])||''),p:r[4]||'',s:r[5]||'',so:sg[slug]||[],h:sp?(o.base||'')+'s/'+slug+'.html':(r[3]||''),sp:sp,v:v};});};
window.PSU={el:el,dnice:dnice,card:card,mark:markText};
function esc(s){return s.replace(/[.*+?^$|(){}\[\]\\]/g,'\\$&');}
function markText(parent,text,words){
  if(!words||!words.length){parent.appendChild(document.createTextNode(text));return;}
  var re=new RegExp('(^|[^A-Za-z0-9])('+words.map(esc).join('|')+')','gi'),pos=0,m;
  while((m=re.exec(text))){var a=m.index+m[1].length;if(a>pos)parent.appendChild(document.createTextNode(text.slice(pos,a)));parent.appendChild(el('mark',null,m[2]));pos=a+m[2].length;if(!m[2].length)re.lastIndex++;}
  if(pos<text.length)parent.appendChild(document.createTextNode(text.slice(pos)));}
function card(it,o){
  o=o||{};var c=el('div','rc'),top=el('div','rtop');top.appendChild(el('span','rd',it.dt||dnice(it.d,it.ap)));if(it.c)top.appendChild(el('span','rch',it.c));if(it.sub)top.appendChild(el('span','rch',it.sub));c.appendChild(top);
  var t=el('div','rt'),a=el('a');a.href=o.href||it.h||'#';if(!it.sp&&!o.href){a.target='_blank';a.rel='noopener';}markText(a,it.t,o.words);t.appendChild(a);c.appendChild(t);
  if(it.p)c.appendChild(el('div','rm','Pastor: '+it.p));return c;}
function run(){
  var q=inp.value.trim();clr.hidden=!q;lastQ=q;tok++;shownM=10;
  if(!ctx)refresh();if(!ctx)return;
  if(q.length<2){secM.textContent='';secT.textContent='';stat.textContent=q?'Keep typing\u2026':'';if(!q)refresh();return;}
  var words=wl(q),refs=refsOf(q,true),hits=[];
  if(META)ctx.items.forEach(function(it,ix){
    var m={};if(words.length&&wmatch(it._tw||(it._tw=wl(it.t)),words))m.t=1;
    if(refs.length&&it.s){if(!it._r)it._r=refsOf(it.s,false);if(refMatch(refs,it._r))m.s=1;}
    if(it.so&&it.so.length&&words.length){var ss=[];it.so.forEach(function(so){if(wmatch(wl(so),words))ss.push(so);});if(ss.length)m.so=ss;}
    if(m.t||m.s||m.so)hits.push({it:it,m:m,sc:(m.t?4:0)+(m.s?2:0)+(m.so?1:0),ix:ix});});
  hits.sort(function(a,b){return b.sc-a.sc||a.ix-b.ix;});
  if(META)drawM(hits,words);else secM.textContent='';
  stat.textContent='';
  if(anyV&&XU)extras(q);else secT.textContent='';
}
function drawM(hits,words){
  secM.textContent='';var h=el('h3',null,hits.length?(hits.length+' sermon'+(hits.length===1?'':'s')+' matching by title, scripture or song'):'No sermon matches by title, scripture or song');secM.appendChild(h);
  var n=Math.min(hits.length,shownM);
  for(var i=0;i<n;i++){var x=hits[i],c=card(x.it,{words:words});
    if(x.m.s)c.appendChild(markLine('Scripture: ',x.it.s));
    if(x.m.so)x.m.so.slice(0,2).forEach(function(so){c.appendChild(markLine('Song: ',so,words));});
    secM.appendChild(c);}
  if(hits.length>n){var b=el('button','pm','Show more ('+(hits.length-n)+' left)');b.type='button';b.addEventListener('click',function(){shownM+=20;drawM(hits,words);});secM.appendChild(b);}
}
function markLine(lbl,text,words){var d=el('div','pw');d.appendChild(el('b',null,lbl));if(words)markText(d,text,words);else d.appendChild(document.createTextNode(text));return d;}
function loadX(){if(XP)return XP;XP=new Promise(function(res){if(window.PSTS){res(window.PSTS);return;}var s=document.createElement('script');s.src=XU;s.onload=function(){res(window.PSTS||null);};s.onerror=function(){res(null);};document.head.appendChild(s);});return XP;}
function extras(q){
  var my=tok;secT.textContent='';var h=el('h3',null,XL.charAt(0).toUpperCase()+XL.slice(1)+' matches'),p=el('div','pst','Searching '+XL+'s\u2026');secT.appendChild(h);secT.appendChild(p);
  loadX().then(function(x){if(my!==tok)return;if(!x){p.textContent=XL.charAt(0).toUpperCase()+XL.slice(1)+' search is unavailable right now.';return;}
    x.run(q,ctx.items.filter(function(i){return i.v;}),secT,h,p,PF,function(){return my===tok;});});
}
function go(){clearTimeout(DEB);DEB=setTimeout(run,anyV?220:90);}
inp.addEventListener('input',go);
inp.addEventListener('focus',function(){if(anyV&&XU)loadX().then(function(x){if(x&&x.warm)x.warm(PF);});});
inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();clearTimeout(DEB);run();}});
clr.addEventListener('click',function(){inp.value='';clr.hidden=true;tok++;secM.textContent='';secT.textContent='';refresh();inp.focus();});
refresh();
})();
