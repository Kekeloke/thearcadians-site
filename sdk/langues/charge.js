/*
 * Langue de la page (D-614, SPEC §86, PROTOCOL §142) : quelle langue, et ses dictionnaires, avant que la page se montre.
 * Contrat : <script src="/sdk/langues/langue.js"></script> puis <script src="/sdk/langues/charge.js"
 *   data-paquets="commun,site"></script>, tôt dans <head> ; data-cache="<sélecteur>" ne cache que lui en attendant les mots
 *   (défaut : body). Pose globalThis.ArcadianLangues =
 *   { pret (Promise : la page peut se lire), choisir(code, { par: 'bouton'|'compte' }) → Promise<boolean>, code(),
 *     explicite(), liste, ajouter(paquet) → Promise<boolean>, paquets(), dico(code), voulue() } ; compte.js y ajoute compte().
 *   voulue() : la langue choisie, même quand ses mots manquent encore ; code() dit alors celle qu'on lit vraiment.
 *   dico(code) : les mots du cadre du jeu, où ceux du dernier jeu demandé passent avant les mots communs.
 *   choisir() rend false si aucun mot n'est arrivé : la page garde sa langue d'avant et y passe dès qu'ils arrivent.
 * Ordre de choix : ce qui est gardé ici ; sinon la langue d'une page déjà traduite (<html lang="en">, /en/…) ; sinon celle
 *   du navigateur. Un robot lit la page dans la langue où elle est écrite.
 * Invariants :
 *   - en français, rien n'est demandé, caché ni branché ;
 *   - la page se montre au plus tard après CACHE_MAX_MS, même réseau coupé : en français s'il le faut ;
 *   - une page déjà traduite ne se retraduit pas sur place, ses phrases ne sont plus françaises : adresse.js, posé après,
 *     mène à son autre version ;
 *   - un paquet absent du site (404) n'est pas une panne, il ne se redemande pas (petit jeu sans traduction).
 * Testé par : scripts/test-langues-charge.js.
 */
