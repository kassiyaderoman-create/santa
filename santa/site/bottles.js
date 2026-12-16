/* Hand-painted bottle plates and a liquid ribbon, driven by the story playhead. */
(() => {
  'use strict';
  const ink = '#0c0b11';
  const pigment = ['#54abdb', '#80d479', '#f4cb29'];
  const clamp = (v, lo=0, hi=1) => Math.min(hi, Math.max(lo, v));
  const mix = (a, b, f) => a + (b-a)*f;
  const smooth = (a,b,n) => {
    const t = clamp((n-a)/(b-a));
    return t*t*(3-2*t);
  };
  function load(name) {
    const a = new Image();
    a.decoding = 'async';
    a.src = 'art/bar-' + name + '.webp';
    return a;
  }
  const isReady = a => a && a.complete && a.naturalWidth;
  const plinth = load('plinth'), trio = load('trio'), glass = load('glass');
  const labels = load('labels');
  const arms = [load('arm0')];
  function getArm(f) {
    if (!arms[f]) arms[f] = load('arm' + f);
    return arms[f];
  }
  function interval(w,h) {
    return clamp(.25*h/w, .156, .294);
  }
  function scaleFor(w,h) {
    return clamp(interval(w,h)*w/h*860/157, .54, 1.04);
  }
  function centerY(w,h) {
    return .786 - .263*scaleFor(w,h);
  }
  window.bottleHit = (w,h,x,y) => {
    const gap = interval(w,h);
    const nearest = Math.round((x-.5)/gap);
    const center = .5+nearest*gap;
    const scale = scaleFor(w,h);
    const inReach = y >= centerY(w,h)-.316*scale-.055 && y <= .835;
    if (!inReach || Math.abs(nearest)>1 || Math.abs(x-center)>gap*.475) return -1;
    return nearest+1;
  };
  const hoverWeights = [.53,0,0];
  const spins = [0,0,0];
  let lastTick = 0;
  function wrapLabel(ctx,i,dt,selected,lift,t) {
    if (!isReady(labels)) return;
    const rotation = spins[i];
    const rest = Math.round(rotation) + .065*lift*Math.sin(t*2.84+i);
    spins[i] = selected
      ? rotation + dt*(.46-.28*Math.cos(rotation*2*Math.PI))
      : mix(rotation,rest,1-Math.exp(-dt*6));
    const frame = ((Math.round(spins[i]*84)%84)+84)%84+i*84;
    ctx.drawImage(labels,(frame%12)*112,Math.floor(frame/12)*40,112,40,-56,36,112,40);
  }
  function shadow(ctx, lift) {
    ctx.save();
    ctx.strokeStyle=ink;
    ctx.lineWidth=1.15;
    ctx.globalAlpha*=.8-.4*lift;
    ctx.translate(0, -2);
    ctx.scale(1+lift*.17,1+.34*lift);
    ctx.beginPath();
    for (let i=0;i<15;i++) {
      const x=-39+i*5.32;
      const y=Math.sqrt(Math.max(0,1-x*x/2000));
      ctx.moveTo(x-18*y,3*y);
      ctx.lineTo(x+19*y,-3*y-1.8*Math.sin(i*17.27));
    }
    ctx.stroke();
    ctx.restore();
  }
  function floatMarks(ctx, i, t, lift, front) {
    if (lift<.02) return;
    ctx.save();
    ctx.globalAlpha*=lift;
    const rowCount=13;
    for (let j=0;j<rowCount;j++) {
      const angle=t*(1.78+.13*(j%5))+j*4.35;
      const x=Math.cos(angle)*(127+j%3*22);
      const u=(91*j+t*68)%480/480;
      const depth=Math.sin(angle);
      if ((depth>0)!==front) continue;
      const y=245-u*465+11*Math.sin(angle*2.55);
      const alpha= Math.sin(u*Math.PI);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(.67*Math.sin(angle*.95)+.1);
      ctx.globalAlpha*=alpha*.91;
      if (j%5===0) {
        const s=clamp(1+depth*.3,.71,1.5);
        ctx.scale(s,s);
        ctx.fillStyle=pigment[i];
        ctx.strokeStyle=ink;
        ctx.lineWidth=2;
        ctx.beginPath();
        ctx.moveTo(-4.9,1);
        ctx.bezierCurveTo(-7,-6,-4,-9,0,-10);
        ctx.bezierCurveTo(3,-8,8,6,3,8);
        ctx.bezierCurveTo(-1,10,-3,7,-4.9,1);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.lineCap='round';
        ctx.strokeStyle=depth>.82 && Math.abs(x)<60 ? ink : '#fff2e5';
        ctx.lineWidth=1.68;
        ctx.beginPath();
        ctx.moveTo(-9,-8);
        ctx.quadraticCurveTo(1.25,0,19+11*Math.sin(j*58),11);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  window.paintBottles = (ctx,w,h,seconds,options={}) => {
    const {hover=-1,flavor=0,progress=.4,down=false,x=.5,y=.5} = options;
    const gap = interval(w,h)*w;
    const size = h/860*scaleFor(w,h);
    const dt=clamp(seconds-lastTick,.001,.076);
    lastTick=seconds;
    const active=hover>=0 ? hover : flavor;
    getArm(active);
    ctx.save();
    ctx.fillStyle=ink;
    ctx.fillRect(0,0,w,h);
    if (isReady(plinth)) {
      // A slight perspective drift moves the engraved backdrop behind the labels.
      const baseW=Math.max(1.068*w, h*1.31);
      const offset=clamp(x-.5,-.5,.5)*Math.min(w*.017,h*.025);
      const tx=(w-baseW)/2-offset;
      ctx.drawImage(plinth,0,0,1460,1,tx,0,baseW,.022*h);
      ctx.drawImage(plinth,tx,.020*h,baseW,1.043*h);
    }
    if (isReady(trio)) {
      const baseY=h*.785;
      for(let i=0;i<3;i++) {
        const focus=i===active;
        const goal=focus ? (hover>=0 ? 1 : .55) : 0;
        const rate=goal>hoverWeights[i]?12:6.2;
        hoverWeights[i]=mix(hoverWeights[i],goal,1-Math.exp(-dt*rate));
        const lift=hoverWeights[i];
        const phase=seconds*3.35+i*2.6;
        const bob=lift*(62+8*Math.sin(phase));
        const bounce=down && focus ? 10 : 0;
        const enter=(1-smooth(.03+i*.026,.31+i*.025,progress))*26;
        const vx=clamp(x-.5,-.5,.5);
        const vy=clamp(y-.5,-.5,.5);
        ctx.save();
        ctx.translate(.5*w+(i-1)*gap-vx*size*4, baseY);
        ctx.scale(size,size);
        shadow(ctx,lift);
        ctx.translate(lift*(Math.sin(phase*.7)*5+vx*9), -225-bob+enter+bounce+lift*vy*5);
        ctx.rotate(lift*(.032*Math.sin(phase*.55)+vx*.038));
        floatMarks(ctx,i,seconds,lift,false);
        ctx.drawImage(trio,i*140,0,140,480,-70,-240,140,480);
        wrapLabel(ctx,i,dt,hover===i,lift,seconds);
        floatMarks(ctx,i,seconds,lift,true);
        ctx.restore();
      }
    }
    ctx.restore();
  };

  // Lip positions in the last 11 engraved arm poses. A continuous stream
  // connects the animated lip to a moving impact point inside the glass.
  const lip = [[572,180],[569,184],[567,190],[565,193],[561,199],
               [558,206],[558,211],[557,219],[554,221],[553,226],[552,230]];
  function pourRibbon(ctx,t,progress,index,flavor,impactX,impactY) {
    if(index<14) return;
    const head=smooth(.13,.219,progress);
    const tail=smooth(.838,.923,progress);
    if(head-tail<.01) return;
    const [x,y]=lip[index-14];
    const phase=t*11;
    const lx=impactX-x;
    const ly=impactY-y;
    const point = (r,side) => {
      const wave = Math.sin(phase-9*r) * Math.sin(r*Math.PI);
      const x1 = x + lx*(1-(1-r)**3.25) + Math.sin(r*Math.PI)*4.5 + wave*3.3;
      const y1 = y + (ly*r*r + r*18)/(1+18/ly);
      const width = (8.35+3.75*r+1.75*Math.sin(phase-15*r))*smooth(.12,.2,progress)*(1-.52*tail);
      const dx=lx*3.25*(1-r)**2.25, dy=2*ly*r+18;
      const len=Math.hypot(dx,dy);
      ctx.lineTo(x1+side*width*dy/len,y1-side*width*dx/len);
    };
    ctx.fillStyle=pigment[flavor];
    ctx.beginPath();
    for(let j=0;j<=29;j++) point(mix(tail,head,j/29),1);
    for(let j=29;j>=0;j--) point(mix(tail,head,j/29),-1);
    ctx.closePath();
    ctx.fill();
    if(head>.98) {
      const volume=(1-tail)*smooth(.187,.265,progress);
      ctx.save();
      ctx.translate(impactX,impactY+1);
      ctx.scale(volume,volume);
      ctx.beginPath();
      ctx.moveTo(-57,0);
      ctx.bezierCurveTo(-29,0,-33,-12-5*Math.sin(phase),-20,-7);
      ctx.quadraticCurveTo(0,-22+4*Math.sin(phase),19,-6);
      ctx.quadraticCurveTo(25,-12,59,0);
      ctx.fill();
      for(let j=0;j<6;j++) {
        const k=(t*2.5+j*.39)%1;
        const half=(j%2===1?1:-1);
        const size=(1-k)*3.5;
        ctx.beginPath();
        ctx.ellipse(half*(12+44*k),-5-k*(1-k)*(44+22*(j%3)),size*.8,size*1.4,half*.66,0,Math.PI*2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  function paintGlass(ctx,flavor,stretch) {
    ctx.save();
    // The colored underpainting is visible through the etching of the bowl.
    ctx.fillStyle=pigment[flavor];
    ctx.beginPath();
    ctx.moveTo(-129,4);
    ctx.lineTo(127,4);
    ctx.lineTo(46,92);
    ctx.quadraticCurveTo(0,127,-43,92);
    ctx.closePath();
    ctx.fill();
    if (isReady(glass)) {
      // The stem can lengthen in portrait so the illustrated foot stays on
      // the pedestal as the camera moves down, without stretching the bowl.
      ctx.drawImage(glass,0,0,1200,239,-606,-45,1206,239);
      ctx.drawImage(glass,0,238,1200,86,-606,193,1206,86+stretch);
      ctx.drawImage(glass,0,323,1200,137,-606,278+stretch,1206,137);
    }
    ctx.restore();
  }
  window.paintPour = (ctx,w,h,t,options={}) => {
    const {progress=0,flavor=0,x=.5,y=.5} = options;
    const p=clamp(progress);
    const width=Math.min(w*(w/h < .9 ? .92 : .825),h*1.68);
    const unit=width/1200;
    const height=h/unit;
    const s=clamp(height/1010,1,1.62);
    const stretch=Math.max(0,height*.43-414*s);
    const rest=height-414*s-stretch;
    const rim=mix(Math.max(height*.702,rest+56*s),rest,smooth(.824,1,p));
    const tilt=smooth(0,.187,p)*(1-smooth(.856,1,p));
    const index=Math.round(tilt*24);
    const sway=Math.sin(t*2.63)*4;
    const armY=rim-Math.max(430*s,height*.412)+clamp(y-.5,-.5,.5)*19+sway;
    const armX=-3+clamp(x-.5,-.5,.5)*27-9+(1-s)*454;
    const deltaX=clamp(x-.5,-.5,.5)*68;
    const impactX=609+deltaX+Math.sin(t*3.67)*11;
    const sprite=getArm(flavor);
    ctx.save();
    ctx.fillStyle=ink;
    ctx.fillRect(0,0,w,h);
    ctx.translate((w-width)/2,0);
    ctx.scale(unit,unit);
    ctx.beginPath();
    ctx.moveTo(5,0);
    ctx.lineTo(1194,0);
    ctx.lineTo(1200,height);
    ctx.lineTo(0,height);
    ctx.closePath();
    ctx.clip();
    const red=ctx.createLinearGradient(0,0,0,height);
    red.addColorStop(0,'#990506');
    red.addColorStop(.6,'#b60606');
    red.addColorStop(1,'#d70a06');
    ctx.fillStyle=red;
    ctx.fillRect(0,0,1200,height);
    ctx.save();
    ctx.translate(603,rim);
    ctx.scale(s,s);
    paintGlass(ctx,flavor,stretch/s);
    ctx.restore();
    ctx.save();
    ctx.translate(Math.min(0,armX),armY);
    ctx.scale(s,s);
    pourRibbon(ctx,t,p,index,flavor,(impactX-Math.min(0,armX))/s,(rim-armY)/s+9);
    const plate=isReady(sprite)?sprite:arms[0];
    if(isReady(plate)) {
      ctx.drawImage(plate,608*(index%5),446*Math.floor(index/5),602,446,0,0,602,446);
    }
    ctx.restore();
    ctx.restore();
  };
})();
