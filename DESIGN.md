# Design system Agence Lily

Depuis décembre 2026, le site suit les codes de la landing `/reserver/`. Les valeurs vivent dans `src/assets/style.css`, bloc « DA LANDING » en fin de fichier, prioritaire sur les couches précédentes. Ne jamais écrire une couleur, une taille ou un espacement en dur dans un gabarit.

## Règles en vigueur (priment sur les sections plus bas)
- **Palette** : ivoire `#f8f6f2`, sable `#f0ebe4`, blanc, encre `#2a2420`, taupe `#7a6558` (survol `#5e4d43`), filets `#e2d9cf`. Teintes d'appui, réservées aux cartes d'avis : pêche `#f3e6dc`, rose `#efdcd0`, sauge `#dce2d2`.
- **Titres** : Instrument Serif en bas de casse, jamais en capitales, alignés à gauche avec un surtitre taupe. Seuls le hero et l'appel final sont centrés.
- **Texte** : Manrope, 16 px. Boutons et questions de FAQ en 600.
- **Boutons** : pilules de 48 px. Taupe plein sur fond clair, blanc (`.btn.blanc`) sur photo et sur brun, blanc à filet pour le secondaire.
- **Rayons** : 2 px pour les cartes, 6 px pour les photos et vidéos, 12 px pour la barre de navigation, 999 px pour boutons et étiquettes.
- **En-tête** : barre flottante en verre, sous le bandeau promo.
- **Hero** : photo plein écran, voile brun, titre centré, phrase, prix, action.
- **Nos offres** (`partials/offre.njk`) : seul composant de prix du site. Carte brune (livré et installé), carte blanche (options), bande sable (click & collect).
- **Avis** : cartes colorées, citation en serif. Uniquement de vrais avis Google.
- **Appel final** (`partials/cta.njk`) : photo floutée, « Vérifier que ma date est disponible ».

## Prix et promo
- Prix, options et conditions : `src/_data/services.json`, entrée `livre-dor-audio-video`.
- Promo : `src/_data/site.json` > `promos` (date de fin, taux, texte). Tout élément `data-p="500"` affiche seul le prix barré, puis revient au prix plein après la dernière date.
- La landing garde ses propres dates dans `_includes/reserver/body.html` (constante `OFF`) : modifier les deux ensemble.

---

# Historique : direction « Rosella » (avant décembre 2026)

## 1. Principes
1. **La photo porte l'émotion** : grandes images de vrais moments, l'interface reste neutre et chaude.
2. **Une seule couleur d'accent, le taupe**, pour l'action principale, les surtitres et le footer. Jamais de noir pur, jamais d'autre couleur.
3. **Grand serif en bas de casse pour les titres**, en capitales uniquement pour le H1 du hero.
4. **Angles quasi droits** (2 px) partout, boutons compris. Filets de 1 px plutôt que des ombres.
5. **Une idée par section, une phrase par idée.** Les prix restent visibles.

## 2. Couleurs

| Token | Valeur | Usage |
|---|---|---|
| `--bg` | `#f8f6f2` | Ivoire : fond principal |
| `--surface` | `#f0ebe4` | Sable : sections alternées, encarts |
| `--white` | `#ffffff` | Cartes, texte sur photo |
| `--line` | `#e2d9cf` | Filets, bordures |
| `--ink` | `#2a2420` | Brun très foncé : texte, boutons contour |
| `--muted` | `#6f655e` | Texte secondaire, seconde moitié des paragraphes deux tons (contraste 5,3 sur ivoire, 4,8 sur sable) |
| `--accent` | `#7a6558` | Taupe : bouton principal, surtitres, puces |
| `--accent-dark` | `#5f4d42` | Survol du bouton principal |
| `--faint` | `#8f837a` | Mots pas encore lus de l'effet de lecture, jamais pour un texte final |

## 3. Typographie
Deux familles, auto-hébergées dans `src/assets/fonts/` :
- **Instrument Serif** (titres) : grand serif éditorial en bas de casse ; en capitales pour le seul H1 du hero.
- **Manrope** (texte, étiquettes, boutons) : sans-serif humaniste, discret.

**Échelle : 8 tailles, et aucune autre.** Chaque `font-size` du CSS utilise un de ces tokens.

