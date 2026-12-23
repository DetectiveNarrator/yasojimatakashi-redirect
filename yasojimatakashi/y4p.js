/* y4d.js の写し（v5 試作の下半分用） */
(function(){
var d=document,B=d.body,H=d.documentElement;
var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
var small=function(){return innerWidth<760};
function q(s,r){return (r||d).querySelector(s)}function qa(s,r){return [].slice.call((r||d).querySelectorAll(s))}
function noiseTo(cv,w,h){var cx=cv.getContext('2d');cv.width=w;cv.height=h;var im=cx.createImageData(w,h),a=im.data;return function(t){for(var y=0,i=0;y<h;y++){var band=Math.abs(y-((t/5)%h))<5?70:0;for(var x=0;x<w;x++,i+=4){var v=Math.min(255,(Math.random()*255|0)+band);a[i]=a[i+1]=a[i+2]=v;a[i+3]=255}}cx.putImageData(im,0,0)}}

/* 1. opening: static → bars → title card → off */
var tv=d.getElementById('tv'),seen=false;try{seen=sessionStorage.getItem('y3')}catch(e){}
var emb=/[?&]embed=1/.test(location.search);if(emb)d.documentElement.classList.add('emb');
function ready(){B.classList.add('ready');if(!emb){try{sessionStorage.setItem('y3','1')}catch(e){}}}
if(true){tv.remove();ready()}else{
  var draw=noiseTo(d.getElementById('tvc'),160,100),run=true,T=[];
  (function n(t){if(!run)return;draw(t);requestAnimationFrame(n)})(performance.now());
  T.push(setTimeout(function(){tv.classList.add('s2')},650));
  T.push(setTimeout(function(){tv.classList.remove('s2');tv.classList.add('s3');run=false},950));
  T.push(setTimeout(function(){tv.classList.add('off')},2500));
  T.push(setTimeout(function(){ready()},2750));
  T.push(setTimeout(function(){tv.remove()},3100));
  q('.skip',tv).addEventListener('click',function(){T.forEach(clearTimeout);run=false;tv.remove();ready()});
}

/* 2. smooth scroll + section switch flash */
var L=null;if(window.Lenis&&!/[?&]embed=1/.test(location.search)){L=new Lenis({lerp:.09});(function r(t){L.raf(t);requestAnimationFrame(r)})(performance.now())}
var sw=d.getElementById('sw');
qa('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var id=a.getAttribute('href'),el=id.length>1&&q(id);if(!el)return;e.preventDefault();hd.classList.remove('op');tg.setAttribute('aria-expanded','false');sw.classList.remove('on');void sw.offsetWidth;sw.classList.add('on');setTimeout(function(){L?L.scrollTo(el,{offset:-60,immediate:true}):el.scrollIntoView()},120)})});

/* 3. header */
var hd=d.getElementById('hd'),tg=q('.tg',hd),ly=0;
tg.addEventListener('click',function(){var o=hd.classList.toggle('op');tg.setAttribute('aria-expanded',o);tg.setAttribute('aria-label',o?'メニューを閉じる':'メニューを開く')});

/* 4. REC timecode */
var tc=d.getElementById('tc'),t0=performance.now();
function p2(n){return (n<10?'0':'')+n}
setInterval(function(){var s=(performance.now()-t0)/1000,f=Math.floor((s%1)*30);tc.textContent=p2(Math.floor(s/3600))+':'+p2(Math.floor(s/60)%60)+':'+p2(Math.floor(s)%60)+':'+p2(f)},33);

/* 5. hero WebGL: monochrome portrait, lens ripple under the pointer, RGB split, glitch bands */
(function(){
  if(/[?&]embed=1/.test(location.search))return;
  var cv=d.getElementById('hgl'),hero=d.getElementById('hero'),gl=cv.getContext('webgl',{premultipliedAlpha:false,antialias:false});if(!gl)return;
  var vs='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var fs='precision mediump float;varying vec2 v;uniform sampler2D tx;uniform vec2 res,ir,ms;uniform float t,gk,sp,sc;'+
  'float h(float n){return fract(sin(n)*43758.5453);}'+
  'vec2 cover(vec2 u){float ra=res.x/res.y,ia=ir.x/ir.y;vec2 s=ra>ia?vec2(1.,ia/ra):vec2(ra/ia,1.);vec2 f=vec2(.5,.36);return (u-.5)*s+f+(vec2(.5)-f)*(1.-s)*0.;}'+
  'void main(){vec2 u=v;u.y=1.-u.y;'+
  'float bd=floor(u.y*28.+floor(t*12.));float g=step(1.-gk*.35,h(bd));u.x+=g*(h(bd+7.)-.5)*.08*gk;'+
  'vec2 m=ms;vec2 dd=(u-m)*vec2(res.x/res.y,1.);float r=length(dd);float w=smoothstep(.32,0.,r);'+
  'u.y+=sc*.12;vec2 c=cover(vec2(u.x,u.y));c.y+=.13;c.x+=res.x>res.y?.07:0.;c=(c-.5)/(1.+sc*.08)+.5;if(res.x<res.y){c=(c-vec2(.5,.22))*1.42+vec2(.5,.22);}'+
  'float a=.0015+sp*.012+gk*.02*g;'+
  'float rr=dot(texture2D(tx,c+vec2(a,0.)).rgb,vec3(.299,.587,.114));float gg=dot(texture2D(tx,c).rgb,vec3(.299,.587,.114));float bb=dot(texture2D(tx,c-vec2(a,0.)).rgb,vec3(.299,.587,.114));'+
  'vec3 col=vec3(rr,gg,bb);col=(col-.5)*1.18+.5;col*=.8;'+
  'vec2 ed=smoothstep(vec2(0.),vec2(.04),c)*smoothstep(vec2(1.),vec2(.96),c);col*=ed.x*ed.y;'+
  'col.r+=(rr-gg)*1.6;'+
  'col*=.92+.08*sin(v.y*res.y*1.4);'+
  'col+=(h(dot(v,vec2(12.9898,78.233))+t)-.5)*.09;'+
  'float vg=smoothstep(1.15,.25,length((v-.5)*vec2(1.2,1.)));col*=vg;'+
  'gl_FragColor=vec4(col,1.);}';
  function sh(tp,s){var o=gl.createShader(tp);gl.shaderSource(o,s);gl.compileShader(o);return o}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  var U={};['res','ir','ms','t','gk','sp','sc'].forEach(function(k){U[k]=gl.getUniformLocation(pr,k)});
  var img=new Image();img.crossOrigin='anonymous';
  img.onload=function(){
    var tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)}catch(e){return}
    gl.uniform2f(U.ir,img.naturalWidth,img.naturalHeight);
    var mx=.5,my=.4,tx2=.5,ty2=.4,sp=0,lx=0,gk=0,vis=true,nextG=2.5,st=performance.now();
    function size(){var r=Math.min(devicePixelRatio||1,1.5);cv.width=cv.clientWidth*r;cv.height=cv.clientHeight*r;gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U.res,cv.width,cv.height)}
    size();addEventListener('resize',size);
    hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();tx2=(e.clientX-r.left)/r.width;ty2=(e.clientY-r.top)/r.height;sp+=Math.abs(e.clientX-lx)*.002;lx=e.clientX},{passive:true});
    hero.addEventListener('pointerdown',function(){gk=1});
    new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(hero);
    H.classList.add('gl-on');
    (function f(now){requestAnimationFrame(f);if(!vis)return;var t=(now-st)/1000;
      if(!fine){tx2=.5+Math.sin(t*.5)*.25;ty2=.4+Math.cos(t*.37)*.15}
      mx+=(tx2-mx)*.08;my+=(ty2-my)*.08;sp=Math.min(1.5,sp*.93);
      if(t>nextG){gk=1;nextG=t+2.5+Math.random()*3.5}gk*=.9;
      gl.uniform2f(U.ms,mx,my);gl.uniform1f(U.t,t);gl.uniform1f(U.gk,gk);gl.uniform1f(U.sp,sp);gl.uniform1f(U.sc,Math.min(1,scrollY/innerHeight));
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4)})(st);
  };
  img.src='https://static.wixstatic.com/media/08ae3c_f3fd7aa90eab4e7ca3fdb71483022e24~mv2.jpg/v1/fill/w_1600,h_877,q_85/h.jpg';
})();

