# War

**[Jouer à Front d’Acier](https://ludevelopp.github.io/War/)**

## Front d’Acier 1.0

Jeu solo en français. Déployez vos unités sur trois routes et détruisez le QG rouge. À 90 secondes, le pourcentage de vie restant départage les camps. Une égalité revient au défenseur. L’infanterie inflige 50 % de dégâts supplémentaires aux hélicoptères, les hélicoptères aux chars et les chars à l’infanterie.

### Lancement

- Sur ordinateur, exécutez `python3 bundle.py` puis ouvrez Front-Acier.html dans un navigateur moderne.
- Sur le Web, servez le contenu de www à la racine d’un site HTTPS. Pour un essai local, utilisez `python3 -m http.server 3000 --directory www` et ouvrez http://localhost:3000.
- Depuis le site HTTPS, utilisez Partager puis Sur l’écran d’accueil sur iPhone, ou Installer l’application dans Chrome sur Android. Une première visite en ligne permet la mise en cache. Modifiez la version dans sw.js à chaque nouvelle livraison.
- La progression est locale à chaque navigateur et installation. Effacer les données du site ou désinstaller l’application peut supprimer la partie. Les batailles interrompues ne sont pas sauvegardées.

### Projets natifs

À la racine, avec Node 22 ou 24, exécutez `npm ci` puis `npx cap sync`. Après tout changement de www, relancez la synchronisation.

- Android Studio avec SDK Android 35 et JDK 21, lancez `npx cap open android`.
- Sur Mac avec Xcode et Swift Package Manager, lancez `npx cap open ios`. Sélectionnez votre équipe dans Signing & Capabilities.
- Ciblez un WebView récent avec prise en charge de dialog et des unités dvh (iOS 16 ou plus récent recommandé). Vérifiez sur appareils réels les encoches, le son et les rotations avant distribution.
- Identifiant proposé com.frontdacier.game à personnaliser avant signature. Nom commercial à vérifier. Aucune signature, publication ou transaction réelle. Aucun serveur multijoueur.

Illustrations générées pour ce projet. Police Lilita One sous licence SIL OFL dans www/art/LICENSE.txt.
