(() => {
  'use strict';
  const el = document.getElementById('collection');
  if (!el) return;
  const path = name => 'art/collection-' + name + '.webp';
  const products = [
    'Orange<br>chocolate<br>&amp; cream',
    'Mint<br>chocolate<br>&amp; cream',
    'Marshmallow<br>coffee<br>&amp; cream'
  ];
  el.setAttribute('aria-label', 'Notturno collection');
  el.innerHTML = `
    <div class="cc-gallery" role="group" aria-roledescription="carousel" aria-label="Flavours">
      <button class="cc-side" data-dir="-1"><span class="cc-name"></span></button>
      <img class="cc-heading" alt="">
      <img class="cc-proof" alt="">
      <div class="cc-decanter">
        <canvas class="cc-bottle" width="404" height="1472"></canvas>
      </div>
      <button class="cc-turn" aria-label="View the Notturno poster" aria-controls="cc-poem"></button>
      <div class="cc-orb" aria-hidden="true"></div>
      <div class="cc-arrow" aria-hidden="true">➜</div>
      <button class="cc-side" data-dir="1"><span class="cc-name"></span></button>
    </div>
    <div class="cc-ode" id="cc-poem">
      <div class="cc-motto"><span>The night starts<br>after dinner</span><i></i><span>What happens<br>next is up to you</span></div>
      <div class="cc-sheet">
        <div class="cc-mast"><span>Santioni</span><span>Notturno collection</span><span>Spirits</span></div>
        <img class="cc-verse" src="${path('poster')}" alt="Chill your spirit. The night starts after dinner. Shake your spirit. Let the night play on. Pour your spirit. What happens next is up to you.">
        <img class="cc-glyph" src="${path('glyph')}" alt="">
        <div class="cc-dedication">An ode to the night, your night</div>
      </div>
      <canvas class="cc-stem" width="624" height="1088" role="img" aria-label="Martini glass"></canvas>
      <button class="cc-return" aria-label="Back to the bottles"></button>
    </div>`;
  const find = selector => el.querySelector('.cc-' + selector);
  const bottle = find('decanter'), heading = find('heading'), proof = find('proof');
  const left = find('name'), right = el.querySelector('[data-dir="1"] .cc-name');
  const glass = find('stem'), orb = find('orb'), arrow = find('arrow');
  const gallery=find("gallery"), ode=find("ode");
  const c = find('bottle').getContext('2d'), g = glass.getContext('2d');
  c.scale(2,2);
  g.scale(2,2);
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(pointer: coarse)');
  const clamp = (n,min,max) => Math.max(min, Math.min(max,n));
  const get = name => {
    const i = new Image();
    i.src = path(name);
    return i;
  };
  const bottles = [0,1,2].map(i => get('bottle'+i));
  const titles = [0,1,2].map(i => get('name'+i));
  const labels = get('labels'), liquid = get('drink');
  function gloss(ctx,x,width,stops) {
    const gr = ctx.createLinearGradient(x,0,x+width,0);
    stops.forEach(([k,color]) => gr.addColorStop(k,color));
    return gr;
  }
  const foil = gloss(c,16,170,[
    [0,'#12080cbd'],[.06,'#381a2f55'],[.33,'#16131b44'],[.6,'#fff9eb42'],
    [.9,'#10030d8c'],[.99,'#29131455'],[1,'#fedac65c']
  ]);
  const labelPath = new Path2D('M17 419 Q100 421 186 418 L186 483 Q101 491 17 484Z');
  const reflection = new Path2D('M30 260 Q90 246 176 256 L170 697 Q100 723 39 699Z');
  function paintBottle(i,angle,tm) {
    if (!bottles[i].naturalWidth) return;
    c.clearRect(0,0,202,736);
    c.drawImage(bottles[i],0,0);
    c.save();
    c.clip(reflection);
    const sx=100+Math.sin(angle*1.2+tm*.8)*56;
    c.fillStyle=gloss(c,sx-45,90,[[0,'#ffffff00'],[.5,'#fffcf328'],[1,'#ffffff00']]);
    c.fillRect(16,220,173,500);
    c.restore();
    if (!labels.naturalWidth) return;
    c.save();
    c.clip(labelPath);
    c.fillStyle='#461818';
    c.fillRect(16,417,172,74);
    // Map each strip of the print to its position on the cylindrical bottle.
    const center = 467 + angle * 1024 / (Math.PI*2);
    let prev = -256;
    for (let x=-85;x<85;x++) {
      const next = Math.asin((x+1)/85)*1024/(Math.PI*2);
      const u = ((center+prev)%1024+1024)%1024;
      const y = 419 + 1.2 * (1-x*x/7225);
      c.drawImage(labels,u,i*132,next-prev+.4,132,101+x,y,1.14,64+3*(1-x*x/7225));
      prev = next;
    }
    c.fillStyle=foil;
    c.fillRect(16,417,172,74);
    c.restore();
  }
  const stem = new Path2D('M15 40 C69 3 239 2 297 40 L177 223 C160 247 161 274 161 327 L161 432 C161 470 166 489 195 501 Q254 515 256 519 C244 547 61 544 55 519 Q60 513 117 501 C143 492 150 463 150 432 L150 322 C150 274 149 247 135 223Z');
  const rim = new Path2D('M15 40 C69 3 239 2 297 40 C267 78 39 79 15 40Z');
  const glassHighlight=gloss(g,14,283,[[0,'#12121266'],[.1,'#eee7'],[.36,'#ffffff45'],[.55,'#ffffff15'],[.73,'#ffffff57'],[.85,'#100c1330'],[1,'#fff9ed84']]);
  const sideReflection=gloss(g,149,13,[[0,'#170c0c'],[.08,'#ededee'],[.28,'#ffffffff'],[.65,'#ffffff22'],[.84,'#7a8b99aa'],[1,'#100d14']]);
  function paintGlass(i,dx,dy) {
    const poster=find('verse');
    if(!poster.naturalWidth || !liquid.naturalWidth) return;
    g.clearRect(0,0,312,544);
    g.save();
    g.clip(stem);
    g.fillStyle='#f3f2ee';
    g.fillRect(0,0,312,544);
    g.save();
    // The rim transmits most light. The bowl and foot invert the typography.
    g.clip(rim);
    g.drawImage(poster,-134-dx*2.15,9-dy*.78,580,541);
    g.restore();
    g.save();
    g.beginPath();
    g.rect(0,63,312,478);
    g.clip();
    g.translate(155,0);
    g.scale(-1,1);
    g.drawImage(poster,-239+dx*.75,-45-dy*.3,488,561);
    g.drawImage(poster,-315+dx,483-dy*.03,632,343);
    g.fillStyle='#fbfaf8';
    g.fillRect(-107,514,210,18);
    g.drawImage(poster,-315+dx,505-dy*.025,645,141);
    g.restore();
    g.fillStyle=glassHighlight;
    g.fillRect(0,0,312,544);
    g.fillStyle=sideReflection;
    g.fillRect(149,238,13,237);
    g.fillStyle='#eee2';
    g.fill(rim);
    g.save();
    g.filter=['none','hue-rotate(-76deg) brightness(1.26)','hue-rotate(191deg) brightness(1.65) saturate(.8)'][i];
    g.transform(1,0,-.086,1,13,0);
    g.drawImage(liquid,49,60,214,142);
    g.restore();
    g.strokeStyle='#cececa';
    g.lineWidth=.8;
    g.stroke(rim);
    g.strokeStyle='#eeeeed';
    g.beginPath();
    g.ellipse(156,518,100,10,0,0,Math.PI*2);
    g.stroke();
    g.restore();
    g.strokeStyle='#55423b55';
    g.stroke(stem);
  }
  let slideUntil = 0;
  let flavor = 0, enabled=false, reading=false, animationFrame, previousTime=0;
  let x=0,y=0,mx=0,my=0, cursorScale=0, hovering=0, swipe=null;
  let spin=0, oldSpin=0, previousFlavor=0, changed=0, direction=0;
  let suppressClickUntil=0,lastWheel=0;
  const no = [2,1,3];
  function select(index,dir) {
    previousFlavor=flavor;
    flavor=(index+3)%3;
    left.innerHTML=products[(flavor+2)%3];
    right.innerHTML=products[(flavor+1)%3];
    heading.src=titles[flavor].src;
    heading.alt=products[flavor].replaceAll('<br>', ' ').replace('&amp;', '&');
    proof.src=path('proof'+flavor);
    proof.alt='Notturno N.0'+no[flavor]+', 13% ABV, 700 ml';
    find('turn').setAttribute('aria-label',heading.alt+'. View the Notturno poster');
    direction=dir;
    changed=dir && !media.matches ? performance.now() : 0;
    oldSpin=spin;
    spin=0;
    if (dir) el.dispatchEvent(new CustomEvent('collectionchange',{bubbles:true, detail:{flavor}}));
    if(changed) {
      heading.animate([
        {opacity:0, transform:'translate(-50%,-50%) scale(.84)',clipPath:'inset(0 50%)'},
        {opacity:1, transform:'translate(-50%,-50%) scale(1)',clipPath:'inset(0)'}
      ], {duration:590,easing:'cubic-bezier(.17,.84,.39,1)'});
      proof.animate([{opacity:0},{opacity:1}],{duration:420});
    }
  }
  function read(value) {
    if(reading===value) return;
    reading=value;
    slideUntil=performance.now()+(media.matches?120:800);
    const wasIn = enabled && !el.hidden && el.contains(document.activeElement);
    el.classList.toggle('cc-reading',value);
    gallery.inert=value;
    ode.inert=!value;
    hovering=0;
    if(wasIn) find(value?'return':'turn').focus({preventScroll:true});
  }
  function draw(now) {
    if(!enabled) return;
    animationFrame=requestAnimationFrame(draw);
    if(el.hidden) return;
    const dt=Math.max(0,Math.min(60,now-previousTime));
    previousTime=now;
    const ease=1-Math.exp(-dt*.011);
    x+=(mx-x)*ease;
    y+=(my-y)*ease;
    cursorScale+=((hovering&&!reading&&!touch.matches?1:0)-cursorScale)*ease;
    let t=now*.001;
    const percent=changed ? clamp((now-changed)/670,0,1) : 1;
    const stage=percent*percent*(3-2*percent);
    const momentum=Math.sin(stage*Math.PI)*direction;
    const shift=clamp(window.innerWidth/window.innerHeight,.4,1.6);
    const angle=media.matches?0:-x*24+Math.sin(t*.75)*.85-8*momentum;
    const xx=media.matches?0:x*78*shift+22*momentum;
    const yy=media.matches?0:y*4+Math.sin(t*1.35)*.85;
    bottle.style.transform='translate(-50%,-50%) translate('+xx+'%,'+yy+'%) rotate('+angle+'deg)';
    const cx=(x+.5)*innerWidth, cy=(y+.5)*innerHeight;
    const cp='translate('+cx+'px,'+cy+'px) translate(-50%,-50%) ';
    orb.style.transform=cp+'scale('+cursorScale+')';
    arrow.style.transform=cp+'scale('+cursorScale+') rotate('+(x<0?180:0)+'deg)';
    const dx=media.matches?0:x*39, dy=media.matches?0:y*28+Math.sin(t)*2.4;
    glass.style.transform='translate(-50%,-50%) translate('+dx+'%,'+dy+'%) rotate('+(-dx*.36)+'deg)';
    if(!reading || now < slideUntil) {
      const phase=spin*stage+oldSpin*(1-stage)+direction*stage*Math.PI*2;
      const turn=phase-x*4.15+(media.matches?0:Math.sin(t*.7)*.12);
      if(stage < 1) {
        // Fill from the bottom as the bottle spins to its next flavour.
        paintBottle(previousFlavor,turn,t);
        const level=746-550*stage, ripple=momentum*18;
        c.save();
        c.beginPath();
        c.moveTo(0,736);
        c.lineTo(0,level-ripple);
        c.bezierCurveTo(55,level+2*ripple,155,level-2*ripple,202,level+ripple);
        c.lineTo(202,736);
        c.closePath();
        c.clip();
        paintBottle(flavor,turn,t);
        c.restore();
      } else paintBottle(flavor,turn,t);
    }
    if(reading || now < slideUntil) paintGlass(flavor,dx*3.1,dy*5.4);
  }
  function move(e) {
    mx=clamp(e.clientX/innerWidth-.5,-.5,.5);
    my=clamp(e.clientY/innerHeight-.5,-.5,.5);
    hovering=e.target.closest('.cc-side') ? 1:0;
    if(swipe && swipe.id===e.pointerId && swipe.center) {
      spin=swipe.angle-(e.clientX-swipe.x)*.014;
    }
  }
  el.addEventListener('pointermove',move);
  el.addEventListener('pointerleave',()=>{ mx=0;my=0;hovering=0; });
  el.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    move(e);
    swipe={id:e.pointerId, x:e.clientX,y:e.clientY,angle:spin,center:e.target.closest('.cc-turn')};
    e.target.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointercancel',()=>{swipe=null;});
  el.addEventListener('pointerup',e=>{
    if(!swipe || swipe.id!==e.pointerId) return;
    const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
    if(Math.hypot(dx,dy)>14) {
      suppressClickUntil=performance.now()+200;
      if(Math.abs(dy)>Math.abs(dx) && Math.abs(dy)>32) read(dy<0);
      else if(Math.abs(dx)>46 && (!swipe.center || touch.matches) && !reading) {
        const dir=dx<0?1:-1;
        select(flavor+dir,dir);
      }
    }
    swipe=null;
  });
  el.addEventListener('click',e=>{
    if(performance.now()<suppressClickUntil && e.detail) return;
    const side=e.target.closest('.cc-side');
    if(side) {
      const dir=Number(side.dataset.dir);
      select(flavor+dir,dir);
    } else read(!reading);
  });
  el.addEventListener('wheel',e=>{
    e.preventDefault();
    if(performance.now()-lastWheel<600) return;
    if(Math.abs(e.deltaX)>Math.abs(e.deltaY) && !reading) {
      const dir=Math.sign(e.deltaX);
      select(flavor+dir,dir);
    } else if(Math.abs(e.deltaY)>=2) read(e.deltaY>0);
    else return;
    lastWheel=performance.now();
  },{passive:false});
  function keys(e) {
    if(!enabled || el.hidden || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
      const dir=e.key==='ArrowLeft'?-1:1;
      read(false); select(flavor+dir,dir);
    } else if(e.key==='ArrowDown'||e.key==='PageDown') read(true);
    else if(e.key==='ArrowUp'||e.key==='PageUp') read(false);
    else if(e.key===' ' && !document.activeElement?.closest('button,a')) read(!reading);
    else return;
    e.preventDefault();
  }
  window.openCollection = (selected=0) => {
    cancelAnimationFrame(animationFrame);
    enabled=true;
    x=mx=touch.matches?0:.18;
    y=my=cursorScale=hovering=0;
    spin=0;
    read(false);
    select(selected,0);
    window.addEventListener('keydown',keys);
    previousTime=performance.now();
    draw(previousTime);
  };
  window.closeCollection = () => {
    enabled=false;
    swipe=null;
    read(false);
    cancelAnimationFrame(animationFrame);
    window.removeEventListener('keydown',keys);
  };
})();
