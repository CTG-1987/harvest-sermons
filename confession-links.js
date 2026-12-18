/* Confession links: tap a reference to a Reformed standard (Lord's Day 46, HC Q&A 120, Belgic Art. 5, Canons of Dort II.3, Belhar ...) for a small sheet that opens
   ARC's own PDF of that standard at the right page. No text of any standard is stored or shown here; the PDFs are the Alliance of Reformed Churches' own files. */
(function(){
if(window.CL)return;
var M={"HC":{"n":"Heidelberg Catechism","f":"HeidelbergCatechism.pdf","pp":49,"ld":[1,2,3,4,5,6,7,8,9,9,10,11,12,13,13,15,16,16,18,19,19,20,21,22,23,24,25,27,29,30,31,33,33,34,37,38,38,39,40,40,41,41,42,43,44,45,46,46,47,47,48,48],"q":[1,2,2,2,3,3,3,4,4,4,5,5,5,5,6,6,6,6,6,7,7,8,8,8,8,9,9,10,10,11,11,12,12,12,13,13,13,14,14,15,15,15,15,15,16,16,16,17,17,18,18,18,19,19,19,20,20,21,21,21,22,22,23,23,23,23,24,24,24,25,25,25,26,26,27,27,28,29,29,30,31,31,31,32,32,33,33,33,34,34,34,34,36,36,37,37,37,37,38,38,38,39,39,40,40,40,41,41,41,41,42,42,43,43,43,44,44,45,45,45,46,46,46,47,47,48,48,49,49],"lq":[1,3,6,9,12,16,20,24,26,27,29,31,33,35,37,40,45,46,50,53,54,57,59,62,65,69,72,75,78,80,83,86,88,92,96,99,101,103,104,105,108,110,112,113,116,120,122,123,124,125,126,127]},"BC":{"n":"Belgic Confession","f":"BelgicConfession.pdf","pp":44,"a":[2,2,3,3,4,5,5,7,8,10,11,12,13,14,16,17,17,17,19,20,20,22,23,24,26,26,29,30,31,32,33,34,34,35,37,40,42]},"CD":{"n":"Canons of Dort","f":"CanonsofDordt.pdf","pp":31,"h":[2,9,13,20],"a":{"101":2,"102":2,"103":2,"104":2,"105":2,"106":2,"107":3,"108":3,"109":4,"110":4,"111":4,"112":4,"113":4,"114":5,"115":5,"116":5,"117":6,"118":6,"201":9,"202":9,"203":9,"204":10,"205":10,"206":10,"207":10,"208":10,"209":10,"301":13,"302":13,"303":13,"304":13,"305":14,"306":14,"307":14,"308":14,"309":14,"310":15,"311":15,"312":15,"313":15,"314":16,"315":16,"316":16,"317":16,"401":20,"402":20,"403":20,"404":20,"405":21,"406":21,"407":21,"408":21,"409":21,"410":22,"411":22,"412":22,"413":22,"414":22,"415":22}},"BEL":{"n":"Belhar Confession","f":"Belhar-Confession_1986.pdf","pp":4},"GLC":{"n":"Great Lakes Catechism on Marriage and Sexuality","f":"great_lakes_catechism_on_marriage_and_sexuality_update-2.pdf","pp":7}},BASE='https://arc21.org/s/',ORD=['HC','BC','CD','BEL','GLC'],S=document.currentScript||document.querySelector('script[data-conf]'),CP=S?S.getAttribute('data-conf')||'':'';
var HEADL=['','First Head','Second Head','Third/Fourth Head','Fifth Head'],ROM={i:1,ii:2,iii:3,iv:3,v:4,'3/4':3,'iii/iv':3,first:1,second:2,third:3,fourth:3,fifth:4,'1':1,'2':2,'3':3,'4':3,'5':4};
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function target(s,n,q,hd){
  var m=M[s],t={std:s,name:m.n,url:BASE+m.f,page:1,ref:m.n,note:'',hash:s.toLowerCase()};
  if(s==='HC'){
    if(q>0&&q<=129){var ld=1;for(var i=0;i<52;i++)if(m.lq[i]<=q)ld=i+1;t.page=m.q[q-1];t.ref='Heidelberg Catechism, Q&A '+q;t.note='Q&A '+q+' is in Lord\u2019s Day '+ld+', on page '+t.page;t.hash='hc/'+ld;}
    else if(n>0&&n<=52){t.page=m.ld[n-1];t.ref='Lord\u2019s Day '+n;t.note='Lord\u2019s Day '+n+' is on page '+t.page;t.hash='hc/'+n;}
    else t.note='The catechism starts on page 1.';
  }else if(s==='BC'){
    if(n>0&&n<=37){t.page=m.a[n-1];t.ref='Belgic Confession, Article '+n;t.note='Article '+n+' is on page '+t.page;t.hash='bc/'+n;}else t.note='The confession starts on page 1.';
  }else if(s==='CD'){
    var h=hd||Math.floor(n/100),a=n%100,k=h*100+a;
    if(h>=1&&h<=4&&a>0&&m.a[k]){t.page=m.a[k];t.ref='Canons of Dort, '+HEADL[h]+', Article '+a;t.note=HEADL[h]+', Article '+a+' is on page '+t.page;t.hash='cd/'+k;}
    else if(h>=1&&h<=4){t.page=m.h[h-1];t.ref='Canons of Dort, '+HEADL[h];t.note=HEADL[h]+' starts on page '+t.page;t.hash='cd/'+h*100;}
    else t.note='The Canons start on page 1.';
  }else t.note=m.pp>1?'The whole document is '+m.pp+' pages.':'';
  return t;
}
var RX=[
 [/\bLord[\u2019'\u2018]s\s+Days?\s*#?(\d{1,2})\b(?:\s*(?:-|\u2013|\u2014|to|through|and|&|,)\s*(?:Lord[\u2019'\u2018]s\s+Days?\s*)?(\d{1,2})\b)?/gi,function(m){return['HC',+m[1],0,0];}],
 [/\bL\.?D\.?\s*#?(\d{1,2})\b/g,function(m){return['HC',+m[1],0,0];}],
 [/\b(?:Heidelberg(?:\s+Catechism)?|HC)\s*,?\s*(?:Q\s*&\s*A|Q&A|Question\s*(?:&|and)\s*Answer|Questions?|Q\.?)\s*#?(\d{1,3})\b/gi,function(m){return['HC',0,+m[1],0];}],
 [/\b(?:Belgic\s+Confession|BC)\b[^.\n]{0,20}?\bArt(?:icles?|s)?\.?\s*#?(\d{1,2})\b/gi,function(m){return['BC',+m[1],0,0];}],
 [/\bArt(?:icles?)?\.?\s*(\d{1,2})\s+of\s+the\s+Belgic(?:\s+Confession)?/gi,function(m){return['BC',+m[1],0,0];}],
 [/\b(?:Canons\s+of\s+Dort|Canons\s+of\s+Dordt|Synod\s+of\s+Dort)\b[^.\n]{0,30}?\b(?:Head|Main\s+Points?)\s*(?:of\s+Doctrine\s*)?(III\/IV|3\/4|iii|ii|iv|i|v|first|second|third|fourth|fifth|[1-5])\b[^.\n]{0,14}?\bArt(?:icles?)?\.?\s*(\d{1,2})\b/gi,function(m){return['CD',+m[2],0,ROM[m[1].toLowerCase()]||0];}],
 [/\b(?:Canons\s+of\s+Dort|Canons\s+of\s+Dordt)\s*,?\s*(III\/IV|iii|ii|iv|i|v)\s*[.\/:]\s*(\d{1,2})\b/gi,function(m){return['CD',+m[2],0,ROM[m[1].toLowerCase()]||0];}],
 [/\bCD\s*(III\/IV|iii|ii|iv|i|v|[1-5])\s*[.\/:]\s*(\d{1,2})\b/g,function(m){return['CD',+m[2],0,ROM[m[1].toLowerCase()]||0];}],
 [/\b(?:Canons\s+of\s+Dort|Canons\s+of\s+Dordt)\b/gi,function(){return['CD',0,0,0];}],
 [/\bBelhar(?:\s+Confession)?\b/gi,function(){return['BEL',0,0,0];}],
 [/\bGreat\s+Lakes\s+Catechism(?:\s+on\s+Marriage\s+and\s+Sexuality)?/gi,function(){return['GLC',0,0,0];}],
 [/\bHeidelberg\s+Catechism\b/gi,function(){return['HC',0,0,0];}],
 [/\bBelgic\s+Confession\b/gi,function(){return['BC',0,0,0];}]
];
function refs(str){
  var all=[];
  RX.forEach(function(r,pri){r[0].lastIndex=0;var m;while((m=r[0].exec(str))){var v=r[1](m);all.push([m.index,m.index+m[0].length,v,pri]);if(m[0]==='')r[0].lastIndex++;}});
  all.sort(function(a,b){return a[0]-b[0]||(b[1]-b[0])-(a[1]-a[0]);});
  var out=[],end=-1;all.forEach(function(x){if(x[0]>=end){out.push(x);end=x[1];}});
  return out;
}
function html(str){
  var rs=refs(str);if(!rs.length)return null;var o='',p=0;
  rs.forEach(function(r){var v=r[2];o+=esc(str.slice(p,r[0]))+'<a class="cref" href="#" data-s="'+v[0]+'" data-n="'+v[1]+'" data-q="'+v[2]+'" data-h="'+v[3]+'">'+esc(str.slice(r[0],r[1]))+'</a>';p=r[1];});
  return o+esc(str.slice(p));
}
function scan(root){
  var l=(root||document).querySelectorAll('.cx:not([data-cl])');
  for(var i=0;i<l.length;i++){var e=l[i];e.setAttribute('data-cl','1');var t=e.textContent;if(t&&t.length<3000){var h=html(t);if(h!==null)e.innerHTML=h;}}
}
var sheet;
function css(){
  var s=document.createElement('style');
  s.textContent='a.cref{color:inherit;text-decoration:underline dotted;text-underline-offset:3px;padding:3px 1px}.cfl a.cref{display:inline-block;margin:0 8px 2px 0}'
  +'#clsh{position:fixed;inset:0;z-index:99999;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.4)}#clsh[hidden]{display:none}'
  +'#clsh .slb{background:#fff;color:#222;width:100%;max-width:480px;border-radius:16px 16px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));font:16px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 -4px 24px rgba(0,0,0,.25)}'
  +'#clsh .slr{font-weight:700;font-size:1.1rem;margin:0 0 2px;overflow-wrap:anywhere}#clsh .sls{font-size:.9rem;color:#555;margin:0 0 8px}#clsh .sln{font-size:.82rem;color:#666;margin:8px 0 0}'
  +'#clsh .slp{font-weight:600;margin:0 0 12px}'
  +'#clsh a.slv{display:flex;align-items:center;justify-content:center;text-align:center;min-height:52px;padding:6px 12px;border-radius:12px;border:2px solid var(--accent,#8a5a2b);background:var(--accent,#8a5a2b);color:#fff;text-decoration:none;font-weight:700}'
  +'#clsh a.slw{display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:10px;border-radius:12px;border:2px solid var(--accent,#8a5a2b);color:var(--accent,#8a5a2b);text-decoration:none;font-weight:600;background:#fff}'
  +'#clsh button{font:inherit;width:100%;min-height:46px;margin-top:10px;border:0;border-radius:12px;background:#eee;color:#222;cursor:pointer}';
  document.head.appendChild(s);
}
function close(){if(sheet)sheet.hidden=true;}
function open(t){
  if(!sheet){
    css();sheet=document.createElement('div');sheet.id='clsh';sheet.hidden=true;sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label','Read this standard');
    sheet.innerHTML='<div class="slb"><p class="slr"></p><p class="sls"></p><p class="slp"></p><a class="slv" target="_blank" rel="noopener"></a><a class="slw" hidden></a><p class="sln"></p><button type="button">Close</button></div>';
    document.body.appendChild(sheet);
    sheet.addEventListener('click',function(e){
      if(e.target.closest&&e.target.closest('a.slv,a.slw')){setTimeout(close,50);return;}
      if(e.target===sheet||e.target.tagName==='BUTTON')close();
    });
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!sheet.hidden)close();});
  }
  var q=function(c){return sheet.querySelector(c);};
  q('.slr').textContent=t.ref;q('.sls').textContent=t.ref===t.name?'':t.name;q('.slp').textContent=t.note;
  var a=q('a.slv');a.href=t.url+'#page='+t.page;a.textContent='Open in ARC\u2019s '+t.name;
  var w=q('a.slw');if(CP){w.hidden=false;w.href=CP+'#'+t.hash;w.textContent='Sermons in this archive that mention it';}else w.hidden=true;
  q('.sln').textContent='Opens the Alliance of Reformed Churches\u2019 own PDF in a new tab (page '+t.page+'). Some phone viewers ignore the page number; if it opens at the start, go to page '+t.page+'. No text of the standard is stored on this site.';
  sheet.hidden=false;a.focus();
}
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a.cref');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  e.preventDefault();
  var c=a.getAttribute('data-c'),s,n,q=0,h=0;
  if(c){var k=Math.floor(+c/100000);s=ORD[k];n=+c%100000;}else{s=a.getAttribute('data-s');n=+a.getAttribute('data-n');q=+a.getAttribute('data-q');h=+a.getAttribute('data-h');}
  open(target(s,n,q,h));
});
window.CL={refs:refs,scan:scan,target:target};
function go(){scan();if(window.MutationObserver){var q=0;new MutationObserver(function(){if(q)return;q=1;setTimeout(function(){q=0;scan();},30);}).observe(document.body,{childList:true,subtree:true});}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
