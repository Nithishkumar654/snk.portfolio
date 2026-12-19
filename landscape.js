(() => {
  const home = document.querySelector('#home')
  const motion = document.querySelector('#motion')
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const layers = []
  function layer(parent, name, speed, markup = '') {
    const el = document.createElement('div')
    el.className = name
    el.setAttribute('aria-hidden', 'true')
    el.innerHTML = markup
    parent.append(el)
    if (speed) layers.push({el, speed, parent})
    return el
  }

  // Each silhouette alternates short wingbeats with long glides.
  const flock = Array.from({length: 5}, (_,i) =>
    `<svg viewBox="-22 -12 44 24" style="--i:${i};top:${[35,4,53,25,75][i]}%;width:${[18,13,16,11,10][i]}%">
      <g fill="currentColor"><path class="wings" d="M0 0Q-7-9-21-5Q-8-5 0 5Q8-5 21-5Q7-9 0 0"/>
      <path d="M-4 2 Q-2-1 1 0L5 4L1 3L-1 5Z"/></g></svg>`
  ).join('')
  function sky(parent) {
    layer(parent,'vapor high',.29)
    layer(parent,'vapor low',.09)
    layer(parent,'flight',.22,`<div class="flock">${flock}</div>`)
  }

  sky(home)

  const backdrop = document.querySelector('.panorama')
  sky(backdrop)
  const trail = createTrail(document.querySelector('#journey'))

  let paused = preference.matches
  let frame = 0
  let position = scrollY
  function render(){
    frame = 0
    const delta = scrollY-position
    position = paused || Math.abs(delta)<.4 ? scrollY : scrollY-Math.sign(delta)*Math.min(90,Math.abs(delta)*.78)
    trail.move(position, paused)
    const distances = new Map()
    for (const {parent} of layers) {
      if(distances.has(parent)) continue
      const distance = parent===home ? position : position * .09
      distances.set(parent,Math.min(900,Math.max(-900,distance)))
    }
    for(const {el,parent,speed} of layers){
      el.style.transform = paused ? 'none' :
        'translate3d(0,'+(distances.get(parent)*speed).toFixed(2)+'px,0)'
    }
    if(position!==scrollY && !paused) schedule()
  }
  function schedule(){
    if(!frame) frame=requestAnimationFrame(render)
  }
  function setMotion(still){
    paused=still
    position=scrollY
    document.documentElement.classList.toggle('still',still)
    motion.title=still?'Play animation':'Pause animation'
    motion.setAttribute('aria-label',motion.title)
    motion.querySelector('path').setAttribute('d',still?'M6 3l14 9-14 9Z':'M6 4h4v16H6zm8 0h4v16h-4z')
    cancelAnimationFrame(frame)
    render()
  }
  try {
    const saved=localStorage.getItem('pauseLandscape')
    if(saved==='true') paused=true
  } catch {}
  motion.onclick=()=>{
    setMotion(!paused)
    try { localStorage.setItem('pauseLandscape',String(paused)) } catch {}
  }
  preference.onchange=e=>setMotion(e.matches)
  setMotion(paused)
  addEventListener('scroll',schedule,{passive:true})
  addEventListener('resize',schedule)
})()