/* 6. headings: red wipe bar, then text */
qa('.mh').forEach(function(h){var t=h.innerHTML;h.innerHTML='<span class="w">'+t+'</span><span class="bar" aria-hidden="true"></span>'});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var t=e.target;io.unobserve(t);
  if(t.classList.contains('mh')){t.style.setProperty('--w',q('.w',t).offsetWidth+'px');t.classList.add('on');setTimeout(function(){},0)}
  else if(t.hasAttribute('data-ty'))type(t);
  else if(t.classList.contains('mug')){t.classList.add('snap')}
  else t.classList.add('on')})},{threshold:.3});
qa('.mh').forEach(function(h){io.observe(h);q('.w',h).style.transitionDelay='.45s'});
qa('.tl,.qa,.rv,.mug').forEach(function(e){io.observe(e)});
qa('.tl li').forEach(function(li,i){li.style.transitionDelay=(i*.09)+'s'});
qa('.qa p').forEach(function(p,i){p.style.transitionDelay=(i*.25)+'s'});

/* 7. profile: flashlight, then the lights flicker on; typewriter */
var pf=q('.prof');
if(fine){pf.addEventListener('pointermove',function(e){var r=pf.getBoundingClientRect();pf.style.setProperty('--lx',(e.clientX-r.left)+'px');pf.style.setProperty('--ly',(e.clientY-r.top)+'px')})}
var lit=false;new IntersectionObserver(function(es){if(es[0].isIntersecting&&!lit){lit=true;var dk=q('.dark',pf),seq=[1700,1850,1950,2150,2300];seq.forEach(function(ms,i){setTimeout(function(){dk.style.opacity=i%2?'1':'0';dk.style.transition='none'},ms)});setTimeout(function(){dk.style.transition='';pf.classList.add('lit');dk.style.opacity=''},2450)}},{threshold:.35}).observe(pf);
var tyEl=q('[data-ty]');io.observe(tyEl);
(function(){var s=tyEl.textContent;tyEl.setAttribute('aria-label',s);tyEl.innerHTML=s.split('').map(function(c){return '<span class="c" aria-hidden="true">'+c+'</span>'}).join('')+'<span class="cr" aria-hidden="true"></span>'})();
function type(el){var cs=qa('.c',el),i=0,cr=q('.cr',el);(function step(){for(var k=0;k<2&&i<cs.length;k++,i++){cs[i].classList.add('v');cs[i].after(cr)}if(i<cs.length)setTimeout(step,22)})()}

