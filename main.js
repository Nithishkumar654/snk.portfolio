const $ = selector => document.querySelector(selector)
const header = $('header')
const theme = $('#theme')
const menu = $('#menu')

const root = document.documentElement
document.querySelectorAll('[data-i]').forEach(el => el.innerHTML = icons[el.dataset.i])
function setNight(night) {
  root.classList.toggle('dark', night)
  theme.innerHTML = night ? icons.sun : icons.moon
  theme.setAttribute('aria-label', night ? 'Switch to day theme' : 'Switch to night theme')
}
try { setNight(localStorage.getItem('night') === 'true') } catch {}
theme.onclick = () => {
  setNight(!root.classList.contains('dark'))
  try { localStorage.setItem('night',root.classList.contains('dark')) } catch {}
}
function toggleMenu(show) {
  header.classList.toggle('open',show)
  menu.setAttribute('aria-expanded',show)
  menu.innerHTML = show ? icons.x : icons.menu
}
menu.onclick = () => toggleMenu(!header.classList.contains('open'))
document.addEventListener('click',e => {
  if(header.classList.contains('open') && !e.composedPath().includes(menu)) toggleMenu(false)
})
document.addEventListener('keydown',e => {
  if(e.key === 'Escape' && header.classList.contains('open')) { toggleMenu(false); menu.focus() }
})
const links = [...document.querySelectorAll('nav a')]
const sections = [...document.querySelectorAll('section')]
function update() {
  header.classList.toggle('solid',scrollY>40)
  const current = sections.filter(el => el.getBoundingClientRect().top <= innerHeight*.35).pop()
  links.forEach(a => a.classList.toggle('active',a.hash === '#'+current?.id))
}
update()
addEventListener('scroll',update,{passive:true})
addEventListener('resize',update)
const observer = new IntersectionObserver(entries => entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('reveal');observer.unobserve(entry.target)}
}))
document.querySelectorAll('.content').forEach(el=>observer.observe(el))
const time = new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
function clock(){ $('time').textContent=time.format(new Date()) }
clock()
setInterval(clock,10000)

// Only one case study is visible. Keep keyboard focus on the selected button.
const choices = document.querySelectorAll('.project-picker button')
choices.forEach(button => button.onclick=()=>{
  choices.forEach(other=>{
    const selected = other===button
    other.setAttribute('aria-pressed',String(selected))
    document.getElementById(other.getAttribute('aria-controls')).hidden=!selected
  })
})
document.querySelectorAll('.resources a').forEach(a=>{
  a.insertAdjacentHTML('beforeend',icons['arrow-up-right'])
})
for(let i=0;i<31;i++){
  const bar=document.createElement('div')
  bar.style.height=(12+Math.abs(Math.sin(i*.45)*Math.cos(i*.17))*85)+'%'
  bar.style.animationDelay=(-i*.19)+'s'
  $('.wave').append(bar)
}
document.querySelectorAll('a[href^="https://"]').forEach(link=>{
  link.target='_blank'
  link.rel='noopener noreferrer'
})
$('#copy').onclick=async()=>{
  const email=$('.email a')
  try {
    await navigator.clipboard.writeText(email.textContent)
    $('small').textContent='Copied!'
  } catch {
    window.getSelection().selectAllChildren(email)
    $('small').textContent='Email selected. Copy with Ctrl+C or ⌘C.'
  }
  setTimeout(()=>$('small').textContent='',3500)
}
