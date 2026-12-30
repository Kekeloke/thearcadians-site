/* Rôle : garde de la manette pour un navigateur trop ancien (lot 2.12.1, COMPAT-TELEPHONES F6).
   Contrat : lu par c.html juste après <main id="pad">, avant tous les autres scripts. S'il manque une brique dont la
   manette ne peut se passer, il écrit dans #pad un message dans la langue du joueur et pose window.ArcadianTooOld ; mount()
   de controller.js sort alors sans rien construire. Un navigateur qui ne sait même pas lire controller.js (avant
   ES2018) garde ce message : l'appel en ligne de c.html y échoue sans dommage.
   Invariants : ES5 strict seulement (ni let, ni flèche, ni gabarit), aucun script en ligne (CSP de c.html, script-src
   'self' et une seule empreinte), aucun réseau.
   NOTE 2026-12 (2.12.1) : seuils relevés par l'audit (matrice de compatibilité) : sans globalThis (Chrome avant 71),
   la page restait noire ; sans replaceChildren (avant Chrome 86, iOS 14), les écrans d'avant-partie cassaient après
   l'entrée en salle ; sans inset ni gap en flex (avant Chrome 87, iOS 14.1), la manette se repliait sur son contenu ;
   sans Pointer Events (avant iOS 13), les commandes de jeu restaient mortes. On refuse dès le seuil « manette
   entière », plus sûr qu'une manette à moitié cassée. */
(function () {
  'use strict'

  function missing() {
    var css = window.CSS && typeof window.CSS.supports === 'function' ? window.CSS : null
    if (typeof globalThis === 'undefined') return 'globalThis'
    if (typeof Element === 'undefined' || typeof Element.prototype.replaceChildren !== 'function') return 'replaceChildren'
    if (typeof window.PointerEvent !== 'function') return 'PointerEvent'
    // inset est arrivé après le gap des conteneurs flex partout (Chrome 87 contre 84, Firefox 66 contre 63, Safari
    // 14.1 les deux) : il le garantit, sans mesure de mise en page. Sans CSS.supports (plus ancien que tout le reste,
    // déjà refusé plus haut), on ne conclut rien.
    if (css && !css.supports('inset', '0')) return 'inset'
    return ''
  }

  /* 2.16.0 (D-614) : ces deux phrases portent leurs traductions. Le moteur des langues peut ne pas se lire sur un navigateur
     aussi ancien, et ses dictionnaires arrivent après ce message. Mêmes mots que sdk/langues/<code>/petits-manette.json ;
     l'appareil d'une langue inconnue lit l'anglais, comme partout (devine, langue.js). */
  var SAID = {
    fr: ['Ton navigateur est trop ancien pour servir de manette.', 'Mets à jour Chrome ou Safari, puis rescanne le QR code.'],
    en: ['Your browser is too old to work as a controller.', 'Update Chrome or Safari, then scan the QR code again.'],
    es: ['Tu navegador es demasiado antiguo para servir de mando.', 'Actualiza Chrome o Safari y vuelve a escanear el código QR.'],
    de: ['Dein Browser ist zu alt für den Controller.', 'Aktualisiere Chrome oder Safari und scann den QR-Code noch mal.'],
    pt: ['Seu navegador é antigo demais para servir de controle.', 'Atualize o Chrome ou o Safari e leia o QR code de novo.'],
    it: ['Il tuo browser è troppo vecchio per fare da controller.', 'Aggiorna Chrome o Safari, poi inquadra di nuovo il codice QR.']
  }
  function tongue() {
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'fr']
    try {
      var kept = JSON.parse(window.localStorage.getItem('arcadian.langue') || 'null')
      if (kept && SAID.hasOwnProperty(kept.code)) return kept.code
    } catch (err) { /* stockage refusé ou illisible : la langue du navigateur */ }
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i]).slice(0, 2).toLowerCase()
      if (SAID.hasOwnProperty(code)) return code
    }
    return 'en'
  }

  var lack = ''
  try { lack = missing() } catch (err) { lack = 'erreur' }
  if (!lack) return
  window.ArcadianTooOld = lack
  var pad = document.getElementById('pad')
  if (!pad) return
  while (pad.firstChild) pad.removeChild(pad.firstChild)
  var box = document.createElement('div')
  box.className = 'pad-old'
  box.setAttribute('role', 'alert')
  var code = tongue()
  // Déjà dans sa langue : ni le moteur d'ici ni le navigateur n'ont à la retoucher.
  if (code !== 'fr') { box.lang = code; box.setAttribute('translate', 'no') }
  // Styles posés par le script (permis par la CSP) : la feuille de la manette peut ne pas tenir sur ce navigateur.
  box.style.padding = '32px 24px'
  box.style.maxWidth = '420px'
  box.style.margin = '0 auto'
  box.style.font = '600 18px/1.5 system-ui, sans-serif'
  box.style.color = '#ffffff'
  box.style.textAlign = 'center'
  var title = document.createElement('p')
  title.style.fontWeight = '800'
  title.style.fontSize = '22px'
  title.appendChild(document.createTextNode(SAID[code][0]))
  var how = document.createElement('p')
  how.appendChild(document.createTextNode(SAID[code][1]))
  box.appendChild(title)
  box.appendChild(how)
  pad.appendChild(box)
})()
