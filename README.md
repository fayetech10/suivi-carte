# Suivi des cartes SEN-CSU – application React

Écrans du suivi des cartes, des réclamations et des enrôlements. Installable sur téléphone et
ordinateur ; les agents peuvent enrôler hors connexion.

## Démarrer

Node 22.12 ou plus récent, et le backend lancé (passerelle sur 8080, voir `../ARCHITECTURE.md`).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # vérifie les types puis produit dist/
```

Les appels `/api` partent vers la passerelle. Autre adresse : variable `PASSERELLE_URL`.

Première connexion : le compte administrateur de la plateforme. Il crée ensuite les autres
comptes dans « Utilisateurs » (mot de passe provisoire `passer`, à changer à la connexion).

## Organisation

```
src/lib/          appels au serveur, session, types, file hors ligne, décharges PDF
src/composants/   briques d'interface communes, listes et fiches de cartes, photos
src/pages/        un fichier par écran
```

## Enrôlements hors connexion

Toute saisie est d'abord écrite sur l'appareil (IndexedDB), puis envoyée. Les identifiants du
dossier et des photos sont choisis par l'appareil : un envoi coupé se rejoue sans doublon. Un
refus du serveur (NIN déjà connu…) reste dans « Mes enrôlements » pour être corrigé.

## Mise en ligne sur Vercel

1. Importer ce dossier comme projet Vercel (Vite est reconnu, `vercel.json` règle le reste).
2. Variable d'environnement `VITE_API_URL` = adresse **HTTPS** de la passerelle, sans `/api`
   (ex. `https://api.exemple.sn`). Elle est inscrite à la construction : la changer demande un
   nouveau déploiement.
3. Côté backend, ajouter l'adresse du front à `CORS_ALLOWED_ORIGINS`, sur la passerelle **et**
   sur tous les services, sans retirer les adresses existantes.

## Mise en ligne avec Docker

`Dockerfile` et `nginx.conf` servent `dist/` et relaient `/api` vers la passerelle
(`PASSERELLE`, par défaut `http://api-gateway:8080`). HTTPS est obligatoire : sans lui, ni
l'installation ni le mode hors connexion ne fonctionnent.
