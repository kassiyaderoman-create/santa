/* The scroll position, guided playback and direct manipulation drive the same timeline. */
(() => {
'use strict';
const $=id=>document.getElementById(id), story=$('story'), screen=$('screen'), gallery=$('collection');
const track=$('track'), slider=track.firstElementChild, pointer=$('cursor'), label=pointer.firstElementChild;
const music=$('music'), sound=$('sound'), header=$('header'), css=document.documentElement.style;
const c=screen.getContext('2d',{alpha:false}), clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
const mix=(a,b,f)=>a+(b-a)*f, norm=(v,a,b)=>clamp((v-a)/(b-a));
const ease=(v,a,b)=>{const r=norm(v,a,b);return r*r*(3-2*r)};
const END=21.266, params=new URLSearchParams(location.search);
const stops=[0,5.78,8.13,8.98,9.97,11.9,13.34,14.72,16.08,16.61,17.54,18.78,19.89,20.72,END];
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let w,h,scale,flavor=0,hover=-1,view='story',overUI=false;
let playing=location.hash==='#play'||params.has('play'),t=clamp(Number(params.get('t'))||0,0,END),target=t;
let clock=0,last=0,moveTime=0,holdTime=0,hold=null,touch=null,pressing=false,progressScale=1;
let seen=false,mode='',lastMode='',wasDark,lastPosition,settleTimer;
const pen={x:.525,y:.865},aim={...pen}, trail=[];
function resize(){
  w=innerWidth;h=innerHeight;scale=Math.min(window.devicePixelRatio||1,2,1930/w,1536/h);
  screen.width=Math.round(w*scale);screen.height=Math.round(h*scale);
  c.setTransform(scale,0,0,scale,0,0);c.imageSmoothingQuality='high';
}
resize();window.addEventListener('resize',resize);
function palette(logo,soundDark,progressDark){
  const key=[logo,soundDark,progressDark].join('');
  if(key===wasDark)return;wasDark=key;
  css.setProperty('--brand',logo?'#110d11':'#f5e6d8');
  css.setProperty('--sound',soundDark?'#110d11':'#f5e6d8');
  css.setProperty('--bar',progressDark?'#110d11':'#d7090f');
}
function updateTrack(){
  const progress=norm(t,4.15,END);
  const pos=view==='collection'?.976:.246+progress*.682;
  const top=(1-(w<h?.09:.124))*pos;
  slider.style.transform='translateY('+(top/(w<h?.09:.124)*100)+'%)';
  const value=Math.round((view==='collection'?1:progress)*100);
  if(value!==lastPosition)track.setAttribute('aria-valuenow',String(value));
  lastPosition=value;
}
function changeView(section,reset=false){
  clearTimeout(settleTimer);
  playing=false;touch=null;pressing=false;hold=null;view=section;
  const show=section==='collection';gallery.hidden=!show;story.hidden=show;
  $('collectionTab').removeAttribute('aria-current');$('experienceTab').removeAttribute('aria-current');
  $(show?'collectionTab':'experienceTab').setAttribute('aria-current','page');
  if(show){window.openCollection(flavor);palette(true,true,true)}
  else{
    window.closeCollection();
    if(reset){t=target=0;pen.x=aim.x=.525;pen.y=aim.y=.865;trail.length=0;seen=false}
    render(.016);
  }
  updateTrack();
}
$('collectionTab').onclick=()=>{if(view!=='collection')changeView('collection')};
$('experienceTab').onclick=()=>changeView('story',view==='story'||t>20.85);
document.querySelector('.brand').onclick=()=>changeView('story',true);
gallery.addEventListener('collectionchange',e=>{flavor=e.detail.flavor;window.preloadRobe?.(flavor)});
function setAudioUI(){
  const on=!music.paused;
  sound.setAttribute('aria-pressed',String(on));sound.setAttribute('aria-label',on?'Turn sound off':'Turn sound on')
}
sound.onclick=()=>{
  if(!music.paused)music.pause();
  else{if(playing)music.currentTime=t;music.play().catch(setAudioUI)}
};
music.addEventListener('play',setAudioUI);music.addEventListener('pause',setAudioUI);
for(const el of [header,track,sound]){
  el.addEventListener('pointerenter',()=>{overUI=true});
  el.addEventListener('pointerleave',()=>{overUI=false})
}
function togglePlayback(){
  clearTimeout(settleTimer);
  if(view!=='story')return;
  if(t>=END-.04)t=target=0;
  playing=!playing;target=t;hold=null;pressing=false;
  if(playing&&!music.paused)music.currentTime=t
}
function seek(value,immediate=false){
  clearTimeout(settleTimer);
  playing=false;hold=null;pressing=false;target=clamp(value,0,END);
  if(immediate||reduced)t=target;
}
function advance(by){
  if(by>0){
    if(target>=END-.05){changeView('collection');return}
    seek(stops.find(n=>n>target+.08)??END)
  }else seek(stops.slice().reverse().find(n=>n<target-.08)??0)
}
function scrollByPixels(pixels){
  if(!pixels)return;
  if(target>=END-.01&&t>=END-.03&&pixels>0){changeView('collection');return}
  const base=Math.max(4.23,target);
  let dest=base+pixels*1.57/Math.max(490,h*.87);
  if(dest<4.24)dest=0;
  seek(dest);
  if(dest>4.25&&t<4.23)t=4.23;
  // Let ink transitions settle onto the adjacent illustration after a short swipe.
  settleTimer=setTimeout(()=>{
    if(touch||playing||view!=='story'||pressing)return;
    for(const [a,b,previous,next] of [
      [4.28,5.59,0,5.78],[6.17,7.81,5.81,8.12],[9.17,9.77,8.98,9.97],
      [10.5,11.36,9.97,11.9],[12.63,13.29,11.9,13.34],[15.29,15.89,14.82,16.08],
      [16.8,17.1,16.61,17.53],[18.26,18.72,17.7,18.82],[19.19,19.63,18.81,19.86]
    ]){
      if(target>a&&target<b){seek(pixels>0?next:previous);break}
    }
  },410);
}
window.addEventListener('wheel',e=>{
  if(view!=='story'||e.ctrlKey)return;
  e.preventDefault();scrollByPixels(e.deltaY*(e.deltaMode===1?24:e.deltaMode===2?h:1))
},{passive:false});
function slideTo(e){
  const u=clamp((e.clientY/h-(w<h?.045:.062))/(1-(w<h?.09:.124)));
  if(view==='collection')changeView('story');
  seek(u<.25?0:4.2+(END-4.2)*norm(u,.246,.928),true);
}
track.onpointerdown=e=>{track.setPointerCapture(e.pointerId);slideTo(e)};
track.onpointermove=e=>{if(track.hasPointerCapture(e.pointerId))slideTo(e)};
function choose(i){
  flavor=i;hover=i;window.preloadRobe?.(i);seek(13.34)
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Escape'){
    if(view==='collection')changeView('story');else{playing=false;target=t}
    return
  }
  if(view!=='story')return;
  if((e.key===' '||e.key==='Enter')&&e.target.closest('button'))return;
  if(e.key===' '){togglePlayback()}
  else if(e.key==='Home'){changeView('story',true)}
  else if(e.key==='End'){seek(20.72)}
  else if(e.key==='ArrowDown'||e.key==='PageDown'){advance(1)}
  else if(e.key==='ArrowUp'||e.key==='PageUp'){advance(-1)}
  else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&mode==='choose'){
    hover=((hover===-1?flavor:hover)+(e.key==='ArrowLeft'?2:1))%3;
    pen.x=aim.x=.5+(hover-1)*clamp(.25*h/w,.156,.294);pen.y=aim.y=.5;seen=true
  }
  else if(e.key==='Enter'&&mode==='choose')choose(hover<0?flavor:hover);
  else if(['1','2','3'].includes(e.key)&&mode==='choose')choose(Number(e.key)-1);
  else if(e.key==='Enter'||e.key==='ArrowRight')advance(1);
  else if(e.key==='ArrowLeft')advance(-1);
  else return;
  e.preventDefault()
});
function pointerPos(e){
  aim.x=clamp(e.clientX/w);aim.y=clamp(e.clientY/h);
  overUI=false;seen=true;moveTime=clock;
}
story.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  clearTimeout(settleTimer);
  if(playing){playing=false;pressing=false;target=t;return}
  story.setPointerCapture(e.pointerId);
  pointerPos(e);pressing=true;holdTime=0;
  hold=mode;touch={id:e.pointerId,y:e.clientY,x:e.clientX,initial:target,last:e.clientY,start:clock,dist:0,swipe:false};
  if(hold==='pour'&&t>14.69)t=target=13.4;
  if(hold==='hand'&&t<4.24)target=t=0;
});
story.addEventListener('pointermove',e=>{
  if(!e.isPrimary||playing)return;
  pointerPos(e);
  if(!touch||touch.id!==e.pointerId)return;
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
  touch.dist=Math.max(touch.dist,Math.hypot(dx,dy));
  if(!touch.swipe&&Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)*1.05){
    touch.swipe=(!hold||hold==='choose'||(e.pointerType!=='mouse'&&clock-touch.start<.19))
  }
  if(touch.swipe)scrollByPixels((touch.last-e.clientY)*(e.pointerType==='mouse'?1.5:2.75));
  touch.last=e.clientY
});
function release(e){
  if(!touch||e.pointerId!==touch.id)return;
  const {dist,swipe}=touch,action=hold;pressing=false;hold=null;touch=null;
  if(e.type==='pointercancel'||swipe)return;
  if(action==='choose'){
    const hit=window.bottleHit(w,h,aim.x,aim.y);
    if(hit>=0&&dist<55)choose(hit);
  }else if(action==='pour'){
    if(holdTime>1.07)seek(16.07);else if(holdTime<.19){seek(14.16)}else seek(13.4)
  }else if(action==='vortex'){if(holdTime>.52)seek(18.81)}
  else if(!action&&dist<9)advance(1);
}
story.addEventListener('pointerup',release);story.addEventListener('pointercancel',release);
story.addEventListener('lostpointercapture',release);
story.addEventListener('pointerleave',()=>{if(!touch)overUI=true});
story.addEventListener('pointerenter',()=>{overUI=false});
window.addEventListener('blur',()=>{pressing=false;touch=hold=null});
const lines=[
 'Hesitantly, his hand draws forward.',
 'A strong wind begins to blow, playful and expectant. Now standing before the portal, he raises a hand…',
 'Taking a deep breath, he steps in.',
 'The Saint loses consciousness for a brief moment. His mind struggles to process what is happening. He awakes in an exalted room lit by a warm light.',
 'In front of him a large pedestal pulsates with light.',
 "Three Santioni Spirits bottles glint on the table, vibrating with a tantalizing shimmer. The Saint pauses somehow… They’re calling to him, inviting him to indulge.",
 '',
 'The Saint gently floats back to the floor, one foot after the other. His robe, now saturated with the color of the mysterious liquid.',
 'The sudden roar of shattering stone fills the air. The columns and roof begin to break apart and lift away, revealing a deep red sky.'
];
const flavors=['orange, chocolate','mint, chocolate','marshmallow, coffee'];
const boxes=lines.map((text,i)=>{
  const el=document.createElement('div');el.className='caption';el.textContent=text;el.hidden=true;
  $('captions').append(el);return el
});
function caption(i,x,y,width=0,alpha=1){
  const el=boxes[i];if(alpha<.02)return;
  const mobile=w<h;
  if(mobile){x=x>.46?1-(width?.76:.6)-.055:.055;if(width)width=.76}
  el.active=true;el.style.opacity=clamp(alpha);
  el.style.width=width?(width*w)+'px':'max-content';
  el.style.transform='translate3d('+Math.round(x*w)+'px,'+Math.round(y*h)+'px,0) rotate('+(i%2?-.18:.21)+'deg)';
}
const handKeys=[
 [0,.525,.865],[.27,.569,.70],[.72,.25,.57],[1.06,.48,.55],[1.26,.65,.55],[1.69,.575,.40],
 [2.1,.626,.54],[2.45,.538,.65],[2.77,.451,.635],[3.22,.548,.33],[3.52,.5,.64],
 [3.86,.47,.747],[4.38,.465,.749],[5.52,.5,.714],[8.8,.505,.73],[10.42,.517,.7],[11.46,.56,.59],
 [11.87,.53,.56],[12.28,.34,.5],[12.82,.354,.5],[13.37,.5,.54],[14.32,.544,.55],[15.21,.542,.6],
 [16.36,.53,.57],[17.26,.527,.56],[17.85,.465,.592],[18.46,.52,.55],[21.22,.52,.55]
];
function guided(){
  let i=1;while(i<handKeys.length-1&&t>handKeys[i][0])i++;
  const [u,x,y]=handKeys[i-1],[v,xx,yy]=handKeys[i],f=ease(t,u,v);
  aim.x=mix(x,xx,f);aim.y=mix(y,yy,f);
  pressing=t>1.34&&t<3.35||t>13.48&&t<14.84||t>17.32&&t<18.07;
  if(t>11.65&&t<13.42)flavor=0;
}
function cursor(dt){
  const which=mode==='hand'?'Hold &<br>Move':mode==='pour'?'Hold &<br>Pour':mode==='choose'?'Choose<br>Flavor':'Hold';
  if(mode!==lastMode){label.innerHTML=which;lastMode=mode}
  const active=!!mode&&(!overUI||playing);
  pointer.hidden=!active;
  story.classList.toggle('custom',active);story.classList.toggle('pick',!mode);
  if(!active){trail.length=0;return}
  const shrunk=pressing||mode==='choose'&&hover>=0;
  const factor=shrunk?(mode==='choose'?.51:mode==='vortex'?.43:.38):mode==='pour'?.65:mode==='vortex'?.79:mode==='choose'?.76:1;
  progressScale=mix(progressScale,factor,1-Math.exp(-dt*16));
  pointer.classList.toggle('pressed',shrunk&&mode!=='choose');
  pointer.style.transform='translate3d('+pen.x*w+'px,'+pen.y*h+'px,0) translate(-50%,-50%) scale('+progressScale+')';
  if(pressing||mode==='hand'&&clock-moveTime<.16||playing&&mode==='hand'){
    const prior=trail.at(-1);
    if(!prior||Math.hypot(pen.x-prior.x,pen.y-prior.y)>.025)trail.push({...pen,s:clock})
  }
  trail.splice(0,Math.max(0,trail.length-7));while(trail.length&&clock-trail[0].s>.31)trail.shift();
  c.save();
  for(const point of trail){
    const k=1-(clock-point.s)/.31;
    c.globalAlpha=k*.82;c.beginPath();c.arc(point.x*w,point.y*h,k*Math.max(2,w*.0048),0,Math.PI*2);
    c.fillStyle='#f5e7d8';c.fill()
  }
  c.restore()
}
function painter(fn,progress,shift=0,alpha=1){
  if(!fn||Math.abs(shift)>=1||alpha<.001)return;
  c.save();c.translate(0,Math.round(shift*h*scale)/scale);c.beginPath();c.rect(0,0,w,h+.7);c.clip();
  c.globalAlpha=alpha;
  fn(c,w,h,clock,{...pen,down:pressing,flavor,hover,progress:clamp(progress)});
  c.restore()
}
function render(dt){
  if(playing)guided();
  const m=1-Math.exp(-dt*34);
  pen.x=mix(pen.x,aim.x,m);pen.y=mix(pen.y,aim.y,m);
  const portal=ease(t,4.36,5.59),room=ease(t,6.48,6.84),table=ease(t,9.02,9.98);
  const trio=ease(t,10.36,11.45),pour=ease(t,12.52,13.39),drink=ease(t,15.12,16.08);
  const gaze=ease(t,16.13,16.76),vortex=ease(t,16.68,17.21),ruins=ease(t,18.13,18.8),end=ease(t,19.04,19.66);
  mode=t<4.67?'hand':t>11.23&&t<12.88?'choose':t>=13.15&&t<15.26?'pour':t>16.47&&t<18.36?'vortex':'';
  if(mode==='choose'&&(seen||playing))hover=window.bottleHit(w,h,pen.x,pen.y);
  else hover=-1;
  c.fillStyle='#0b0910';c.fillRect(0,0,w,h);c.imageSmoothingQuality='high';
  if(portal<1)painter(window.paintHand,norm(t,0,4.6),-portal);
  if(portal>0&&room<1)painter(window.paintPortal,norm(t,5,6.68),1-portal);
  if(room>0&&table<1)painter(window.paintFoyer,norm(t,6.61,9.36),-table*.53,room);
  if(table>0&&trio<1)painter(window.paintSaint,norm(t,9.41,10.81),1-table-trio);
  if(table>.02&&table<.99)window.paintFoot(c,w,h,clock,table);
  if(trio>0&&pour<1)painter(window.paintBottles,norm(t,10.53,13.21),1-trio-pour);
  if(pour>0&&drink<1)painter(window.paintPour,norm(t,13.38,14.98),1-pour-drink);
  if(drink>0&&gaze<1)painter(window.paintDrink,norm(t,15.33,16.47),1-drink-gaze);
  if(gaze>0&&vortex<1)painter(window.paintGaze,norm(t,16.4,16.94),1-gaze-vortex);
  if(vortex>0&&ruins<1)painter(window.paintVortex,norm(t,16.9,18.55),1-vortex-ruins);
  if(ruins>0&&end<1)painter(window.paintRuins,norm(t,18.36,19.49),1-ruins-end);
  if(end>0)painter(window.paintFinale,norm(t,19.37,21.13),1-end);
  for(const el of boxes)el.active=false;
  if(portal<.62)caption(0,.0445,(w<h?.214:.266)-portal*1.16);
  if(portal>.5&&t<5.72)caption(1,.05,.15+1-portal-ease(t,5.2,5.67)*.46,.33,1-ease(t,5.38,5.65));
  if(t>5.53&&t<6.48)caption(2,.18,.762-.97*ease(t,5.7,6.46),0,ease(t,5.53,5.76));
  if(t>7.14&&t<8.21)caption(3,.565,.148-.48*ease(t,7.66,8.19),.37,ease(t,7.2,7.62));
  if(table>.32&&t<10.44)caption(4,.045,1-table+.17-.43*ease(t,9.96,10.49),.286,ease(t,9.57,9.91));
  if(trio>.03&&t<11.78)caption(5,.581,.08+(1-trio)*.47-.36*ease(t,10.97,11.62),.368,ease(t,10.59,10.87));
  if(vortex>.15&&ruins<.62){
    const body='The Saint drinks, and in an instant, a beam of light engulfs him, swirling with '+flavors[flavor]+', and cream, an ethereal trail that lifts him beyond the senses.';
    if(boxes[6].textContent!==body)boxes[6].textContent=body;
    caption(6,.578,(w<h?.16:.11)+1-vortex-ruins,.375)
  }
  if(ruins>.12&&end<1){
    caption(7,.095,.119+1-ruins-end-.24*ease(t,18.72,19.3),.392);
    caption(8,.53,.74+1-ruins-end-.24*ease(t,18.81,19.4),.397,ease(t,18.91,19.32))
  }
  const light=t>5.43&&t<6.49||t>9.83&&t<11.22||t>18.71&&t<19.5||t>20.18&&t<20.98;
  palette(light,t<4.4&&pen.y>.68&&!pressing&&w>h||t>4.55&&t<6.36||t>9.13&&t<10.94||t>18.31&&t<19.19||t>19.99,light||t>19.41);
  for(const el of boxes)if(el.hidden===el.active)el.hidden=!el.active;
  cursor(dt);updateTrack();
  const scene=mode||'story';
  if(story.dataset.scene!==scene)story.dataset.scene=scene;
}
function tick(ms){
  requestAnimationFrame(tick);
  if(document.hidden||view!=='story'){last=ms;return}
  const wall=last?(ms-last)*.001:.016;last=ms;
  const dt=Math.min(.095,wall);clock+=dt;
  if(playing){
    t=target=Math.min(END,t+Math.min(.35,wall));
    if(t>=END){playing=false;pressing=false}
  }else{
    if(pressing)holdTime+=dt;
    if(hold==='pour')target=Math.min(14.98,13.38+holdTime*1.09);
    if(hold==='vortex'&&holdTime>1.24)target=18.78;
    if(t<4.2&&target>4.2)t=4.2;
    if(target===0&&t<=4.24)t=0;
    t=mix(t,target===0&&t>4.24?4.18:target,1-Math.exp(-dt*(hold==='pour'?16:7.4)));
    if(Math.abs(target-t)<.001)t=target;
  }
  render(dt)
}
document.addEventListener('visibilitychange',()=>{last=0});
requestAnimationFrame(tick);
})();
