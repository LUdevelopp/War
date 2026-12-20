# Front d’Acier

Le propriétaire souhaite que chaque mise à jour du jeu soit publiée sur la branche main de LUdevelopp/War, puis vérifiée sur GitHub Pages. Respecter les consignes plus récentes du propriétaire.

- Avant publication, synchroniser la branche et préserver les autres modifications.
- Après toute modification du jeu, exécuter `python3 bundle.py` et versionner aussi www/index.html, www/sw.js et Front-Acier-PC.zip. Les deux premières lignes de www/sw.js sont générées.
- Tester la mise à jour avec `python3 tests/update.py` et les parcours du jeu avec `python3 tests/smoke.py`. Ne pas créer de données de test sur le serveur multijoueur public.
- Après publication, contrôler le déploiement et la version servie sur https://ludevelopp.github.io/War/www/.
