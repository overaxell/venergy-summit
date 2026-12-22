// Визуальная часть редизайна. Форма, телефон, ПИН и пауза анимации остаются в app.js.
(()=>{
const hero=document.querySelector(".hero"),header=document.querySelector('.header'),menu=document.querySelector('.menu');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');

// На телефоне кнопка в шапке появляется, когда главная ушла с экрана
new IntersectionObserver(([e])=>header.classList.toggle('cta-off',e.isIntersecting),{rootMargin:'-84px 0px 0px 0px'}).observe(hero.querySelector('.hero-actions'));

// Мобильное меню
menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false;});
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false;});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}});

// Стеклянная панель с вкладкой
const glass=document.querySelector('.glass'),tab=glass.querySelector('.glass-tab');
const shape=new ResizeObserver(()=>{
  glass.style.setProperty('--photo-h',glass.parentElement.offsetHeight+'px');
  const w=glass.offsetWidth,h=glass.offsetHeight,r=parseFloat(getComputedStyle(glass).borderTopLeftRadius),t=56,s=64;
  const x=Math.min(tab.offsetLeft+tab.offsetWidth+8,w-r-s);
  const p=`M0 ${h-r}V${r}A${r} ${r} 0 0 1 ${r} 0H${x}C${x+s*.5} 0 ${x+s*.5} ${t} ${x+s} ${t}H${w-r}A${r} ${r} 0 0 1 ${w} ${t+r}V${h-r}A${r} ${r} 0 0 1 ${w-r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h-r}Z`;
  glass.style.clipPath=`path("${p}")`;
});shape.observe(glass);shape.observe(glass.parentElement);

