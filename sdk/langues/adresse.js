/*
 * Adresse d'une page du site qui existe en plusieurs langues (D-614, SPEC §86, PROTOCOL §142).
 * Rôle : l'adresse qu'on partage ou qu'on recharge est celle de la langue qu'on lit. Posé par scripts/lib/pages-langues.js
 *   avec les hreflang, donc jamais sur une page qui n'a que sa version française.
 * Contrat : la langue est l'affaire de charge.js (choix gardé, langue du navigateur, robots), le chemin celle d'ici, dernier
 *   script du <head>. Une page déjà traduite n'a plus ses phrases françaises : une autre langue y mène à son autre version, à
 *   défaut à la page française, que le moteur traduit. Une page française lue dans une autre langue laisse la place à sa version produite, déjà
 *   traduite en entier (longs textes et fiches ne sont pas dans les dictionnaires que la page télécharge, et la page légale
 *   traduite porte le lien vers le texte français, qui fait foi) ; si la personne a commencé d'écrire dans un champ, ou si l'appareil
 *   ne garde rien, la page reste, traduite sur place, et prend l'adresse et le canonical de sa langue ; un lien interne touché mène à la même langue quand la page y existe
 *   (/assets/langues/pages.json, scripts/make-pages.js) ; a[data-langue-lien] choisit la langue qu'il annonce.
 * Invariants : requête et ancre gardées ; aucun changement de page sans choix gardé (l'autre page le redemanderait, sans fin) ; rien ne bouge pour un robot, que charge.js laisse dans la langue de la page, ni
 *   sur une page sans hreflang.
 * Testé par : scripts/test-pages-langues.js.
 */
(function (root) {
  'use strict'
  var doc = root.document
  var L = root.ArcadianLangue
  var PAGES = '/assets/langues/pages.json'
  // <html lang> suit la langue affichée (langue.js) ; celle où la page est écrite est notée à part.
  var ici = doc.documentElement.getAttribute('data-langue-page') || 'fr'
  var versions = {}
  Array.prototype.forEach.call(doc.querySelectorAll('link[rel="alternate"][hreflang]'), function (l) {
    var code = l.getAttribute('hreflang')
    // Le chemin seul : en local ou au staging, l'hôte de la page n'est pas celui de la production.
    if (code !== 'x-default') try { versions[code] = new URL(l.getAttribute('href')).pathname } catch (e) { /* lien illisible : pas de version */ }
  })
  if (!L || !versions[ici]) return
  var suivie = false

  function fin() { return root.location.search + root.location.hash }
  function garde(code) {
    try { return JSON.parse(root.localStorage.getItem(L.CLE)).code === code } catch (e) { return false }
  }
  function saisie() {
    return Array.prototype.some.call(doc.querySelectorAll('textarea, input'), function (c) {
      return c.type === 'checkbox' || c.type === 'radio' ? c.checked !== c.defaultChecked : c.type !== 'hidden' && c.value !== c.defaultValue
    })
  }
  function suis(code) {
    var chemin = versions[code] || versions.fr
    if (code === ici && !suivie || root.location.pathname === chemin) return
    if (ici !== 'fr') { root.location.replace(chemin + fin()); return }
    if (chemin !== versions.fr && garde(code) && !saisie()) { root.location.replace(chemin + fin()); return }
    try { root.history.replaceState(root.history.state, '', chemin + fin()) } catch (e) { return }
    suivie = true
    // Le menu « Partager » d'un téléphone lit le canonical avant l'adresse.
    var canon = doc.querySelector('link[rel="canonical"]'), og = doc.querySelector('meta[property="og:url"]')
    if (!canon) return
    var plein = new URL(canon.getAttribute('href')).origin + chemin
    canon.setAttribute('href', plein)
    if (og) og.setAttribute('content', plein)
  }

  var pages = null
  function demandePages() {
    if (pages || !root.fetch) return
    pages = {}
    root.fetch(PAGES, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {} }).then(function (p) { pages = p || {} }, function () { pages = null })
  }
  function mene(e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null
    if (!a) return
    var force = a.getAttribute('data-langue-lien')
    if (force) {
      if (e.type === 'click' && root.ArcadianLangues) { e.preventDefault(); root.ArcadianLangues.choisir(force, { par: 'bouton' }) }
      return
    }
    var code = L.code(), m = /^(\/[^/?#][^?#]*|\/)([?#].*)?$/.exec(a.getAttribute('href') || '')
    if (!m || code === 'fr' || !pages || !Array.isArray(pages[code])) return
    var page = m[1].replace(/\/index\.html$/, '/')
    if (pages[code].indexOf(page) >= 0) a.setAttribute('href', '/' + code + page + (m[2] || ''))
  }

  function change(code) {
    if (code !== 'fr') demandePages()
    suis(code)
  }
  L.surChange(change)
  // Page traduite, autre langue gardée : charge.js la connaît sans la dire au moteur, qui n'a rien à traduire ici.
  change(ici !== 'fr' && root.ArcadianLangues ? root.ArcadianLangues.code() : L.code())
  // En phase de capture : l'adresse est juste avant que le navigateur l'ouvre, dans un nouvel onglet comme dans un menu.
  ;['pointerdown', 'click', 'auxclick', 'contextmenu'].forEach(function (type) { doc.addEventListener(type, mene, true) })
})(typeof globalThis !== 'undefined' ? globalThis : this)
