// Visualizador 3D do tablet industrial Minefy (portal institucional).
// Carregado somente quando o visitante pede "Explorar em 3D": a home e o catálogo
// abrem esta página em um iframe de mesma origem, removido ao fechar.
// Idioma: ?lang=pt-BR|en|es|zh-CN. Sem WebGL, a vista estática mantém todos os textos.
import {icon} from './icones.js';
import {chapters as shape,gallery as photos,rearPins} from './dados.js';
import {stillFrom,motionMessage} from './calma.js';

const LANGS=['pt-BR','en','es','zh-CN'];
const asked=new URLSearchParams(location.search).get('lang');
const lang=LANGS.includes(asked)?asked:'pt-BR';
const tx=(await import('./i18n/'+lang+'.js')).default;
const U=tx.ui;
document.documentElement.lang=lang;document.title=tx.title;
document.querySelector('meta[name=description]').content=tx.description;
const ch=shape.map((c,i)=>({...c,...tx.chapters[i],pins:c.pins.map((p,j)=>[p[0],p[1],tx.chapters[i].pins[j],...p.slice(2)])}));
const gallery=photos.map((key,i)=>[key,...tx.gallery[i]]);
const rear=rearPins.map((p,i)=>[p[0],p[1],tx.rear[i],...p.slice(2)]);

