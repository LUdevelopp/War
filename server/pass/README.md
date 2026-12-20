# Paiement web des passes

La fonction Supabase `shadow-pass` traite les commandes du passe de combat indépendamment du prototype d’achat de gemmes. La table privée `front.pass_orders` ne contient ni adresse électronique ni coordonnées de carte. L’accès dépend de la clé aléatoire du profil sur cet appareil. La supprimer peut rendre les droits inaccessibles. Le jeu reste jouable sans paiement.

## Configuration du serveur

1. Appliquer `ledger.sql` après la création du schéma `front`. La fonction SQL est réservée au rôle de service. Déployer `index.ts` avec `rules.mjs` sous le nom `shadow-pass`. Le point de notification Stripe ne fournit pas de JWT Supabase. L’authentification de chaque notification utilise sa signature et son corps brut.
2. Sur un environnement de test, configurer dans Stripe l’URL `https://<projet>.supabase.co/functions/v1/shadow-pass` pour `checkout.session.completed`, `checkout.session.expired` et `charge.refunded`. Configurer exclusivement dans les secrets Supabase `STRIPE_SECRET_KEY`, `SHADOW_PASS_WEBHOOK_SECRET` et `SHADOW_PASS_MODE=test`. Ne pas placer ces clés dans le dépôt, le navigateur ou les échanges de support.
3. Vérifier en test un achat Silver de 499 centimes, un achat groupé de 999 centimes et le complément de 500 centimes. Vérifier les annulations, les doubles notifications, les échecs et les remboursements. En mode test, utiliser un client isolé adapté à l’origine et à l’URL de retour. Le jeu public refuse les reçus de test.
4. Les ventes réelles nécessitent un marchand configuré, la validation commerciale et fiscale, des conditions de vente et un moyen de restaurer un achat en cas de perte du profil. Avec les identifiants de production et le webhook correspondant, le mode `live` active les ventes web. Sans configuration valide, les boutons affichent le détail des offres et leur indisponibilité. Les applications natives et archives autonomes n’ouvrent pas le paiement web.

## Contrôles et limites

Le serveur recalcule le prix, le niveau et la saison. Chaque commande a une clé d’idempotence. Une seule commande peut être en attente par appareil, saison et environnement. Les ventes ferment quarante minutes avant la fin de saison pour permettre à la session de paiement d’expirer. Les paramètres de retour dans l’URL n’accordent aucun droit. Les notifications signées et la consultation directe de Stripe confirment les paiements. Un remboursement total retire le droit correspondant lors de la prochaine vérification. Les primes déjà ajoutées au jeu local ne sont pas reprises.

Les points, les primes, les anciens Premium et les apparences sont sur l’appareil. La sauvegarde locale est modifiable et ne constitue pas un registre comptable. Le contrôle de la progression côté serveur, les litiges, les remboursements partiels et la récupération sur un autre appareil ne sont pas couverts.

Les tests `node tests/pass.mjs` et `python3 tests/pass.py` utilisent respectivement PostgreSQL local et un serveur simulé dans Chromium. Ils ne réalisent aucune transaction bancaire.
