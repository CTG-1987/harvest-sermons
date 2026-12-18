/* Scripture links: tap a Bible reference to pick NIV or ESV (opens BibleGateway in a new tab). No Bible text is stored here. */
(function(){
if(window.SL)return;
var T="Genesis|gen ge gn;Exodus|exod exo ex exd;Leviticus|lev le lv;Numbers|num nu nm nb;Deuteronomy|deut dt de deu;Joshua|josh jos jsh;Judges|judg jdg jg jdgs;Ruth|ru rth;1 Samuel|1sam 1sa 1sm 1s;2 Samuel|2sam 2sa 2sm 2s;1 Kings|1kgs 1ki 1kin 1k;2 Kings|2kgs 2ki 2kin 2k;1 Chronicles|1chron 1chr 1ch;2 Chronicles|2chron 2chr 2ch;Ezra|ezr;Nehemiah|neh ne;Esther|esth est es;Job|jb;Psalms|ps psa psalm pslm psm pss pslms;Proverbs|prov pro pr prv;Ecclesiastes|eccl eccles ecc ec qoh;Song of Solomon|song sos ss songofsongs songs canticles cant sg;Isaiah|isa is;Jeremiah|jer je jr;Lamentations|lam la;Ezekiel|ezek eze ezk;Daniel|dan da dn;Hosea|hos ho;Joel|jl;Amos|am;Obadiah|obad ob;Jonah|jon jnh;Micah|mic mc;Nahum|nah na;Habakkuk|hab hb;Zephaniah|zeph zep zp;Haggai|hag hg;Zechariah|zech zec zc;Malachi|mal ml;Matthew|matt mat mt;Mark|mk mar mr mrk;Luke|lk luk lu;John|jn jhn joh;Acts|ac act;Romans|rom ro rm;1 Corinthians|1cor 1co 1c;2 Corinthians|2cor 2co 2c;Galatians|gal ga;Ephesians|eph ep ephes;Philippians|phil php pp philip;Colossians|col co;1 Thessalonians|1thess 1thes 1th;2 Thessalonians|2thess 2thes 2th;1 Timothy|1tim 1ti 1tm;2 Timothy|2tim 2ti 2tm;Titus|tit ti;Philemon|philem phlm phm;Hebrews|heb;James|jas jam jm;1 Peter|1pet 1pe 1pt 1p;2 Peter|2pet 2pe 2pt 2p;1 John|1jn 1jhn 1joh 1j;2 John|2jn 2jhn 2joh 2j;3 John|3jn 3jhn 3joh 3j;Jude|jud;Revelation|rev re revelations",A={},N=[],V=['NIV','ESV'],O={i:1,ii:2,iii:3,'1st':1,'2nd':2,'3rd':3,first:1,second:2,third:3};
T.split(';').forEach(function(s,i){var p=s.split('|');N.push(p[0]);A[p[0].toLowerCase().replace(/ /g,'')]=i;(p[1]||'').split(' ').forEach(function(a){if(a&&!(a in A))A[a]=i;});});
var SEP=/\s*(?:;|&|\+|\/|\||\n|\band\b|\bwith\b)\s*/g,R1=/^([123])\.?\s*([A-Za-z]+)\.?\s*/,R2=/^(iii|ii|i|1st|2nd|3rd|first|second|third)\s+([A-Za-z]+)\.?\s*/i,R3=/^([A-Za-z]+)\.?\s*/,
RE=/^\d+(?::\d+)?(?:ff?|[a-c])?\b(?:\s*[-\u2010-\u2015\u2212]\s*\d+(?::\d+)?(?:ff?|[a-c])?\b)?(?:\s*,\s*\d+(?::\d+)?(?:\s*[-\u2010-\u2015\u2212]\s*\d+(?::\d+)?)?)*/;
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function book(t){
  var m=R1.exec(t),a;
  if(m&&(a=A[m[1]+m[2].toLowerCase()])!==undefined)return[a,m[0].length];
  if((m=R2.exec(t))&&(a=A[O[m[1].toLowerCase()]+m[2].toLowerCase()])!==undefined)return[a,m[0].length];
  if((m=R3.exec(t))&&(a=A[m[1].toLowerCase()])!==undefined){
    var n=m[0].length,x=/^of\s+(?:solomon|songs)\s*/i.exec(t.slice(n));
    if(x&&a===N.indexOf('Song of Solomon'))n+=x[0].length;
    return[a,n,m[1].length];
  }
  return null;
}
function refs(str){
  var out=[],cur=null,pos=0,m,segs=[];
  SEP.lastIndex=0;
  while((m=SEP.exec(str))){segs.push([pos,m.index]);pos=m.index+m[0].length;if(m[0]==='')SEP.lastIndex++;}
  segs.push([pos,str.length]);
  segs.forEach(function(sg){
    var t=str.slice(sg[0],sg[1]),lead=/^[\s,.]*/.exec(t)[0].length,off=sg[0]+lead,b,len=0,rest;
    t=t.slice(lead);if(!t)return;
    b=book(t);
    if(b){cur=b[0];len=b[1];}
    else if(cur===null||!/^\d/.test(t))return;
    rest=t.slice(len);
    var rm=RE.exec(rest);
    if(!rm){
      if(b&&b[2]>=3&&!rest.trim())out.push([off,off+b[2],N[b[0]]]);
      return;
    }
    var base=off+len,mode=rm[0].indexOf(':')>=0&&rm[0].split(',')[0].indexOf(':')>=0?'v':'c',items=[],ir=/[^,]+/g,x;
    while((x=ir.exec(rm[0])))items.push([x.index+x[0].length-x[0].replace(/^\s+/,'').length,x.index+x[0].replace(/\s+$/,'').length]);
    var groups=[];
    items.forEach(function(it,k){
      var txt=rm[0].slice(it[0],it[1]);
      if(mode==='c'||k===0||txt.indexOf(':')>=0)groups.push([it[0],it[1]]);else groups[groups.length-1][1]=it[1];
    });
    groups.forEach(function(g,k){out.push([b&&k===0?off:base+g[0],base+g[1],N[cur]+' '+rm[0].slice(g[0],g[1]).replace(/[\u2010-\u2015\u2212]/g,'-').replace(/(\d)(?:ff?|[a-c])\b/g,'$1').replace(/\s+/g,' ')]);});
  });
  return out;
}
function ver(){try{var v=localStorage.getItem('sl_ver');if(V.indexOf(v)>=0)return v;}catch(e){}return 'NIV';}
function url(r,v){return 'https://www.biblegateway.com/passage/?search='+encodeURIComponent(r)+'&version='+v;}
function html(str){
  var rs=refs(str);if(!rs.length)return null;
  var o='',p=0;
  rs.forEach(function(r){if(r[0]<p)return;o+=esc(str.slice(p,r[0]))+'<a class="sref" href="'+esc(url(r[2],'NIV'))+'" data-r="'+esc(r[2])+'" target="_blank" rel="noopener">'+esc(str.slice(r[0],r[1]))+'</a>';p=r[1];});
  return o+esc(str.slice(p));
}
function scan(root){
  var l=(root||document).querySelectorAll('.scr:not([data-sl])');
  for(var i=0;i<l.length;i++){var e=l[i];e.setAttribute('data-sl','1');var t=e.textContent;if(t&&t.length<400){var h=html(t);if(h!==null)e.innerHTML=h;}}
}
var sheet;
function css(){
  var s=document.createElement('style');
  s.textContent='#slsh{position:fixed;inset:0;z-index:99999;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.4)}#slsh[hidden]{display:none}'
  +'#slsh .slb{background:#fff;color:#222;width:100%;max-width:480px;border-radius:16px 16px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));font:16px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 -4px 24px rgba(0,0,0,.25)}'
  +'#slsh .slr{font-weight:700;font-size:1.1rem;margin:0 0 4px;overflow-wrap:anywhere}#slsh .sln{font-size:.82rem;color:#666;margin:0 0 12px}'
  +'#slsh .slg{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
  +'#slsh a.slv{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:12px;border:2px solid var(--accent,#8a5a2b);color:var(--accent,#8a5a2b);background:#fff;text-decoration:none;font-weight:700;font-size:1.05rem}'
  +'#slsh a.slv.on{background:var(--accent,#8a5a2b);color:#fff}'
  +'#slsh button{font:inherit;width:100%;min-height:46px;margin-top:10px;border:0;border-radius:12px;background:#eee;color:#222;cursor:pointer}';
  document.head.appendChild(s);
}
function open(r){
  if(!sheet){
    css();sheet=document.createElement('div');sheet.id='slsh';sheet.hidden=true;sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label','Read this Bible passage');
    sheet.innerHTML='<div class="slb"><p class="slr"></p><p class="sln">Opens on BibleGateway in a new tab. Your choice is remembered.</p><div class="slg"><a class="slv" data-v="NIV" target="_blank" rel="noopener">NIV</a><a class="slv" data-v="ESV" target="_blank" rel="noopener">ESV</a></div><button type="button">Close</button></div>';
    document.body.appendChild(sheet);
    sheet.addEventListener('click',function(e){
      var a=e.target.closest&&e.target.closest('a.slv');
      if(a){try{localStorage.setItem('sl_ver',a.getAttribute('data-v'));}catch(x){}setTimeout(close,50);return;}
      if(e.target===sheet||(e.target.tagName==='BUTTON'))close();
    });
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!sheet.hidden)close();});
  }
  var v=ver();sheet.querySelector('.slr').textContent=r;
  Array.prototype.forEach.call(sheet.querySelectorAll('a.slv'),function(a){var x=a.getAttribute('data-v');a.href=url(r,x);a.className='slv'+(x===v?' on':'');a.textContent=x+(x===v?' \u2713':'');});
  sheet.hidden=false;sheet.querySelector('a.slv.on').focus();
}
function close(){if(sheet)sheet.hidden=true;}
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a.sref');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  e.preventDefault();open(a.getAttribute('data-r'));
});
window.SL={refs:refs,html:html,scan:scan};
function go(){
  css_ok();scan();
  if(window.MutationObserver){var q=0;new MutationObserver(function(){if(q)return;q=1;setTimeout(function(){q=0;scan();},30);}).observe(document.body,{childList:true,subtree:true});}
}
function css_ok(){if(!document.getElementById('slcss')){var s=document.createElement('style');s.id='slcss';s.textContent='a.sref{color:inherit;text-decoration:underline dotted;text-underline-offset:3px;padding:3px 1px}';document.head.appendChild(s);}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
