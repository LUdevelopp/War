# Prototype de paiement web désactivé

Aucune migration de ce dossier ne fait partie du déploiement GitHub Pages. Le jeu ne doit jamais contenir de clé secrète Stripe, de secret webhook ou de clé serveur Supabase.

## Étapes avant une ouverture commerciale

1. Confirmer le compte marchand, les tarifs, les obligations de vente, de TVA et de remboursement et obtenir une autorisation pour les changements de base. Définir un moyen de restaurer un achat en cas de perte du stockage de l’appareil. Le jeu actuel conserve un profil invité local.
2. Sur un projet de test séparé, appliquer `ledger.sql` après la migration du jeu. La fonction de reçus est réservée au rôle serveur. Les montants, lots et prix doivent rester identiques dans les trois fichiers `ledger.sql`, `validate.mjs` et `www/shop.js`.
3. Déployer `index.ts` avec `validate.mjs` comme fonction Supabase `front-checkout`. Le point de notification doit accepter les signatures Stripe sans JWT Supabase. L’adresse de retour et l’origine autorisée doivent correspondre à la version testée.
4. Dans Stripe en mode test, configurer la notification `checkout.session.completed` vers la fonction. Configurer STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET et FRONT_CHECKOUT_MODE=test dans les secrets du projet uniquement. Les paiements sont restreints aux cartes et à la devise EUR.
5. Le client du dépôt refuse les sessions de test. Utiliser un client de préproduction dédié pour vérifier l’aller-retour, les annulations, les doubles notifications, les échecs et les reprises après rechargement. Valider aussi les remboursements et la restauration des soldes avant toute activation réelle.
6. La version publique garde `liveCheckout=false`. Les achats de biens numériques sur les applications natives nécessitent une intégration adaptée aux règles de leurs boutiques respectives.

## Limites actuelles

Le prototype traite les notifications signées et calcule les crédits cumulés par clé d’appareil. Il ne gère ni les litiges ni les remboursements automatiques. Les dépenses et les gemmes gratuites sont encore locales. Le test `node tests/receipts.mjs` vérifie la validation logique sur des événements fictifs, pas la signature Stripe ni un paiement de bout en bout.