/* 8. YouTube channel switch */
var glass=q('.glass'),ytf=d.getElementById('ytf'),osd=d.getElementById('osd'),nzc=d.getElementById('nz'),nz=noiseTo(nzc,128,72),knob=q('.knob i'),rot=0,osdT;
qa('.cb button').forEach(function(bn,i){bn.addEventListener('click',function(){if(bn.classList.contains('on'))return;qa('.cb button').forEach(function(x){x.classList.remove('on')});bn.classList.add('on');
  rot+=72;if(knob)knob.style.transform='rotate('+rot+'deg)';osd.textContent='CH '+(i+1);glass.classList.add('zap');var st=performance.now();
  (function z(t){nz(t);if(t-st<520)requestAnimationFrame(z);else{glass.classList.remove('zap');glass.classList.add('osdon');clearTimeout(osdT);osdT=setTimeout(function(){glass.classList.remove('osdon')},1400)}})(st);
  setTimeout(function(){ytf.src='https://www.youtube.com/embed/'+bn.dataset.v},120)})});

/* 9. case files: tap to open */
qa('.cf').forEach(function(c){c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label',q('.tab',c).textContent+' '+q('h3',c).textContent);
  c.addEventListener('click',function(){c.classList.toggle('open')});c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();c.classList.toggle('open')}})});

