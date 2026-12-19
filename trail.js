// The route and walker share the same curve samples after layout changes.
function createTrail(journey) {
  const stops = [...journey.querySelectorAll('section')]
  const terrain = document.querySelector('.panorama .terrain')
  const map = document.createElement('div')
  map.className = 'trail'
  map.setAttribute('aria-hidden','true')
  map.innerHTML = `
    <div class="walker">${hikerArtwork()}</div>`
  journey.append(map)
  const walker = map.querySelector('.walker')
  const rig = ['thigh','shin','boot','sleeve'].map(name=>[...walker.querySelectorAll('.'+name)])
  const torso = walker.querySelector('.torso')
  const pack = walker.querySelector('.pack')
  const opening = document.querySelector('.scene')
  const base = document.querySelector('.base')
  const home = document.querySelector('#home')
  const cache = []
  const haze = document.createElement('div')
  haze.className='haze'
  terrain.after(haze)
  const scenes = stops.map((stop,i)=>{
    const scene = document.createElement('div')
    scene.className = 'land land-'+stop.id
    terrain.append(scene)
    return scene
  })
  const clamp = n=>Math.min(1,Math.max(0,n))
  function ease(n){
    const t=clamp(n)
    return t*t*(3-2*t)
  }

  const world = document.createElement('div')
  world.className='mountain-world'
  map.append(world)
  let terrainView
  const badges = stops.map((section,i)=>{
    const pin = document.createElement('div')
    pin.className = 'waypoint'
    pin.innerHTML = icons[section.dataset.icon]
    map.append(pin)
    return pin
  })
  let start, finish, total, height, scrollEnd, samples, still=false
  let previousY=0, travel=1, width, ledge, heroSize, trailSize, anchors
  let lastGeometry=''
  function layout(){
    const geometry=[innerWidth,innerHeight,journey.clientWidth,journey.offsetTop,journey.offsetHeight,
      ...stops.flatMap(el=>[el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight])].join(',')
    if(geometry===lastGeometry)return
    lastGeometry=geometry
    width = journey.clientWidth
    const w=width
    height = journey.offsetHeight
    start = journey.offsetTop
    scrollEnd = Math.max(1, start+height-innerHeight)
    const slim = w <= 840
    const footX=opening.offsetLeft+opening.offsetWidth*.805
    ledge=opening.offsetTop+opening.offsetHeight*.763-start
    heroSize=opening.offsetHeight*.14
    trailSize=Math.min(heroSize,slim?Math.max(27,Math.min(39,w*.08)):Math.min(63,w*.045))
    const points = [[footX,ledge],[footX*.9,ledge*.52],[slim?w*.48:w*.78,0]]
    const crossings=[]
    anchors=[]
    stops.forEach((el,i)=>{
      const side = slim || i%2 ? 1 : -1
      const edge = side===1 ? el.offsetLeft : w-el.offsetLeft-el.offsetWidth
      const x = (side===1 ? 0 : w)+side*edge*.49
      const y = el.offsetTop+el.querySelector('.eyebrow').offsetTop+12
      const bottom = el.offsetTop+el.offsetHeight
      const sway = edge*(slim?.115:.185)
      points.push([x,y])
      anchors.push(y)
      const pin = badges[i]
      pin.style.left=x+'px'
      pin.style.top=y+'px'
      pin.dataset.y=y
      if(i===stops.length-1){
        points.push([x-side*sway,y+110],[x,bottom-175],[w*.56,bottom-112])
      }else{
        const span = bottom-y
        points.push([x-side*sway,y+span*.32],[x+side*sway,y+span*.7],[x,bottom])
        const gap=stops[i+1].offsetTop-bottom
        const first=bottom+gap*.23, last=bottom+gap*.77
        const left=w*.18, right=w*.82
        const from=side===1?left:right, to=side===1?right:left
        points.push([from,first],[to,last])
        crossings.push({first,last,from,to,kind:el.dataset.cross})
        if(slim) points.push([w*.85,bottom+gap*.82],[w*.16,bottom+gap*.99])
      }
    })
    finish=points.at(-1)[1]
    // Sample each cubic independently. Opening a disclosure only changes the
    // lengths of the curves beside that section, preserving every other tile.
    samples=[{x:points[0][0],y:points[0][1]}]
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i], [px,py]=points[i-1]
      const count=Math.ceil(Math.hypot(x-px,y-py)/4)
      for(let j=1;j<=count;j++){
        const t=j/count, u=1-t
        samples.push({x:px+(x-px)*ease(t),y:py+(y-py)*(3*u*u*t*.42+3*u*t*t*.58+t*t*t)})
      }
    }
    terrainView=buildMountainPath(world,samples,crossings,anchors,trailSize,w,cache)
    total=samples.at(-1).meters
    move(scrollY,still)
  }
  function move(position,paused){

    still=paused
    const focus=innerHeight*.53
    // Keep forward motion even when the ledge is low on a short screen.
    const drop=start+ledge-focus
    const launch=clamp(position/Math.max(start*.72,drop*2.7))
    const approach=position-start+focus+drop*(1-launch)**2
    const endDistance=innerHeight-focus-(height-finish)
    const y=Math.min(finish,Math.max(ledge,approach+Math.max(0,1-(scrollEnd-position)/Math.max(1,innerHeight*.8))*endDistance))
    let a=0,b=samples.length-1
    while(b-a>1){
      const mid=(a+b)>>1
      if(samples[mid].y<y) a=mid
      else b=mid
    }
    const p=samples[a], q=samples[b]
    const t=(y-p.y)/Math.max(.001,q.y-p.y)
    const x=p.x+(q.x-p.x)*t
    const distance=p.meters+(q.meters-p.meters)*t
    const altitude=p.lift+(q.lift-p.lift)*t
    const climbing=p.climb
    const depart=ease(position/(start*.55))
    const size=(heroSize+(trailSize-heroSize)*depart)*(paused?1:p.scale)
    const step=distance*3.7/(trailSize+heroSize/(1+distance/heroSize))
    const stride=clamp(distance/35)*clamp((total-distance)/24)
    if(Math.abs(y-previousY)>.02) travel=Math.sign(y-previousY)
    previousY=y
    const front=!paused && distance>6 && travel>0 && !climbing
    walker.classList.toggle('descending',front)
    const direction=front || distance<6?1:(q.x>=p.x?-1:1)*travel
    world.style.setProperty('--visibility',paused?1:ease(position/100))
    world.classList.toggle('paused',paused)
    terrainView.follow(x,y,paused)
    base.style.opacity=paused?1:1-ease(position/95)
    base.style.pointerEvents=(!paused && position>85)?'none':''
    opening.style.transform=paused?'none':`scale(${1+.16*depart})`
    // Move the camera toward the walker, with a slight push in between stops.
    const pan=paused?.5:clamp(x/width)
    const depth=paused?0:ease((y-ledge)/(finish-ledge))
    terrain.style.transform=`translate3d(${-13*pan}%,${-17*depth}%,0)`
    // Center each dissolve on the crossing. Only the two adjacent paintings
    // are composited and the moving mist softens the change in perspective.
    const entry=ease(position/(start*.82))
    home.style.setProperty('--fade',paused?'0%':(entry*58).toFixed(2)+'%')
    let active=0, blend=0
    for(let i=1;i<anchors.length;i++){
      const duration=Math.min(innerHeight*.82,640)
      const t=(y-anchors[i]+duration*.5+210)/duration
      if(t>=1) active=i
      else {blend=paused?0:ease(t);break}
    }
    scenes.forEach((scene,i)=>{
      const visible=i===active || (i===active+1 && blend>0)
      if(scene.hidden===visible)scene.hidden=!visible
      if(!visible)return
      scene.style.opacity=i===active?1:blend
      const local=paused?.5:ease((y-anchors[i]+innerHeight*.78)/(innerHeight*1.9))
      scene.style.transform='scale('+(1.085-.075*local)+')'
    })
    const mist=4*blend*(1-blend)
    haze.style.opacity=mist*.49
    haze.style.transform='translate3d('+(blend*12-6)+'%,'+(blend*7-3.5)+'%,0)'
    walker.style.width=(paused?heroSize:size)+'px'
    walker.style.transform=paused ?
      `translate3d(${samples[0].x}px,${ledge}px,0) translate(-50%,-95%)` :
      `translate3d(${x}px,${y-altitude}px,0) translate(-50%,-95%) scaleX(${direction})`
    walker.style.filter=`drop-shadow(0 2px 3px #06142666) drop-shadow(0 0 ${depart*1.5}px #ffefd2)`
    const gait=paused?0:stride
    for(let i=0;i<2;i++){
      const phase=step+i*Math.PI
      const swing=Math.sin(phase)*gait
      const bend=Math.max(0,Math.cos(phase))*gait
      if(front){
        // Shortening the receding leg and lifting its knee gives a head-on stride.
        rig[0][i].setAttribute('transform',`translate(0 ${-bend*4}) scale(1 ${1-bend*.2}) rotate(${swing*4})`)
        rig[1][i].setAttribute('transform',`translate(0 41) rotate(${-swing*5})`)
        rig[2][i].setAttribute('transform','translate(0 36)')
        rig[3][i].setAttribute('transform',`translate(0 ${swing*4}) rotate(${(i?1:-1)*(6+swing*6)})`)
        continue
      }
      rig[0][i].setAttribute('transform',`rotate(${swing*18+bend*(climbing?40:17)})`)
      rig[1][i].setAttribute('transform',`translate(0 41) rotate(${-bend*(climbing?64:39)})`)
      rig[2][i].setAttribute('transform',`translate(0 36) rotate(${bend*14-swing*20})`)
      rig[3][i].setAttribute('transform',`rotate(${-swing*21})`)
    }
    torso.setAttribute('transform',`translate(0 ${Math.sin(step)**2*4*gait}) rotate(${(front?Math.sin(step)*2:climbing?-12:-3)*gait} 50 100)`)
    pack.setAttribute('transform',`translate(0 ${Math.sin(step*2)*1.7*gait})`)
    badges.forEach(pin=>pin.classList.toggle('visited',y>=Number(pin.dataset.y)))
  }
  const observer = new ResizeObserver(layout)
  observer.observe(journey)
  stops.forEach(el=>observer.observe(el))
  observer.observe(document.querySelector('#home'))
  window.addEventListener('resize',layout)
  layout()
  return {move}
}

