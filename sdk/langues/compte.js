/*
 * Langue du compte (D-614, SPEC §86, PROTOCOL §142) : la langue choisie suit la personne d'un appareil à l'autre.
 * Contrat : pose ArcadianLangues.compte(reponse, token?) à la suite de charge.js. Toute page qui reçoit une réponse du
 *   serveur sur un compte la donne telle quelle, avec le jeton de la demande quand la réponse n'en porte pas :
 *   connexion { token, player } ou { token, user, player: { token, player } }, GET /me { user }, GET /players/me { player },
 *   GET /players/me/skins { lang }. Rien à faire de plus ; une réponse sans `lang` (serveur d'avant, autre route) ne fait rien.
 *   ArcadianLangues.compte.google() → langue du bouton de Google ('fr', 'pt_BR'…).
 * Règles : le compte a une langue, l'appareil la prend ; il n'en a pas et la personne avait choisi elle-même ici, il reçoit
 *   ce choix ; un choix au bouton pendant qu'on est connecté s'écrit au compte. À la déconnexion, rien ne change ici.
 * Invariants : l'affichage n'attend jamais le serveur ; un choix que le serveur n'a pas encore reçu l'emporte sur ce qu'il
 *   dit (gardé sous CLE_DU, un jour) ; un invité n'est pas un compte ; le jeton ne part qu'en Authorization.
 * Testé par : scripts/test-langue-compte.js.
 */