/* 10. books tilt */
qa('.b3').forEach(function(b){b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;b.style.transform='rotateY('+((x-.5)*18)+'deg) rotateX('+((.5-y)*12)+'deg)';b.style.setProperty('--gp',(120-x*140)+'%')});b.addEventListener('pointerleave',function(){b.style.transform='';b.style.removeProperty('--gp')})});

/* 11. voice wave reacting to the pointer */
var wv=d.getElementById('wave'),bars=[],N=small()?36:72;for(var i=0;i<N;i++){var bi=d.createElement('i');wv.appendChild(bi);bars.push(bi)}
var wmx=-1;wv.parentNode.addEventListener('pointermove',function(e){var r=wv.getBoundingClientRect();wmx=(e.clientX-r.left)/r.width});wv.parentNode.addEventListener('pointerleave',function(){wmx=-1});
var wOn=false;new IntersectionObserver(function(es){wOn=es[0].isIntersecting}).observe(wv);
(function wf(now){requestAnimationFrame(wf);if(!wOn)return;var t=now/1000,m=wmx<0?(.5+Math.sin(t*.7)*.45):wmx;for(var i=0;i<N;i++){var x=i/N,base=.18+.18*Math.sin(i*.7+t*5)*Math.sin(i*.13+t*1.3),near=Math.max(0,1-Math.abs(x-m)*6);bars[i].style.setProperty('--h',Math.min(1,Math.abs(base)+near*(.55+.3*Math.sin(t*14+i))).toFixed(3))}})(0);

/* 12. evidence board: red string between pins */
var board=d.getElementById('board'),svg=d.getElementById('str'),drawn=false;
function strings(){var br=board.getBoundingClientRect(),fs=qa('figure',board),P=fs.map(function(f){var r=f.getBoundingClientRect();return [r.left-br.left+r.width/2,r.top-br.top+2]});
  var order=small()?[0,1,3,2,4,5,3]:[0,1,2,5,4,3,1,4],path='';for(var i=0;i<order.length-1;i++){var a=P[order[i]],b=P[order[i+1]];if(!a||!b)continue;var mx=(a[0]+b[0])/2,my=Math.max(a[1],b[1])+40;path+='M'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' Q'+mx.toFixed(1)+' '+my.toFixed(1)+' '+b[0].toFixed(1)+' '+b[1].toFixed(1)+' '}
  svg.setAttribute('viewBox','0 0 '+br.width+' '+br.height);svg.innerHTML='<path d="'+path+'"/>';var p=q('path',svg),len=p.getTotalLength();p.style.strokeDasharray=len;p.style.strokeDashoffset=drawn?0:len;p.style.transition='stroke-dashoffset 2.4s cubic-bezier(.7,0,.2,1)';return p}
var sp=strings();addEventListener('resize',function(){sp=strings()});addEventListener('load',function(){sp=strings()});
new IntersectionObserver(function(es){if(es[0].isIntersecting&&!drawn){drawn=true;sp=strings();requestAnimationFrame(function(){sp.style.strokeDashoffset=0})}},{threshold:.25}).observe(board);
var lbx=d.getElementById('lbx'),lbi=q('img',lbx);
qa('figure',board).forEach(function(f){f.addEventListener('click',function(){var im=q('img',f);sw.classList.remove('on');void sw.offsetWidth;sw.classList.add('on');setTimeout(function(){lbi.src=im.src.replace('w_690,h_518','w_1380,h_1036');lbi.alt=im.alt;lbx.classList.add('on');L&&L.stop()},150)})});
function closeL(){lbx.classList.remove('on');L&&L.start()}q('button',lbx).addEventListener('click',closeL);lbx.addEventListener('click',function(e){if(e.target===lbx)closeL()});addEventListener('keydown',function(e){if(e.key==='Escape')closeL()});

