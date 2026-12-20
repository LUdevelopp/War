const clanLabel=()=>tr('Clans','Clans','Clanes')
const joinClan=()=>tr('Rejoindre','Join','Unirse')
const createClan=()=>tr('Créer un clan','Create clan','Crear clan')
const leaveClan=()=>tr('Quitter le clan','Leave clan','Salir del clan')
const crest=n=>'<i class="clanCrest c'+n+'">'+['★','◆','✦','♜','⚡','✚'][n]+'</i>'
const clanTag=()=>panel.querySelector('#clanTag').value.trim().toUpperCase()
const clanInput=()=>'<input id="clanTag" minlength="3" maxlength="5" autocomplete="off" placeholder="TAG" aria-label="Tag">'
const clanName=s=>String(s).replace(/[&<>"']/g,'').slice(0,20)
let clanData
function clanForm(){
 hub(createClan(),'<div class="clanHeader">'+crest(0)+'<div>'+tr('Insigne du clan','Clan crest','Insignia del clan')+'</div></div>'+
 '<div class="crestList">'+Array.from({length:6},(_,i)=>'<button aria-label="'+tr("Insigne","Crest","Insignia")+' '+(i+1)+'" data-do="crest '+i+'" aria-pressed="'+(i===0)+'">'+crest(i)+'</button>').join('')+'</div>'+
 '<label>'+tr('Nom public','Public name','Nombre público')+'<input maxlength="20" id="clanName" autocomplete="off"></label>'+
 '<label>Tag · A–Z / 0–9 '+clanInput()+'</label><p>'+tr('3 à 20 caractères pour le nom, 3 à 5 pour le tag unique. Entrée libre, 30 membres.','3–20 characters for the name and 3–5 for the unique tag. Open to 30 members.','Nombre de 3 a 20 caracteres y etiqueta única de 3 a 5. Abierto a 30 miembros.')+'</p>'+
 act(createClan(),'found')+act(t('Retour'),'clans','link'),'clanHub')
}
function clanView(){
 const {mine,members,board}=clanData
 const g=board.find(row=>row.tag===mine)
 const title=g?clanName(g.name):clanLabel()
 const lineup=members.map(([name,score,self],i)=>'<div class="squadRow '+(self?'me':'')+'"><b>'+(i?i+1:'★')+'</b><span>'+clean(name)+(i?'':' · '+tr('Chef','Leader','Líder'))+'</span><strong>'+score+' ⚔</strong></div>').join('')
 const list=board.map(row=>'<div class="squadRow">'+crest(row.emblem)+'<span>['+row.tag+'] '+clanName(row.name)+'<small>'+row.total+'/30　·　'+row.score+' ⚔</small></span>'+(!mine&&row.total<30?act(joinClan(),'joinClan '+row.tag,'collect'):mine===row.tag?'★':'')+'</div>').join('')
 const main=g?'<div class="clanHeader">'+crest(g.emblem)+'<div>['+mine+'] '+title+'<small>'+g.total+'/30　·　'+g.score+' ⚔</small></div></div>'+act(tr('Copier le tag','Copy tag','Copiar etiqueta'),'copyClan','link')+lineup+act(t('Duel rapide'),'quick')+act(leaveClan(),'leaveClan','link'):
 '<div class="clanHeader">'+crest(0)+'<div>'+createClan()+'<small>'+tr('Ou rejoins ton escouade avec son tag','Or join your squad with its tag','O únete a tu grupo por etiqueta')+'</small></div></div>'+
 act(createClan(),'clanForm')+'<div class="tagSearch">'+clanInput()+act(tr('Chercher','Search','Buscar'),'findClan','collect')+'</div>'
 hub(clanLabel(),main+'<p>'+tr('Le score additionne les victoires en duel de chaque membre depuis son arrivée.','Score counts current members’ duel wins since joining.','Puntuación por victorias en duelo de los miembros desde su ingreso.')+'</p><h2>'+t('Classement')+' '+act('↻','clans','link')+'</h2>'+(list||'<p>'+tr('Aucun clan trouvé','No clans found','No hay clanes')+'</p>'),'clanHub')
}
async function clans(op='browse',args={}){
 const id=++viewId
 show(clanLabel(),'<p>'+t('Connexion…')+'</p>','cancelNet')
 let data
 try{data=await rpc(op,args,'front_clan')}catch{
  if(id===viewId)show(clanLabel(),'<p>'+t('Aucune connexion. Réessaie dans un instant.')+'</p>'+act(t('Réessayer'),'clans'))
  return
 }
 if(id!==viewId)return
 if(data.new)return enlist(true)
 if(data.error){
  if(op==='create'){
   clanForm()
   panel.querySelector('#clanName').value=args.name
   panel.querySelector('#clanTag').value=args.tag
   command('crest '+args.emblem)
  }else if(clanData)clanView()
  say(data.error==='taken'?tr('Tag déjà pris','Tag taken','Etiqueta ocupada'):op==='create'?tr('Vérifie le nom et le tag','Check name and tag','Comprueba nombre y etiqueta'):tr('Clan indisponible, actualise la liste','Clan unavailable, refresh list','Clan no disponible, actualiza'))
  return
 }
 clanData=data;clanView()
}
function clanAction(a,arg){
 switch(a){
 case 'clans':return clans()
 case 'clanForm':return clanForm()
 case 'crest':
  panel.querySelectorAll('.crestList button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===+arg)))
  panel.querySelector('.clanHeader i').outerHTML=crest(+arg);return
 case 'findClan':return clans('browse',{tag:clanTag()})
 case 'found':return clans('create',{tag:clanTag(),name:panel.querySelector('#clanName').value.trim(),emblem:+panel.querySelector('.crestList [aria-pressed=true]').dataset.do.split(' ')[1]})
 case 'joinClan':return clans('join',{tag:arg})
 case 'copyClan':return navigator.clipboard?.writeText(clanData.mine).then(()=>say(t('Code copié')),()=>say(clanData.mine))??say(clanData.mine)
 case 'leaveClan':return show(leaveClan(),'<p>'+tr('Tes points quittent le clan. Le membre le plus ancien prend la tête du groupe. Un clan vide disparaît.','Your points leave with you. The longest serving member leads. Empty clans disappear.','Se restan tus puntos. El miembro más antiguo toma el mando. Un clan vacío desaparece.')+'</p>'+act(leaveClan(),'depart')+act(t('Retour'),'clans','action dark'),'clans')
 case 'depart':return clans('depart',{tag:clanData.mine})
 }
}