| Token | Valeur | Usage |
|---|---|---|
| `--fs-label` | 11 px | Surtitres taupe (capitales, interlettrage 0.22em), tags, fil d'Ariane |
| `--fs-small` | 13 px | Boutons (bas de casse), notes, légendes, liens, texte des cartes |
| `--fs-body` | 16 px | Texte courant, h3 en capitales |
| `--fs-lead` | 18 à 21 px | Paragraphe d'intro centré en deux tons |
| `--fs-h3` | 22 à 32 px | Titres de cartes et d'étapes, H3 des articles, légendes des occasions (Instrument Serif) |
| `--fs-h2` | 32 à 52 px | H2, titre des articles, intro de l'accueil (Instrument Serif) |
| `--fs-h1` | 46 à 96 px | H1 (Instrument Serif) |
| `--fs-display` | 48 à 88 px | Phrase manifeste, prix des formules (Instrument Serif) |

**Règles de composition**
- Titres en `text-wrap: balance` : jamais un mot seul sur la dernière ligne.
- Apostrophe typographique (’) partout dans le texte visible : elle est appliquée automatiquement au build (transform `apostrophes`).
- Italique serif gris : une seule phrase d'accent par section au maximum.

**Règle des mots :** une idée par section, une phrase par idée. L'accueil reste sous 150 mots ; le texte détaillé (étapes, FAQ, logistique) vit sur les pages produit et location.

**Un seul verbe d'action sur tout le site :** « Réserver ma date ». Sous les formules, « Choisir cette formule ». Au maximum 3 fois par écran de page.

