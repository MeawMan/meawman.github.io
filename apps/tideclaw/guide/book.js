const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],mobile=matchMedia('(max-width:850px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)')
const pages=chapters.flatMap((c,i)=>c.pages.map(p=>({...p,chapter:c.name,i})))
const num=i=>String(i+1).padStart(2,'0'),key=i=>'#topic-'+(i+1)
const tree=$('#tree'),panel=$('aside'),page=$('#page'),zoom=$('#zoom'),search=$('#search')
let index=0
function link(p){const a=document.createElement('a');a.href=key(pages.indexOf(p));a.textContent=p.title;a.onclick=()=>{if(a.hash===location.hash){hide();scrollTo(0,0)}};return a}
for(const p of pages){
 const t=document.createElement('template');t.innerHTML=p.body
 p.words=(p.chapter+' '+p.title+' '+t.content.textContent).toLowerCase()
}
function contents(){
 tree.replaceChildren()
 const q=search.value.trim().toLowerCase()
 chapters.forEach((c,i)=>{
  const list=pages.filter(p=>p.i===i&&p.words.includes(q))
  if(!list.length)return
  const group=document.createElement('details'),sum=document.createElement('summary')
  sum.innerHTML='<span>'+num(i)+'</span>';sum.append(c.name)
  group.open=!!q||i===pages[index].i
  group.append(sum,...list.map(link));tree.append(group)
 })
 if(!tree.children.length)tree.textContent='No topics found. Try “parry” or “room”.'
 const a=tree.querySelector('[href="'+key(index)+'"]')
 if(a)a.setAttribute('aria-current','page')
}
function setDrawer(open){
 panel.classList.toggle('open',open)
 $('#toggle').setAttribute('aria-expanded',String(open))
 $('main').inert=$('header').inert=open
}
function hide(){setDrawer(false)}
mobile.addEventListener('change',hide)
panel.setAttribute('aria-label','Guide contents')
zoom.setAttribute('aria-label','Illustration')
const frame=document.createElement('div'),full=$('#zoom img'),magnify=document.createElement('button')
frame.className='imageFrame'
full.replaceWith(frame);frame.append(full)
frame.insertAdjacentElement('beforebegin',magnify)
function scaleImage(large){
 frame.classList.toggle('large',large)
 magnify.textContent=large?'Fit image':'Zoom in'
 frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2
 frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2
}
magnify.onclick=full.onclick=()=>scaleImage(!frame.classList.contains('large'))
function go(i){if(pages[i])location.hash=key(i)}
function show(){
 const old=index
 index=Number(location.hash.match(/^#topic-(\d+)$/)?.[1]||1)-1
 if(!pages[index])index=0
 const p=pages[index]
 hide();if(zoom.open)zoom.close()
 page.innerHTML='<div class="eyebrow"></div><h1></h1>'+p.body
 $('.eyebrow').textContent=p.title===p.chapter?'Chapter '+num(p.i):num(p.i)+' / '+p.chapter
 $('h1').textContent=p.title
 document.title=p.title+' · TIDECLAW guide'
 $('#pos').textContent='TOPIC '+num(index)+' / '+pages.length
 $('#line i').style.width=(index+1)/pages.length*100+'%'
 for(const table of all('table')){
  const div=document.createElement('div');div.className='scroll';div.tabIndex=0;table.replaceWith(div);div.append(table)
 }
 for(const fig of all('figure')){
  const im=fig.querySelector('img'),cap=fig.querySelector('figcaption')
  cap.dataset.id=fig.dataset.number.padStart(3,'0')
  im.setAttribute('aria-label','Enlarge '+im.alt)
  im.onclick=()=>{full.src=im.src;full.alt=im.alt;$('#zoom p').textContent=cap.textContent;zoom.showModal();scaleImage(false)}
  im.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();im.click()}}
 }
 const back=$('#before'),next=$('#after')
 back.hidden=!index;back.href=key(index-1);back.textContent='← '+(pages[index-1]?.title||'')
 next.href=pages[index+1]?key(index+1):'../#guide';next.textContent=(pages[index+1]?.title||'Return to game page')+' →'
 search.value='';contents()
 const active=tree.querySelector('[aria-current]')
 if(active&&!mobile.matches)panel.scrollTop+=active.getBoundingClientRect().top-panel.getBoundingClientRect().top-190
 if(old!==index&&!reduce.matches)page.animate([{opacity:.35,transform:'perspective(1600px) rotateY('+(old<index?'-4':'4')+'deg) translateX('+(old<index?12:-12)+'px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
 if(location.hash)page.focus({preventScroll:true})
 window.scrollTo(0,0)
}
history.scrollRestoration='manual'
window.addEventListener('hashchange',show)
search.oninput=contents
$('#toggle').onclick=()=>{setDrawer(true);panel.scrollTop=0;$('#hide').focus()}
$('#hide').onclick=()=>{hide();$('#toggle').focus()}
$('#theme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('mrj_theme',t)}catch{}}
$('#close').onclick=()=>zoom.close()
document.addEventListener('keydown',e=>{
 if(zoom.open)return
 if(e.key==='Escape'&&panel.classList.contains('open')){$('#hide').click();return}
 if(e.altKey||e.metaKey||e.ctrlKey||panel.classList.contains('open')||e.target.closest('input,.scroll'))return
 if(e.key==='ArrowLeft')go(index-1)
 if(e.key==='ArrowRight')go(index+1)
})
let start
page.addEventListener('touchstart',e=>{start=e.touches.length===1&&!e.target.closest('.scroll')?e.touches[0]:null},{passive:true})
page.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=start.clientX-t.clientX;if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(t.clientY-start.clientY))go(index+Math.sign(dx));start=null})
show()
