// The scroll coordinate is monotonic. Elevation is independent, so a switchback
// can go uphill on screen while the reader continues scrolling down the page.
function buildMountainPath(world, points, crossings, anchors, unit, width, cache) {
  let tile
  const slim=width<=840
  const scale=Math.min(1.5,devicePixelRatio)
  const clamp=v=>Math.max(0,Math.min(1,v))
  let seed=321
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  const pick=colors=>colors[Math.floor(random()*colors.length)]
  const trees=[]
  const radius=slim?Math.min(width*.023,unit*.28):unit*.34
  const cuts=[0]
  for(const span of crossings){
    span.a=points.findIndex(p=>p.y>=span.first)
    span.b=points.findIndex(p=>p.y>=span.last)
    cuts.push(span.a,span.b)
  }
  cuts.push(points.length-1)
  // Project the depth of the deck and the rise of the stone stair into screen space.
  let meters=0
  for(let i=0;i<points.length;i++){
    const p=points[i]
    p.lift=0
    p.scale=1
    for(const span of crossings){
      const {first,last,kind,from,to,a,b}=span
      const n=Math.max(a,Math.min(i,b))
      const u=(n-a)/(b-a)
      const fade=clamp(1-Math.abs(p.y-points[n].y)/Math.min(86,(last-first)*.42))
      if(!fade) continue
      const rise=kind==='climb'?1.45:kind==='bridge'?.84:.58
      const sag=kind==='bridge'?Math.sin(Math.PI*u)*unit*.53:0
      const target=first+(last-first)*(.5+(u-.5)*(1-rise))+sag
      p.lift=(points[n].y-target)*fade
      p.scale=1-.14*Math.sin(Math.PI*u)
      if(i>=a && i<=b){
        p.x=from+(to-from)*u
        p.climb=kind==='climb'
        if(p.climb){
          const steps=Math.ceil(Math.abs(to-from)/(unit*.52))
          p.lift+=(Math.round(u*steps)-u*steps)*(last-first)*.45/steps
        }
      }
    }
    p.ground=p.y-p.lift
    p.r=radius*p.scale*(1+.085*Math.sin(i*.13)+.04*Math.sin(i*.49))
    if(i) meters+=Math.hypot(p.x-points[i-1].x,p.ground-points[i-1].ground)
    p.meters=meters
  }

  // Separate cached surfaces for each stretch keep off-screen drawing out of the animation loop.
  function surface(part,near=false){
    const pad=unit*3.6
    const left=Math.floor(Math.max(-5,Math.min(...part.map(p=>p.x))-pad))
    const top=Math.floor(Math.min(...part.map(p=>p.ground))-pad)
    const w=Math.ceil(Math.min(width+5,Math.max(...part.map(p=>p.x))+pad)-left)
    const h=Math.ceil(Math.max(...part.map(p=>p.ground))+pad-top)
    const canvas=document.createElement('canvas')
    canvas.width=Math.ceil(w*scale)
    canvas.height=Math.ceil(h*scale)
    Object.assign(canvas.style,{left:left+'px',top:top+'px',width:w+'px',height:h+'px'})
    if(near) canvas.className='in-front'
    tile.container.append(canvas)
    const ctx=canvas.getContext('2d')
    ctx.scale(scale,scale)
    ctx.translate(-left,-top)
    ctx.lineCap='round'
    return ctx
  }
  function poly(ctx,fill,...vertices){
    ctx.beginPath()
    for(const [x,y] of vertices)ctx.lineTo(x,y)
    ctx.closePath()
    ctx.fillStyle=fill
    ctx.fill()
  }
  function line(ctx,color,weight,x,y,X,Y){
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.lineTo(X,Y)
    ctx.lineWidth=weight
    ctx.strokeStyle=color
    ctx.stroke()
  }
  function oval(ctx,fill,x,y,r,h){
    ctx.beginPath()
    ctx.ellipse(x,y,r,h,0,0,Math.PI*2)
    ctx.fillStyle=fill
    ctx.fill()
  }
  function rock(ctx,x,y,r,h,snow=false){
    const left=[x-r,y], right=[x+r,y-h*.15], crown=[x-r*.28,y-h*.63]
    const face=[x+r*.36,y+h*.12], bottom=[x+r*.48,y+h*.68]
    poly(ctx,pick(['#243342','#2f3e50','#463e3b']),left,right,bottom,[x-r*.72,y+h*.54])
    poly(ctx,pick(['#675c53','#626573','#776c62']),left,face,bottom,[x-r*.72,y+h*.54])
    poly(ctx,snow?'#e0eeff':pick(['#bc9b75','#a69581','#8a8984']),left,crown,[x+r*.52,y-h*.47],right,face)
    line(ctx,snow?'#fff':'#e3c292',.85,...left,...crown)
  }
  function pine(p,side,size,near){
    const img=document.createElement('img')
    img.src='fir.png'
    img.alt=''
    const h=unit*size
    const x=p.x+side*p.r*(near?1.28:2.1)
    img.className=near?'fir in-front':'fir'
    Object.assign(img.style,{left:x+'px',top:(p.ground+h*.035)+'px',height:h+'px',width:h*.49+'px'})
    tile.container.append(img)
    tile.pines.push({img,x,y:p.y-tile.top,near,side,h})
  }
  function paintSlope(part,index){
    const ctx=surface(part)
    const snow=index===5
    const steep=!!part[Math.floor(part.length/2)].climb
    // Translucent shoulders let the painting show through. Reserve angular
    // stone faces for the actual climb instead of outlining the entire route.
    ctx.lineJoin='round'
    function trace(size,color) {
      ctx.beginPath()
      for(const p of part)ctx.lineTo(p.x,p.ground)
      ctx.lineWidth=radius*size
      ctx.strokeStyle=color
      ctx.stroke()
    }
    trace(2.35,'#21324514')
    trace(1.98,snow?'#596d8940':'#68453342')
    trace(1.68,snow?'#bdd3e494':'#c3986496')
    trace(1.29,snow?'#f2f6f9ad':'#f1d59aba')
    for(const {x,ground:y,r} of part){
      const side=random()<.5?-1:1
      const edge=side*r*(.72+random()*.34)
      if(random()<.22) rock(ctx,x+edge,y,r*.21,r*.2,snow)
      for(let k=0;k<3;k++){
        oval(ctx,pick(['#fff9de80','#69442c35']),x+(random()-.5)*r*1.4,y+random()*3,random()*1.4+.25,.6)
      }
    }
    if(steep){
      const count=Math.ceil(Math.abs(part.at(-1).x-part[0].x)/(unit*.52))
      for(let i=count;i>=0;i--){
        const p=part[Math.round((part.length-1)*i/count)]
        const x=p.x,y=p.ground,r=p.r
        rock(ctx,x,y+r*.16,unit*.31,r*1.1,i>count*.62)
      }
    }
  }
  function bridge(part){
    const ctx=surface(part), front=surface(part,true)
    const at=t=>part[Math.round(clamp(t)*(part.length-1))]
    const span=Math.abs(part[0].x-part.at(-1).x)
    const boards=Math.ceil(span/(unit*.31))
    const posts=Math.max(3,Math.round(span/(unit*1.7)))
    const depth=p=>p.scale*unit*.30
    function rail(c,side){
      const thick=unit*.072
      for(let i=0;i<=posts;i++){
        const p=at(i/posts), x=p.x, y=p.ground+side*depth(p), h=unit*.88*p.scale
        line(c,'#372519',thick*1.45,x,y+unit*.18,x,y-h)
        line(c,'#986139',thick,x,y+unit*.12,x,y-h)
        line(c,'#dfad6c',thick*.24,x-thick*.36,y,x-thick*.36,y-h)
        oval(c,'#ffcf83',x,y-h,thick*.64,thick*.28)
        for(let j=0;j<3;j++)line(c,'#c89a5a',1.5,x-thick*.69,y-h*.86+j*2,x+thick*.69,y-h*.86+j*2)
        if(!i)continue
        const prev=at((i-1)/posts),Y=prev.ground+side*depth(prev)
        for(const level of [.43,.85]){
          c.beginPath()
          c.moveTo(prev.x,Y-unit*level*prev.scale)
          c.quadraticCurveTo((prev.x+x)/2,(Y+y)/2-unit*level*p.scale+unit*.21,x,y-unit*level*p.scale)
          c.lineWidth=thick*.75
          c.strokeStyle='#432f24'
          c.stroke()
          c.lineWidth=thick*.34
          c.strokeStyle='#dbaf75'
          c.stroke()
        }
      }
    }
    rail(ctx,-1)
    for(let j=0;j<boards;j++){
      const a=at(j/boards), b=at((j+1)/boards)
      const A=depth(a)*(1+random()*.12),B=depth(b)*(1+random()*.12)
      const x=a.x,y=a.ground,X=b.x,Y=b.ground
      poly(ctx,'#482917',[x,y-A],[X,Y-B],[X,Y+B+unit*.11],[x,y+A+unit*.11])
      poly(ctx,pick(['#ab6a35','#ca9156','#d09b62','#b67941']),[x,y-A],[X,Y-B],[X,Y+B],[x,y+A])
      line(ctx,'#593a28',1.6,x,y-A,x,y+A+unit*.14)
      line(ctx,'#ffd59a',1,x,y+A,X,Y+B)
      for(let k=0;k<4;k++){
        const u=random()
        line(ctx,'#6e392e55',.85,x+(X-x)*u,y-A*random(),x+(X-x)*u,Y+B*random())
      }
      for(const sign of [-1,1])oval(ctx,'#543728',(x+X)/2,(y+Y)/2+A*.78*sign,1.4,1)
    }
    rail(front,1)
  }
  for(let i=0;i<cuts.length-1;i++){
    const part=points.slice(cuts[i],cuts[i+1]+1)
    const index=Math.floor(i/2)
    const top=part[0].y
    // Independently rounded section offsets can move either end by a pixel.
    // Reuse the artwork across those shifts even if the sample count changes.
    const height=part.at(-1).y-top
    const key=[width,unit,scale,part[0].x,part.at(-1).x].join(':')
    tile=cache[i]
    if(!tile || tile.key!==key || Math.abs(tile.height-height)>2){
      const container=document.createElement('div')
      container.className='trail-segment'
      if(tile)tile.container.replaceWith(container)
      else world.append(container)
      tile=cache[i]={key,container,pines:[],top,height}
      seed=321+i*947
      if(i%2 && crossings[index].kind==='bridge')bridge(part)
      else paintSlope(part,index)
      if(i%2===0 && index<4){
        const side=slim||index%2?-1:1
        const segment=part.filter(p=>p.y>anchors[index]+55 && p.y<part.at(-1).y-unit*1.9)
        const at=t=>segment[Math.floor(t*(segment.length-1))]
        if(segment.length>8){
          pine(at(.32),side,2.5,false)
          pine(at(.48),side,slim?3.8:4.1,true)
          if(index!==2)pine(at(.83),side,2.7,false)
        }
      }
    }
    tile.container.style.top=(top-tile.top)+'px'
    for(const tree of tile.pines)trees.push({...tree,y:tree.y+top})
  }
  return {follow(x,y,paused){
    for(const tree of trees){
      const dx=paused?0:Math.max(-1,Math.min(1,(x-tree.x)/width))*unit
      const dy=paused?0:Math.max(-1,Math.min(1,(y-tree.y)/innerHeight))
      const shift=tree.near?-.16:.06
      tree.img.style.transform=`translate(-50%,-100%) translate3d(${dx*shift}px,${dy*tree.h*shift}px,0) scaleX(${tree.side})`
    }
  }}
}

