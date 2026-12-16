/* Animated ink, suspended figure and collapsing stone. */
(() => {
  'use strict'
  const ink='#0c0b11', paper='#f4e4d3', crimson='#b00506'
  const colors=['#52aadb','#93cc77','#ffcf3b']
  const clamp=v=>Math.max(0,Math.min(1,v))
  const frac=v=>v-Math.floor(v)
  const {cos,sin,PI}=Math
  const art=name=>{
    const image=new Image()
    image.src='art/sky-'+name+'.webp'
    return image
  }
  const ready=img=>img && img.complete && img.naturalWidth
  const portraits=colors.map((_,n)=>art('face-'+n))
  const sheets=[art('lift-0')], stone=art('stone')
  function loadRobe(n) { return sheets[n] || (sheets[n]=art('lift-'+n)) }
  window.preloadRobe=loadRobe

  // The same paper marks are carried forward in time, keeping edges coherent on scroll.
  let seed=45
  const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646
  const marks=Array.from({length:920},()=>[rand(),rand(),rand(),rand(),rand()])
  function stroke(c,x,y,u,v,r){
    c.moveTo(x,y)
    c.lineTo(x+u,y+v)
    c.lineTo(x+.34*u,y+.34*v+r)
    c.closePath()
  }
  function floor(c,t){
    c.save()
    c.strokeStyle=paper
    c.lineWidth=.7
    c.beginPath()
    for(let i=0;i<132;i++){
      const [a,b,d,e,f]=marks[i], z=.4+.95*frac(a+t*(.24+b*.08))
      const x=(d>.5?1:-1)*(430+e*570), y=130+275*f
      c.moveTo(735+x*z,488+y*z)
      c.lineTo(735+x*(z+.12*b),488+y*(z+.12*b))
    }
    c.globalAlpha*=.43
    c.stroke()
    c.restore()
  }
  function cyclone(c,t,foot){
    const shape=(y,s)=>{
      const wid=320+38*cos(y*.009-1.42*t)+14*sin(y*.021+2.5*t)+64*Math.pow(Math.max(0,1-y/385),2)
      const flare=clamp((y-foot+169)/134)
      return 722+27*cos(y*.014+1.8*t)+s*(wid+132*flare*flare)
    }
    c.fillStyle=paper
    c.beginPath()
    for(let y=-75;y<foot-42;y+=3)c.lineTo(shape(y,-1),y)
    c.bezierCurveTo(320,foot+11,1070,foot+12,shape(foot-42,1),foot-42)
    for(let y=foot-42;y>=-75;y-=3)c.lineTo(shape(y,1),y)
    c.closePath()
    c.fill()
    for(let j=0;j<2;j++){
      c.beginPath()
      c.fillStyle=j?ink:paper
      for(let i=0;i<(j?730:920);i++){
        const [a,b,d,e,f]=marks[i],s=i%2?1:-1
        const y=frac(a-t*.18+.3*j)*(foot+8)-59
        const drift=8*sin(t*4+b*90)
        const l=14+Math.pow(d,2.8)*(j?142:135)+drift
        const x=shape(y,s)+(e-.43)*22
        const v=l*(-.17-.15*f)*s
        if(!j) stroke(c,x-38*s,y-v*.2,s*l,v,1.3+b*11.5)
        else stroke(c,x+s*44,y,-s*l,-v,.28+b*b*3.9)
      }
      c.fill()
    }
    c.beginPath()
    c.fillStyle=paper
    for(let i=0;i<103;i++){
      const [a,b,d,e,f]=marks[i+675],x=737+(a-.5)*905
      const y=foot-39+e*43-31*((x-737)/450)**2+sin(t*3+a*22)*5
      stroke(c,x,y,52+138*b,-18*d,4+12*f)
    }
    c.fill()
    c.beginPath()
    c.fillStyle=ink
    for(let i=0;i<25;i++){
      const [a,b,d,e,f]=marks[i+275], x=365+610*frac(a+.42*t)
      const y=foot*frac(b-.15*t), length=9+136*d*d
      stroke(c,x,y,length,-length*(.15+f*.14),.7+e*e*4)
    }
    c.fill()
  }
  function petals(c,t){
    for(let i=0;i<39;i++){
      const [a,b,d,e,f]=marks[i+535], p=t*(1.3+.65*a)+b*PI*2
      const x=713+cos(p)*(390+225*e)
      const y=890*frac(d-t*(.13+.03*f))-25+sin(p)*43
      c.save()
      c.translate(x,y)
      c.rotate(sin(t*2+f*30)*1.1)
      c.scale(.22+.85*f,.24+.7*f)
      c.fillStyle=paper
      c.strokeStyle=ink
      c.lineWidth=1.15
      c.beginPath()
      c.moveTo(-15,6)
      c.quadraticCurveTo(-10,-10,17,-6)
      c.quadraticCurveTo(8,8,-15,6)
      c.fill()
      c.stroke()
      c.restore()
    }
    c.fillStyle=paper
    for(let i=0;i<3;i++){
      const theta=1.6*t+i*PI*2/3
      const x=720+Math.cos(theta)*471, y=850*frac(-t*.3+i*.35)
      const dir=x<720?-1:1
      c.beginPath()
      c.moveTo(x-dir*161,y+dir*111)
      c.quadraticCurveTo(x+dir*152,y+dir*11,x-dir*56,y-dir*66)
      c.quadraticCurveTo(x+dir*162,y+dir*2,x-dir*161,y+dir*111)
      c.fill()
    }
  }

  let strength=0, shift=0, last=0
  function stream(c,flavor,p){
    const {x=.5,y=.5}=p
    if(strength<.005)return
    c.save()
    c.globalAlpha*=strength
    for(let i=0;i<66;i++){
      const [a,b,d,e,f]=marks[i+360]
      const theta=shift*3.2-1.4-a*1.9
      const dx=(345+173*d)*cos(theta)
      const dy=sin(theta)*85-dx*.22+(b-.5)*57
      const k=(.31+f*.92)*(.8+.2*sin(theta))
      c.save()
      c.translate(735+dx+(x-.5)*180,490+dy+Math.sin(shift*1.35-.78)*180+(y-.5)*90)
      c.rotate(-.25+cos(theta)*.28)
      c.scale(k,k)
      c.fillStyle=e<.27?paper:colors[flavor]
      c.strokeStyle=ink
      c.lineWidth=2
      c.beginPath()
      c.moveTo(0,-8)
      c.bezierCurveTo(-11,-8,-10,6,-3,7)
      c.quadraticCurveTo(9,8,19,4)
      c.quadraticCurveTo(34,0,49,2)
      c.quadraticCurveTo(46,-7,0,-8)
      c.fill()
      c.stroke()
      c.restore()
    }
    c.restore()
  }
  window.paintVortex=function(c,w,h,time,state={}){
    const {progress=0,down=false,flavor=0,x=.5,y=.5}=state
    const dt=Math.min(.072,Math.max(0,time-last))
    last=time
    strength+=((down?1:0)-strength)*(1-Math.exp(-dt*8))
    shift+=dt*(.58+strength*1.3)
    const t=time+shift*.24
    c.save()
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    c.fillStyle=ink
    c.fillRect(0,0,w,h)
    const scale=h/860
    const xScale=Math.min(scale,w/755)
    c.translate(w*.5,0)
    c.scale(xScale,scale)
    c.translate(-740,0)
    floor(c,t)
    cyclone(c,t,877-clamp(progress*1.33)*79+9*cos(t*3))
    let sheet=loadRobe(flavor)
    if(!ready(sheet))sheet=sheets[0]
    const frame=Math.round(10.5-10.5*cos(t*2.72))
    if(ready(sheet)){
      c.save()
      c.translate(694+sin(t*1.7)*7+(x-.5)*strength*32,
        448+cos(t*2.1)*14-clamp(progress*1.4)*43-strength*19+(y-.5)*strength*27)
      c.rotate(sin(t*2)*.018)
      const ratio=Math.min(1,w/h/.86)
      c.translate(-110*(1-ratio),65*(1-ratio))
      c.scale(1+(1-ratio)*.31,Math.max(.67,ratio))
      c.drawImage(sheet,(frame%5)*554,Math.floor(frame/5)*530,554,530,-174,-264,554,530)
      c.restore()
    }
    petals(c,t)
    stream(c,flavor,state)
    c.restore()
  }

  // Offset each broken piece along the fracture. Larger stones drift more slowly.
  const segments=[
    'M0 0H256V60L194 41L130 67L92 33L0 70Z',
    'M0 68L92 31L130 65L194 39L256 58V151L168 156L131 129L89 171L0 210Z',
    'M0 208L89 169L131 127L168 154L256 149V272L139 240L95 285L0 334Z',
    'M0 332L95 283L139 238L256 270V443L157 393L104 429L0 488Z',
    'M0 486L104 427L157 391L256 441V860H0Z',
  ].map(d=>new Path2D(d))
  const thick=[
    'M0 0H256V47L154 94L130 56L72 41L0 95Z',
    'M0 93L72 39L130 54L154 92L256 45V112L157 130L140 118L0 122Z',
    'M0 120L140 116L157 128L256 110V215L150 232L113 218L80 176L0 224Z',
    'M0 222L80 174L113 216L150 230L256 213V307L114 314L60 329L0 302Z',
    'M0 300L60 327L114 312L256 305V860H0Z'
  ].map(d=>new Path2D(d))
  function column(c,j,t,p){
    const skew=j?.232:.214, tx=j?792:435
    c.save()
    c.transform(1,0,skew,1,tx-128,0)
    const dis=clamp(p*1.45)
    const parts=j?thick:segments
    for(let i=4;i>=0;i--){
      const n=i+j*5, a=marks[n][0], b=marks[n][1]
      const phase=(4-i)/4, s=phase*(.36+dis*.91)
      const x=s*(cos(t*1.8+n*6.1)*15+(b-.5)*54)
      const y=(1-clamp(p*.95))*17-s*(18+24*dis+sin(t*1.9+n)*8)
      const z=s*((a-.5)*.21+.13*sin(t*1.52+n))
      c.save()
      c.translate(127+x,109*i+y)
      c.rotate(z)
      c.translate(-127,-109*i)
      c.clip(parts[i])
      c.drawImage(stone,j*256,0,256,860,0,-3,256,866)
      c.restore()
    }
    c.restore()
  }
  function wind(c,t,howMany){
    for(let i=0;i<howMany;i++){
      const [a,b,d,e,f]=marks[i+136]
      const x=1480*frac(a+t*(.115+.18*f)), y=860*frac(b-t*(.117+.25*f))+17*sin(7*a+t*2)
      const k=.3+e*.99
      c.save()
      c.translate(x,y)
      c.scale(k,k)
      c.rotate(-.6+.19*cos(t*3+5*d))
      c.lineWidth=1.5
      c.strokeStyle=ink
      c.fillStyle=d>.29?paper:ink
      c.beginPath()
      c.moveTo(0,0)
      c.quadraticCurveTo(6,-6,55*d,-3)
      c.lineTo(33*d,3)
      c.closePath()
      c.stroke()
      c.fill()
      c.restore()
    }
  }
  const edge=new Path2D('M143 0H1335L1364 860H114Z')
  window.paintRuins=function(c,w,h,time,state={}){
    const {progress=0,flavor=0,x=.5}=state
    c.save()
    c.fillStyle=paper
    c.fillRect(0,0,w,h)
    c.translate(w/2,0)
    c.scale(w/1480,h/860)
    c.translate(-740,0)
    c.save()
    c.fillStyle=crimson
    c.lineWidth=4
    c.strokeStyle=ink
    c.stroke(edge)
    c.fill(edge)
    c.clip(edge)
    const stretch=Math.min(1.48,Math.max(.93,1.72*h/w))
    c.translate(740,0)
    c.scale(stretch,1)
    c.translate(-740+(x-.5)*20,0)
    c.translate(0,27-progress*73)
    c.translate(0,-51)
    c.scale(1,1.144)
    if(ready(stone)){
      column(c,0,time,progress)
      column(c,1,time,progress)
    }
    wind(c,time,49)
    c.restore()
    const face=portraits[flavor]
    if(ready(face)){
      const width=Math.min(556,Math.max(365,675*h/w))
      const height=width*.603*w/h*860/1480
      const lift=clamp((progress-.07)/.52)
      c.translate(289+8*sin(time*.9),548-lift*56+cos(time*1.44)*5)
      c.rotate(-.016+sin(.8*time)*.012)
      c.drawImage(face,-width*.5,-height*.5,width,height)
    }
    c.restore()
  }
})()
