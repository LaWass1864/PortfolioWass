# L’archipel de Wassila

Portfolio de Wassila Amoura, formatrice, UX/UI designer et développeuse web. On y visite les projets d’île en île, dans un décor 3D en Three.js. Le site est en HTML, CSS et JavaScript, sans build ni installation.

## Lancer le site

Double-cliquez sur `index.html`, ou ouvrez le dossier dans VS Code et lancez Live Server.

## Quel fichier modifier

| Pour changer | Fichier |
| --- | --- |
| Les textes, les liens et le menu, y compris la page « Qui suis-je ? » (`#qui-suis-je`) | `index.html` |
| Les couleurs, les tailles et la mise en page | `css/style.css` |
| Les îles, l’avion, la mer et la caméra | `js/archipel.js` |
| L’intro animée (avion et « Wassila ») | `js/intro.js` et `css/intro.css` |
| L’ambiance sonore et son volume (coupée par défaut, bouton en haut à droite) | `js/son.js` |
| La démo de matching de la page Hitting | `js/etude-hitting.js` |
| Les contenus et l’exercice de la page Formations | `js/formations.js` |
| Les parties interactives des pages Amoki, Design et Web | `js/amoki-design-web.js` |
| La capture du téléphone sur l’île Hitting (image intégrée en base64) | `js/image-telephone.js` |
| Les images des pages, dont le portrait (`portrait.webp`) | `img/` |
| Les polices | `fonts/` |

`hitting.html` et `amoki.html` redirigent les anciennes adresses vers `index.html#etude-hitting` et `index.html#etude-amoki`.

`js/three.min.js` est la bibliothèque Three.js (version 160), à ne pas modifier.

## Licences

- Three.js : MIT
- Chango et Instrument Sans : SIL Open Font License 1.1, textes complets dans `fonts/`
