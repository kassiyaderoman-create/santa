/* Hand-painted panels. Every panel uses its own local camera and clipped layers. */
(() => {
  const clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,f)=>a+(b-a)*f;
  const smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const E=(t,a,b)=>smooth((t-a)/(b-a));
  const PAPER='#f4e4d3', DARK='#0b0910', RED='#a60306', TAU=Math.PI*2;
  const assets={};
  for(const n of 'door-top door-foot shade eyes look temple back step saint drink gold changed profile plinth trim awake'.split(' ')){
    const im=assets[n]=new Image();
    im.src='art/scene-'+n+'.webp';
  }
  const draw=(c,n,...sizes)=>{
    const im=assets[n];if(im.complete&&im.naturalWidth)c.drawImage(im,...sizes);
  };
  function line(c,x,y,xx,yy){c.moveTo(x,y);c.lineTo(xx,yy)}
  function ring(c,x,y,r){c.beginPath();c.arc(x,y,r,0,TAU)}
  function ink(c,x,y,w,h,color=DARK){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function grad(c,y,h,a,b){
    const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function rand(i){const x=Math.sin(i*387.1)*10303;return x-Math.floor(x)}
  // Variable stroke widths end in tapered pen lines.
  function brush(c,w,h,y,height,dir=1,col=DARK,seed=7){
    const n=Math.min(980,Math.round(w*.8));
    c.fillStyle=col;
    c.beginPath();
    for(let i=0;i<n;i++){
      const x=i*w/n,b=(w/n)*(.8+rand(i-31)*1.3);
      const m=.18+.56*rand(i+seed)+.14*Math.cos(i*.1)+.12*Math.sin(i*.022);
      const d=height*m*dir;
      c.moveTo(x-b,y+dir*height*.04);c.lineTo(x+b,y+dir*height*.04);
      c.lineTo(x+b*.25,y-d*.77);c.lineTo(x+Math.sin(i)*2,y-d);
      c.lineTo(x-b*.32,y-d*.48)
    }
    c.fill();
    ink(c,0,dir>0?y:0,w,dir>0?h-y:y,col)
  }
  window.paintPortal=function(c,w,h,s,{progress:p,x}){
    const scale=Math.min(w/655,h/382)*Math.min(1.28,Math.max(1,h/w*1.55));
    ink(c,0,0,w,h,grad(c,0,h,'#e5d0be',PAPER));
    const cy=h*(.56+.29*(1-E(p,0,.41))-.97*E(p,.48,1));
    c.save();c.translate(w*.5+(x-.5)*w*.013,cy);
    const z=scale*(1+.024*Math.sin(s*1.05)+.042*p);
    c.scale(z,z);
    draw(c,'door-top',-230,-230,460,221);
    draw(c,'door-foot',8,8,222,222);
    c.save();c.scale(-1,1);draw(c,'door-foot',8,8,222,222);c.restore();
    c.strokeStyle='#211711';c.lineWidth=1;
    ring(c,0,0,181);c.stroke();
    ring(c,0,0,158);c.strokeStyle=DARK;c.lineWidth=2.3;c.stroke();
    c.save();c.clip();
    const halo=c.createRadialGradient(0,18,0,0,0,162);
    halo.addColorStop(0,'#c00803');halo.addColorStop(1,'#9e0003');
    ink(c,-162,-162,324,324,halo);
    for(let i=0;i<14;i++){
      c.beginPath();c.strokeStyle='rgba(52,0,0,'+(.28-i*.015)+')';
      c.lineWidth=.35+rand(i)*.6;
      const a=s*.3+i*.047;
      c.arc(0,0,140-i*2.7,a,a+1.45);c.stroke();
    }
    c.translate(1.8*Math.sin(s*1.7),2.2*Math.sin(s*1.1));
    c.transform(1,0,.011*Math.sin(s*1.4),1.05,0,0);
    draw(c,'shade',-118,-82,225,242);
    c.fillStyle='#090910';c.beginPath();c.moveTo(-120,158);c.lineTo(-82,121);c.lineTo(57,132);c.lineTo(43,168);c.fill();
    c.strokeStyle='#11070c';c.lineWidth=.72;
    for(let i=0;i<23;i++){
      const u=rand(i), y=-35+u*22;
      c.beginPath();c.moveTo(7,y-7);
      c.bezierCurveTo(32,y-2,39,y+Math.sin(s*3+u*2)*14,57+u*19,y+Math.sin(s*3.3+u*2)*9+u*2);
      c.stroke()
    }
    c.restore();c.restore();
    if(p>.63){
      const k=(p-.63)/.37;
      brush(c,w,h,h*(1.48-k*1.52),h*.43,1,DARK);
    }
  };
  window.paintFoyer=function(c,w,h,s,{progress:p}){
    ink(c,0,0,w,h);
    const frameW=Math.max(w,1.05*h),frameH=Math.max(h*1.02,frameW*.59);
    const rise=E(p,.04,.9);
    const yy=h*(.16-rise*.18);
    const fw=frameW*(.96+rise*.085),fh=frameH*(.96+rise*.085);
    draw(c,'temple',(w-fw)/2,yy,fw,fh);
    if(yy>0&&assets.temple.naturalWidth){
      c.drawImage(assets.temple,0,0,assets.temple.width,15,(w-fw)/2,0,fw,yy+2)
    }
    const k=E(p,0,.76);
    const darkness=h*(1.32-1.53*k);
    if(darkness>-.23*h)brush(c,w,h,darkness,h*.41,-1);
    const eyeP=E(p,.28,.831);
    if(eyeP>.01&&eyeP<.99){
      const ew=Math.min(1.02*h,Math.max(w*.612,Math.min(.9*w,.64*h))),eh=ew*.36;
      const x=(w-ew)*.5+w*.006*Math.sin(s*1.3);
      const y=(1.09-1.53*eyeP)*h;
      ink(c,x-2,y-2,ew+4,eh+4);
      c.save();
      c.beginPath();c.rect(x,y,ew,eh);c.clip();
      const gaze=E(p,.50,.70);
      const blink=1-.98*Math.pow(Math.max(0,1-Math.abs(p-.63)/.019),2);
      c.translate(x+ew*.5,y+eh*.5);
      c.scale(1,blink);
      draw(c,p<.63?'eyes':'look',-ew*(.514+gaze*.018),-eh*.535,ew*1.05,eh*1.07);
      c.restore()
    }
    const approach=E(p,.615,.988),sw=Math.min(.31*w,.46*h);
    draw(c,'back',w*(w<h?.055:.151),h*(1.06-.94*approach),sw,sw*1.49);
  };
  window.paintSaint=function(c,w,h,s,{progress:p}){
    ink(c,0,0,w,h,grad(c,0,h,'#e6d4c0',PAPER));
    const sw=Math.min(.82*w,h*1.37),sx=(w-sw)*.5,sTop=(.18-.25*p)*h;
    const r=grad(c,sTop,h*.76,'#930004','#c30305');
    ink(c,sx-1,sTop-1,sw+2,h*.78+1,'#230b0c');
    ink(c,sx,sTop,sw,h*.78,r);
    const y=h*((w<h?.657:.69)-.062*p),lineY=t=>y+Math.sin(9*t-.7)*.012*h+Math.sin(34*t)*h*.003+Math.pow(t,1.8)*.124*h;
    c.beginPath();c.moveTo(0,h);
    for(let i=0;i<=240;i++)c.lineTo(w*i/240,lineY(i/240));
    c.lineTo(w,h);c.fillStyle=PAPER;c.fill();c.strokeStyle='#100c0b';c.lineWidth=1.15;c.stroke();
    c.save();
    for(let j=0;j<28;j++){
      c.beginPath();c.lineWidth=.46+rand(j)*.79;
      c.strokeStyle='rgba(19,12,15,'+(.82-j*.025)+')';
      const len=.15+rand(j)*.13;
      for(let i=0;i<=48;i++){
        const t=i/48*len;
        c.lineTo(w*t,lineY(t)+h*(.005*j*(1-.55*Math.sin(i*.03))+Math.sin(i*.25+j)*.0015));
      }
      for(let i=0;i<=85;i++){
        const t=1-i/85*.49,b=lineY(t)+h*(.001*j+.003*j*Math.sin(i*.028))+Math.sin(i*.4+j)*.5;
        if(!i)c.moveTo(t*w,b);else c.lineTo(t*w,b);
      }
      c.stroke()
    }
    c.restore();
    const scale=Math.min(.312*w,.522*h)*Math.min(2.03,Math.max(1,h/w*1.56));
    const left=w*.485-scale*.645,top=lineY(.43)-scale*.756;
    // Glow at the base of the three bottles.
    const glow=c.createRadialGradient(left+scale*.68,top+scale*.59,0,left+scale*.68,top+scale*.59,scale*.4);
    glow.addColorStop(0,'rgba(255,232,196,'+(.35+.2*Math.sin(s*3))+')');glow.addColorStop(1,'#fff0');
    ink(c,left,top+scale*.16,scale*1.35,scale*.9,glow);
    draw(c,'saint',left,top,scale,scale*1.242);
  };
  window.paintFoot=function(c,w,h,s,f){
    const sw=Math.min(w*.42,h*.6)*(.7+f*.45), sh=sw*.39,xx=(w-sw)/2,yy=h*(.78-f*1.16);
    ink(c,xx-1.6,yy-1.6,sw+3.2,sh+3.2);
    draw(c,'step',xx,yy,sw,sh);
  };
  // Color changes are generated once per spirit, preserving the original black engraving.
  const colored={};
  function robe(c,n,x,y,w,h,col){
    if(!col){draw(c,n,x,y,w,h);return}
    const key=n+col,im=assets[n];if(!im.naturalWidth)return;
    if(!colored[key]){
      const canvas=document.createElement('canvas');
      canvas.width=im.naturalWidth;canvas.height=im.naturalHeight;
      let g=canvas.getContext('2d');g.drawImage(im,0,0);
      try{
        const pixels=g.getImageData(0,0,canvas.width,canvas.height),a=pixels.data;
        for(let i=0;i<a.length;i+=4){
          let r=a[i],b=a[i+2];if(b<=r+11||a[i+1]<=r+5)continue;
          a[i]=col===1?b*.59:b*1.05;
          a[i+1]=col===1?b*1.12:b*.94;
          a[i+2]=col===1?b*.55:b*.14;
        }
        g.putImageData(pixels,0,0)
      }catch{}
      colored[key]=canvas
    }
    c.drawImage(colored[key],x,y,w,h)
  }
  window.paintDrink=function(c,w,h,s,{progress:p,flavor}){
    ink(c,0,0,w,h);
    const unit=Math.min(w/660,h/400)*Math.min(1.75,Math.max(1,h/w*1.52));
    const width=Math.min(w*.83,unit*546),left=(w-width)/2;
    const y=h*((w<h?.23:.08)-(w<h?.28:.48)*p)-Math.max(0,(unit*614-h*1.19))*E(p,.65,.94)+Math.max(0,h-unit*642)*.37,bottom=y+unit*614;
    c.save();c.beginPath();c.rect(left,0,width,h);c.clip();
    ink(c,left,Math.min(0,y),width,unit*615+Math.max(y,0),grad(c,y,h*1.6,'#920004','#d00604'));
    const cx=w*.5;
    draw(c,'plinth',cx-273*unit,y,432*unit,382*unit);
    if(assets.plinth.naturalWidth){
      draw(c,'plinth',3,758,643,369,cx-273*unit,y+264*unit,215*unit,355*unit);
    }
    const px=cx-unit*108,py=y+unit*277,ph=unit*338;
    c.save();c.translate(px,py);
    draw(c,'gold',0,0,unit*218,ph);
    const change=E(p,.45,.99);
    if(change>0){
      c.globalAlpha=Math.min(1,change*3);
      robe(c,'drink',0,0,unit*218,ph,flavor);
      c.globalAlpha=1;
      const edge=ph*(1-.57*change);
      // A softly irregular leading edge follows the folds of the robe.
      for(let k=0;k<6;k++){
        const d=edge+(k-2.5)*unit*5;
        c.save();c.globalAlpha=(k+1)*.155;
        c.beginPath();c.moveTo(0,d);
        c.bezierCurveTo(unit*78,d+unit*7,unit*148,d-unit*14,unit*218,d+unit*6);
        c.lineTo(unit*218,ph);c.lineTo(0,ph);c.closePath();c.clip();
        robe(c,'changed',unit*2,ph-unit*231,unit*212,unit*231,flavor);
        c.restore();
      }
    }
    c.restore();
    const iw=unit*(100+75*E(p,0,.52)),ih=iw*.52;
    const ix=Math.min(cx+unit*98,left+width-iw*.94),iy=y+unit*(239-148*p)+Math.sin(s*1.8)*unit*2;
    ink(c,ix-1.4,iy-1.4,iw+2.8,ih+2.8,'#610204');draw(c,'profile',ix,iy,iw,ih);
    draw(c,'trim',left,bottom,width,unit*62);
    ink(c,left,bottom+unit*62,width,h);
    c.restore();
  };
  window.paintGaze=function(c,w,h,s,{progress:p}){
    ink(c,0,0,w,h);
    const width=Math.min(w*.95,Math.max(w*.82,Math.min(w,h*.92))),height=width*.334;
    const left=(w-width)*.5,top=h*(.15-.13*p);
    draw(c,'awake',left,top,width,height);
    const fade=1-E(p,.4,.97);
    c.save();c.globalAlpha=fade;
    for(let i=0;i<96;i++){
      const x=((rand(i)*1.5+s*.15*(1+rand(i+74)))%1.5-.3)*w;
      const y=top+height+(rand(i+31)*.79-.02)*h;
      const a=x/w*.38+rand(2*i)*.12,len=(.015+rand(i*2)*.13)*w;
      c.strokeStyle=i%3?'#eaded4':'#746864';c.lineWidth=rand(i+22)*2.1+.32;
      c.beginPath();line(c,x,y,x+len,y+len*a);c.stroke()
    }
    c.restore()
  };
})();
