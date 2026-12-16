const $ = id => document.getElementById(id)
const audio = document.querySelector('audio')
const songs = [
  ['Above the Clouds','Afterglow Ensemble',45.71,'#d0b2ff','#493163'],
  ['Night Drive','Afterglow Ensemble',34.91,'#ff998b','#69232e'],
  ['Liquid Chrome','Afterglow Ensemble',40,'#97ccff','#173d77'],
  ['Pine & Mist','Afterglow Ensemble',50.53,'#b4dfad','#234b41']
]
const icons = {
  play:'M7 4L20 12L7 20Z', pause:'M6 4h4v16H6zM14 4h4v16h-4z',
  next:'M4 5l11 7-11 7zM17 5h2v14h-2z', prev:'M20 5L9 12l11 7zM5 5h2v14H5z',
  shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-3m4-6c1-2 2-3 4-3h3m-3-3 3 3-3 3',
  repeat:'M3 11V9a4 4 0 0 1 4-4h13l-3-3m3 3-3 3m4 5v2a4 4 0 0 1-4 4H4l3 3m-3-3 3-3',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
  unmute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5'
}
function icon(key){
  const fill=['play','pause','prev','next'].includes(key)?'currentColor':'none'
  return '<svg width="22" height="22" viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[key]+'"/></svg>'
}
for(const key of Object.keys(icons)) if($(key)) $(key).innerHTML=icon(key)
const clock = t => Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
let index=0, past=[]
songs.forEach(([name,artist,length],i)=>{
  const row=document.createElement('button')
  row.className='track'
  row.innerHTML='<img alt="" src="'+i+'.webp"><div><b>'+name+'</b><span>'+artist+'</span></div><span>'+clock(length)+'</span>'
  row.onclick=()=>select(i)
  $('queue').append(row)
})
function play(){
  audio.play().catch(e=>{
    if(e.name!=='AbortError') document.querySelector('p').textContent='Playback unavailable. Check the local MP3 file.'
  })
}
function select(i,start=true,remember=true){
  if(remember && index!==i) past.push(index)
  index=i
  const [name,artist,length,accent,bg]=songs[i]
  document.querySelector('p').textContent=''
  document.querySelector('h1').textContent=name
  $('artist').textContent=artist
  $('duration').textContent=clock(length)
  document.body.style.setProperty('--accent',accent)
  document.body.style.setProperty('--bg',bg)
  $('cover').src=i+'.webp'
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('cover').animate([{opacity:.4,transform:'scale(.96)'},{opacity:1,transform:'none'}],400)
  document.querySelectorAll('.track').forEach((row,j)=>row.classList.toggle('active',i===j))
  audio.src=i+'.mp3'
  if(start)play()
}
function toggle(){audio.paused?play():audio.pause()}
$('play').onclick=toggle
audio.onplay=audio.onpause=()=>{
  $('play').innerHTML=icon(audio.paused?'play':'pause')
  $('play').ariaLabel=audio.paused?'Play':'Pause'
}
$('prev').onclick=()=>select(past.pop()??(index+3)%4,true,false)
$('next').onclick=()=>select((index+($('shuffle').ariaPressed==='true'?1+Math.floor(Math.random()*3):1))%4)
for(const id of ['repeat','shuffle']) $(id).onclick=()=>$(id).ariaPressed=String($(id).ariaPressed!=='true')
audio.onended=()=>{
  if($('repeat').ariaPressed==='true') select(index)
  else if($('auto').checked) $('next').click()
}
function paint(el){el.style.setProperty('--fill',el.value+'%')}
audio.ontimeupdate=audio.onloadedmetadata=()=>{
  $('time').textContent=clock(audio.currentTime)
  $('seek').value=100*audio.currentTime/audio.duration||0
  paint($('seek'))
  if(audio.duration) $('duration').textContent=clock(audio.duration)
}
$('seek').oninput=()=>{if(audio.duration) audio.currentTime=audio.duration*$('seek').value/100}
$('volume').oninput=()=>{
  audio.volume=$('volume').value/100
  audio.muted=false
  paint($('volume'))
}
audio.onvolumechange=()=>{
  const silent=audio.muted||!audio.volume
  $('mute').innerHTML=icon(silent?'unmute':'mute')
  $('mute').ariaLabel=silent?'Unmute':'Mute'
}
$('mute').onclick=()=>{
  if(!audio.volume){$('volume').value=75;$('volume').oninput()}
  else audio.muted=!audio.muted
}
$('volume').oninput()
select(0,false)
