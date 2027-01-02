const $=s=>document.querySelector(s)
let who=0,slide=0
function button(parent,title,fn){
 const b=document.createElement('button'); b.textContent=title;b.onclick=fn;$(parent).append(b);return b
}
function select(parent,i){Array.from($(parent).children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))}
function fighter(i){
 who=(i+fighters.length)%fighters.length
 const [name,team,weapon,style,s,p,r,img,x,y,trim]=fighters[who]
 $('#fighter').textContent=name;$('#faction').textContent=team.toUpperCase()
 $('#weapon').textContent=weapon;$('#style').textContent=style
 $('#position').textContent=String(who+1).padStart(2,'0')+' / 16'
 $('#pose').style.backgroundImage='url(/tideclaw/assets/p/'+img+')'
 $('#pose').style.backgroundPosition=x*100/3+'% '+y*100/3+'%'
 $('#stats').innerHTML=[s,p,r].map((v,j)=>'<div><span>'+['Speed','Power','Reach'][j]+'</span><i style="--val:'+v*10+'%"></i>'+v+'/10</div>').join('')
 const zoom=Math.min(1.6,400/trim.h,466/trim.w)
 $('#pose').style.transform='translate('+((256-trim.x-trim.w/2)*zoom/5.12)+'%,'+(42-(trim.y+trim.h-256)*zoom/5.12)+'%) scale('+zoom+')'
 select('#picks',who);animatePick()
}
fighters.forEach(([name],i)=>button('#picks',name,()=>fighter(i)))
$('#prev').onclick=()=>fighter(who-1);$('#next').onclick=()=>fighter(who+1);fighter(0)
function shot(i){
 slide=(i+scenes.length)%scenes.length
 const [src,caption]=scenes[slide]
 $('#shot').src=src;$('#shot').alt=caption;$('#desc').textContent=caption;select('#thumbs',slide);$('#desc').textContent='0'+(slide+1)+' / 05  ·  '+caption
}
scenes.forEach(([src,caption],i)=>{
 const b=button('#thumbs','',()=>shot(i)),img=new Image();img.alt=caption;img.loading='lazy';img.src=src;b.append(img)
})
$('#last').onclick=()=>shot(slide-1);$('#forward').onclick=()=>shot(slide+1);shot(0)
function swipe(el,fn){
 let start
 el.addEventListener('touchstart',e=>start=e.touches[0],{passive:true})
 el.addEventListener('touchend',e=>{const t=e.changedTouches[0],d=start.clientX-t.clientX;if(Math.abs(d)>55&&Math.abs(d)>Math.abs(t.clientY-start.clientY)*2)fn(Math.sign(d))})
}
swipe($('#expand'),d=>shot(slide+d));swipe($('.stage'),d=>fighter(who+d))
const dialog=$('#viewer'),video=$('video'),photo=$('#viewer img')
function openMedia(play){
 video.hidden=!play;photo.hidden=play;
 $('.rail').hidden=play
 if(!play)paintImage()
 dialog.showModal()
 if(play)video.play().catch(()=>{})
}
document.querySelectorAll('.trailer').forEach(b=>b.onclick=()=>openMedia(true))
$('#expand').onclick=()=>{photos=true;openMedia(false)}
$('#closeView').onclick=()=>dialog.close();dialog.onclose=()=>video.pause()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('a[href="#install"]').onclick=()=>$('#install').open=true
if(location.hash==='#install')$('#install').open=true
$('#local').onchange=async e=>{
 const file=e.target.files[0],out=$('#result')
 if(!file)return
 if(file.size>100000000){out.textContent='This file is larger than any download here.';return}
 out.textContent='Checking on your device…'
 try{
 const bytes=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
 const hex=Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
 if(file===e.target.files[0])out.textContent=hashes[hex]?'Match confirmed · '+hashes[hex]:'No match. Check the version or download a fresh copy before opening this file.'
 }catch{out.textContent='File check unavailable. Use the checksum list to compare manually.'}
}

function animatePick(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const el=$('#pose'),url=el.style.backgroundImage,im=new Image()
 im.src=url.slice(5,-2)
 im.decode().then(()=>{if(el.style.backgroundImage===url)el.animate([{opacity:.3,translate:'-14px 0'},{opacity:1,translate:'0 0'}],{duration:320,easing:'ease-out'})}).catch(()=>{})
}
let photos=true,step=0
const steps=Array.from(document.querySelectorAll('.steps img'))
function paintImage(){
 const [src,caption]=photos?scenes[slide]:[steps[step].src,steps[step].alt]
 photo.src=src;photo.alt=caption;$('.rail span').textContent=caption
}
function turn(d){
 if(photos)shot(slide+d)
 else step=(step+steps.length+d)%steps.length
 paintImage()
}
steps.forEach((im,i)=>{
 const b=document.createElement('button');b.className='enlarge';b.setAttribute('aria-label','Enlarge '+im.alt)
 im.replaceWith(b);b.append(im);b.onclick=()=>{step=i;photos=false;openMedia(false)}
})
$('.rail button').onclick=()=>turn(-1);$('.rail button:last-child').onclick=()=>turn(1)
swipe(photo,turn)
document.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return
 const d=e.key==='ArrowLeft'?-1:1
 if(dialog.open){if(!photo.hidden)turn(d);else return}
 else if(e.target.closest('#gallery'))shot(slide+d)
 else if(e.target.closest('#fighters'))fighter(who+d)
 else return
 e.preventDefault()
})
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
function fade(e){if(!reduced.matches)e.target.animate([{opacity:.4},{opacity:1}],{duration:240})}
$('#shot').onload=photo.onload=fade
const observer=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 if(!reduced.matches)target.animate([{opacity:.4,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],{duration:440,easing:'cubic-bezier(.2,.7,.2,1)'})
 observer.unobserve(target)
}),{threshold:0.04})
document.querySelectorAll('main section,.steps article').forEach(e=>observer.observe(e))
function progress(){
 $('#progress').style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')'
}
addEventListener('scroll',progress,{passive:true});progress()
for(const card of document.querySelectorAll('.get,.start,.steps article,.roster')){
 card.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType==='touch')return
  const b=card.getBoundingClientRect()
  card.style.setProperty('--spot',(e.clientX-b.left)+'px '+(e.clientY-b.top)+'px')
 })
}
for(const selector of ['#picks','#thumbs']){
 const list=$(selector)
 list.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return
  e.preventDefault();e.stopPropagation()
  const buttons=Array.from(list.children)
  const delta=e.key==='ArrowRight'?1:-1
  const i=e.key==='Home'?0:e.key==='End'?buttons.length-1:(buttons.indexOf(e.target)+delta+buttons.length)%buttons.length
  buttons[i].focus();buttons[i].click()
 })
}
