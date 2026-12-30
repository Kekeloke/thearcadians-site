/*
 * Menu de langue d'Arcadian (D-614, SPEC §86, PROTOCOL §142) : un globe et deux lettres, qui déroulent les six langues.
 * Contrat : globalThis.ArcadianLangueBouton =
 *   { creer({ doc, forme, place, classe, surChoix }) → élément à poser, ou null sans langue.js,
 *     liste({ doc, forme, surChoix }) → les six langues à plat, sans bouton à dérouler, ou null }.
 *   forme : 'site' (défaut), 'ecran' ou 'manette' : l'habillage, écrit dans bouton.css.
 *   place : 'coin' (défaut, globe et code) ou 'menu' (une ligne « Langue » et le nom de la langue, qui se déroule sur place).
 *   classe : classes de l'hôte à mettre sur le bouton, pour qu'il ressemble à ses voisins (host-tool, btn…).
 *   surChoix(code) : après un choix fait ici.
 *   L'élément porte .langue = { ouvert(), fermer(), touche(e) } : touche(e) rend vrai s'il a pris la touche. L'écran du groupe
 *   en a besoin, ses touches sont lues avant toute la page.
 * Invariants : les noms des langues et leur code sont sous translate="no", chacun écrit dans sa langue ; le choix passe par
 *   ArcadianLangues.choisir(code, { par: 'bouton' }), seul à charger les phrases et à garder le choix ; la liste n'est dans la
 *   page que déroulée, si bien qu'aucun parcours de touches ne tombe sur un bouton caché.
 * Testé par : scripts/test-langue-bouton.js.
 */