## 4. Espacements
Échelle de 4 px : `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 24 · `--s6` 32 · `--s7` 48 · `--s8` 72 · `--s9` 112.

- Entre deux sections : `--s8` (72 px) sur mobile, `--s9` (112 px) sur ordinateur.
- Titre de section vers contenu : `--s6`.
- Padding des cartes : `--s5`.
- Largeur de contenu : 1200 px, texte long limité à 720 px.

## 5. Formes et interactions
- Cibles tactiles : 44 px minimum pour tout lien isolé (liens du footer, fil d'Ariane, liens « Comment ça marche », questions de FAQ).
- La barre de contact mobile (bouton WhatsApp « Discuter » + « Réserver ma date ») est masquée sur les pages Devis et Merci, et tant que le champ date du hero est visible. Sur le Simulateur, elle est remplacée par une barre « total estimé + Réserver ma date ».
- Pas de style en ligne dans les gabarits : utiliser les utilitaires `.u-*` (marges et alignements sur tokens).
- Chaque page a un bouton d'action dans le premier écran mobile.
- Photos, cartes, encarts, tuiles, boutons, badges : **rayon 2 px** (`--radius`). Aucune pilule.
- Focus clavier : contour taupe de 2 px (`:focus-visible`), blanc sur photo et sur le footer.
- Images locales : largeur et hauteur ajoutées automatiquement au build (transform `images-dimensions`).
- Contraste : tout texte atteint 4,5 (WCAG AA). Ne jamais éclaircir `--muted`.
- Bordures : 1 px `--line`, uniquement quand un fond ne suffit pas.

## 6. Composants

**En-tête** : fond ivoire, filet bas. Liens à gauche (Le livre d'or, Mariage, Tarifs, Avis), pensés pour la conversion : Location et les autres occasions vivent dans le footer et les liens internes, logo LILY centré (`assets/logo-lily.svg`, 26 px de haut, 22 px sur mobile ; version blanche `logo-lily-blanc.svg` dans le footer), bouton taupe « Réserver ma date » à droite. Mobile : logo à gauche, menu à droite.

**Hero encadré** (`partials/hero-full.njk`) : photo en retrait de 20 px dans la page, voile brun uniforme à 45 % sur toute la photo (contraste du texte blanc). Toutes les pages principales en ont un, avec une photo libre de droits si besoin (Unsplash, Pexels, Pixabay), hébergée dans `assets/photos/`. H1 en capitales serif en haut à gauche. En bas à gauche : bouton contour blanc (et prix si utile). En bas à droite : légende courte (`heroIntro`).

**Intro centrée** (`.intro-center`) : pictogramme, une phrase courte en serif (`.reveal`, `--fs-h2`) dont les mots passent de `--faint` à `--ink` au défilement (suivi de lecture, désactivé si l'utilisateur réduit les animations), bouton contour « Découvrir le service ».

**Titre de section** (`.section-title`) : surtitre taupe en capitales espacées, H2 serif centré, phrase courte grise optionnelle.

**Trio numéroté** (`.trio`) : « L'expérience » en trois temps, numéros 01 02 03 en serif taupe (`.trio-num`), titres en `--fs-h3`.

**Offres en zigzag** (`partials/formules-zigzag.njk`) : photo et texte alternés gauche/droite. Texte : badge éventuel, nom en serif, description grise, puces rondes taupe, « Prix » puis montant en serif, bouton contour.

**Bandeau témoignage** (`.testimonial`) : photo pleine largeur, surtitre et titre en haut à gauche, carte translucide en bas à droite. Un vrai avis uniquement ; à défaut, la promesse de marque.

**Grille des occasions** (`.masonry`) : cartes de même format (4 colonnes, 2 sur mobile), dégradé sombre en bas, nom de l'occasion en serif et « Découvrir → » souligné pour signaler le clic.

**FAQ** (`.faq-center`) : colonne centrée étroite, filets fins, chevrons, bouton contour centré dessous.

**Footer** (`.footer-xl`) : fond brun très foncé (`--ink`). À gauche, phrase de marque en serif, téléphone, e-mail, zone et icônes rondes ; à droite, trois colonnes de liens (Livre d'or, Occasions, Agence) sous des surtitres. Filet fin, ligne légale, puis logo LILY géant à 14 % d'opacité, coupé en bas.

**Boutons**
- `.btn` : contour 1 px brun, fond transparent, bas de casse. Action secondaire et standard.
- `.btn.primary` : taupe plein, texte blanc. Action principale (en-tête, barre mobile).
- Sur photo ou fond taupe : contour blanc (automatique dans le hero, le bandeau, le footer).
- Un seul libellé d'action principale sur tout le site : « Réserver ma date ».

**En-tête de page sans photo** (`.page-head`) : surtitre, H1 et phrase grise centrés, boutons dessous (Tarifs, Devis, Simulateur).

**Fil d'Ariane** : posé en haut de la photo du hero. **Visuel manquant** : fond neutre seul, sans étiquette. **Carrousel mobile** (`.m-rail`) pour les grilles qui rallongent la page.

**Article de blog** (`layouts/article.njk`) : bannière photo (champ `banniere`, sinon `image`) avec fil d'Ariane, « Guide · X min de lecture », H1 en bas de casse et résumé. Puis colonne de 712 px : auteur (avatar, nom, rôle) + date + temps de lecture, encadré « En bref » (`enBref`), boutons « Résumer cet article avec » (ChatGPT, Perplexity, Claude, Grok), quiz interactif (`quiz`, données dans `_data/quizData.json`), H2 avec emoji, paragraphes « phrase d'attaque en gras, suite en gris », figures à bords arrondis, tableaux en carte, encart CTA (`partials/blog-cta.njk`), avis client (`partials/blog-avis.njk`), liste ✅ (`ul.post-check`), alerte (`div.post-callout`), FAQ (`faq`) balisée FAQPage, encadrés Sources / Ressources utiles (`sources`, `ressources`), articles similaires, grand bandeau final avec champ date, carte flottante (ordinateur), sommaire latéral au survol et barre de lecture.

## 7. Images
- Lumière naturelle, tons chauds et neutres, jamais saturés.
- Scènes réelles plutôt que posées : invités, mains, détails de table.
- Formats : hero 16:9 (recadré en 4:3 sur mobile), cartes 3:2, galerie libre.
- Pas de texte incrusté dans les photos.
- Photos provisoires générées (sauf le baby shower, encore sur Unsplash) : à remplacer par les vraies prestations.

## 8. À ne pas faire
- Pas d'arrondi au-delà de 2 px.
- Pas d'ombre portée.
- Aucune autre couleur que la palette ivoire, sable, brun et taupe.
- Pas de titre en capitales, sauf le H1 du hero et les h3 étiquettes.
- Pas de tiret long (—) dans les textes.

## 9. Exceptions assumées
- **Vert WhatsApp `#25D366`** pour le logo officiel (barre mobile et bulle ordinateur) : c'est le seul logo reconnu d'un coup d'œil. Aucun autre usage de ce vert.
- **Effet verre** (fond translucide flouté, filet `--line`, sans ombre) sur la barre mobile et la bulle WhatsApp.
