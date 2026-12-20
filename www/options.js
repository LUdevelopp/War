function options(){
 const slider=(key,label)=>`<label class="volume">${t(label)}<input type="range" min="0" max="100" data-volume="${key}" value="${p[key]}"><output>${p[key]}%</output></label>`
 const toggle=(key,label)=>`<button class="toggle" role="switch" aria-checked="${p[key]}" data-do="toggle ${key}">${t(label)}<i></i></button>`
 show(t('Réglages'),languageMenu()+
 act(art(5)+'<span>'+newsTitle()+'</span><em>v'+gameVersion+'</em>　›','news','newsLink')+'<div class="options">'+
 toggle('sound','Effets sonores')+slider('volume','Volume')+slider('music','Musique')+
 toggle('ambience','Sons d’ambiance')+toggle('vibrate','Vibrations')+
 `<button class="toggle" role="switch" aria-checked="${p.notify&&window.Notification&&Notification.permission==='granted'}" data-do="notify">${t('Notifications')}<i></i></button>`+
 toggle('intro','Cinématique au démarrage')+toggle('reduce','Réduire les animations')+
 toggle('contrast','Contraste élevé')+toggle('health','Points de vie des unités')+
 '</div><div class="extras">'+act('▶ Valmont','movieSettings')+act(t('Revoir l’intro'),'replay')+act(t('Règles'),'help')+'</div>'+
 desktopMenu()+'<small>Shadow War · v'+gameVersion+'</small>')
}
function preferences(){
 document.body.classList.toggle('still',p.reduce)
 document.body.classList.toggle('contrast',p.contrast)
 document.body.classList.toggle('numbers',p.health)
}
document.addEventListener('input',e=>{
 const key=e.target.dataset.volume
 if(!key)return
 p[key]=Number(e.target.value)
 e.target.nextElementSibling.textContent=p[key]+'%'
 if(key==='volume')p.sound=p.volume>0
 if(key==='volume')panel.querySelector('[data-do="toggle sound"]').setAttribute('aria-checked',p.sound)
 save()
})
document.addEventListener('change',e=>{
 if(e.target.dataset.volume==='volume')tone()
 if(e.target.dataset.volume==='music')musicBeat()
})
let beat=0,unlocked=false
function musicBeat(){
 if(!p.music||document.hidden||!window.AudioContext||!unlocked)return
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume()
 const notes=[110,165,220,261.63,87.31,130.81,174.61,220,98,146.83,196,246.94,82.41,123.47,164.81,207.65]
 const now=ctx.currentTime
 for(let layer=0;layer<(beat%4===0?2:1);layer++){
  const g=ctx.createGain(),o=ctx.createOscillator()
  o.type=layer?'triangle':'sine'
  o.frequency.value=notes[beat]*(layer?.5:2)
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(p.music*.00068,now+.07)
  g.gain.exponentialRampToValueAtTime(.0001,now+(layer?1.7:.7))
  o.connect(g);g.connect(ctx.destination);o.start();o.stop(now+1.8)
 }
 beat=(beat+1)%notes.length
}
for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,()=>{unlocked=true},{once:true})
setInterval(musicBeat,440)
