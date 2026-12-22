# Mettre à jour le portfolio

    index.html, style.css, script.js   le site (pas besoin d'y toucher)
    projets.js                         la liste des projets
    videos/                            tes fichiers .mp4
    miniatures/                        tes images .jpg

Nomme les fichiers sans espaces ni accents : `parking-23h12.mp4`.
Les majuscules comptent sur GitHub : `Film.MP4` et `film.mp4` sont différents.

## Remplacer une vidéo fictive
1. Copie la vidéo dans `videos/` (MP4, codec H.264, audio AAC).
2. (Facultatif) Copie une image 16:9 dans `miniatures/`, par exemple en 1280 x 720.
3. Dans `projets.js`, modifie le projet et supprime sa ligne `demo` :

```js
  {
    titre: "mon vrai film",
    date: "2026-05-18",
    description: "Une ou deux phrases.",
    categorie: "clip",
    miniature: "miniatures/mon-vrai-film.jpg",
    video: "videos/mon-vrai-film.mp4"
  },
```

## Ajouter un projet
Copie un bloc de `{` à `},`, colle-le juste après `const PROJETS = [` et change les valeurs.
Chaque bloc est séparé du suivant par une virgule. La place dans la liste n'a pas d'importance.

## Supprimer un projet
Efface son bloc entier, virgule comprise.

## Gros fichiers
GitHub refuse les fichiers de plus de 100 Mo (25 Mo par l'envoi sur le site web).
Mets la vidéo sur YouTube (en « non répertoriée » si tu veux) et remplace `video` par
`youtube: "abc123"`, la suite de l'adresse après `watch?v=`.
Ajoute de préférence ta propre miniature.

## Publier la modification
Sur GitHub : **Add file > Upload files**, en déposant les fichiers dans les mêmes dossiers, puis **Commit changes**.
Attends une à deux minutes et recharge la page.

## Si ça ne marche pas
- Page sans aucun projet : une virgule ou un guillemet manque dans `projets.js`.
- Image ou vidéo absente : vérifie le nom exact et le dossier.
- Guillemet dans un texte : utilise « » plutôt que ".

## Bon à savoir
- Une date mal écrite fait ignorer le projet : respecte `AAAA-MM-JJ`.
- Sans `video`, `youtube` ni `demo`, le lecteur affiche « Vidéo pas encore en ligne ».
- Les vidéos YouTube se testent sur le site publié, pas en ouvrant `index.html` depuis l'ordinateur.

## Choisir le film à la une
Ajoute `une: true,` au projet voulu et laisse `une: false,` sur les autres.
Si aucun n'est à `true`, c'est le plus récent. S'il y en a plusieurs, c'est le plus récent d'entre eux.
