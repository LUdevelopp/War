# War

**[Jouer à Front d’Acier](https://ludevelopp.github.io/War/)**

## Front d’Acier 1.1

**[Télécharger le jeu PC hors ligne pour navigateur](https://ludevelopp.github.io/War/Front-Acier-PC.zip)**

Extrayez le ZIP et ouvrez `Front-Acier.html` dans votre navigateur. Cette version fonctionne hors ligne sous Windows, Linux et macOS. Pour assembler l’application Windows x64, consultez la section Assemblage Windows.

La roue dentée donne accès au choix de la langue (Français, English, Español). La langue et la progression sont enregistrées localement. Le navigateur et l’application Windows ont des sauvegardes séparées.

| Touches | Action |
| --- | --- |
| Entrée | Ouvrir puis lancer la bataille |
| 1, 2, 3 | Sélectionner l’infanterie, le blindé ou l’hélicoptère |
| ↑, →, ↓ | Déployer en haut, au centre ou en bas |
| Espace | Pause ou reprise |
| F11 | Plein écran sous Windows |

### Règles

Campagne solo. Déployez vos unités sur trois routes et détruisez le QG rouge. À 90 secondes, le pourcentage de vie restant départage les camps. Une égalité revient au défenseur. L’infanterie inflige 50 % de dégâts supplémentaires aux hélicoptères, les hélicoptères aux chars et les chars à l’infanterie.

### Lancement

- Sur ordinateur, exécutez `python3 bundle.py` puis ouvrez Front-Acier.html dans un navigateur moderne.
- Sur le Web, servez le contenu de www à la racine d’un site HTTPS. Pour un essai local, utilisez `python3 -m http.server 3000 --directory www` et ouvrez http://localhost:3000.
- Depuis le site HTTPS, utilisez Partager puis Sur l’écran d’accueil sur iPhone, ou Installer l’application dans Chrome sur Android. Une première visite en ligne permet la mise en cache. Modifiez la version dans sw.js à chaque nouvelle livraison.
- La progression est locale à chaque navigateur et installation. Effacer les données du site ou désinstaller l’application peut supprimer la partie. Les batailles interrompues ne sont pas sauvegardées.

### Assemblage Windows

Téléchargez [Electron 45.8.2 pour Windows x64](https://github.com/electron/electron/releases/download/v45.8.2/electron-v45.8.2-win32-x64.zip) hors du dépôt. Exécutez `python3 desktop/package.py /chemin/electron-v45.8.2-win32-x64.zip` à la racine. Le script contrôle le SHA-256 du moteur et produit Front-Acier-Windows-x64.zip. Extrayez tout le dossier puis ouvrez Front-Acier.exe. Cette version est non signée.

### Projets natifs

À la racine, avec Node 22 ou 24, exécutez `npm ci` puis `npx cap sync`. Après tout changement de www, relancez la synchronisation.

- Android Studio avec SDK Android 35 et JDK 21, lancez `npx cap open android`.
- Sur Mac avec Xcode et Swift Package Manager, lancez `npx cap open ios`. Sélectionnez votre équipe dans Signing & Capabilities.
- Ciblez un WebView récent avec prise en charge de dialog et des unités dvh (iOS 16 ou plus récent recommandé). Vérifiez sur appareils réels les encoches, le son et les rotations avant distribution.
- Identifiant proposé com.frontdacier.game à personnaliser avant signature. Nom commercial à vérifier. Aucune signature, publication ou transaction réelle. Aucun serveur multijoueur.

Illustrations générées pour ce projet. Police Lilita One sous licence SIL OFL dans www/art/LICENSE.txt.
