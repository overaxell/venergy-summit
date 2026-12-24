// Движение и интерактив. Без скрипта или при «уменьшить движение» страница работает как обычно.
(()=>{
window.motionReady=true;
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const OUT='cubic-bezier(.16,1,.3,1)',INOUT='cubic-bezier(.77,0,.175,1)';

// Солнце идёт по дуге вместе с программой
const day=$('.day');
if(day){
  const rows=$$('.agenda-row'),clip=$('.agenda-clip'),arc=$('.day-arc',day),lit=$('.day-lit',day),sun=$('.day-sun',day),label=$('.day-time',day);
  const L=arc.getTotalLength(),mins=t=>{const[h,m]=t.split(':');return h*60+ +m;},a=mins('08:30'),b=mins('17:00');
  lit.style.strokeDasharray=L;
  let now=a,goal=a,raf=0,active=null;
  const show=()=>{const k=(now-a)/(b-a),p=arc.getPointAtLength(L*k),m=Math.round(now);
    sun.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${k*270})`);lit.style.strokeDashoffset=L*(1-k);
    label.textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
  const step=()=>{raf=0;now+=(goal-now)*.13;if(Math.abs(goal-now)<.5)now=goal;show();if(now!==goal)raf=requestAnimationFrame(step);};
  const pick=()=>{const line=innerHeight*.42,end=clip.getBoundingClientRect().bottom;let cur=rows[0];
    for(const r of rows){const y=r.getBoundingClientRect().top;if(y<=line&&y<end-60)cur=r;}
    const past=end<=line,key=past?'end':cur;if(key===active)return;
    $('.is-now')?.classList.remove('is-now');active=key;cur.classList.add('is-now');
    goal=past||cur===rows[rows.length-1]?b:/^\d/.test($('.agenda-time',cur).textContent)?mins($('.agenda-time',cur).textContent.slice(0,5)):goal;
    if(calm){now=goal;show();}else if(!raf)raf=requestAnimationFrame(step);};
  let queued=0;const ask=()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;pick();});};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
  show();pick();
}

// «Показать полностью»
const all=$('.agenda-all'),fold=$('.agenda-clip'),more=$('.agenda-more'),btn=$('button',more),word=$('span',btn);
const short=()=>innerWidth>1080?Math.max(420,$('.program-head').offsetHeight-parseFloat(getComputedStyle(all).paddingTop)*2-more.offsetHeight):560;
let folded=true,glide=null;
more.hidden=false;all.classList.add('is-folded');fold.classList.add('is-short');fold.style.height=short()+'px';
addEventListener('resize',()=>{if(folded&&!glide)fold.style.height=short()+'px';});
if(calm)root.classList.remove('motion');

// Плавная прокрутка колесом. На телефоне остаётся родная
const lenis=!calm&&window.Lenis?new Lenis({autoRaf:true,lerp:.11,anchors:false}):null;
btn.addEventListener('click',e=>{
  const from=fold.offsetHeight;glide?.cancel();folded=!folded;
  word.textContent=folded?'Показать полностью':'Свернуть';btn.setAttribute('aria-expanded',String(!folded));
  fold.classList.add('is-short');fold.style.height='auto';const to=folded?short():fold.offsetHeight;
  const done=()=>{glide=null;all.classList.toggle('is-folded',folded);fold.classList.toggle('is-short',folded);fold.style.height=folded?to+'px':'';lenis?.resize();dispatchEvent(new Event('scroll'));};
  if(!folded)all.classList.remove('is-folded');
  // Сворачиваем: возвращаем к началу программы, чтобы человек не оказался в другом блоке
  if(folded){const y=$('#program').getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(root).scrollPaddingTop);
    if(scrollY>y){if(lenis&&e.detail)lenis.scrollTo(y,{duration:.9});else scrollTo({top:y,behavior:'instant'});}}
  if(calm||!e.detail){done();return;}
  fold.style.height=to+'px';
  glide=fold.animate([{height:from+'px'},{height:to+'px'}],{duration:Math.min(1200,520+Math.abs(to-from)*.35),easing:'cubic-bezier(.32,.12,.24,1)'});glide.onfinish=done;
});
if(calm)return;

document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!lenis||!a||!e.detail||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();
  const y=t.id==='top'?0:t.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(root).scrollPaddingTop);
  lenis.scrollTo(y,{duration:1.3,easing:x=>x<.5?8*x**4:1-(-2*x+2)**4/2});history.pushState(null,'',a.hash);
  t.tabIndex=-1;t.focus({preventScroll:true});
});

// Прокрутка текста и стрелок при наведении
$$('.header .button,.hero-foot .button,.header>nav>a:not(.button)').forEach(a=>{
  const t=a.textContent;a.innerHTML='<span class="roll"><span></span></span>';const s=a.querySelector('.roll>span');s.textContent=t;s.dataset.text=t;});
$$('.pill.white svg').forEach(s=>{const w=document.createElement('span');w.className='swap';w.setAttribute('aria-hidden','true');s.replaceWith(w);w.append(s,s.cloneNode(true));});

// Заголовок выезжает строками, после анимации разметка возвращается прежней
const lines=(el,delay=0)=>{
  const src=el.innerHTML,words=el.textContent.trim().split(/[ \n]+/);
  el.innerHTML=words.map(w=>`<span class="w">${w.replace(/&/g,'&amp;')}</span>`).join(' ');
  const rows=[];let top=null;
  for(const w of $$('.w',el)){if(top===null||Math.abs(w.offsetTop-top)>4){rows.push([]);top=w.offsetTop;}rows[rows.length-1].push(w.textContent);}
  el.innerHTML=rows.map(r=>`<span class="line"><span>${r.join(' ').replace(/&/g,'&amp;')}</span></span>`).join(' ');
  el.classList.add('is-in','is-split');
  const all=$$('.line>span',el).map((s,i)=>s.animate([{transform:'translateY(112%)'},{transform:'none'}],{duration:950,delay:delay+i*90,easing:OUT,fill:'backwards'}).finished);
  Promise.all(all).then(()=>{el.innerHTML=src;el.classList.remove('is-split');}).catch(()=>{el.innerHTML=src;el.classList.remove('is-split');});
};
const once=(els,fn,opt)=>{const io=new IntersectionObserver(es=>{es.filter(e=>e.isIntersecting).forEach((e,i)=>{io.unobserve(e.target);fn(e.target,i);});},opt);els.forEach(e=>io.observe(e));};
document.fonts.ready.then(()=>{
  lines($('.hero h1'),120);
  $$('.hero-lead,.hero-foot').forEach((e,i)=>{e.classList.add('is-in');e.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:900,delay:420+i*110,easing:OUT,fill:'backwards'});});
  once($$('main h2'),e=>lines(e),{rootMargin:'0px 0px -12% 0px'});
});
// Ромбы поворачиваются на место, плитки поднимаются, фото раскрываются
once($$('.sign'),(e,i)=>e.animate([{transform:'rotate(-90deg) scale(.6)'},{transform:'none'}],{duration:1100,delay:120+i*110,easing:OUT,fill:'backwards'}),{rootMargin:'0px 0px -6% 0px'});
once($$('.topic,.offer>.tile'),(e,i)=>{e.classList.add('is-in');e.animate([{opacity:0,transform:'translateY(56px)'},{opacity:1,transform:'none'}],{duration:950,delay:i*80,easing:OUT,fill:'backwards'});},{rootMargin:'0px 0px -6% 0px'});
once([...$$('.person'),$('.venue')],box=>{const e=$('.person-photo,.venue-photo',box);e.classList.add('is-in');const r=getComputedStyle(e).borderTopLeftRadius;
  e.animate([{clipPath:`inset(100% 0 0 0 round ${r})`},{clipPath:`inset(0 0 0 0 round ${r})`}],{duration:1150,easing:INOUT,fill:'backwards'});
  $$('img,.venue-img',e).forEach(m=>m.animate([{scale:1.18},{scale:1}],{duration:1700,easing:OUT}));},{rootMargin:'0px 0px -22% 0px'});

once([$('.venue')],e=>e.classList.add('is-near'),{rootMargin:'1400px 0px'});

// Лёгкий параллакс узора и фото зала
const par=[...$$('.venue-img')].map(e=>[e,44]);let pq=0;
const move=()=>{pq=0;for(const[e,n]of par){const q=e.parentElement.getBoundingClientRect();if(q.bottom<0||q.top>innerHeight)continue;
  const k=(q.top+q.height/2-innerHeight/2)/(innerHeight/2+q.height/2);e.style.translate=`0 ${(-k*n).toFixed(1)}px`;}};
addEventListener('scroll',()=>{if(!pq)pq=requestAnimationFrame(move);},{passive:true});move();
})();
