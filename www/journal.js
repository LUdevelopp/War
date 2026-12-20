// Newest release first. Its version is also the one shown in settings and at startup.
const releases=[
 {version:'5.7.0',icon:15,title:['Cohérence et corrections','Consistency and fixes','Coherencia y correcciones'],
  note:['La BASE utilise maintenant le même HUD que la carte : boutons BASE/GROUPE/NOUVELLES/TCHAT illustrés, bouton Options doré, plus d’ancien dock ni de boutons qui se chevauchent. Le bouton 🗺️ Carte ramène au menu principal. La barre de score affiche le nom de la région.','The BASE now uses the same HUD as the map: illustrated dock buttons, golden Options, no old dock or overlapping buttons. The score bar shows the region name.','La BASE usa ahora el mismo HUD que el mapa, sin botones antiguos ni solapados.']},
 {version:'5.6.0',icon:15,title:['HUD complets du Commandant','New cards and icon','Nuevas cartas e icono'],
  note:['Ton nouveau dos de carte SHADOW WAR (bouclier doré, étoile, épées croisées) est utilisé partout : combat et cartes de ravitaillement. Ta nouvelle icône du Commandant remplace l’icône du jeu sur l’écran d’accueil.','Your new SHADOW WAR card back (golden shield, star, crossed swords) is used everywhere: combat and supply cards. Your new Commander icon replaces the home-screen game icon.','Tu nuevo dorso SHADOW WAR se usa en todas partes y tu nuevo icono del Comandante reemplaza el del juego.']},
 {version:'5.4.0',icon:15,title:['HUD du Commandant','Commander HUD','HUD del Comandante'],
  note:['Tes HUD sont dans le jeu : boutons BASE, GROUPE, NOUVELLES et TCHAT illustrés dans le dock, plaque du Commandant et ressources en métal bleu et or, bannière Offre spéciale dorée et cartes à bordure dorée.','Your HUD is in the game: illustrated BASE, GROUP, NEWS and CHAT dock buttons, blue-and-gold metal Commander plate and resources, golden special offer banner and gold-trimmed cards.','Tu HUD está en el juego: botones ilustrados BASE, GRUPO, NOTICIAS y CHAT, placa del Comandante azul y dorada y banner dorado.']},
 {version:'5.3.0',icon:10,title:['Retour à la carte, régions libres','Back to map, free regions','Volver al mapa, regiones libres'],
  note:['Depuis la BASE, le bouton Carte (et le bouton 🗺️ Carte) ramène au menu principal, la carte des régions. Toutes les régions sont disponibles dès le départ : en multijoueur elles seront tenues par les joueurs, pour l’instant tu peux attaquer n’importe quel département de n’importe quelle région.','From the BASE, the Map button returns to the main region map. All regions are available from the start: in multiplayer they will be held by players, for now attack any department in any region.','Desde la BASE, el botón Mapa vuelve al mapa de regiones. Todas las regiones están disponibles desde el inicio.']},
 {version:'5.2.0',icon:10,title:['Monde unique de Valmont','Unique world of Valmont','Mundo único de Valmont'],
  note:['Refonte graphique du menu principal : continent fictif unique de Valmont, régions ardoise sur papier cartographique, région actuelle blanche et bleue, bannière Offre spéciale, neige qui tombe, cartes du haut en verre dépoli, épingles de régions lumineuses, barre de score d’équipes et dock retravaillés. L’énergie de combat se recharge maintenant de +1 par minute.','Main menu graphics overhaul: a real snowy world map with golden borders, falling snow, frosted-glass top cards, glowing region pins, reworked team score bar and dock.','Rediseño gráfico del menú: mapa mundial nevado con fronteras doradas, nieve cayendo, tarjetas de cristal, marcadores brillantes y dock renovado.']},
 {version:'5.0.1',icon:10,title:['Carte du monde et cartes corrigées','World map and fixed cards','Mapa del mundo y cartas corregidas'],
  note:['Nouveau menu principal : la carte du monde ! 6 régions de 4 départements, chaque département appartient à une équipe. Attaque un département par jour, conquiers les 4 d’une région pour passer à la suivante, et attention à la revanche de l’équipe rivale. En haut : passe de combat, classements et offre spéciale. En bas : BASE pour construire, GROUPE pour rejoindre ou créer ton équipe, NOUVELLES et TCHAT.','New main menu: the world map! 6 regions of 4 departments, each owned by a team. Attack one department per day, conquer all 4 to move on, and watch out for the rival team’s revenge. Top: combat pass, rankings and special offer. Bottom: BASE to build, GROUP to join or create your team, NEWS and CHAT.','Nuevo menú principal: ¡el mapa del mundo! 6 regiones de 4 departamentos, cada uno de un equipo. Ataca un departamento por día, conquista los 4 para avanzar y cuidado con la revancha rival. Arriba: pase, clasificaciones y oferta. Abajo: BASE, GRUPO, NOTICIAS y CHAT.']},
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
  [15,['Attaque bonus','Bonus attack','Ataque extra'],['Drone, hélico ou vaisseau. Attends que le bouclier tombe avant de tirer.','Wait for the shield to drop before firing at any aircraft.','Espera a que caiga el escudo antes de disparar.'],'training'],
  [8,['Agrandir la base','Expand the base','Amplía la base'],['Monte les quatre bâtiments au niveau 6. Les bonus te suivent dans le prochain camp.','Reach level 6 in all four buildings and keep your bonuses in the next camp.','Sube los cuatro edificios al nivel 6 y conserva las mejoras en la próxima base.'],'base'],
  [13,['Guerre mondiale','World war','Guerra mundial'],['Défie de vrais joueurs, prends leurs territoires pour ton alliance.','Challenge real players and take their territories for your alliance.','Desafía a jugadores reales y conquista territorios para tu alianza.'],'world'],
  [10,['Entraînement','Training','Entrenamiento'],['Affronte l’instructeur en Recrue, Vétéran ou Élite, sans classement.','Face the instructor on Rookie, Veteran or Elite, unranked.','Enfréntate al instructor en Recluta, Veterano o Élite, sin clasificación.'],'training'],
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
