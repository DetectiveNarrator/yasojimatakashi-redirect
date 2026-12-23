/* 八十島崇 試作 v5 */
(function(){
var d=document,H=d.documentElement,lu=d.getElementById('lineup'),fs=d.getElementById('files'),tr=d.getElementById('track'),cn=d.getElementById('cn'),st=lu.querySelector('.st');
var h=0,hs=0,f=0,fsm=0,fx=50,fy=34,tx=50,ty=34;
function rd(){var r=lu.getBoundingClientRect();h=Math.min(1,Math.max(0,-r.top/(lu.offsetHeight-innerHeight)));
  var q=fs.getBoundingClientRect(),p=Math.min(1,Math.max(0,-q.top/(fs.offsetHeight-innerHeight)));f=p*Math.max(0,tr.scrollWidth-innerWidth+innerWidth*.1)}
addEventListener('scroll',rd,{passive:true});addEventListener('resize',rd);rd();
addEventListener('pointermove',function(e){tx=e.clientX/innerWidth*100;ty=e.clientY/innerHeight*100});
function tick(){hs+=(h-hs)*.12;fsm+=(f-fsm)*.12;fx+=(tx-fx)*.08;fy+=(ty-fy)*.08;
  H.style.setProperty('--h',hs.toFixed(4));H.style.setProperty('--f',fsm.toFixed(1));
  st.style.setProperty('--fx',fx.toFixed(1)+'%');st.style.setProperty('--fy',fy.toFixed(1)+'%');
  st.classList.toggle('on-dark',hs>.42);H.classList.toggle('dk',hs>.42||lu.getBoundingClientRect().bottom<innerHeight);
  var cards=tr.children,n=cards.length,k=Math.min(n,1+Math.round(fsm/Math.max(1,(tr.scrollWidth-innerWidth*.9))*(n-1)));cn.textContent=(k<10?'0':'')+k;
  requestAnimationFrame(tick)}
requestAnimationFrame(tick);
})();
/* v8: REC の時刻と無線のやり取り（公開ページと同じ文） */
(function(){
var d=document,tc=d.getElementById('tc5'),t0=performance.now();
function p2(n){return(n<10?'0':'')+n}
if(tc)setInterval(function(){var s=(performance.now()-t0)/1000,f=Math.floor((s%1)*30);tc.textContent=p2(Math.floor(s/3600))+':'+p2(Math.floor(s/60)%60)+':'+p2(Math.floor(s)%60)+':'+p2(f)},33);
var el=d.getElementById('rdo5');if(!el)return;
var L=[["PRODUCTION HQ","BOOTH, WHAT'S YOUR STATUS?"],["BOOTH","MIC CHECK COMPLETE. STANDING BY."],["PRODUCTION HQ","SCRIPT IS IN. TWELVE PAGES, CRIME DOCUMENTARY."],["BOOTH","COPY. POLICE TERMS CHECKED."],["PRODUCTION HQ","ANY RETAKES EXPECTED?"],["BOOTH","NEGATIVE. ONE TAKE."],["PRODUCTION HQ","COPY THAT. ROLL TAPE IN FIVE."],["BOOTH","FOUR. THREE. TWO."],["BOOTH","DETECTIVE NARRATOR YASOJIMA, ON AIR."]];
if(innerWidth<761)L.forEach(function(a){if(a[0]==="PRODUCTION HQ")a[0]="HQ"});
var i=0,j=0,cur=null;
function line(){if(i>=L.length){el.classList.add('dn');return}var p=d.createElement('p');if(i===L.length-1)p.className='ls';var k=d.createElement('b');k.textContent=L[i][0]+':';var s=d.createElement('span');p.appendChild(k);p.appendChild(s);el.appendChild(p);while(el.children.length>6)el.removeChild(el.firstChild);cur=s;j=0;type()}
function type(){var t=L[i][1];if(j<t.length){cur.textContent=t.slice(0,++j);setTimeout(type,t.charAt(j-1)===' '?55:38+Math.random()*50)}else{i++;setTimeout(line,i===L.length-1?900:650)}}
setTimeout(line,1400);
})();
/* v14: 入りは砂嵐のテレビ（佐久間サイト風）＋警察。タブごとに1回 */
(function(){
var H=document.documentElement,op=document.getElementById('op6'),seen=false;
try{seen=sessionStorage.getItem('y5op')==='1'}catch(e){}
var ended=false;
function done(){if(ended)return;ended=true;H.classList.add('y5in');try{sessionStorage.setItem('y5op','1')}catch(e){}setTimeout(function(){if(op)op.style.display='none'},700)}
if(/embed=1/.test(location.search)){H.classList.add('y5skip','y5in');return}
if(!op||seen||location.hash){H.classList.add('y5skip');setTimeout(done,300);return}
var cs=[].slice.call(op.querySelectorAll('canvas')),run=true;
cs.forEach(function(c){c.width=c.classList.contains('sn')?120:200;c.height=c.classList.contains('sn')?90:Math.round(200*innerHeight/innerWidth)||300});
function frame(){if(!run)return;cs.forEach(function(c){var x=c.getContext('2d'),d=x.createImageData(c.width,c.height),a=d.data;for(var i=0;i<a.length;i+=4){var v=Math.random()*255|0;a[i]=a[i+1]=a[i+2]=v;a[i+3]=255}x.putImageData(d,0,0)});setTimeout(function(){requestAnimationFrame(frame)},40)}
frame();
var bx=op.querySelector('.scr');
function fit(){var r=bx.getBoundingClientRect();if(!r.width)return;op.style.setProperty('--z',(Math.max(innerWidth/r.width,innerHeight/r.height)*1.08).toFixed(3))}
fit();
op.classList.add('go');
setTimeout(function(){op.classList.add('zm')},1600);
setTimeout(function(){op.classList.add('ko')},3700);
setTimeout(function(){run=false;done()},4150);
op.addEventListener('click',function(){run=false;op.classList.add('ko');setTimeout(done,350)});
})();
/* v8 (12/20): ページ内リンク（#contact など）を確実に移動させる。古い部分の処理より先に受ける */
(function(){
window.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||e.shiftKey)return;
  var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  var u;try{u=new URL(a.getAttribute('href'),location.href)}catch(x){return}
  if(!u.hash||u.pathname!==location.pathname||u.origin!==location.origin)return;
  var el=document.getElementById(decodeURIComponent(u.hash.slice(1)));if(!el)return;
  e.preventDefault();e.stopPropagation();
  var hd=document.querySelector('.hd'),off=(hd?hd.getBoundingClientRect().height:60)+8;
  function go(){var t=el.getBoundingClientRect().top;if(Math.abs(t-off)>6)window.scrollTo(0,Math.max(0,t+window.pageYOffset-off))}
  go();setTimeout(go,250);setTimeout(go,700);setTimeout(go,1400);
  try{history.replaceState(null,'',u.hash)}catch(x){}
},true);
})();