;(function (root) {
  'use strict'

  var SVG = 'http://www.w3.org/2000/svg'
  var DESSINS = {
    globe: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M3 12h18', 'M12 3c2.6 2.5 3.9 5.5 3.9 9s-1.3 6.5-3.9 9c-2.6-2.5-3.9-5.5-3.9-9s1.3-6.5 3.9-9z'],
    fleche: ['M6 9l6 6 6-6'],
    coche: ['M5 12.5l4.5 4.5L19 7.5'],
  }
  var numero = 0

  function moteur() { return root.ArcadianLangue }
  // La langue choisie peut attendre ses phrases : charge.js la connaît avant le moteur.
  function code() { return (root.ArcadianLangues && root.ArcadianLangues.code ? root.ArcadianLangues : moteur()).code() }
  function langueDe(c) { return moteur().LANGUES.filter(function (l) { return l.code === c })[0] || moteur().LANGUES[0] }

  function noeud(doc, balise, classe, attributs) {
    var n = doc.createElement(balise)
    if (classe) n.className = classe
    for (var k in attributs || {}) n.setAttribute(k, attributs[k])
    return n
  }
  function dessin(doc, nom) {
    var svg = doc.createElementNS(SVG, 'svg')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('focusable', 'false')
    svg.setAttribute('class', 'langue__' + nom)
    DESSINS[nom].forEach(function (d) {
      var trait = doc.createElementNS(SVG, 'path')
      trait.setAttribute('d', d)
      svg.appendChild(trait)
    })
    return svg
  }

  // Un seul abonnement au moteur pour tous les menus : l'en-tête et le Menu se refont souvent, une écoute chacun s'empilerait.
  var suivis = []
  function suit(el, relit) {
    suivis = suivis.filter(function (s) { return s.deref() })
    var tenu = { el: el, relit: relit }
    el.langueSuivi = tenu
    suivis.push(typeof root.WeakRef === 'function' ? new root.WeakRef(tenu) : { deref: function () { return tenu } })
  }
  function relisTout() { suivis.forEach(function (s) { var t = s.deref(); if (t) t.relit() }) }
  if (moteur()) moteur().surChange(relisTout)

  function choisit(c, surChoix) {
    var fait
    try {
      fait = root.ArcadianLangues ? root.ArcadianLangues.choisir(c, { par: 'bouton' }) : moteur().choisir(c, { par: 'bouton' })
    } catch (e) { fait = Promise.reject(e) }
    // Phrases injoignables : le menu redit la langue qu'on lit vraiment.
    Promise.resolve(fait).then(relisTout, relisTout)
    if (surChoix) surChoix(c)
  }

  // Les six langues, chacune par son propre nom. role : 'menuitemradio' dans un menu déroulé, 'radio' à plat.
  function six(doc, role, surClic) {
    return moteur().LANGUES.map(function (l) {
      var b = noeud(doc, 'button', 'langue__choix', { type: 'button', role: role, lang: l.code, translate: 'no', 'data-langue': l.code })
      var nom = noeud(doc, 'span', 'langue__nom')
      nom.textContent = l.nom
      b.append(dessin(doc, 'coche'), nom)
      b.addEventListener('click', function () { surClic(l.code) })
      return b
    })
  }
  function coche(boutons, c) {
    boutons.forEach(function (b) {
      var oui = b.dataset.langue === c
      b.setAttribute('aria-checked', String(oui))
      b.tabIndex = oui ? 0 : -1
    })
  }
  // Rangées de la liste, lues à l'écran : deux colonnes au téléphone et sur l'écran du groupe, une dans l'en-tête du site.
  function colonnes(boutons) {
    var haut = boutons[0].offsetTop, n = 0
    while (n < boutons.length && boutons[n].offsetTop === haut) n++
    return n === boutons.length ? 1 : n
  }
  function deplace(boutons, e) {
    var ici = boutons.indexOf(boutons[0].ownerDocument.activeElement), pas = colonnes(boutons)
    var va = { ArrowDown: pas, ArrowUp: -pas, ArrowRight: 1, ArrowLeft: -1 }[e.key]
    var vers = e.key === 'Home' ? 0 : e.key === 'End' ? boutons.length - 1 : va ? (Math.max(0, ici) + va + boutons.length) % boutons.length : -1
    if (vers < 0) return false
    boutons[vers].focus({ preventScroll: true })
    return true
  }
  function prend(e) { e.preventDefault(); e.stopPropagation(); return true }

  function liste(opts) {
    if (!moteur()) return null
    var o = opts || {}, doc = o.doc || root.document
    var boite = noeud(doc, 'div', 'langue langue--' + (o.forme || 'site') + ' langue--plat langue__liste', { role: 'radiogroup', 'aria-label': 'Langue' })
    var boutons = six(doc, 'radio', function (c) { coche(boutons, c); choisit(c, o.surChoix) })
    boite.append.apply(boite, boutons)
    boite.addEventListener('keydown', function (e) { if (!e.ctrlKey && !e.altKey && !e.metaKey && deplace(boutons, e)) prend(e) })
    var relit = function () { coche(boutons, code()) }
    relit()
    suit(boite, relit)
    return boite
  }

  function creer(opts) {
    if (!moteur()) return null
    var o = opts || {}, doc = o.doc || root.document, win = doc.defaultView || root
    var menu = o.place === 'menu', id = 'langue-' + (++numero)
    var boite = noeud(doc, 'div', 'langue langue--' + (o.forme || 'site') + ' langue--' + (menu ? 'menu' : 'coin'))
    var bouton = noeud(doc, 'button', 'langue__bouton' + (o.classe ? ' ' + o.classe : ''), { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'data-act': 'langue' })
    var dit = noeud(doc, 'span', menu ? 'langue__nom' : 'langue__code', { translate: 'no' })
    if (menu) {
      var mot = noeud(doc, 'span', 'langue__mot')
      mot.textContent = 'Langue'
      bouton.append(dessin(doc, 'globe'), mot, dit, dessin(doc, 'fleche'))
    } else {
      bouton.title = 'Langue'
      bouton.append(dessin(doc, 'globe'), dit, dessin(doc, 'fleche'))
    }
    boite.append(bouton)
    var panneau = null, boutons = []

    function montre(c) {
      var l = langueDe(c)
      dit.textContent = menu ? l.nom : l.code.toUpperCase()
      bouton.setAttribute('aria-label', 'Langue : ' + l.nom)
      if (panneau) coche(boutons, c)
    }
    function ouvert() { return Boolean(panneau) }
    function ouvre() {
      if (panneau) return
      panneau = noeud(doc, 'div', 'langue__liste', { role: 'menu', id: id, 'aria-label': 'Langue' })
      boutons = six(doc, 'menuitemradio', function (c) { montre(c); ferme(true); choisit(c, o.surChoix) })
      panneau.append.apply(panneau, boutons)
      boite.append(panneau)
      boite.dataset.ouvert = 'oui'
      bouton.setAttribute('aria-expanded', 'true')
      bouton.setAttribute('aria-controls', id)
      coche(boutons, code())
      if (!menu) cale()
      doc.addEventListener('pointerdown', ailleurs, true)
      doc.addEventListener('focusin', ailleurs, true)
      ;(boutons.filter(function (b) { return b.getAttribute('aria-checked') === 'true' })[0] || boutons[0]).focus({ preventScroll: true })
    }
    function ferme(rends) {
      if (!panneau) return
      doc.removeEventListener('pointerdown', ailleurs, true)
      doc.removeEventListener('focusin', ailleurs, true)
      panneau.remove()
      panneau = null
      delete boite.dataset.ouvert
      bouton.setAttribute('aria-expanded', 'false')
      bouton.removeAttribute('aria-controls')
      if (rends) bouton.focus({ preventScroll: true })
    }
    // Safari ne donne pas la main au bouton touché mais à la fenêtre qui le contient : la liste s'y fermait avant le choix.
    function ailleurs(e) {
      if (boite.contains(e.target) || (e.type === 'focusin' && e.target.contains && e.target.contains(boite))) return
      ferme(false)
    }
    // Déroulée à droite du bouton, la liste sortirait de l'écran quand le bouton n'est pas au bord : on la ramène dedans.
    // L'écran du groupe est mis à l'échelle : ce qu'on mesure est en pixels vus, ce qu'on écrit en pixels de sa toile.
    function cale() {
      var r = panneau.getBoundingClientRect(), large = win.innerWidth || 0
      if (!r.width || !large) return
      var decale = r.left < 8 ? 8 - r.left : r.right > large - 8 ? large - 8 - r.right : 0
      if (decale) panneau.style.setProperty('--langue-x', decale / (r.width / panneau.offsetWidth || 1) + 'px')
    }
    function touche(e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return false
      if (!panneau) return false
      if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'BrowserBack') { ferme(true); return prend(e) }
      if (e.key === 'Tab') { ferme(true); return false }
      // Prises ici et non laissées au navigateur : à l'écran du groupe, Entrée ferait aussi passer à l'étape suivante.
      if (e.key === 'Enter' || e.key === ' ') {
        var ici = boutons[boutons.indexOf(doc.activeElement)]
        if (!ici) return false
        if (!e.repeat) ici.click()
        return prend(e)
      }
      return deplace(boutons, e) ? prend(e) : false
    }

    bouton.addEventListener('click', function () { if (panneau) ferme(true); else ouvre() })
    boite.addEventListener('keydown', function (e) {
      if (panneau) return void touche(e)
      if (e.key === 'ArrowDown' && !menu && !e.ctrlKey && !e.altKey && !e.metaKey) { ouvre(); prend(e) }
    })
    boite.langue = { ouvert: ouvert, fermer: ferme, touche: touche }
    var relit = function () { montre(code()) }
    relit()
    suit(boite, relit)
    return boite
  }

  root.ArcadianLangueBouton = Object.freeze({ creer: creer, liste: liste })
})(typeof globalThis !== 'undefined' ? globalThis : this)
