/* The title, stone frieze, columns and figure travel on separate depth planes. */
(() => {
  'use strict'
  const paper = '#f4e4d3', ink = '#0c0b11'
  const {sin, cos, PI, min, max} = Math
  const clamp = x => max(0,min(1,x))
  const smooth = (a,b,x) => {
    const v = clamp((x-a)/(b-a))
    return v*v*(3-2*v)
  }
  const art = label => {
    const im = new Image()
    im.src = 'art/end-' + label + '.webp'
    return im
  }
  const ready = im => im.complete && im.naturalWidth
  const temple = art('temple'), title = art('type')
  const saints = [0,1,2].map(n=>art('saint'+n))

  let seed = 7009
  const random = () => ((seed = seed * 16807 % 2147483647)-1)/2147483646
  const flecks = Array.from({length:46},()=>[random(),random(),random(),random(),random()])
  const scratch = (width,height) => Object.assign(document.createElement('canvas'),{width,height})

  function engraveStone(index) {
    const cv = scratch(320,260), c=cv.getContext('2d')
    c.translate(160,130)
    c.lineJoin='round'
    c.beginPath()
    const path=index?
      [[-111,-65],[-22,-105],[96,-92],[120,-66],[121,33],[87,90],[-19,103],[-130,46]]:
      [[-129,-26],[-98,-64],[-39,-91],[84,-91],[117,-51],[145,10],[114,55],[43,83],[-36,81],[-122,33]]
    path.forEach(pt=>c.lineTo(...pt))
    c.closePath()
    c.lineWidth=4
    c.strokeStyle=ink
    c.stroke()
    c.clip()
    const light = c.createLinearGradient(-80,-85,35,88)
    light.addColorStop(0,'#25201e')
    light.addColorStop(.24,'#ae9888')
    light.addColorStop(.51,'#d7c3af')
    light.addColorStop(.88,paper)
    light.addColorStop(1,'#a58e7b')
    c.fillStyle=light
    c.fillRect(-160,-130,320,260)
    c.lineWidth=1
    for(let i=-80;i<80;i++){
      let y=i*5
      c.beginPath()
      c.moveTo(-180,y-25+random()*2)
      c.bezierCurveTo(-39,y+57,12,y-72,155,y-82)
      c.lineWidth=1+random()*1.4
      c.strokeStyle='rgba(12,11,17,'+(.24+.42*random())+')'
      c.stroke()
    }
    c.beginPath()
    c.moveTo(-138,-18)
    c.lineTo(-106,33)
    c.lineTo(-27,54)
    c.lineTo(120,42)
    c.strokeStyle='#756558'
    c.lineWidth=1.7
    c.stroke()
    return cv
  }
  let stones
  function rubble(c,p,t,mx){
    stones ||= [engraveStone(0), engraveStone(1)]
    const rock=(index,x,y,w,h,speed,turn,spin)=>{
      const v=y-speed*p
      if(v>1100||v< -190)return
      c.save()
      c.translate(x+(13*mx+5*cos(t*.64+x))*(w/200),v+6*sin(t*.98+x))
      c.rotate(turn+p*spin+.075*cos(t*.72+x))
      c.drawImage(stones[index],-w*.5,-h*.5,w,h)
      c.restore()
    }
    rock(1,455,154,116,63,1030,.2,1.8)
    rock(1,887,228,144,76,1300,1.24,1.02)
    rock(0,369,542,348,155,2110,1.88,.7)
    rock(0,1026,547,242,137,1890,-.08,-1.5)
    rock(0,990,925,74,67,1270,-1.2,2.41)
    rock(1,388,1152,78,113,1570,-.31,.62)
  }
  function wind(c,p,t,front){
    for(let i=front?30:0; i<(front?46:30); i++) {
      const [a,b,d,e,f]=flecks[i]
      const k = (b+.035*t+p*.34)%1
      const x = a*1690-120+k*85
      const y = (1-k)*990-50
      const len = 9+e*e*(front?53:83), dy=len*(.63+d*.41)
      const r = (front?1.1:1.35)*(1+4*f)*(.74+.24*cos(a*84+t*2))
      c.fillStyle = front ? '#edd9b9' : paper
      c.strokeStyle = '#201215'
      c.lineWidth = .96
      c.beginPath()
      c.moveTo(x,y)
      c.lineTo(x+len*.41,y-dy*.44-r*.64)
      c.lineTo(x+len,y-dy)
      c.lineTo(x+len*.67,y-dy*.6+r)
      c.closePath()
      c.fill()
      c.stroke()
    }
  }

  function lettering(c,p,t,w,h,offset) {
    if(p>.62 || !ready(title))return
    const tw=min(w*(w>h?.62:.9),h*1.13), th=tw*390/1030
    const y=offset-h*(.164+.124*p)-th
    if(y+th<0)return
    c.save()
    c.translate((w-tw)*.5,y)
    c.scale(tw/1030,th/390)
    // Partial strokes build up with a slightly different delay on each line.
    if(p<.262) {
      const spans = [[0,0,1030,60],[0,60,1030,163],[0,223,1030,167]]
      spans.forEach(([left,top,width,height],row)=>{
        c.beginPath()
        for(let x=left;x<left+width;x+=13){
          const d=Math.abs(x-515)/515
          const v=smooth(.003+.108*d+.055*(row===2),.124+.084*d+.046*(row===2),p)
          const v2=clamp(v*(1+.42*(1-v)*sin(x*45)))
          if(v2<=0) continue
          const b=.5+.5*sin(x*1.3+row)
          c.rect(x,top+height*(1-v2)*b,13.25,height*v2)
        }
        c.save()
        c.clip()
        c.drawImage(title,0,0)
        c.restore()
      })
    }else c.drawImage(title,0,0)
    c.restore()
  }

  // Rolling black ink fringe at the foot of the steps.
  let fringe
  function paintFringe(){
    const cv=scratch(1456,610),c=cv.getContext('2d')
    const edge=x=>534+9*sin(x*.024)+6*cos(x*.043)+5*sin(x*.092)
    const shadow=x=>283+44*sin(x*.008)+24*cos(x*.016)+16*sin(x*.05)
    c.beginPath()
    c.moveTo(0,0)
    c.lineTo(1456,0)
    for(let x=1456;x>=0;x-=4)c.lineTo(x,edge(x))
    c.closePath()
    c.fillStyle=ink
    c.fill()
    c.beginPath()
    c.moveTo(0,0)
    c.lineTo(1456,0)
    for(let x=1456;x>=0;x-=4)c.lineTo(x,shadow(x))
    c.closePath()
    c.fillStyle=paper
    c.fill()
    for(let n=0;n<188;n++){
      const x=n*7.94-9, y=shadow(x), bend=15*(x/728-1)+random()*3
      const dark=random()*97+49
      c.beginPath()
      c.moveTo(x-3,-2)
      c.bezierCurveTo(x+bend,9,x+.85*bend,74,x+bend,113)
      c.bezierCurveTo(x+bend-1,190,x+bend+6,y-28,x+bend-15,y+dark)
      c.lineTo(x+bend+6,y+dark)
      c.bezierCurveTo(x+bend+2,y-34,x+bend+3,y-79,x+bend+2,120)
      c.bezierCurveTo(x+bend+2,84,x+bend+1,20,x,-2)
      c.closePath()
      c.fillStyle=ink
      c.fill()
      for(let j=0;j<5;j++) {
        const a=x+(j-2)*2.1
        c.beginPath()
        c.moveTo(a,y+33)
        c.lineTo(a+2,y-dark*random())
        c.lineTo(a+4,y+25)
        c.closePath()
        c.fill()
      }
    }
    return cv
  }

  function robe(c,im,y,t,p,mx){
    if(y>910||!ready(im))return
    c.save()
    c.translate(618+mx*4+2*sin(t*.92),y-11+2*sin(t*1.7))
    if(y+500<900){
      c.beginPath()
      c.fillStyle=ink
      for(let i=0;i<87;i++){
        const x=i*6.5, dist=1-(x/585-.09)**2
        const top=513+min(59,x*.18)
        c.moveTo(x,top)
        c.lineTo(x+21*dist,top+dist*(33+9*sin(54*i)))
        c.lineTo(x+5,top+3)
      }
      c.fill()
    }
    // The robe is pinned at the shoulders. The train sways loosely in the wind.
    const tail=x=>smooth(132,575,x)
    c.drawImage(im,0,0,139,600,0,0,139.5,600)
    for(let i=139;i<620;i+=10){
      const span=min(10,620-i),k=tail(i)
      const rise=k*(12*sin(t*1.64-i*.011)+7*cos(t*1.17+i*.007))
      c.drawImage(im,i,0,span,600,i,rise,span+.7,600)
    }
    c.restore()
  }

  function point(p,values) {
    let index=1
    while(index<values.length-1&&p>values[index][0])index++
    const [at,v]=values[index-1], [next,w]=values[index]
    return v+(w-v)*clamp((p-at)/(next-at))
  }
  const archPath=[[0,818],[.28,546],[.52,306],[.68,125],[.79,9],[.91,-101],[.96,-184],[1,-581]]
  const figurePath=[[0,1900],[.53,1170],[.68,716],[.79,455],[.85,294],[.91,130],[.96,-5],[1,-532]]

  window.paintFinale = function(c,w,h,t,{progress=0,flavor=0,x=.5}={}){
    const p=clamp(progress),mx=clamp(x)-.5
    const arch=point(p,archPath), band=point(p,figurePath)
    const backdrop=c.createLinearGradient(0,0,0,h)
    backdrop.addColorStop(0,'#960307')
    backdrop.addColorStop(.56,'#b90506')
    backdrop.addColorStop(1,'#dc0706')
    c.save()
    c.fillStyle=backdrop
    c.fillRect(0,0,w,h)
    const plane=max(h*1.19,w)
    const start=(w-plane)*.5
    c.save()
    c.translate(start,0)
    c.scale(plane/1456,h/900)
    if(p<.938)wind(c,p,t,false)
    c.restore()
    lettering(c,p,t,w,h,(arch+32)*h/900)
    c.translate(start,0)
    c.scale(plane/1456,h/900)
    if(ready(temple)) {
      const floor=arch+625
      c.fillStyle=paper
      c.fillRect(0,arch+604,1456,26)
      c.save()
      const arc=1-smooth(.23,.65,p)
      if(arc>0){
        const lift=58*arc-10
        c.beginPath()
        c.moveTo(-1,arch+lift+32*arc)
        c.quadraticCurveTo(728,arch+lift-32*arc,1457,arch+lift+32*arc)
        c.lineTo(1457,920)
        c.lineTo(-1,920)
        c.closePath()
        c.clip()
      }
      const tilt = 1-smooth(.24,.73,p)
      const change=42*tilt
      c.drawImage(temple,0,0,1456,175,0,arch,1456,175+change+1)
      c.drawImage(temple,0,175,1456,453,0,arch+175+change,1456,453-change)
      c.restore()
      if(floor<903){
        const f=1-smooth(.92,1,p)
        const steps=floor+115*clamp((.93-p)/.135)
        c.fillStyle=paper
        c.fillRect(0,floor+2,1456,6+steps-floor)
        c.drawImage(temple,0,628,1456,227,0,steps,1456,227*f)
        if(steps+220*f<910){
          fringe ||= paintFringe()
          c.drawImage(fringe,0,steps+221*f)
        }
      }
    }
    rubble(c,p,t,mx)
    robe(c,saints[flavor]||saints[0],band,t,p,mx)
    if(p<.94)wind(c,p,t,true)
    c.restore()
  }
})()