// Поле солнечных панелей: нарисовано кодом, ячейки загораются от «солнца» под курсором
const phone=matchMedia('(max-width:760px)');
const canvas=hero.querySelector('canvas'),gl=canvas.getContext('webgl',{antialias:false,alpha:false});
if(!gl||!gl.getExtension('OES_standard_derivatives')){canvas.remove();return;}
const N=14,vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const fs=`#extension GL_OES_standard_derivatives : enable
precision highp float;uniform vec2 r;uniform float t,split,zoom;uniform vec3 h[${N}];uniform vec4 box[3],block;uniform vec2 off;uniform vec3 view;uniform float dim;
float rnd(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
void main(){
  vec2 uv=gl_FragCoord.xy/r;float asp=r.x/(r.y*(1.-split));vec2 q=vec2(uv.x,(uv.y-split)/(1.-split));
  vec2 p=(q-.5)*vec2(asp,1.)*2.;
  float ca=cos(view.x),sa=sin(view.x);p=mat2(ca,-sa,sa,ca)*p;
  float cp=cos(view.y),sp=sin(view.y);vec3 d=vec3(p.x,p.y*cp-2.3*sp,-p.y*sp-2.3*cp);
  float k=zoom/max(.05,-d.y);vec2 w=mat2(cos(view.z),-sin(view.z),sin(view.z),cos(view.z))*(d.xz*k)+off;
  vec2 size=vec2(6.,10.),per=size+vec2(.55,.75),id=floor(w/per),c=w-id*per;
  vec2 cell=floor(c),f=c-cell,mid=id*per+cell+.5;float px=max(fwidth(w.x),fwidth(w.y));
  float inside=step(c.x,size.x)*step(c.y,size.y);
  // Свет: сумма следа курсора, считается на целую ячейку
  float L=0.,G=0.;for(int i=0;i<${N};i++){vec2 e=mid-h[i].xy,g=w-h[i].xy;L+=h[i].z*exp(-dot(e,e)/11.);G+=h[i].z*exp(-dot(g,g)/30.);}
  float n=rnd(cell+id*17.);L=min(L,1.15)*(.80+.28*n+.08*sin(t*1.7+n*40.));G=min(G,1.);
  // Под текстом свет приглушён: прямоугольники строк приходят из разметки
  float quiet=1.;for(int i=0;i<3;i++){vec2 e=max(abs(gl_FragCoord.xy-box[i].xy)-box[i].zw,0.);quiet=min(quiet,smoothstep(.012,.13,length(e)/r.y));}
  float soft=mix(.40,1.,quiet);L*=soft;G*=soft;
  // Панели под текстом выключены целиком
  float on=1.-step(block.x-.5,id.x)*step(id.x,block.z+.5)*step(block.y-.5,id.y)*step(id.y,block.w+.5);L*=on;G*=on;
  vec2 a=abs(f-.5);float edge=max(max(a.x,a.y),(a.x+a.y)*.62);float body=1.-smoothstep(.455-px,.455+px,edge);
  float bus=0.;for(int i=0;i<3;i++){float x=.2+.3*float(i);bus=max(bus,1.-smoothstep(.012,.012+px*1.2,abs(f.x-x)));}
  float sheen=.5+.5*sin(w.x*.10-w.y*.16+t*.22);
  vec3 dark=mix(vec3(0.,.085,.150),vec3(0.,.165,.262),.35*n+.55*sheen);
  vec3 green=vec3(.02,.44,.20),lime=vec3(.66,.94,.02);
  vec3 lit=mix(green,lime,smoothstep(.38,.92,L));
  vec3 cellc=mix(dark,lit,smoothstep(.04,.55,L));
  cellc+=bus*mix(vec3(.03,.09,.12),vec3(.10,.10,.02),smoothstep(.2,.8,L));
  vec3 back=mix(vec3(.05,.24,.33),vec3(.80,1.,.45),smoothstep(.1,1.,L)*.8);
  vec3 col=mix(back,cellc,body);
  float fr=min(min(c.x,size.x-c.x),min(c.y,size.y-c.y));
  col=mix(col,mix(vec3(.16,.36,.45),vec3(.85,1.,.6),G*.8),(1.-smoothstep(.05,.05+px,fr))*.8);
  vec3 gap=mix(vec3(0.,.035,.065),vec3(.04,.20,.08),G);
  col=mix(gap,col,inside);col+=vec3(.10,.17,.0)*G*.35;
  // Дальние ячейки мельче пикселя: сливаем в ровный тон, чтобы не рябило
  col=mix(col,mix(dark*1.1,lit,smoothstep(.04,.6,L)),smoothstep(.16,.42,px));
  col*=(.66+.34*quiet)*mix(dim,1.,on);
  if(split>0.)col=mix(vec3(0.,.125,.205),col,smoothstep(split+.02,split+.26,uv.y));
  gl_FragColor=vec4(col,1.);
}`;
const sh=(type,src)=>{const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);return o;};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){canvas.remove();return;}
gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const u=n=>gl.getUniformLocation(pr,n),ur=u('r'),ut=u('t'),us=u('split'),uz=u('zoom'),uh=u('h[0]'),ub=u('box[0]'),uk=u('block'),uo=u('off'),uv=u('view'),ud=u('dim'),PX=6.55,PY=10.75;
let ox=0,oy=0;
// Ракурс: наклон кадра, угол камеры, поворот поля. На компьютере подобран так, чтобы текст целиком лёг на одну панель
const VIEW=[.30,.86,0],WIDE=[-.4,.7,.6];let view=VIEW;
// Телефон: свет под строками приглушён. Шире: текст лежит на блоке целых панелей (6 на компьютере, 4 на планшете), они не светятся
const boxes=()=>{const q=canvas.getBoundingClientRect(),d=canvas.width/q.width,o=[],P=[];
  for(const s of['.hero h1','.hero-lead','.event-date']){const g=document.createRange();g.selectNodeContents(hero.querySelector(s));const b=g.getBoundingClientRect();
    if(phone.matches)o.push((b.left+b.width/2-q.left)*d,(q.bottom-b.top-b.height/2)*d,b.width/2*d,b.height/2*d);
    else{o.push(-9e4,-9e4,1,1);for(const x of[b.left-12,b.right+16])for(const y of[b.top-8,b.bottom+8])P.push([(x-q.left)/q.width,(q.bottom-y)/q.height]);}}
  gl.uniform4fv(ub,new Float32Array(o));ox=oy=0;view=!phone.matches&&q.width>1080?WIDE:VIEW;gl.uniform3fv(uv,view);gl.uniform1f(ud,view===WIDE?1:.72);let block=[1,1,0,0],best=1e9;
  if(!phone.matches){
    const wide=q.width>1080,sizes=wide?[[1,1],[1,2],[2,1],[2,2],[3,2]]:[[2,2]],grid=[];for(let i=.5;i<30;i++)for(let j=.5;j<18;j++)grid.push([i/30,j/18]);
    // Проекция сохраняет прямые, поэтому хватает углов строк
    for(const[cols,rows]of sizes){if(best<1e9)break;
    for(let z=wide?3:6.5;z<=24;z+=wide?.25:.5){zoom=z;ox=oy=0;const T=P.map(p=>land(...p)),Q=grid.map(p=>land(...p));
      for(let a=0;a<16;a++)for(let b=0;b<16;b++){const X=a/16*PX,Y=b/16*PY,I=T.map(p=>Math.floor((p[0]+X)/PX)),J=T.map(p=>Math.floor((p[1]+Y)/PY));
        const i0=Math.min(...I),i1=Math.max(...I),j0=Math.min(...J),j1=Math.max(...J);if(i1-i0+1!==cols||j1-j0+1!==rows)continue;
        // Крайняя строка не должна задевать щель за рамой
        if(wide&&T.some(p=>p[0]+X-i1*PX>5.95||p[1]+Y-j1*PY>9.95))continue;
        const seen=new Array(cols*rows).fill(0);let dark=0;for(const p of Q){const i=Math.floor((p[0]+X)/PX)-i0,j=Math.floor((p[1]+Y)/PY)-j0;if(i>=0&&i<cols&&j>=0&&j<rows){dark++;seen[j*cols+i]++;}}
        const cost=dark+(seen.reduce((t,v)=>t+Math.max(0,14-v),0))*4;if(cost<best){best=cost;block=[i0,j0,i1,j1,z,X,Y];}}}}
    [zoom,ox,oy]=best<1e9?block.slice(4):[14.5,0,0];}
  gl.uniform4f(uk,...block.slice(0,4));gl.uniform2f(uo,ox,oy);gl.uniform1f(uz,zoom);trail.fill(0);};