(function (root) {
  'use strict'
  const L = root.ArcadianLangue
  const doc = root.document
  if (!L || !doc || root.ArcadianLangues) return

  const CACHE_MAX_MS = 1500
  const CHOIX_MAX_MS = 5000
  const DEMANDE_MAX_MS = 10000
  const ESSAIS_MS = [0, 400, 1500]
  const RELANCE_MS = 20000
  const ATTENTE = 'langue-attente'
  const ROBOT = /bot\b|crawl|spider|slurp|preview|facebookexternalhit|whatsapp\/|google-|googleother|mediapartners|chatgpt-user|claude-user|perplexity-user/i

  const balise = doc.currentScript
  const html = doc.documentElement
  // Empreinte posée par scripts/deploy-pages.js : elle couvre aussi les dictionnaires, qui changent donc d'adresse avec elle.
  const version = (/[?&]v=([\w.-]+)/.exec((balise && balise.src) || '') || [])[1] || ''
  const paquets = new Set(((balise && balise.getAttribute('data-paquets')) || 'commun').split(',').map((p) => p.trim()).filter(Boolean))
  const ecrite = L.connue(String(html.lang).slice(0, 2)) ? String(html.lang).slice(0, 2) : L.SOURCE
  const traduite = ecrite !== L.SOURCE

  // ---------- Choix gardé ----------

  function lis(brut) {
    try {
      const g = JSON.parse(brut || 'null')
      return g && L.connue(g.code) ? g : null
    } catch (e) { return null }
  }
  let garde = null
  try { garde = lis(root.localStorage.getItem(L.CLE)) } catch (e) { /* stockage refusé : le choix vit le temps de la page */ }
  function retiens(code, par) {
    garde = { code, choisi: par === 'bouton', at: Date.now() }
    if (par === 'compte') garde.compte = true
    try { root.localStorage.setItem(L.CLE, JSON.stringify(garde)) } catch (e) { /* idem */ }
  }

  const nav = root.navigator || {}
  // « Cubot » est une marque de téléphones.
  const robot = ROBOT.test(String(nav.userAgent || '').replace(/cubot/ig, ''))

  // ---------- Dictionnaires ----------

  const attends = (ms) => new Promise((fin) => setTimeout(fin, ms))
  const recus = {}
  const donnes = {}
  const enRoute = new Map()

  async function demande(code, paquet) {
    const ctrl = typeof root.AbortController === 'function' ? new root.AbortController() : null
    const fin = ctrl ? setTimeout(() => ctrl.abort(), DEMANDE_MAX_MS) : 0
    try {
      const res = await root.fetch('/assets/langues/' + code + '/' + paquet + '.json' + (version ? '?v=' + version : ''), ctrl ? { signal: ctrl.signal } : {})
      if (res.status === 404) return {}
      const mots = res.ok ? await res.json() : null
      return mots && typeof mots === 'object' && !Array.isArray(mots) ? mots : null
    } catch (e) { return null } finally { clearTimeout(fin) }
  }
  function telecharge(code, paquet) {
    const cle = code + '/' + paquet
    const la = recus[code] || (recus[code] = {})
    if (la[paquet]) return Promise.resolve(true)
    if (!enRoute.has(cle)) {
      enRoute.set(cle, (async () => {
        for (const ms of ESSAIS_MS) {
          if (ms) await attends(ms)
          const mots = await demande(code, paquet)
          if (mots) { la[paquet] = mots; return true }
        }
        return false
      })().finally(() => enRoute.delete(cle)))
    }
    return enRoute.get(cle)
  }

  // ---------- Affichage ----------

  let voulu = L.SOURCE
  let relance = 0
  // Aucun mot arrivé : code() dit alors la langue qu'on lit vraiment, et le menu avec lui.
  let muet = false
  // Qui a voulu la langue en cours : des mots arrivés tard annoncent le même choix, que compte.js attend pour l'écrire.
  let voix = 'depart'
  const manque = (code) => [...paquets].filter((p) => !(recus[code] && recus[code][p]))
  function cache() {
    const style = doc.createElement('style')
    // Opacité plutôt que visibilité : un champ garde le droit de prendre la main, et un enfant ne peut pas se remontrer seul.
    style.textContent = 'html.' + ATTENTE + ' ' + (balise && balise.getAttribute('data-cache') || 'body') + '{opacity:0!important}'
    ;(doc.head || html).appendChild(style)
    html.classList.add(ATTENTE)
  }
  const montre = () => html.classList.remove(ATTENTE)

  /*
   * NOTE 2026-12 (2.16.0) : un même mot se dit de deux façons selon l'endroit. « Retour » est un bouton de l'écran et un pouvoir de Boom
   *   Royal, « Tapis » un pari et un terrain qui roule. L'ordre est donc fixe, jamais celui où le réseau rend les paquets :
   *   sur la page, les mots communs l'emportent ; dans le cadre du jeu, ceux du jeu.
   */
  const RANG = { textes: 1, site: 2, commun: 3 }
  const arrives = (code) => [...paquets].filter((p) => recus[code] && recus[code][p])
  function reunis(code, ordre) {
    const mots = {}
    for (const p of ordre) for (const fr of Object.keys(recus[code][p])) mots[L.norme(fr)] = recus[code][p][fr]
    return mots
  }
  const dico = (code) => reunis(code, arrives(code).filter((p) => p === 'commun' || !RANG[p]).sort((a, b) => (a === 'commun' ? -1 : b === 'commun' ? 1 : 0)))

  // Donne au moteur ce qui est arrivé, en une fois : chaque paquet donné à part referait lire toute la page.
  function applique(code, par) {
    if (code !== voulu) return false
    const ordre = arrives(code).sort((a, b) => (RANG[a] || 0) - (RANG[b] || 0))
    if (!ordre.length) return false
    // Une page encore française se branche d'abord : le changement de langue la relit alors une seule fois.
    if (L.code() !== code) L.brancher(root)
    if (donnes[code] !== ordre.join()) { donnes[code] = ordre.join(); L.charger(code, reunis(code, ordre)) }
    L.choisir(code, { par })
    L.brancher(root)
    muet = false
    return true
  }

  async function amene(code, par, delai) {
    let tard = false
    clearTimeout(relance)
    const tout = Promise.all(manque(code).map((p) => telecharge(code, p).then((ok) => { if (ok && tard) applique(code, par) })))
    tout.then(() => { if (code === voulu && manque(code).length) relance = setTimeout(reprends, RELANCE_MS) })
    await Promise.race([tout, attends(delai)])
    tard = true
    const ok = applique(code, par)
    if (code === voulu) muet = !ok
    return ok
  }
  function reprends() {
    if (traduite && voulu !== ecrite) { if (muet) suis(voulu, voix) } else if (voulu !== L.SOURCE && manque(voulu).length) amene(voulu, voix, CHOIX_MAX_MS)
  }

  function suis(code, par) {
    voulu = code
    voix = par
    muet = false
    if (traduite && code !== ecrite) {
      // Sans réseau, l'autre version de la page est injoignable : partir mènerait à la page d'erreur du navigateur.
      if (nav.onLine === false) { muet = true; return Promise.resolve(false) }
      // L'annonce suffit : adresse.js mène à l'autre version de la page, et compte.js écrit le choix au compte.
      L.choisir(code, { par })
      return Promise.resolve(true)
    }
    if (code === L.SOURCE) { L.choisir(code, { par }); montre(); return Promise.resolve(true) }
    return amene(code, par, CHOIX_MAX_MS)
  }

  function choisir(code, opts) {
    if (!L.connue(code)) return Promise.resolve(false)
    const par = opts && opts.par || 'bouton'
    retiens(code, par)
    return suis(code, par)
  }

  function ajouter(paquet) {
    const nom = String(paquet || '')
    if (!/^[a-z0-9][a-z0-9-]*$/.test(nom)) return Promise.resolve(false)
    // Redemandé, un jeu repasse devant les autres jeux déjà ouverts sur cette page.
    paquets.delete(nom)
    paquets.add(nom)
    return voulu === L.SOURCE ? Promise.resolve(true) : amene(voulu, voix, CHOIX_MAX_MS)
  }

  // ---------- Départ ----------

  function depart() {
    // Page introuvable demandée sous /en/ : écrite en français, elle se lit dans la langue de l'adresse.
    const dossier = (/^\/([a-z]{2})\//.exec(root.location.pathname) || [])[1]
    const parAdresse = !traduite && L.connue(dossier) ? dossier : null
    if (robot) voulu = ecrite
    else if (traduite && !(garde && (garde.choisi || garde.compte))) voulu = ecrite
    else if (parAdresse && !(garde && (garde.choisi || garde.compte))) voulu = parAdresse
    else voulu = garde ? garde.code : L.devine(nav.languages && nav.languages.length ? [...nav.languages] : [nav.language].filter(Boolean))
    // La première venue se retient, pour que tout le site, l'écran et la manette parlent d'emblée la même langue.
    if (!robot && !garde) retiens(voulu, 'navigateur')
    // adresse.js, juste après, part vers l'autre version : charger des mots ici ne servirait à personne.
    if (traduite && voulu !== ecrite) return Promise.resolve(true)
    if (voulu === L.SOURCE) return Promise.resolve(true)
    // Sans attendre les mots : ce qui demande la langue (bouton, Google, écran du groupe) lit déjà la bonne.
    L.choisir(voulu, { par: 'depart' })
    if (traduite) return amene(voulu, 'depart', CACHE_MAX_MS)
    cache()
    return amene(voulu, 'depart', CACHE_MAX_MS).then((ok) => {
      if (!ok) L.choisir(L.SOURCE, { par: 'depart' })
      return ok
    }).finally(montre)
  }

  root.ArcadianLangues = {
    pret: depart(), choisir, ajouter,
    code: () => (muet ? L.code() : voulu),
    explicite: () => !!(garde && garde.choisi),
    liste: L.LANGUES,
    paquets: () => [...paquets],
    dico,
    voulue: () => voulu,
  }

  function dAilleurs(brut) {
    const neuf = lis(brut)
    // Une langue seulement devinée ailleurs (page anglaise ouverte à côté) ne change pas celle d'une partie en cours ici.
    if (!neuf || !(neuf.choisi || neuf.compte)) return
    garde = neuf
    if (neuf.code !== voulu) suis(neuf.code, 'onglet')
  }
  root.addEventListener('storage', (e) => { if (e.key === L.CLE) dAilleurs(e.newValue) })
  // Retour en arrière : la page gardée par le navigateur revient telle quelle, sans avoir entendu un choix fait entre-temps.
  root.addEventListener('pageshow', (e) => {
    if (!e.persisted) return
    try { dAilleurs(root.localStorage.getItem(L.CLE)) } catch (err) { /* stockage refusé : rien à suivre */ }
  })
  root.addEventListener('online', reprends)
})(typeof globalThis !== 'undefined' ? globalThis : this)