(function (root) {
  'use strict'
  const L = root.ArcadianLangue
  const tous = root.ArcadianLangues
  if (!L || !tous) return

  const CLE_DU = 'arcadian.langue.due'
  const DU_MS = 24 * 3600000
  const APPEL_MS = 15000
  // Le temps qu'un serveur endormi réponde, ou qu'un téléphone retrouve son réseau.
  const ESSAI_MS = 5000
  const SORTES = [['arcadian.player', '/players/me/lang'], ['arcadian.session', '/me/lang']]

  function revendications(token) {
    try {
      const part = String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
      const c = JSON.parse(root.atob(part + '='.repeat((4 - (part.length % 4)) % 4)))
      return c && typeof c.sub === 'string' ? c : null
    } catch (e) { return null }
  }
  // { token, sub, route } d'un vrai compte ; null pour un invité, un jeton fini ou illisible.
  function porteur(token) {
    const c = revendications(token)
    if (!c || c.k === 'guest' || c.k === 'device' || (Number.isFinite(c.exp) && c.exp * 1000 <= Date.now())) return null
    return { token, sub: c.sub, route: c.typ === 'player' ? SORTES[0][1] : SORTES[1][1] }
  }
  // Stockage refusé (navigation privée stricte) : les comptes entendus sur cette page, faute de mieux.
  const entendus = new Map()
  // NOTE 2026-12 : les deux jetons reçoivent le choix. Un même navigateur peut tenir la session du site de l'un et le
  //   joueur de l'autre ; n'en servir qu'un ferait changer la langue d'une page à l'autre.
  function connectes() {
    const liste = new Map()
    try {
      for (const [cle] of SORTES) {
        const garde = JSON.parse(root.localStorage.getItem(cle) || 'null')
        const p = garde ? porteur(garde.token) : null
        if (p) liste.set(p.sub, p)
      }
      return liste
    } catch (e) { return new Map(entendus) }
  }

  // Choix pas encore reçu : { code, pour: [comptes], at }.
  let du = null
  function lisDu() {
    try { du = JSON.parse(root.localStorage.getItem(CLE_DU) || 'null') } catch (e) { /* celui de la page */ }
    if (!du || !L.connue(du.code) || !Array.isArray(du.pour) || !(Date.now() - du.at < DU_MS)) du = null
    return du
  }
  function gardeDu(neuf) {
    du = neuf && neuf.pour.length ? neuf : null
    try {
      if (du) root.localStorage.setItem(CLE_DU, JSON.stringify(du))
      else root.localStorage.removeItem(CLE_DU)
    } catch (e) { /* le choix vit le temps de la page */ }
  }

  function adresse(route) {
    const api = root.ArcadianAPI
    if (api && typeof api.url === 'function') return api.url(route)
    return String((root.ARCADIAN && root.ARCADIAN.API_URL) || '').replace(/\/+$/, '') + '/api' + route
  }
  // Rend le statut, 0 sans réponse. Jamais par api.js : il porte la session du site et l'efface sur un 401.
  async function appelle(p, code) {
    const ctrl = typeof root.AbortController === 'function' ? new root.AbortController() : null
    const fin = ctrl ? setTimeout(() => ctrl.abort(), APPEL_MS) : 0
    try {
      // keepalive : la page de connexion s'en va aussitôt, la demande doit lui survivre.
      const init = { method: 'PUT', keepalive: true, body: JSON.stringify({ lang: code }),
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: 'Bearer ' + p.token } }
      if (ctrl) init.signal = ctrl.signal
      return (await root.fetch(adresse(p.route), init)).status
    } catch (e) { return 0 } finally { clearTimeout(fin) }
  }

  let enCours = false
  let essai = 0
  const ecrits = new Map()
  // Un envoi à la fois : deux choix rapprochés ne se croisent pas, le dernier part après l'autre.
  async function envoie(relance) {
    if (enCours) return
    enCours = true
    clearTimeout(essai)
    let muet = false
    try {
      const faits = new Set()
      for (;;) {
        const d = lisDu()
        const ici = connectes()
        for (const [sub, p] of entendus) if (!ici.has(sub) && p.neuf > Date.now() - ESSAI_MS) ici.set(sub, p)
        const sub = d && d.pour.find((s) => ici.has(s) && !faits.has(s + d.code))
        if (!sub) break
        faits.add(sub + d.code)
        const statut = await appelle(ici.get(sub), d.code)
        // Muet, débordé ou en panne : le choix reste dû. Tout autre refus ne changera pas, l'insister n'apporterait rien.
        if (!statut || statut === 429 || statut >= 500) { muet = true; continue }
        ecrits.set(sub, Date.now())
        const apres = lisDu()
        if (apres && apres.code === d.code) gardeDu({ code: d.code, at: d.at, pour: apres.pour.filter((s) => s !== sub) })
      }
    } finally { enCours = false }
    // Un seul nouvel essai ; ensuite, la prochaine lecture du compte le fera repartir.
    if (muet && !relance) essai = setTimeout(() => envoie(true), ESSAI_MS)
  }
  function ecrit(code, plus) {
    const avant = lisDu()
    const pour = new Set([...(avant && avant.code === code ? avant.pour : []), ...connectes().keys(), ...(plus ? [plus.sub] : [])])
    if (!pour.size) return
    gardeDu({ code, pour: [...pour], at: Date.now() })
    envoie(false)
  }

  // Réseau lent : la langue choisie ici, pas le français qu'on lit en attendant ses mots et qui s'écrirait au compte.
  const voulue = () => (tous.voulue ? tous.voulue() : tous.code())
  function retenue() {
    try {
      const g = JSON.parse(root.localStorage.getItem(L.CLE) || 'null')
      return Boolean(g && (g.choisi || g.compte))
    } catch (e) { return true }
  }
  // Un compte entendu : `lang` null s'il n'a pas encore de langue.
  function entend(token, lang) {
    const p = porteur(token)
    if (!p || lang === undefined) return
    entendus.set(p.sub, Object.assign(p, { neuf: Date.now() }))
    const d = lisDu()
    if (d && d.pour.includes(p.sub)) { envoie(false); return }
    // Lecture partie avant l'écriture du choix, arrivée après elle : elle dit encore l'ancienne langue.
    if (Date.now() - (ecrits.get(p.sub) || 0) < APPEL_MS) return
    if (L.connue(lang)) {
      // Même langue que celle devinée : elle se retient quand même comme celle du compte, sinon une page déjà traduite
      //   (/en/…) imposerait la sienne à la prochaine visite.
      if (lang !== voulue() || !retenue()) Promise.resolve(tous.choisir(lang, { par: 'compte' })).catch(() => {})
    }
    else if (tous.explicite()) ecrit(voulue(), p)
  }

  function lit(reponse, token) {
    const r = reponse && typeof reponse === 'object' ? reponse : {}
    const neuf = typeof r.token === 'string' && r.token ? r.token : token
    if (r.user && typeof r.user === 'object') {
      const j = r.player && typeof r.player === 'object' ? r.player : null
      entend(neuf, r.user.lang)
      if (j && j.token && j.player) entend(j.token, j.player.lang)
    } else if (r.player && typeof r.player === 'object') entend(neuf, r.player.lang)
    else entend(neuf, r.lang)
  }
  // Appelée au milieu d'une connexion : une faute ici se dit à la console, elle ne fait jamais échouer la connexion.
  function compte(reponse, token) {
    try { lit(reponse, token) } catch (e) { setTimeout(() => { throw e }) }
  }
  // Codes attendus par Google : ceux de la langue, sauf le portugais du Brésil.
  compte.google = () => (tous.code() === 'pt' ? 'pt_BR' : tous.code())

  // Au moment du choix, pas à l'affichage : les mots peuvent tarder, et la personne changer de page entre-temps.
  const choisir = tous.choisir
  tous.choisir = (code, opts) => {
    const fait = choisir(code, opts)
    if (L.connue(code) && (!opts || !opts.par || opts.par === 'bouton')) ecrit(code)
    return fait
  }
  tous.compte = compte
})(typeof globalThis !== 'undefined' ? globalThis : this)