const midia=name=>'midia/'+name+'.webp';
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q));
all('[data-t]').forEach(el=>{el.textContent=U[el.dataset.t]});
all('[data-aria]').forEach(el=>el.setAttribute('aria-label',U[el.dataset.aria]));
all('[data-title]').forEach(el=>{el.title=U[el.dataset.title]});
$('noscript').textContent=U.noscript;
const stage=$('.viewer'),canvas=$('#product'),poster=$('#poster'),notes=$('#notes'),slider=$('#split'),main=$('main'),dlg=$('#details');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
// Parado quando o sistema pede menos movimento ou a página que abriu a vista está pausada.
let still=stillFrom(location.search);
const calm=()=>reduced.matches||still;
const markStill=()=>document.documentElement.classList.toggle('still',calm());
markStill();reduced.addEventListener('change',markStill);
addEventListener('message',e=>{const s=motionMessage(e,location.origin,window.parent);if(s!==null){still=s;markStill()}});
const lerp=(a,b,k)=>a+(b-a)*k, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
let chapter=0,model,pose=[-20,12,0,0],raf,drag,picture=0,custom=null,started=false,inMotion=false,views=null;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const table=rows=>rows.map(row=>'<div><dt>'+esc(row[0])+'</dt><dd>'+esc(row[1])+'</dd></div>').join('');
const num=n=>('0'+n).slice(-2);
const sections=$('#sections');
all('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
sections.innerHTML=ch.map((c,i)=>'<button data-id="'+i+'">'+icon(c.icon)+esc(c.short)+'</button>').join('');
const buttons=all('#sections button');
// Câmeras fixas: [rumo, inclinação, separação, placa isolada].
const VIEWS=[[45,20,1,0],[13,7,.115,0],[22,16,1,1],[-14,21,1,1],[161,12,0,0],[201,10,0,0],[192,10,0,0],[171,9,0,0],[150,24,0,0]];
const camera={front:[0,0,0,0],open:VIEWS[0],back:[180,2,0,0]};
const backs={front:'frente',open:'explodida',back:'conexoes'};
function points(){
 const list=custom==='back'?rear:custom==='open'?ch[0].pins:custom==='front'?ch[1].pins:custom?[]:ch[chapter].pins;
 const w=stage.clientWidth,h=stage.clientHeight;
 if(inMotion||!model||!w||!h){notes.classList.add('moving');return}
 notes.classList.remove('moving');
 const parts=[],paths=[];
 list.forEach(([layer,xyz,txt,lx,ly,dest])=>{
  const [x,y]=model.pos(layer,xyz);
  if(x<0||y<0||x>w||y>h)return;
  const link=dest!==undefined&&dest!==chapter,tag=link?'button':'span';
  const labelW=(txt.length*(w<510?5.5:7.2)+(link?30:18))/2;
  const X=clamp(lx*w,labelW+3,w-labelW-3),Y=clamp(ly*h,17,h-17);
  const bend=Y+(y>Y?1:-1)*Math.min(24,Math.abs(y-Y)*.42);
  paths.push('<path d="M'+x+','+y+' L'+X+','+bend+' V'+Y+'"/>');
  const el=(cls,X,Y,label,hidden)=>'<'+tag+' class="'+cls+'" style="left:'+X+'px;top:'+Y+'px" '+(link?'data-target="'+dest+'" aria-label="'+esc(U.see+txt)+'"':'')+(hidden?' tabindex="-1" aria-hidden="true"':'')+'>'+label+'</'+tag+'>';
  parts.push(el('pin',x,y,'',true),el('call',X,Y,esc(txt)+(link?'<em>›</em>':''),false));
 });
 $('#lines').innerHTML=paths.join('');$('#points').innerHTML=parts.join('');
}
function updateSlider(){
 slider.value=Math.round(pose[2]*100);
 slider.style.setProperty('--pct',slider.value+'%');slider.setAttribute('aria-valuetext',slider.value+U.splitValue);
}
function viewState(){
 all('[data-view]').forEach(el=>{
  const which=custom||(chapter===0?'open':chapter===1?'front':chapter>3?'back':'');
  el.setAttribute('aria-pressed',String(el.dataset.view===which))
 })
}
function paint(){
 if(!model)return;
 const mix=.84+.10*pose[2]*(1-pose[3]);
 model.paint(pose,{fill:Math.min(.945,mix)});
 updateSlider();
}
function resize(){
 if(!model)return;
 model.resize(stage.clientWidth,stage.clientHeight,Math.min(2.3,Math.max(1.4,devicePixelRatio)));
 paint();points()
}
function stop(){cancelAnimationFrame(raf);inMotion=false}
function fly(target,duration=870){
 if(!model)return;
 stop();
 const init=[...pose],end=[...target],start=performance.now();
 end[0]=init[0]+(((end[0]-init[0])%360+540)%360-180);
 inMotion=true;notes.classList.add('moving');
 const tick=t=>{
  const u=calm()||!duration?1:clamp((t-start)/duration,0,1);
  const k=u*u*u*(10+u*(-15+6*u));
  pose=init.map((x,i)=>lerp(x,end[i],k));paint();
  if(u<1)raf=requestAnimationFrame(tick);
  else{inMotion=false;pose=[...target];paint();points()}
 };
 tick(start);
}
function focusChapter(id,scroll=false){
 started=true;chapter=(id+ch.length)%ch.length;custom=null;
 const c=ch[chapter],n=(chapter+1)%ch.length;
 $('#field').textContent=c.eyebrow;$('h1').textContent=c.title;$('#lead').textContent=c.text;$('#facts').innerHTML=table(c.facts);
 $('#counter').innerHTML='<b>'+num(chapter+1)+'</b> / '+num(ch.length);
 $('#next span').textContent=tx.next[n];
 $('#next').setAttribute('aria-label',U.nextPrefix+tx.next[n]);
 $('#related').hidden=!c.extra;
 if(c.extra)$('#related').innerHTML=esc(U.see+tx.related[c.extra])+icon('open');
 buttons.forEach((el,i)=>el.setAttribute('aria-current',String(i===chapter)));
 if(scroll&&sections.scrollWidth>sections.clientWidth){
  const item=buttons[chapter];
  sections.scrollTo({left:item.offsetLeft-sections.offsetLeft-(sections.clientWidth-item.offsetWidth)/2,behavior:calm()?'instant':'smooth'});
 }
 if(scroll&&matchMedia('(max-width:900px)').matches&&stage.getBoundingClientRect().top<0&&!main.classList.contains('full'))$('.tools').scrollIntoView({block:'start',behavior:calm()?'instant':'smooth'});
 if(scroll&&!calm())$('#copy').animate([{opacity:.36,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:300});
 canvas.setAttribute('aria-label',c.alt+U.keys);
 if(!model){poster.alt=c.alt;poster.src=midia(c.img)}
 viewState();fly((views||VIEWS)[chapter]);
}
function setView(id){
 started=true;
 if(id==='open'&&chapter!==0)focusChapter(0);
 custom=id;viewState();
 canvas.setAttribute('aria-label',(id==='open'?ch[0].alt:U.viewAlt[id])+U.keys);
 if(!model){poster.src=midia(backs[id]);poster.alt=U.viewAlt[id];return}
 fly(camera[id]);
}
function setFull(on){
 main.classList.toggle('full',on);
 const btn=$('#expand');btn.innerHTML=icon(on?'reduce':'expand');btn.title=on?U.reduce:U.expand;btn.setAttribute('aria-label',btn.title);
 requestAnimationFrame(resize)
}
function manual(){started=true;stop();custom='manual';viewState();notes.classList.add('moving')}
canvas.addEventListener('pointerdown',e=>{
 if(!model||!e.isPrimary||e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,start:[...pose],id:e.pointerId};
});
canvas.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.abs(dx)+Math.abs(dy)<3)return;manual();
 pose=[drag.start[0]-dx*246/stage.clientWidth,clamp(drag.start[1]+dy*.31,-72,72),...drag.start.slice(2)];paint();
});
canvas.addEventListener('lostpointercapture',()=>{drag=null});
canvas.addEventListener('keydown',e=>{
 if(e.key==='Home'){e.preventDefault();focusChapter(chapter);return}
 const move={ArrowLeft:[12,0],ArrowRight:[-12,0],ArrowDown:[0,-9],ArrowUp:[0,9]}[e.key];
 if(move){e.preventDefault();manual();pose[0]+=move[0];pose[1]=clamp(pose[1]+move[1],-72,72);paint()}
});
slider.oninput=()=>{
 manual();const k=+slider.value/100;
 const a=(pose[0]%360+360)%360;
 const back=a>90&&a<270;
 const sign=(back?a>180:a<=90)?1:-1;
 const yaw=(back?180:0)+sign*lerp(16,45,k);
 pose=[yaw,lerp(10,20,k),k,0];paint()
};
$('#fold').onclick=()=>setView('front');$('#unfold').onclick=()=>setView('open');
$('#reset').onclick=()=>focusChapter(chapter);
$('#expand').onclick=()=>setFull(!main.classList.contains('full'));
all('[data-view]').forEach(el=>el.onclick=()=>setView(el.dataset.view));
buttons.forEach((el,i)=>el.onclick=()=>focusChapter(i,true));
$('#next').onclick=()=>focusChapter(chapter+1,true);
$('#prev').onclick=()=>focusChapter(chapter-1,true);
$('#points').onclick=e=>{const btn=e.target.closest('[data-target]');if(btn)focusChapter(+btn.dataset.target,true)};
function dialog(title,html){
 $('#modalTitle').textContent=title;$('#body').innerHTML=html;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function showGallery(index=0){
 picture=(index+gallery.length)%gallery.length;
 const [key,title,desc]=gallery[picture];
 const active=dlg.open?document.activeElement.dataset.jump:null;
 dialog(U.gallery,'<div class="photo"><button class="switch" data-jump="-1" aria-label="'+esc(U.prevPhoto)+'">'+icon('left')+'</button><img src="'+midia(key)+'" alt="'+esc(title)+'"><button class="switch" data-jump="1" aria-label="'+esc(U.nextPhoto)+'">'+icon('right')+'</button></div><div aria-live="polite"><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p></div><div class="thumbs">'+gallery.map(([k,t],i)=>'<button aria-label="'+esc(t)+'" data-photo="'+i+'" aria-current="'+(i===picture)+'"><img alt="" src="'+midia(k)+'"></button>').join('')+'</div>');
 all('[data-photo]').forEach((btn,i)=>btn.onclick=()=>showGallery(i));
 all('[data-jump]').forEach(btn=>btn.onclick=()=>showGallery(picture+Number(btn.dataset.jump)));
 const cur=$('.thumbs [aria-current=true]');$('.thumbs').scrollLeft=cur.offsetLeft-$('.thumbs').offsetLeft-$('.thumbs').clientWidth/2+cur.clientWidth/2;
 if(active)$(active==='1'?'.switch:last-child':'.switch:first-child').focus({preventScroll:true});
 else if(active===undefined)cur.focus({preventScroll:true})
}
$('#gallery').onclick=()=>showGallery();
$('#related').onclick=()=>showGallery(ch[chapter].extra);
$('#sheet').onclick=()=>dialog(U.sheet,tx.specs.map(([name,rows])=>'<h3>'+esc(name)+'</h3><dl>'+table(rows)+'</dl>').join('')+'<p class="foot">'+esc(U.sheetFoot)+'</p>');
$('#close').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg&&e.clientX!==0){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()}};
document.addEventListener('keydown',e=>{
 if(dlg.open){
  if($('.thumbs')&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();showGallery(picture+(e.key==='ArrowRight'?1:-1))}
  return
 }
 if(e.key==='Escape'){
  if(main.classList.contains('full'))setFull(false);
  // Encaminha o Escape ao diálogo do portal que hospeda o iframe.
  else if(parent!==window)parent.postMessage({type:'minefy-tablet-3d',action:'close'},location.origin);
 }
 if(e.target!==canvas&&e.target!==slider&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();focusChapter(chapter+(e.key==='ArrowLeft'?-1:1),true)}
});
let gone=false;
function fallback(){
 gone=true;stop();model=null;canvas.hidden=true;notes.hidden=true;$('.controls').hidden=true;$('#fallback').hidden=false;poster.hidden=false;focusChapter(chapter);
 document.documentElement.dataset.viewer='static';
}
canvas.addEventListener('webglcontextlost',fallback);
focusChapter(0);started=false;
(async()=>{
 try{
  const probe=document.createElement('canvas');
  if(new URLSearchParams(location.search).has('static')||!probe.getContext('webgl2')){fallback();return}
  const {cena,views:v}=await import('./cena.js');views=v;
  const ready=await cena(canvas,{marca:'midia/marca.png',tela:'midia/visor.webp'});
  // Contexto perdido durante a inicialização: a vista estática já assumiu e não volta o canvas.
  if(gone)return;
  model=ready;canvas.hidden=false;
  if(started||calm())pose=[...(camera[custom]||views[chapter])];
  resize();poster.hidden=true;
  new ResizeObserver(resize).observe(stage);
  if(!started)fly(views[0],1960);else points();
  document.documentElement.dataset.viewer='3d';
 }catch(error){console.warn('Visualização estática ativada.',error);fallback()}
})();