/* 13. contact form (same fields as before; sending is done by /js/yaso-contact.js) */
var f=d.getElementById('yf'),ok=d.getElementById('ok'),doc=q('.doc');
f.addEventListener('submit',function(e){e.preventDefault();var miss=[].filter.call(f.querySelectorAll('[required]'),function(x){return !x.value.trim()});if(miss.length){ok.textContent='未入力の必須項目があります：'+miss[0].closest('label').firstChild.textContent.trim();miss[0].focus();return}if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.e.value.trim())){ok.textContent='メールアドレスの形をご確認ください。';f.e.focus();return}window.ySend?window.ySend(f,ok):ok.textContent='送信の準備中です。少し待ってからもう一度お試しください。'});
new MutationObserver(function(){if(q('.thanks',f))doc.classList.add('ok')}).observe(f,{childList:true});

/* 14. scroll-driven bits */
var mqs=qa('.rw'),anims=[];mqs.forEach(function(r){anims=anims.concat(r.getAnimations?r.getAnimations():[])});
var nvb=q('.nvb'),end=q('.end'),tcb=d.getElementById('tcb'),tcbw=q('.tcb'),last=scrollY,vel=0;
(function tick(){var y=scrollY,vh=innerHeight;vel+=((y-last)-vel)*.15;last=y;
  hd.classList.toggle('sc',y>40);if(!hd.classList.contains('op')){if(y>vh*.8&&y>ly+2)hd.classList.add('hide');if(y<ly-2)hd.classList.remove('hide')}ly=y;
  var k=1+Math.min(6,Math.abs(vel)*.12);anims.forEach(function(a){a.playbackRate=vel<-1?-k:k});
  var r=nvb.getBoundingClientRect();nvb.style.setProperty('--nz',Math.max(0,Math.min(1,(vh-r.top)/(vh+r.height))).toFixed(3));
  var e=end.getBoundingClientRect();end.style.setProperty('--cr',Math.max(0,Math.min(1,(vh-e.top)/(vh+e.height*.5))).toFixed(3));
  var p=y/Math.max(1,H.scrollHeight-vh),m=p*30;tcb.textContent=p2(Math.floor(m))+':'+p2(Math.floor((m%1)*60));tcbw.style.setProperty('--p',p.toFixed(3));
  requestAnimationFrame(tick)})();
qa('.rw').forEach(function(r){r.innerHTML+=r.innerHTML});anims=[];qa('.rw').forEach(function(r){anims=anims.concat(r.getAnimations?r.getAnimations():[])});

/* 15. cursor */
if(fine){var c=q('.sight'),lb=q('span',c),cx=innerWidth/2,cy=innerHeight/2,tx=cx,ty=cy;B.classList.add('hasc');
  addEventListener('mousemove',function(e){tx=e.clientX;ty=e.clientY},{passive:true});
  (function m(){cx+=(tx-cx)*.22;cy+=(ty-cy)*.22;c.style.transform='translate3d('+cx+'px,'+cy+'px,0)';if(c._xy)c._xy.textContent='X '+('000'+Math.round(cx)).slice(-4)+'  Y '+('000'+Math.round(cy)).slice(-4);requestAnimationFrame(m)})();
  d.addEventListener('mouseover',function(e){var t=e.target.closest('a,button,figure,input,select,textarea');var txt='';
    if(t&&!t.matches('input,select,textarea')){txt=t.matches('figure')?'VIEW':t.closest('.cb')?'PLAY':t.closest('#yf')?'SEND':/youtube/.test(t.href||'')?'PLAY':/amazon|syosetu|kakuyomu/.test(t.href||'')?'READ':'GO'}
    c.classList.toggle('on',!!txt);lb.textContent=txt})}
})();