// Newest release first. Its version is also the one shown in settings and at startup.
const releases=[
 {version:'2.1.1',icon:5,
  title:['Journal du front','Frontline news','Diario del frente'],
  note:['Le journal des mises à jour est désormais accessible dans les réglages.','You can now read the update history in Settings.','Ya puedes consultar el historial de actualizaciones en Ajustes.']},
 {version:'2.1.0',icon:10,
  title:['Cartes et ravitaillement','Maps and supplies','Mapas y suministros'],
  note:['Explore les cartes, compare les améliorations et récupère tes gemmes gratuites.','Explore the maps, compare upgrades and collect free gems.','Explora los mapas, compara mejoras y recoge tus gemas gratis.']},
 {version:'2.0.1',icon:4,
  title:['Mises à jour automatiques','Automatic updates','Actualizaciones automáticas'],
  note:['Sur le Web, les mises à jour attendent la fin de ta bataille.','Web updates wait for your battle to end.','En la web, las actualizaciones esperan a que termine tu batalla.']},
 {version:'2.0.0',icon:15,
  title:['Guerre mondiale','World war','Guerra mundial'],
  note:['Rejoins une alliance et dispute neuf territoires en duel.','Join an alliance and battle for nine territories in duels.','Únete a una alianza y lucha por nueve territorios en duelos.']},
 {version:'1.1.0',icon:9,
  title:['PC et langues','PC and languages','PC e idiomas'],
  note:['Joue au clavier en français, en anglais ou en espagnol.','Play with a keyboard in French, English or Spanish.','Juega con teclado en francés, inglés o español.']},
 {version:'1.0.0',icon:8,
  title:['Campagne alpine','Alpine campaign','Campaña alpina'],
  note:['Développe ta base et libère les six secteurs de la campagne solo.','Upgrade your base and liberate all six solo campaign sectors.','Mejora tu base y libera los seis sectores de la campaña individual.']}
]
const gameVersion=releases[0].version
const journalKey='front-acier-journal'
const localText=values=>values[{fr:0,en:1,es:2}[p.lang]??0]
const newsTitle=()=>localText(['Nouveautés','What’s new','Novedades'])
function journalOnLaunch(){
 if(document.hidden){
  document.addEventListener('visibilitychange',journalOnLaunch,{once:true})
  return
 }
 if(battle||room||panel.open)return
 try{if(localStorage.getItem(journalKey)===gameVersion)return}catch{}
 journal()
}
function journal(history=false,fromSettings=false){
 const latest=releases[0]
 const highlights=[
  [10,['Cartes interactives','Interactive maps','Mapas interactivos'],['Zoome sur un secteur pour voir ses défenses et son butin.','Zoom in on a sector to see its defenses and loot.','Amplía un sector para ver sus defensas y su botín.'],'map'],
  [13,['Atelier militaire','Military workshop','Taller militar'],['Compare les gains de vie et de dégâts avant de dépenser ton or ou tes billets.','Compare health and damage gains before spending gold or banknotes.','Compara las mejoras de vida y daño antes de gastar oro o billetes.'],'army'],
  [3,['20 gemmes offertes','20 free gems','20 gemas gratis'],['Récupère ta récompense dans la boutique toutes les 24 h.','Collect your reward in the shop every 24 hours.','Recoge tu recompensa en la tienda cada 24 horas.'],'shop']
 ]
 const back=fromSettings?'settings':'close'
 const tabs=[newsTitle(),localText(['Historique','History','Historial'])].map((label,i)=>
  `<button data-do="journal ${i}" aria-pressed="${Number(history)===i}">${label}</button>`).join('')
 const body=history?releases.map(entry=>`
  <div class="dispatch past">${art(entry.icon)}<span><em>v${entry.version}</em>${localText(entry.title)}<small>${localText(entry.note)}</small></span></div>`).join(''):
  `<p class="newsLead">${localText(latest.note)}</p>`+highlights.map(([icon,title,note,action])=>
   act(art(icon)+'<span>'+localText(title)+'<small>'+localText(note)+'</small></span><b aria-hidden="true">›</b>',action,'dispatch')).join('')
 show(`<div class="newsCover"><span>${localText(['Mise à jour','Update','Actualización'])} ${gameVersion}</span><h2>${localText(latest.title)}</h2></div>`,
  `<div class="newsTabs">${tabs}</div><div class="newsBody">${body}</div>
  <div class="newsFoot">${act(fromSettings?t('Retour'):localText(['Continuer','Continue','Continuar']),back)}</div>`,back)
 panel.className='journal'
 panel.querySelector('.newsTabs [aria-pressed=true]').focus({preventScroll:true})
 try{localStorage.setItem(journalKey,gameVersion)}catch{}
}
