# Mon portfolio vidéo

## Les fichiers
    index.html     textes du haut de page, favicon, aperçu de partage
    style.css      apparence
    script.js      fonctionnement
    projets.js     la liste des films (le seul à modifier d'habitude)
    miniatures/    tes images
    videos/        tes fichiers .mp4
    favicon.svg, apple-touch-icon.png, og.png

## Un projet
```js
  {
    titre: "Mon film",
    date: "2026-11-28",
    description: "Une ou deux phrases.",
    categorie: "sortie",
    miniature: "miniatures/mon-film.jpg",
    une: false,
    favori: false,
    vertical: false,
    youtube: "p1UAbTN4-K0"
  },
```

| Champ | À quoi il sert |
|---|---|
| `titre`, `date` | Obligatoires. Date au format `AAAA-MM-JJ`. |
| `description`, `categorie` | Facultatifs. La catégorie s'affiche à côté de la date. |
| `miniature` | Image 16:9. Vide : miniature YouTube ou première image de la vidéo. |
| `youtube` | Identifiant ou lien complet. |
| `video` | À la place de `youtube` : `"videos/mon-film.mp4"` (MP4 H.264 et AAC, 100 Mo maximum). |
| `une` | `true` : mis à la une (et toujours visible dans le catalogue). Sinon, c'est le plus récent. |
| `favori` | `true` : étiquette « coup de cœur » dans le catalogue. |
| `nul` | `true` : étiquette « nul ». |
| `first` | `true` : étiquette « ma première vidéo ». |
| `vertical` | `true` pour un Short ou une vidéo verticale (automatique avec un lien `/shorts/`). |
| `demo` | Couleurs de l'animation factice. Inutile avec une vraie vidéo. |

Les blocs sont séparés par une virgule. Le tri par date est automatique.

## Mettre à jour le site
Sur GitHub : **Add file > Upload files**, dépose les fichiers dans les mêmes dossiers, puis **Commit changes**.
Attends une à deux minutes et recharge la page.

## Première mise en ligne
**Settings > Pages > Deploy from a branch**, branche `main`, dossier `/ (root)`.
Dans `index.html`, remplace `TON-PSEUDO` et `NOM-DU-DEPOT`.

## En cas de problème
- Aucun film affiché : virgule ou guillemet manquant dans `projets.js`.
- Un champ sans effet : vérifie son orthographe (`description`, pas `desciption`).
- Image absente : nom exact, majuscules et extension comprises. Évite les espaces.
- YouTube ne se lance pas en local : teste sur le site en ligne.
- Les toiles d'araignée apparaissent toutes seules après 6 mois et sont complètes à 3 ans.