const trail=new Float32Array(N*3);let time=0,last=0,slot=1,since=0,sx=.72,sy=.74,tx=sx,ty=sy,hover=false,split=0,zoom=14.5;
// Та же проекция, что в шейдере: точка экрана → точка на поле
const land=(x,y)=>{const asp=canvas.width/(canvas.height*(1-split));let px=(x-.5)*asp*2,py=((y-split)/(1-split)-.5)*2;
  const ca=Math.cos(view[0]),sa=Math.sin(view[0]);[px,py]=[ca*px+sa*py,-sa*px+ca*py];
  const cp=Math.cos(view[1]),sp=Math.sin(view[1]),dy=py*cp-2.3*sp,dz=-py*sp-2.3*cp,k=zoom/Math.max(.05,-dy);const a=px*k,b=dz*k,cs=Math.cos(view[2]),ss=Math.sin(view[2]);return[cs*a+ss*b+ox,-ss*a+cs*b+oy];};
const draw=()=>{const[x,y]=land(sx,sy);trail[0]=x;trail[1]=y;trail[2]=1;gl.uniform1f(ut,time);gl.uniform3fv(uh,trail);gl.drawArrays(gl.TRIANGLES,0,3);};
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  hero.addEventListener('pointermove',e=>{const q=hero.getBoundingClientRect();tx=(e.clientX-q.left)/q.width;ty=1-(e.clientY-q.top)/q.height;hover=true;});
  hero.addEventListener('pointerleave',()=>{hover=false;});
}
new ResizeObserver(()=>{const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(3.2e6/(w*h||1)));
  canvas.width=w*dpr;canvas.height=h*dpr;gl.viewport(0,0,canvas.width,canvas.height);split=phone.matches?.50:0;zoom=phone.matches?11.5:14.5;
  gl.uniform2f(ur,canvas.width,canvas.height);gl.uniform1f(us,split);gl.uniform1f(uz,zoom);boxes();draw();canvas.classList.add('is-on');}).observe(canvas);
const moving=()=>hero.classList.contains('ambient-active')&&!document.body.classList.contains('motion-paused')&&!reduce.matches;
let raf=0;
const tick=now=>{raf=0;if(!moving())return;
  if(!hover&&now-last<30){raf=requestAnimationFrame(tick);return;}
  const dt=Math.min(.05,(now-last)/1000);last=now;time+=dt;
  // Без курсора солнце само обходит поле
  if(!hover){tx=split?.5+.36*Math.sin(time*.55):(view===WIDE?.68+.13*Math.sin(time*.42):.76+.17*Math.sin(time*.42));ty=split?.80+.11*Math.sin(time*.83):(view===WIDE?.62+.18*Math.sin(time*.63+1):.72+.18*Math.sin(time*.63+1));}
  const k=1-Math.exp(-dt*(hover?11:2.2));sx+=(tx-sx)*k;sy+=(ty-sy)*k;
  // След: ячейки остывают примерно секунду
  const cool=Math.exp(-dt*1.9);for(let i=1;i<N;i++)trail[i*3+2]*=cool;
  since+=dt;if(since>.075){since=0;const[x,y]=land(sx,sy),b=((slot+N-3)%(N-1))+1;if(Math.hypot(x-trail[b*3],y-trail[b*3+1])>.8){trail[slot*3]=x;trail[slot*3+1]=y;trail[slot*3+2]=.8;slot=slot%(N-1)+1;}}
  draw();raf=requestAnimationFrame(tick);};
const wake=()=>{if(!raf&&moving()){last=performance.now();raf=requestAnimationFrame(tick);}};
const mo=new MutationObserver(wake);mo.observe(hero,{attributes:true,attributeFilter:['class']});mo.observe(document.body,{attributes:true,attributeFilter:['class']});
reduce.addEventListener('change',wake);wake();
document.fonts.ready.then(()=>{boxes();draw();setTimeout(()=>{boxes();draw();},1600);});
})();
