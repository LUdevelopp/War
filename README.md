# War

**[Jouer à Front d’Acier](https://ludevelopp.github.io/War/)**

## Front d’Acier 2.1.1

### Journal du front

Le journal s’ouvre après l’introduction au premier lancement de chaque version sur cet appareil. Retrouvez-le dans **Réglages → Nouveautés**. Touchez une carte pour ouvrir directement la fonctionnalité présentée, ou choisissez **Historique** pour revoir les notes des versions précédentes.

### Quartier général et cartes

Sélectionnez un bâtiment ou ouvrez **Base** ou **Armée** pour comparer les gains de vie et de dégâts de chaque niveau. Le QG coûte de l’or. Les bâtiments d’unité coûtent des billets. Ces améliorations concernent la campagne solo.

Glissez la carte, utilisez les boutons + et − ou la molette, puis sélectionnez un secteur. La fiche de campagne indique la défense du QG, les récompenses et la condition d’accès. La carte mondiale indique l’alliance de chaque territoire.

### Boutique

Dans **Boutique**, récupérez 20 gemmes gratuites toutes les 24 heures à partir du dernier retrait. Le compteur utilise l’horloge et la sauvegarde de l’appareil. Les onglets **Or** et **Billets** permettent de choisir 2 000, 5 500 ou 12 000 unités contre 20, 50 ou 100 gemmes. Vérifiez le solde restant avant de confirmer.

Les prix en euros sont des propositions. Aucun paiement réel n’est activé dans cette version. Le prototype de paiement web se trouve dans `server/checkout`. Les sauvegardes solo restent locales et modifiables. Ne pas les utiliser comme preuve d’achat.

### Publication

Pour une nouvelle version, ajoutez son entrée en tête de `releases` dans `www/journal.js`, adaptez les raccourcis dans les trois langues et synchronisez la version de `desktop/package.json`. Avant chaque publication sur GitHub Pages, lancez `python3 bundle.py`. Ce script calcule la version du cache et prépare le ZIP hors ligne. Publiez ensemble les fichiers du dossier www et Front-Acier-PC.zip.

### Multijoueur en ligne

Ouvrez **Multijoueur**, choisissez un pseudonyme public et rejoignez Azur, Solar ou Onyx. L’alliance est fixe pour ce profil. Les territoires restent sous contrôle de l’alliance gagnante jusqu’à la prochaine conquête.

- Pour jouer entre amis, sélectionnez un territoire, créez un duel et envoyez le code à huit caractères à votre adversaire. Sur son appareil, il doit ouvrir **Multijoueur → Rejoindre**. Le salon expire après deux minutes.
- **Duel rapide** recherche un autre joueur disponible tous territoires confondus. Il faut deux joueurs réels. Le serveur ne simule aucun adversaire en ligne.
- Chaque camp commence avec 450 PV et les mêmes troupes. Le serveur calcule les déplacements et les dégâts chaque seconde. Le duel dure au plus 90 secondes. Une égalité conserve le territoire. Une déconnexion de plus de 22 secondes peut entraîner un forfait. Le menu ne suspend pas le combat en ligne.
- **Classement** affiche les dix meilleurs joueurs par nombre de victoires et les statistiques du profil. La carte et les scores sont communs aux appareils connectés au même serveur.
- Les profils invités sont liés à une clé aléatoire sur l’appareil. Effacer le stockage local supprime l’accès au profil. Pas de récupération par courriel. Choisissez un pseudo sans données personnelles. Le classement est amical, sans vérification d’identité ni protection contre la création de plusieurs comptes.

### Son et affichage

Dans les réglages, ajustez la musique et les sons, désactivez ou rejouez l’intro, réduisez les animations, activez le contraste élevé ou affichez les points de vie. Le français, l’anglais et l’espagnol sont disponibles en solo et en ligne.

### PC

**[Télécharger le jeu PC hors ligne pour navigateur](https://ludevelopp.github.io/War/Front-Acier-PC.zip)**

Extrayez le ZIP et ouvrez `Front-Acier.html` dans votre navigateur. Le solo fonctionne hors ligne sous Windows, Linux et macOS. Pour assembler l’application Windows x64, consultez la section Assemblage Windows.

La roue dentée donne accès au choix de la langue (Français, English, Español). La langue et la progression sont enregistrées localement. Le navigateur et l’application Windows ont des sauvegardes séparées.

| Touches | Action |
| --- | --- |
| Entrée | Ouvrir puis lancer la bataille |
| 1, 2, 3 | Sélectionner l’infanterie, le blindé ou l’hélicoptère |
| ↑, →, ↓ | Déployer en haut, au centre ou en bas |
| Espace | Pause ou reprise en solo |
| F11 | Plein écran sous Windows |

### Règles

Campagne solo. Déployez vos unités sur trois routes et détruisez le QG rouge. À 90 secondes, le pourcentage de vie restant départage les camps. Une égalité revient au défenseur. L’infanterie inflige 50 % de dégâts supplémentaires aux hélicoptères, les hélicoptères aux chars et les chars à l’infanterie.

### Lancement

- Sur ordinateur, exécutez `python3 bundle.py` puis ouvrez Front-Acier.html dans un navigateur moderne.
- Sur le Web, servez le contenu de www à la racine d’un site HTTPS. Pour un essai local, utilisez `python3 -m http.server 3000 --directory www` et ouvrez http://localhost:3000.
- Depuis le site HTTPS, utilisez Partager puis Sur l’écran d’accueil sur iPhone, ou Installer l’application dans Chrome sur Android. Une première visite en ligne permet la mise en cache. À chaque ouverture, retour au premier plan ou reconnexion, le jeu vérifie la version disponible. Une mise à jour prête s’applique à la base une fois les menus fermés. Une partie en cours se poursuit. Les fichiers autonomes et les applications natives sont distribués séparément.
- La progression solo est locale à chaque navigateur et installation. Effacer les données du site ou désinstaller l’application peut supprimer la partie. Les batailles interrompues ne sont pas sauvegardées.

### Assemblage Windows

Téléchargez [Electron 45.8.2 pour Windows x64](https://github.com/electron/electron/releases/download/v45.8.2/electron-v45.8.2-win32-x64.zip) hors du dépôt. Exécutez `python3 desktop/package.py /chemin/electron-v45.8.2-win32-x64.zip` à la racine. Le script contrôle le SHA-256 du moteur et produit Front-Acier-Windows-x64.zip. Extrayez tout le dossier puis ouvrez Front-Acier.exe. Cette version est non signée.

### Projets natifs

À la racine, avec Node 22 ou 24, exécutez `npm ci` puis `npx cap sync`. Après tout changement de www, relancez la synchronisation.

- Android Studio avec SDK Android 35 et JDK 21, lancez `npx cap open android`.
- Sur Mac avec Xcode et Swift Package Manager, lancez `npx cap open ios`. Sélectionnez votre équipe dans Signing & Capabilities.
- Ciblez un WebView récent avec prise en charge de dialog et des unités dvh (iOS 16 ou plus récent recommandé). Vérifiez sur appareils réels les encoches, le son et les rotations avant distribution.
- Identifiant proposé com.frontdacier.game à personnaliser avant signature. Nom commercial à vérifier. Aucune signature, publication ou transaction réelle. Aucun serveur multijoueur.

Illustrations générées pour ce projet. Police Lilita One sous licence SIL OFL dans www/art/LICENSE.txt.


### Serveur et tests

Le serveur Supabase de la version publique est à Paris. La migration initiale est dans `server/front.sql`. Les tables privées ne sont pas directement accessibles aux clients. La fonction front_v2 tient les comptes de points et applique les règles. Les fichiers web ne contiennent que la clé publiable. Pour une instance indépendante, utilisez une base Supabase vide et remplacez l’adresse et la clé publiable dans `www/online.js`.

Avec Node, Python, Chromium et Playwright Python, lancez `npm ci`, `python3 tests/smoke.py` puis `python3 tests/duel.py`. Le dernier teste deux navigateurs sur une base PGlite temporaire sans accès au serveur public.

Les tests de menus et de la collecte sont dans `python3 tests/hub.py`. Lancez `node tests/receipts.mjs` pour contrôler les reçus fictifs, les permissions et la déduplication sur une base en mémoire.
