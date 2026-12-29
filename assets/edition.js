(() => {
 const header=document.querySelector('.site-head')
 const showTop=()=>header.classList.toggle('scrolled',window.scrollY>80)
 showTop()
 addEventListener('scroll',showTop,{passive:true})
 addEventListener('pageshow',showTop)
 // A direct link should land on its chapter without animating through the whole case.
 if(location.hash && performance.getEntriesByType('navigation')[0]?.type==='navigate'){
  const chapter=document.getElementById(location.hash.slice(1))
  if(chapter)chapter.scrollIntoView({behavior:'instant',block:'start'})
 }
 const menu=document.querySelector('#tech')
 if(menu){
  const label=document.createElement('label')
  label.className='rail-menu'
  label.textContent='目录 ⌄'
  const select=document.createElement('select')
  select.setAttribute('aria-label','跳到章节')
  select.add(new Option('全部章节',''))
  for (const link of menu.querySelectorAll('a')) select.add(new Option(link.textContent,link.hash))
  const docs=document.querySelector('.documents')
  if(docs){docs.id='documents';select.add(new Option('项目文档','#documents'))}
  select.onchange=()=>{
   if(!select.value)return
   const dest=document.querySelector(select.value)
   if(dest){location.hash=dest.id;dest.tabIndex=-1;dest.focus({preventScroll:true})}
   select.value=''
  }
  label.append(select);menu.append(label);menu.classList.add('enhanced')
 }
 for (const range of document.querySelectorAll('.stack input[type="range"]')){
  const fig=range.closest('figure'),caps=fig.querySelectorAll('figcaption span')
  if(caps.length<2)continue
  const actions=document.createElement('div')
  actions.className='compare-actions'
  for (const [label,value] of [[caps[0].textContent,100],['对照',50],[caps[caps.length-1].textContent,0]]){
   const b=document.createElement('button')
   b.type='button'; b.textContent=label
   b.onclick=()=>{range.value=value;range.dispatchEvent(new Event('input',{bubbles:true}))}
   const reflect=()=>b.setAttribute('aria-pressed',String(value===50?range.value>0&&range.value<100:+range.value===value))
   range.addEventListener('input',reflect);reflect()
   actions.append(b)
  }
  const caption=fig.querySelector('figcaption')
  caption.replaceChildren(actions)
  caption.classList.add('interactive-caption')
  if(caps.length===3&&caps[1].textContent!=='拖动查看脚下的石板')caption.append(caps[1])
 }
 const demo=document.querySelector('[data-gesture]')
 if(demo){
  const [duration,swipe]=demo.querySelectorAll('input')
  function render(){
   const ms=Number(duration.value)
   demo.querySelector('output').textContent=ms
   demo.querySelector('strong').textContent=swipe.checked?'换道，不击打':ms<=180?'轻触，按最初按下的时间判定':'超时，不击打'
   duration.setAttribute('aria-valuetext',ms+' 毫秒')
  }
  demo.oninput=render;render()
 }
})()
