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
 select('#picks',who)
}
fighters.forEach(([name],i)=>button('#picks',name,()=>fighter(i)))
$('#prev').onclick=()=>fighter(who-1);$('#next').onclick=()=>fighter(who+1);fighter(0)
function shot(i){
 slide=(i+scenes.length)%scenes.length
 const [src,caption]=scenes[slide]
 $('#shot').src=src;$('#shot').alt=caption;$('#desc').textContent=caption;select('#thumbs',slide)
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
 video.hidden=!play;photo.hidden=play;photo.src=$('#shot').src;photo.alt=$('#shot').alt
 dialog.showModal()
 if(play)video.play().catch(()=>{})
}
document.querySelectorAll('.trailer').forEach(b=>b.onclick=()=>openMedia(true))
$('#expand').onclick=()=>openMedia(false)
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
