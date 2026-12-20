// Newest release first. Its version is also the one shown in settings and at startup.
const releases=[
 {version:'5.0.0',icon:10,title:['Guerre des secteurs','Sector war','Guerra de sectores'],
  note:['Nouveau combat : 3 cartes, les cartes identiques fusionnent (×2,5 et ×9), les billets sont versés tout de suite et chaque secteur se gagne aux points ≫. Nouvelle Guerre des secteurs sur 7 jours dans Fronts : 11 secteurs, Attaquer ou Soutenir, cadeaux, fil de guerre, tchat d’équipe et médailles. Une seule énergie pour tout le jeu, rechargeable avec 200 billets, et une cérémonie à la fin de chaque construction.','New combat: 3 cards, matching cards merge (×2.5 and ×9), cash is paid at once and each sector is won on ≫ points. New 7-day Sector war in Fronts: 11 sectors, Attack or Support, gifts, war feed, team chat and medals. One energy for the whole game, refillable for 200 cash, and a ceremony at the end of every construction.','Nuevo combate: 3 cartas, las cartas iguales se fusionan (×2,5 y ×9), los billetes se pagan al instante y cada sector se gana con puntos ≫. Nueva Guerra de sectores de 7 días en Frentes: 11 sectores, Atacar o Apoyar, regalos, crónica de guerra, chat de equipo y medallas. Una sola energía para todo el juego, recargable con 200 billetes, y una ceremonia al final de cada construcción.']},
 {version:'4.9.0',icon:7,title:['Passe Silver et Or','Silver and Gold Pass','Pase Silver y Oro'],
  note:['Trois pistes, 21 paliers et des apparences exclusives. Ton ancien Premium couvre Silver et Or jusqu’à la fin de la saison.','Three tracks, 21 tiers and exclusive skins. Your previous Premium includes Silver and Gold through the end of the season.','Tres rutas, 21 niveles y aspectos exclusivos. Tu Premium anterior incluye Silver y Oro hasta que acabe la temporada.']},
 {version:'4.8.0',icon:7,title:['Clans et saisons','Clans and seasons','Clanes y temporadas'],
  note:['Forme un clan de 30 joueurs. Chaque mois, un nouveau défi te permet de gagner un skin permanent.','Form a clan of 30 players. Earn a permanent skin in a new challenge every month.','Crea un clan de 30 jugadores. Cada mes podrás ganar un aspecto permanente en un desafío nuevo.']},
 {version:'4.7.0',icon:15,title:['Retour à la base, nouvelles icônes','Back to base, new icons','Vuelta a la base, nuevos iconos'],
  note:['Annulation du menu carte : retour à la version d’avant, menu principal sur la base vivante, Entraînement, Fronts et Multijoueur.','Map menu cancelled: back to the previous version, main menu on the living base, Training, Fronts and Multiplayer.','Menú mapa cancelado: vuelta a la versión anterior con la base viva.']},
 {version:'4.6.1',icon:15,title:['Dos de cartes SHADOW WAR','SHADOW WAR card backs','Dorso SHADOW WAR'],
  note:['Le dos des cartes de combat et de ravitaillement porte maintenant le logo du jeu : étoile dorée et SHADOW WAR sur fond bleu nuit.','Combat and supply card backs now carry the game logo: golden star and SHADOW WAR on deep blue.','El dorso de las cartas lleva ahora el logo del juego: estrella dorada y SHADOW WAR sobre azul noche.']},
 {version:'4.6.0',icon:6,title:['Caisse animée et vagues','Animated crate and waves','Caja animada y oleadas'],
  note:['La caisse de ravitaillement s’ouvre en vraie animation : elle tremble, le couvercle saute, les pièces et billets jaillissent et tu récupères ton butin. Les fronts, raids et défenses se jouent en 3 vagues comme les grandes batailles entre nations, et chaque victoire rapporte des points de domination 👑.','The supply crate now opens with a real animation: it shakes, the lid pops, coins and cash burst out and you collect your loot. Fronts, raids and defenses are fought in 3 waves like great nation battles, and every win earns domination points 👑.','La caja de suministros se abre con animación: tiembla, salta la tapa, salen monedas y billetes y recoges tu botín. Frentes, incursiones y defensas se juegan en 3 oleadas y cada victoria da puntos de dominación 👑.']},
 {version:'4.5.0',icon:10,title:['Fronts de guerre','War Fronts','Frentes de guerra'],
  note:['Nouveau mode Fronts inspiré des grandes guerres entre nations : défends 5 fronts, débloque 5 offensives pour conquérir les territoires rivaux, lance des raids pour piller des pièces, défends ta base quand l’alerte 🚨 sonne, retourne 3 cartes de ravitaillement par jour, monte en grade de Recrue à Héros de guerre, collectionne les médailles et discute dans le chat d’alliance.','New War Fronts mode inspired by great nation wars: hold 5 fronts, unlock 5 offensives to conquer rival territories, raid for coins, defend your base when the 🚨 alert sounds, flip 3 supply cards a day, rise from Recruit to War Hero, collect medals and chat with your alliance.','Nuevo modo Frentes de guerra: defiende 5 frentes, desbloquea 5 ofensivas, haz incursiones por monedas, defiende tu base con la alerta 🚨, voltea 3 cartas al día, sube de Recluta a Héroe de guerra, colecciona medallas y chatea con tu alianza.']},
 {version:'4.4.0',icon:12,title:['La base évolue','The base evolves','La base evoluciona'],
  note:['Ta base traverse maintenant 5 étapes visibles : terrain vide, fondations et charpentes, chantier, presque terminée, grande base. Chaque bâtiment a son icône selon son niveau (🔨 ⛺ 🏠 🏢 🏰 ⭐ 👑), l’ouvrier 👷 tape au marteau pendant les travaux, et le panneau montre toute l’évolution du bâtiment.','Your base now goes through 5 visible stages: empty plot, foundations and frames, construction site, almost finished, full base. Every building has an icon for its level (🔨 ⛺ 🏠 🏢 🏰 ⭐ 👑), the 👷 worker hammers during works, and the panel shows the building’s whole evolution.','Tu base pasa ahora por 5 etapas visibles: terreno vacío, cimientos y estructuras, obra, casi terminada y gran base. Cada edificio tiene su icono según su nivel (🔨 ⛺ 🏠 🏢 🏰 ⭐ 👑), el obrero 👷 martillea durante las obras y el panel muestra toda la evolución.']},
 {version:'4.3.0',icon:8,title:['Travaux en cours','Works in progress','Obras en curso'],
  note:['Améliorer un bâtiment lance de vrais travaux : la base passe en mode chantier avec la grue, le marqueur 🚧 affiche le temps restant (30 s pour construire, jusqu’à 2 h pour le niveau 6) et l’avantage se débloque à la fin. Tu peux terminer tout de suite avec des gemmes, et être notifié quand c’est prêt.','Upgrading a building starts real works: the base switches to the construction site with the crane, the 🚧 marker shows the remaining time (30s to build, up to 2h for level 6) and the perk unlocks at the end. Finish instantly with gems, and get notified when it is ready.','Mejorar un edificio inicia obras de verdad: la base pasa a modo obra con la grúa, el marcador 🚧 muestra el tiempo restante (30 s para construir, hasta 2 h para el nivel 6) y la ventaja se desbloquea al final. Termina al instante con gemas y recibe aviso cuando esté listo.']},
 {version:'4.2.0',icon:12,title:['Avantages de bâtiments','Building perks','Ventajas de edificios'],
  note:['Chaque amélioration de bâtiment débloque un vrai avantage : le Quartier général augmente les pièces gagnées et accélère la caisse, la Caserne booste les dégâts et débloque Vétéran puis Élite, le Hangar augmente l’énergie, l’Héliport renforce le raid et donne des boucliers dès le départ. La liste complète est dans Construire la base.','Every building upgrade unlocks a real perk: Headquarters boosts coins and speeds up the crate, Barracks raises damage and unlocks Veteran then Elite, Hangar raises energy, Heliport strengthens the raid and grants starting shields. See the full list in Build your base.','Cada mejora de edificio desbloquea una ventaja real: el Cuartel General aumenta las monedas y acelera la caja, el Cuartel sube el daño y desbloquea Veterano y Élite, el Hangar aumenta la energía y el Helipuerto refuerza la incursión y da escudos iniciales. Lista completa en Construye tu base.']},
 {version:'4.1.0',icon:8,title:['Construis ta base','Build your base','Construye tu base'],
  note:['Au départ, ta base n’est pas construite : terrain vide, tentes et emplacements marqués au sol. Gagne des pièces en combat, construis tes bâtiments petit à petit et améliore-les jusqu’au niveau 6. Ta base change vraiment : terrain vide, chantier avec grue, puis grande base.','At the start your base is not built: empty plot, tents and marked-out sites. Win coins in battle, build your buildings step by step and upgrade them to level 6. Your base really changes: empty plot, construction site with crane, then the full base.','Al principio tu base no está construida: terreno vacío, tiendas y parcelas marcadas. Gana monedas en combate, construye tus edificios poco a poco y mejóralos al nivel 6. Tu base cambia de verdad: terreno vacío, obra con grúa y luego la gran base.']},
 {version:'4.0.0',icon:10,title:['100 % en ligne','100% online','100 % en línea'],
  note:['SHADOW WAR devient un jeu 100 % en ligne : les modes Valmont et Campagne disparaissent. Duel en ligne contre de vrais joueurs pour la guerre mondiale, et nouveau mode Entraînement contre l’instructeur en Recrue, Vétéran ou Élite pour apprendre sans classement. Ta progression, ta base et ton passe sont conservés.','SHADOW WAR is now 100% online: Valmont and Campaign modes are gone. Duel real players for the world war, and train against the instructor on Rookie, Veteran or Elite, unranked. Your progress, base and pass are kept.','SHADOW WAR ahora es 100 % en línea: desaparecen los modos Valmont y Campaña. Duelo contra jugadores reales por la guerra mundial y entrenamiento contra el instructor en Recluta, Veterano o Élite, sin clasificación. Tu progreso, tu base y tu pase se conservan.']},
 {version:'3.9.0',icon:14,title:['Passe de combat','Combat pass','Pase de combate'],
  note:['Le Passe du Commandant arrive : saisons de 28 jours, piste gratuite et piste Premium dorée, 10 paliers de récompenses. Gagne des points en bataille et débloque le Premium avec les gemmes du jeu.','The Commander Pass is here: 28-day seasons, a free track and a golden Premium track, 10 reward tiers. Earn points in battle and unlock Premium with in-game gems.','Llega el Pase del Comandante: temporadas de 28 días, pista gratuita y pista Premium dorada, 10 niveles de recompensas. Gana puntos en batalla y desbloquea el Premium con gemas del juego.']},
 {version:'3.8.0',icon:15,title:['Chargement vivant','Living loading screen','Carga viva'],
  note:['L’écran de chargement prend vie en vrai film : les soldats bougent, le char tire et les obus explosent au loin. Les petits personnages dessinés qui couraient derrière ont disparu.','The loading screen comes alive as a real film: soldiers move, the tank fires and shells explode in the distance. The little drawn running figures are gone.','La pantalla de carga cobra vida como una película: los soldados se mueven, el tanque dispara y los obuses explotan a lo lejos. Los pequeños personajes dibujados han desaparecido.']},
 {version:'3.7.0',icon:14,title:['Vibrations et ambiance','Vibrations and ambience','Vibraciones y ambiente'],
  note:['Le jeu vibre sous tes doigts : boutons, départ au combat, impacts et victoire. Sons d’ambiance au menu (vent, oiseaux, radio) et en bataille (rumeur lointaine, tirs au loin), et notifications quand ta récompense quotidienne ou ta caisse est prête — tout se règle dans les Réglages.','The game vibrates under your fingers: buttons, battle start, impacts and victory. Ambient sounds in the menu (wind, birds, radio) and in battle (distant rumble and fire), plus notifications when your daily reward or crate is ready — all adjustable in Settings.','El juego vibra bajo tus dedos: botones, inicio del combate, impactos y victoria. Sonidos de ambiente en el menú (viento, pájaros, radio) y en batalla (rumor y disparos lejanos), y notificaciones cuando tu recompensa diaria o caja esté lista, todo ajustable en Ajustes.']},
 {version:'3.6.0',icon:8,title:['Base vivante','Living base','Base viva'],
  note:['Le menu prend vie : la tourelle du char pivote, les soldats patrouillent et le drapeau ondule sur la base.','The menu comes alive: the tank turret scans, soldiers patrol and the flag waves over the base.','El menú cobra vida: la torreta del tanque gira, los soldados patrullan y la bandera ondea sobre la base.']},
 {version:'3.5.0',icon:14,title:['Ciel de feu','Skyfire','Cielo de fuego'],
  note:['Trois cartes en campagne, à Valmont et en duel. Vise le +25 % et évite les boucliers bleus.','Three cards in campaign, Valmont and duels. Aim for +25% and avoid blue shields.','Tres cartas en campaña, Valmont y duelos. Apunta al +25 % y evita los escudos azules.']},
 {version:'3.4.0',icon:13,title:['Valmont en vertical','Valmont in vertical','Valmont en vertical'],
  note:['Nouvelle cinématique verticale de 24 secondes : les troupes entrent dans Valmont, dialogues, explosions et tirs. Touchez le haut-parleur pour le son.','New 24-second vertical cinematic: troops enter Valmont, with dialogue, explosions and gunfire. Tap the speaker for sound.','Nueva cinemática vertical de 24 segundos: las tropas entran en Valmont, con diálogos, explosiones y disparos. Toca el altavoz para el sonido.']},
 {version:'3.3.0',icon:15,title:['Front polaire','Polar front','Frente polar'],
  note:['Trois cartes par attaque. Maintiens le bouton pour activer le mode automatique.','Three cards per attack. Hold to turn on auto mode.','Tres cartas por ataque. Mantén pulsado para activar el modo automático.']},
 {version:'3.2.0',icon:15,title:['Shadow War','Shadow War','Shadow War'],
  note:['Retour à la base fixe et nouvelle campagne en escouade.','A static base and new squad battles.','Base estática y nuevos combates de escuadras.']},
 {version:'3.1.0',icon:8,
  title:['Camp en action','Base in motion','Base en acción'],
  note:['Les patrouilles reprennent. Gagne des étoiles au combat pour ouvrir les bases Sierra et Boréal.','Patrols are back. Earn stars in combat to unlock Sierra and Boréal.','Vuelven las patrullas. Gana estrellas en combate para abrir Sierra y Boréal.']},
 {version:'3.0.0',icon:13,
  title:['Siège de Valmont','Siege of Valmont','Asedio de Valmont'],
  note:['Les blindés ont franchi le pont. Choisis ton héros et défends Valmont !','Tanks crossed the bridge. Pick your hero and defend Valmont!','¡Los tanques han cruzado el puente! Elige a tu héroe y defiende Valmont.']},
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
  [15,['Passe de combat','Battle pass','Pase de batalla'],['Compare les pistes et récupère tes primes.','Compare tracks and claim rewards.','Compara las rutas y recoge tus premios.'],'pass'],
  [4,['Missions','Missions','Misiones'],['Gagne des points en combat.','Earn points in battle.','Gana puntos en combate.'],'missions'],
  [11,['Collection','Collection','Colección'],['Équipe tes nouveaux skins.','Equip your new skins.','Equipa tus nuevos aspectos.'],'shop 7']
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
