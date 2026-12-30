'use strict'

// Rôle : la seule règle qui dit quel jeu est montré (D-592, PROTOCOL §136, demande du propriétaire du 2026-12-27 : cacher
//   les petits jeux sans les supprimer). Lue par le serveur, le site, l'écran du groupe, la manette et les générateurs.
// Contrat : ArcadianCatalogue.isShown(game, all) → booléen. `game` : { slug, render, official? } (fiche de GET /games, méta
//   du noyau ou entrée d'index.json, avec son slug) ; `all` : tout montrer, par défaut ARCADIAN.ALL_GAMES === true, que
//   seul le serveur local des suites pose (CATALOGUE=tout).
// Invariants : cacher n'efface rien (fichiers, or, grades, sauvegardes et records restent) ; aucun autre fichier ne
//   redéfinit cette règle.
// Testé par : scripts/test-catalogue.js.
;(function () {
  // Petits jeux à remontrer, par leur slug : la seule ligne à changer, puis `npm run pages` et `npm run og`.
  const ALSO = []

  // NOTE 2026-12 (D-592) : un jeu neuf se dessine en rendu plat (SPEC §6.1) et les petits jeux d'avant en pixel : le rendu
  //   suffit à les séparer, et un grand jeu paraît seul dès qu'il est posé. « Petits jeux repliés » : DEPRECATED 2026-12.
  function isShown(game, all = Boolean(globalThis.ARCADIAN && globalThis.ARCADIAN.ALL_GAMES === true)) {
    if (!game || typeof game.slug !== 'string' || !game.slug) return false
    if (all === true) return true
    // Un jeu créé au Studio (DEPRECATED 2026-12) n'est plus proposé non plus.
    return game.official !== false && (game.render === 'flat' || ALSO.includes(game.slug))
  }

  const api = Object.freeze({ isShown })
  globalThis.ArcadianCatalogue = api
  if (typeof module === 'object' && module.exports) module.exports = api
})()
