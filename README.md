# War

**[Jouer à Shadow War](https://ludevelopp.github.io/War/)**

## Shadow War 4.9.0 · Passe du Commandant

Le passe dure 28 jours et compte 21 paliers, de 0 à 400 points. Les récompenses se lisent de bas en haut. Touche une prime verte pour la récupérer ou utilise « Tout récupérer ». Les skins se trouvent ensuite dans Boutique → Collection.

| Offre | Prix de la saison | Primes supplémentaires | Bonus de points |
| --- | --- | --- | --- |
| Gratuit | 0 € | 6 primes, dont un dos de carte | — |
| Silver | 4,99 € | 21 primes Silver, dont un blindé et un cadre | +25 % |
| Silver + Or | 9,99 € | 21 primes Silver et 21 primes Or, dont trois apparences Or | +50 % au total |

Le passage de Silver à Or coûte 5 €. Les primes des paliers précédents restent disponibles jusqu’à la fin de la saison. Les bonus de points, arrondis à l’unité supérieure, concernent les combats suivants. Les anciens bénéficiaires de Premium gardent leurs points et leurs primes déjà récupérées et reçoivent les deux pistes pour la saison en cours.

**Disponibilité** — Les achats en euros sont désactivés tant que Stripe n’est pas configuré et validé pour le site. Les offres restent consultables. Voir [le service des passes](server/pass/README.md).

### Modes de jeu et saisons

Depuis la base, choisis Entraînement pour apprendre à viser, Fronts pour les batailles solo à trois vagues ou Multijoueur pour les duels. Les deux premiers modes peuvent fonctionner hors ligne après le premier chargement complet.

- **Clans**. Crée ton insigne, choisis un tag de 3 à 5 lettres ou chiffres et partage-le avec tes amis. Un clan accueille 30 joueurs. Son classement additionne les victoires en duel de ses membres actuels depuis leur arrivée. Si le chef part, le membre le plus ancien lui succède. Un clan vide disparaît.
- **Événements**. Le calendrier indique les douze objectifs de l’année. Joue dans le mode indiqué, termine tes combats et récupère les trois primes avant le changement de mois à minuit UTC. Un skin du mois déjà obtenu rapporte 10 gemmes à la place.
- **Boutique**. Découvre 18 apparences et six lots, puis équipe un blindé, un dos de carte et un cadre dans Collection. Les apparences ne modifient pas les dégâts. Trois gemmes sont disponibles toutes les 24 heures. Les achats en euros restent désactivés.
- **Construction**. Utilise des pièces ou des étoiles. Les fiches affichent les vrais bonus de pièces, de dégâts, d’énergie ou de raid. Chaque nouvelle base apporte cinq points de pourcentage de dégâts en solo. Les duels en ligne restent à niveau égal.

Les clans et les résultats des duels sont gérés sur le serveur. Le pseudo, le tag, le nom du clan et les scores sont visibles dans le jeu. Le profil invité dépend de la clé de cet appareil. La base, les ressources, les skins, les événements et le passe utilisent la sauvegarde et l’horloge locales. Effacer les données du navigateur peut faire perdre cette progression et l’accès au profil.

### Développement

Sur une nouvelle instance Supabase, appliquer dans cet ordre `server/front.sql`, `server/air.sql`, `server/clans.sql` et `server/pass/ledger.sql`. Les scripts de test multijoueur utilisent PGlite en local. Ils ne créent aucun joueur sur le serveur public.

```sh
npm ci
python3 bundle.py
python3 tests/clans.py
python3 tests/season.py
node tests/pass.mjs
python3 tests/pass.py
python3 tests/duel.py
python3 tests/update.py
python3 tests/smoke.py
```

Le navigateur de test requiert Playwright pour Python et Chromium. Le fichier `Front-Acier-PC.zip` contient la version HTML autonome. La version web vérifie les mises à jour à l’ouverture et à la reprise. La version portable doit être téléchargée à nouveau.

## Historique des versions

## Shadow War 4.0.0 · 100 % en ligne

SHADOW WAR est désormais un jeu 100 % en ligne : les modes Valmont et Campagne ont été retirés. Le cœur du jeu est le duel en ligne (guerre mondiale, territoires d'alliances, duel rapide, duel avec un ami par code, classement), complété par un mode Entraînement contre l'instructeur en trois difficultés (Recrue, Vétéran, Élite), sans classement, pour apprendre les cartes, les boucliers et le raid. Base, armée, boutique, missions, médailles et passe de combat sont conservés ; les points du passe se gagnent surtout en ligne (+25 par victoire).

### Passe de combat (3.9.0)

Le Passe du Commandant : saisons de 28 jours, piste gratuite et piste Premium dorée de 10 paliers chacune (or, billets, gemmes). Les points se gagnent en bataille (victoire campagne +10, Valmont +25, défaite +3) et le Premium se débloque pour 30 gemmes gagnées en jeu, sans argent réel, avec réclamation rétroactive des paliers déjà atteints.

### Chargement vivant (3.8.0)

L'écran de chargement est un film en boucle généré depuis l'illustration de l'aube (portrait et paysage) : soldats du premier plan animés, tirs de char et explosions au loin, sans aucun personnage dessiné par-dessus. « Réduire les animations » garde l'image fixe.

### Vibrations et ambiance (3.7.0)

Le jeu vibre sous les doigts (boutons, départ au combat, impacts, victoire), le menu a ses sons d'ambiance (vent, oiseaux, radio) et la bataille sa rumeur de tirs lointains, générés en direct sans fichier audio. Les notifications, activables dans les Réglages, préviennent quand la récompense quotidienne ou la caisse de ravitaillement est prête. Chaque système a son interrupteur dans les Réglages.

Le fond du menu de la base est désormais animé en boucle : la tourelle du char pivote, les soldats patrouillent et discutent, le drapeau ondule, les nuages dérivent. L'animation se met en pause pendant les batailles et les menus, et « Réduire les animations » la désactive.

Au premier démarrage, la cinématique verticale de Valmont dure 24 secondes : les troupes et les chars entrent dans la ville enneigée pour la défendre, avec dialogues en français, explosions et tirs. Touchez le haut-parleur pour le son.

Les victoires solo à partir de cette version rapportent chacune une étoile. Utilisez les étoiles ou les ressources habituelles pour améliorer les bâtiments. Après vingt améliorations, ouvrez Base puis choisissez le prochain camp. Alpina, Sierra et Boréal utilisent le même plan de camp avec des ambiances différentes. Chaque transfert conserve les gains de puissance et ouvre six niveaux locaux pour chaque bâtiment. Les duels restent à niveau égal.

Le film de Valmont est dans www/art/valmont.mp4 (vertical 720 × 1280, H.264/AAC, démarrage rapide pour le Web). Les anciennes sources du film sont dans production. Lancez python3 tests/camp.py pour contrôler le transfert de base.

### Opération Valmont

Cette livraison regroupe les fonctionnalités prévues de 2.2 à 3.0. Le prologue se joue une fois si la cinématique est activée et les animations autorisées. Le bouton du haut à gauche active ses effets sonores. Retrouvez le film dans **Réglages → Valmont** ou sur l’écran de préparation de la défense.

Ouvrez **Valmont** depuis la base ou le journal. Affectez la tourelle à un type d’appareil. Elle tire dès que sa cible est exposée. Repoussez les trois vagues en 75 secondes. Titan arrive à la troisième vague. La pluie réduit les dégâts de tourelle de 15 % et la neige ralentit les ripostes. La météo change à minuit UTC.

Le portrait du héros déclenche son pouvoir, qui se recharge en 20 secondes. Sur un clavier QWERTY, utilisez Q. Dorian inflige 255 dégâts à la vague, Inès restaure 280 PV et Viktor restitue six énergies et retarde les ripostes de quatre secondes. Ces pouvoirs et les améliorations de tourelle sont réservés à Valmont.

### Missions et économie

**Missions** propose trois ordres renouvelés à minuit UTC, cinq objectifs de campagne, un pass gratuit permanent de six paliers et six médailles. Terminez une bataille pour enregistrer son résultat. Chaque victoire rapporte 10 points de bravoure en campagne ou 25 à Valmont. Touchez les primes débloquées pour les récupérer.

Un nouveau profil commence avec 650 pièces, 500 billets et 5 gemmes. Les soldes déjà sauvegardés sont conservés. Une caisse de 150 pièces et 150 billets revient toutes les huit heures. La première victoire à Valmont offre 950 pièces et 950 billets, puis 180 de chaque. Les secteurs déjà libérés en campagne rapportent aussi moins. Les données solo et les compteurs reposent sur le stockage et l’horloge de l’appareil.

### Journal du front

Le journal s’ouvre après l’introduction au premier lancement de chaque version sur cet appareil. Retrouvez-le dans **Réglages → Nouveautés**. Touchez une carte pour ouvrir directement la fonctionnalité présentée, ou choisissez **Historique** pour revoir les notes des versions précédentes.

### Quartier général et cartes

Sélectionnez un bâtiment ou ouvrez **Base** ou **Armée** pour comparer les gains de vie et de dégâts de chaque niveau. Le QG coûte de l’or. Les bâtiments d’unité coûtent des billets. Ces améliorations concernent les deux modes solo.

Glissez la carte, utilisez les boutons + et − ou la molette, puis sélectionnez un secteur. La fiche de campagne indique la défense du QG, les récompenses et la condition d’accès. La carte mondiale indique l’alliance de chaque territoire.

### Boutique

Dans **Boutique**, récupérez 3 gemmes gratuites toutes les 24 heures à partir du dernier retrait. Le compteur utilise l’horloge et la sauvegarde de l’appareil. Les onglets **Or** et **Billets** permettent de choisir 2 000, 5 500 ou 12 000 unités contre 20, 50 ou 100 gemmes. Vérifiez le solde restant avant de confirmer.

Les prix en euros sont des propositions. Aucun paiement réel n’est activé dans cette version. Le prototype de paiement web se trouve dans `server/checkout`. Les sauvegardes solo restent locales et modifiables. Ne pas les utiliser comme preuve d’achat.

### Publication

Pour une nouvelle version, ajoutez son entrée en tête de `releases` dans `www/journal.js`, adaptez les raccourcis dans les trois langues et synchronisez la version de `desktop/package.json`. Avant chaque publication sur GitHub Pages, lancez `python3 bundle.py`. Ce script calcule la version du cache et prépare le ZIP hors ligne. Publiez ensemble les fichiers du dossier www et Front-Acier-PC.zip.

### Multijoueur en ligne

Ouvrez **Multijoueur**, choisissez un pseudonyme public et rejoignez Azur, Solar ou Onyx. L’alliance est fixe pour ce profil. Les territoires restent sous contrôle de l’alliance gagnante jusqu’à la prochaine conquête.

- Pour jouer entre amis, sélectionnez un territoire, créez un duel et envoyez le code à huit caractères à votre adversaire. Sur son appareil, il doit ouvrir **Multijoueur → Rejoindre**. Le salon expire après deux minutes.
- **Duel rapide** recherche un autre joueur disponible tous territoires confondus. Il faut deux joueurs réels. Le serveur ne simule aucun adversaire en ligne.
- Chaque camp commence avec 3 600 PV et les mêmes règles. Le serveur calcule les tirages, les protections et les dégâts. Le duel dure au plus 90 secondes. Une égalité conserve le territoire. Une déconnexion de plus de 22 secondes peut entraîner un forfait. Le menu ne suspend pas le combat en ligne.
- **Classement** affiche les dix meilleurs joueurs par nombre de victoires et les statistiques du profil. Les seuils sont de 1 victoire pour le bronze, 5 pour l’argent, 15 pour l’or et 35 pour l’élite. Les ex æquo partagent le même rang. L’onglet Alliances classe les factions par nombre de territoires sous contrôle. Utilisez Actualiser pour récupérer les résultats du serveur.
- Les profils invités sont liés à une clé aléatoire sur l’appareil. Effacer le stockage local supprime l’accès au profil. Pas de récupération par courriel. Choisissez un pseudo sans données personnelles. Le classement est amical, sans vérification d’identité ni protection contre la création de plusieurs comptes.

### Son et affichage

Dans les réglages, ajustez la musique et les sons, désactivez ou rejouez l’intro, réduisez les animations, activez le contraste élevé ou affichez les points de vie. Le français, l’anglais et l’espagnol sont disponibles en solo et en ligne.

### PC

**[Télécharger le jeu PC hors ligne pour navigateur](https://ludevelopp.github.io/War/Front-Acier-PC.zip)**

Extrayez le ZIP et ouvrez `Shadow-War.html` dans votre navigateur. Le solo fonctionne hors ligne sous Windows, Linux et macOS. Pour assembler l’application Windows x64, consultez la section Assemblage Windows.

La roue dentée donne accès au choix de la langue (Français, English, Español). La langue et la progression sont enregistrées localement. Le navigateur et l’application Windows ont des sauvegardes séparées.

| Touches | Action |
| --- | --- |
| Entrée | Ouvrir puis lancer la bataille |
| 1, 2, 3 | Viser un appareil ou un cercle pendant un raid |
| Q | Activer le pouvoir du héros à Valmont |
| Espace | Pause ou reprise en solo |
| F11 | Plein écran sous Windows |

### Règles

En campagne, à Valmont et en duel, touchez un appareil exposé puis Attaquer pour retourner trois cartes. Le bouclier bleu change de cible après chaque tir. La cible jaune rapporte +25 % de dégâts. Maintenez pour activer le mode automatique, touchez à nouveau pour l’arrêter. Les viseurs et les percées augmentent les dégâts, les boucliers encaissent les ripostes et les billets et caisses ajoutent du butin. Les éclairs rendent cinq énergies. Le multiplicateur ×1 à ×50 augmente le coût et les dégâts. La réserve gratuite de 50 se recharge en combat. Le menu Réglages → Règles détaille les symboles. La campagne dure 90 secondes.

Trois viseurs ou six trèfles déclenchent un raid, garanti au sixième tir sans bonus si la vague continue. Touchez les trois viseurs puis tirez sur le drone, l’hélicoptère ou le vaisseau pendant 7,5 secondes, jusqu’à 15 impacts. Les boucliers empêchent les tirs de 2 à 3,2 secondes puis de 5 à 6 secondes. Collectez pour appliquer les dégâts et ajouter le butin. Les billets supplémentaires sont versés en cas de victoire, dans la limite de 120 par bataille. En ligne, la bataille continue pendant le raid et le serveur attend la collecte pendant 20 secondes à partir du tir déclencheur.

### Lancement

- Sur ordinateur, exécutez `python3 bundle.py` puis ouvrez Shadow-War.html dans un navigateur moderne.
- Sur le Web, servez le contenu de www à la racine d’un site HTTPS. Pour un essai local, utilisez `python3 -m http.server 3000 --directory www` et ouvrez http://localhost:3000.
- Depuis le site HTTPS, utilisez Partager puis Sur l’écran d’accueil sur iPhone, ou Installer l’application dans Chrome sur Android. Une première visite en ligne permet la mise en cache. À chaque ouverture, retour au premier plan ou reconnexion, le jeu vérifie la version disponible. Une mise à jour prête s’applique à la base une fois les menus fermés. Une partie en cours se poursuit. Les fichiers autonomes et les applications natives sont distribués séparément.
- La progression solo est locale à chaque navigateur et installation. Effacer les données du site ou désinstaller l’application peut supprimer la partie. Les batailles interrompues ne sont pas sauvegardées.

### Assemblage Windows

Téléchargez [Electron 45.8.2 pour Windows x64](https://github.com/electron/electron/releases/download/v45.8.2/electron-v45.8.2-win32-x64.zip) hors du dépôt. Exécutez `python3 desktop/package.py /chemin/electron-v45.8.2-win32-x64.zip` à la racine. Le script contrôle le SHA-256 du moteur et produit Shadow-War-Windows-x64.zip. Extrayez tout le dossier puis ouvrez Shadow-War.exe. Cette version est non signée.

### Projets natifs

À la racine, avec Node 22 ou 24, exécutez `npm ci` puis `npx cap sync`. Après tout changement de www, relancez la synchronisation.

- Android Studio avec SDK Android 35 et JDK 21, lancez `npx cap open android`.
- Sur Mac avec Xcode et Swift Package Manager, lancez `npx cap open ios`. Sélectionnez votre équipe dans Signing & Capabilities.
- Ciblez un WebView récent avec prise en charge de dialog et des unités dvh (iOS 16 ou plus récent recommandé). Vérifiez sur appareils réels les encoches, le son et les rotations avant distribution.
- Identifiant proposé com.frontdacier.game à personnaliser avant signature. Nom commercial à vérifier. Les projets natifs sont fournis sans signature ni publication sur les boutiques.

Illustrations générées pour ce projet. Police Lilita One sous licence SIL OFL dans www/art/LICENSE.txt.


### Serveur et tests

Le serveur Supabase de la version publique est à Paris. Appliquez `server/front.sql` puis `server/air.sql` dans cet ordre sur une base vide. Les salons créés avec la version antérieure gardent leurs règles et restent séparés des nouveaux duels. Les tables privées ne sont pas directement accessibles aux clients. La fonction front_v2 tient les comptes de points et applique les règles. Les fichiers web ne contiennent que la clé publiable. Pour une instance indépendante, utilisez une base Supabase vide et remplacez l’adresse et la clé publiable dans `www/online.js`.

Avec Node, Python, Chromium et Playwright Python, lancez `npm ci`, `python3 tests/smoke.py` puis `python3 tests/duel.py`. Le dernier teste deux navigateurs sur une base PGlite temporaire sans accès au serveur public.

Les tests de menus et de la collecte sont dans `python3 tests/hub.py`. Lancez `node tests/receipts.mjs` pour contrôler les reçus fictifs, les permissions et la déduplication sur une base en mémoire.

Les scénarios de Valmont et la progression se testent avec `python3 tests/siege.py`. Utilisez `python3 tests/journal.py` pour contrôler les menus de lancement et `python3 tests/update.py` pour simuler deux mises à jour successives.
