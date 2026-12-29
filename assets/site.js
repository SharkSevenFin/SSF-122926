const $ = (s, root=document) => root.querySelector(s)
const all = (s, root=document) => [...root.querySelectorAll(s)]
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const menu = $('.mobile')
function showMenu(open) {
  $('#primary').classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
  menu.setAttribute('aria-label', open ? '收起导航' : '展开导航')
}
menu.onclick = () => showMenu(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', e => { if (!menu.contains(e.target)) showMenu(false) })
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    showMenu(false)
    menu.focus()
  }
})

// Motion is optional. All text and images are visible before this script loads.
function enter(node, distance = 10) {
  if (!reduce.matches && node.animate) {
    node.animate([{opacity:.7, transform:'translateY('+distance+'px)'},{opacity:1,transform:'none'}],
      {duration:420,easing:'cubic-bezier(.2,.65,.3,1)'})
  }
}
reduce.addEventListener('change', () => {
  if (reduce.matches) document.getAnimations().forEach(a => a.cancel())
})
if ('IntersectionObserver' in window) {
  const view = new IntersectionObserver(entries => {
    for (const e of entries) if(e.isIntersecting) {
      view.unobserve(e.target)
      if (e.boundingClientRect.top > 0) enter(e.target)
    }
  },{rootMargin:'0px 0px -3% 0px'})
  for (const item of all('.pair .still,.chapter>.photo,.group,.comparison,.scheme,.film,.gallery,.tuner')) {
    if (item.getBoundingClientRect().top > innerHeight) view.observe(item)
  }
}
for (const detail of all('details')) detail.ontoggle = () => {
  if(detail.open) enter(detail.children[1],4)
}
const viewer = $('#viewer')
function showMedia(node, caption) {
  $('.media',viewer).replaceChildren(node)
  $('p',viewer).textContent = caption
  viewer.showModal()
  enter(viewer,5)
}
viewer.onclose = () => {
  $('video',viewer)?.pause()
  $('.media',viewer).replaceChildren()
}
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close() })
for (const button of all('.zoom')) button.onclick = () => {
  const image = $('img',button).cloneNode()
  image.loading = 'eager'
  showMedia(image,image.alt)
}
for(const slider of all('.stack input')) {
  slider.oninput = () => {
    slider.closest('.stack').style.setProperty('--cut', slider.value+'%')
    slider.setAttribute('aria-valuetext','左侧显示 '+slider.value+'%')
  }
  slider.oninput()
}
const tabs = all('.tabs a')
if(tabs.length) {
  const chapters = all('.chapter')
  let pending = false
  function sync() {
    pending = false
    const active = chapters.findLastIndex(c => c.getBoundingClientRect().top <= $('.tabs').getBoundingClientRect().bottom+24)
    tabs.forEach((tab,i) => {
      if(i===active){
        if(!tab.hasAttribute('aria-current')){
          const rail=tab.parentElement
          if(tab.offsetLeft < rail.scrollLeft || tab.offsetLeft+tab.offsetWidth>rail.scrollLeft+rail.clientWidth)
            rail.scrollLeft=tab.offsetLeft-(rail.clientWidth-tab.offsetWidth)/2
        }
        tab.setAttribute('aria-current','location')
      }
      else tab.removeAttribute('aria-current')
    })
  }
  addEventListener('scroll', () => {
    if (!pending) requestAnimationFrame(sync)
    pending = true
  },{passive:true})
  addEventListener('pageshow',sync)
}


