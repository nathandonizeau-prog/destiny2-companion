# Destiny 2 Companion : gestionnaire de builds

Appli web statique (un seul fichier `index.html`) pour préparer ses builds Destiny 2 : sous-classe, aspects, fragments, exotiques, armes, stats Armor 3.0, mods.

## Connexion Bungie
1. Créer une appli sur https://www.bungie.net/en/Application
   - OAuth Client Type : **Public**
   - Redirect URL : l'adresse GitHub Pages du site (ex. `https://<compte>.github.io/<depot>/`)
   - Origin Header : `https://<compte>.github.io`
   - Scope : lecture des données Destiny 2
2. (Fait) Recopier la **clé API** et l'**OAuth client_id** dans la constante `BUNGIE` en haut du script de `index.html`.
   Ce ne sont pas des secrets : un client public les expose de toute façon dans le navigateur. Il n'y a pas de mot de passe et pas de client secret.

Données de jeu : extraites des manifestes [deepsight.gg](https://deepsight.gg) et de [d2-additional-info](https://github.com/DestinyItemManager/d2-additional-info).

## Cette semaine et version mobile
- `semaine.html` : raids et donjons en vedette, calculés à partir de la rotation hebdo (cycles de 9 semaines pour les raids, 10 pour les donjons, relevés sur kyberscorner.com). Reset le mardi à 18 h (Paris).
- Le site est installable comme une appli (PWA) : `manifest.webmanifest`, `sw.js` (hors ligne), `pwa.js` (proposition d'installation), icônes dans `icons/`. L'appli installée s'ouvre sur « Cette semaine ».

## Transfert, partage et mode raid
- Page Builds : « Envoyer mes builds sur un autre appareil » crée un lien de transfert (les builds sont compressés dans l'adresse après `#import=`, rien ne passe par un serveur), un fichier de sauvegarde .json ou un texte. « Partager (lien) » fait la même chose pour un seul build.
- « Équiper » pose aussi les mods d'armure du build sur l'armure équipée (InsertSocketPlugFree, comme DIM).
- `semaine.html` lit ta progression (fait cette semaine, clears, exotique du raid/donjon obtenue ou non) avec le jeton Bungie de la page Builds, gardé une heure dans le navigateur.
- `strategies.html` : bouton « Mode raid » sur chaque fiche, une rencontre par écran, étapes à cocher, écran qui reste allumé.
- `collections.html` (+ `collections.js`) : exotiques et armes de raid/donjon manquantes. Première visite : lecture du fichier DestinyCollectibleDefinition du manifeste (anglais pour reconnaître la source, français pour l'affichage), puis index gardé dans le navigateur. `d2data.js` regroupe les données partagées (raids, donjons, rotation, exotiques, accès Bungie).
- `strategies.html` : « Mode escouade » pour répartir les rôles de chaque rencontre entre les joueurs, partager la compo par lien (`#squad=`) ou la copier pour Discord ; chacun choisit son nom et voit son rôle dans le mode raid.
- Page Builds : « Nettoyage du coffre » (`coffre.js`) propose, sans rien démanteler, les armes en double sans god roll et les armures battues par une pièce du même perso, emplacement et set. Jamais : verrouillé, fabriqué, chef-d'œuvre, exotique, équipé, ni le dernier exemplaire. God rolls : wishlist DIM voltron compactée dans `data/wishlist.txt` (régénérer avec `tools/build-wishlist.py`).

## Côté Path of Exile 2
- Sélecteur « Destiny 2 / Path of Exile 2 » dans la barre du haut. Les pages Destiny ne bougent pas (la connexion Bungie redirige vers la racine).
- `poe2/` : accueil, builds par ascendance, fin de partie, boss, campagne, contenu 1.0 relu le 12 décembre 2026 sur des guides publiés après la sortie (sources en bas de chaque page).
- `poe2/builds.js` : fiches de builds (`POE2_BUILDS`) et classement Maxroll (`POE2_TIER`). La page Builds les affiche avec un filtre par classe (`builds.html#cls=Monk`).
- `poe2/poe2.css` : identité visuelle propre au côté PoE2 (pierre sombre, or terni, polices libres Cinzel et EB Garamond), sans logo ni image de GGG. Les pages sont générées par un script, mais se modifient aussi à la main.
- Images du jeu : `poe2/icons.js` (+ `icons-base.js` pour le lecteur PoB) relie les noms d'uniques, de gemmes et de types de base aux images extraites du jeu par RePoE (chargées depuis repoe-fork.github.io/poe2, version 1.0.0.4.3) ; portraits d'ascendance et icônes de passifs d'ascendance découpés dans les données d'arbre de Path of Building 2 (`poe2/img/`). `poe2Deco(texte)` ajoute l'icône devant chaque nom reconnu.
- `campagne.html` : liste à cocher des récompenses permanentes, gardée en localStorage (`poe2-campagne`).
- `poe2/pob.html` + `pob.js` : lecteur de codes Path of Building 2 (base64 url-safe + zlib + XML `<PathOfBuilding2>`), décodé dans le navigateur.
- Pas d'import de personnage : GGG n'accepte plus de nouvelles applications OAuth pour l'instant (pathofexile.com/developer).