// A local copy of each original is inspectable at its intrinsic width.
const media = $('.media',viewer), magnify = $('.magnify',viewer)
media.tabIndex=0
media.setAttribute('aria-label','放大图片，可用方向键平移')
function zoomAt(x=.5,y=.5) {
  const img = $('img',media)
  if (!img) return
  const enlarged=viewer.classList.toggle('enlarged')
  img.style.setProperty('--natural', Math.max(img.naturalWidth,innerWidth*1.6)+'px')
  magnify.setAttribute('aria-pressed',String(enlarged))
  magnify.setAttribute('aria-label',enlarged?'适应窗口':'放大查看细节')
  media.scrollLeft=media.scrollWidth*x-media.clientWidth/2
  media.scrollTop=media.scrollHeight*y-media.clientHeight/2
  media.focus({preventScroll:true})
}
magnify.onclick=()=>zoomAt()
media.onclick=e=>{
  if(e.target.tagName!=='IMG')return
  const box=e.target.getBoundingClientRect()
  zoomAt((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
}
viewer.addEventListener('close',()=>{
  viewer.classList.remove('enlarged')
  magnify.setAttribute('aria-pressed','false')
  magnify.setAttribute('aria-label','放大查看细节')
})
function reflect(btn,playing){
  btn.classList.toggle('paused',!playing)
  btn.setAttribute('aria-label',(playing?'暂停':'播放')+btn.dataset.label)
}
const backdrop=$('#ambient')
if(backdrop){
 const b=$('.mast .motion')
 const play=()=>{
   if(!backdrop.hasAttribute('src'))backdrop.src=backdrop.dataset.src
   backdrop.muted=true
   backdrop.play().catch(()=>reflect(b,false))
 }
 backdrop.onplaying=()=>reflect(b,true)
 backdrop.onpause=()=>reflect(b,false)
 backdrop.onerror=()=>{b.hidden=true;backdrop.removeAttribute('src');backdrop.load()}
 b.onclick=()=>backdrop.paused?play():backdrop.pause()
 reflect(b,false)
 if(!reduce.matches)play()
 reduce.addEventListener('change',()=>{if(reduce.matches)backdrop.pause()})
}
const reel=$('.window')
if(reel){
 const btn=$('.motion',reel)
 function run(value){
   reel.classList.toggle('running',value)
   reflect(btn,value)
 }
 btn.onclick=()=>run(!reel.classList.contains('running'))
 reduce.addEventListener('change',()=>{reel.scrollLeft=0;run(!reduce.matches)})
 run(!reduce.matches)
}
function switcher(buttons,callback,index) {
 function choose(i,animate=true){
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
  callback(i,animate)
 }
 buttons.forEach((b,i)=>{
  b.onclick=()=>choose(i)
  b.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return
    e.preventDefault()
    const n=(i+buttons.length+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))%buttons.length
    buttons[n].focus();choose(n)
  }
 })
 choose(index,false)
}
for (const g of all('.gallery')){
 g.classList.add('ready')
 const shots=all('.shot',g)
 switcher(all('.switch button',g),(i,animate)=>{
  shots.forEach((s,j)=>{
   if(i!==j)$('video',s)?.pause()
   s.hidden=i!==j
  })
  if(animate)enter(shots[i],3)
 },Number(g.dataset.start))
}
const tuner=$('.tuner')
if(tuner){
 const values=[[1.03,.81,.64],[1,1.18,.30],[.94,1.04,.37]]
 const frames=all('figure',tuner),sliders=all('input',tuner)
 let active=2
 tuner.classList.add('ready')
 function update(){
   const [e,s,t]=sliders.map(sl=>Number(sl.value))
   const [eb,sb,tb]=values[active]
   const diff=t-tb
   $('#temperature feFuncR').setAttribute('slope',1+diff*.36)
   $('#temperature feFuncB').setAttribute('slope',1-diff*.40)
   const warm=diff===0?'':' url(#temperature)'
   $('img',frames[active]).style.filter=e===eb&&s===sb&&t===tb?'none':'brightness('+(e/eb)+')'+warm+' saturate('+(s/sb)+')'
   sliders.forEach(sl=>sl.nextElementSibling.value=Number(sl.value).toFixed(2))
 }
 const reset=()=>{
   sliders.forEach((sl,k)=>sl.value=values[active][k]);update()
 }
 sliders.forEach(sl=>sl.oninput=update)
 $('.reset',tuner).onclick=reset
 switcher(all('.switch button',tuner),(i,animate)=>{
  active=i;frames.forEach((frame,j)=>frame.hidden=j!==i);reset()
  if(animate)enter(frames[i],0)
 },2)
}
const lab=$('.lab')
if(lab){
 const boxes=all('.filters input',lab),rows=all('#runs tbody tr',lab),answers=all('.answers>div',lab)
 const replay=$('#replay'),step=$('#step'),count=$('.count',lab)
 let timer=null,shown=4
 const selected=()=>boxes.filter(b=>b.checked).map(b=>+b.value)
 function halt(){clearInterval(timer);timer=null}
 function render(){
  const ids=selected(),n=ids.length
  shown=Math.min(shown,n)
  const visible=ids.slice(0,shown)
  rows.forEach((row,i)=>row.hidden=answers[i].hidden=!visible.includes(i))
  replay.disabled=step.disabled=!n
  replay.textContent=timer?'暂停回放':shown<n?'继续回放':'回放记录'
  count.textContent=n?'已显示 '+shown+' / '+n+' 条记录 · 输出上限 40 Token':'请选择至少一个模型'
 }
 function advance(){
   shown=shown>=selected().length?1:shown+1
   if(shown>=selected().length)halt()
   render()
 }
 function complete(){halt();shown=4;render()}
 replay.onclick=()=>{
  if(timer){halt();render();return}
  if(shown>=selected().length)shown=0
  timer=setInterval(advance,1800)
  advance()
 }
 step.onclick=()=>{halt();advance()}
 $('#all').onclick=()=>{boxes.forEach(b=>b.checked=true);complete()}
 boxes.forEach(b=>b.onchange=complete)
 const modules=all('.module',lab)
 switcher(all('.modules button',lab),(i,animate)=>{
   halt();render()
   modules.forEach((panel,j)=>panel.hidden=i!==j)
   if(animate)enter(modules[i],2)
 },4)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){halt();render()}})
}
let sound
for(const button of all('[data-audio]')){
 button.onclick=()=>{
   if(sound)sound.pause()
   all('[data-audio]').forEach(b=>b.classList.remove('playing'))
   all('video[controls]').forEach(v=>v.pause())
   sound=new Audio('assets/'+button.dataset.audio+'.wav')
   const status=$('.listen span'), name=button.textContent.trim()
   sound.onplaying=()=>{button.classList.add('playing');status.textContent='正在播放'+name}
   sound.onended=()=>{button.classList.remove('playing');status.textContent=name+'播放完毕'}
   sound.play().catch(()=>{status.textContent='音效未能播放'})
 }
}
for(const v of all('video[controls]')){
 v.onplay=()=>{stopSample();all('video[controls]').forEach(o=>{if(o!==v)o.pause()})}
}


function stopSample(){
 if(sound&&!sound.paused){sound.pause();all('[data-audio]').forEach(b=>b.classList.remove('playing'));document.querySelector('.listen span').textContent='试听已暂停'}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSample()})
