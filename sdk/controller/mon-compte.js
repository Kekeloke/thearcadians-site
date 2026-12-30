/* Arcadian : « Mon compte » au téléphone (D-494, SPEC §71, PROTOCOL §100) : quatre onglets, Skin, Or, Grades, Compte.
   Rôle : la feuille ouverte par le Skin en haut à droite de la manette, à toute phase, pleine partie comprise.
   Contrat : globalThis.ArcadianMonCompte.create({ root, call, player, lib, hooks }) -> { open(tab), close(), update(state), news(), paying(), isOpen() }.
     tab : 'skin' (défaut), 'or', 'progression' (Grades) ou 'compte'. « Envoyer », « Historique » et l'onglet Compte vivent dans
       mon-compte-suite.js ; absente (page gardée en cache), la feuille garde ses trois premiers onglets et « Gérer mon compte ».
     call(méthode, chemin sans /api, corps) : promesse du corps, ou lève { status, code, data, message } (status 0 : réseau).
     player() : { kind: 'google' | 'compte' | 'guest' | null, name, token }, relu ('device', d'avant D-510 : un invité) à chaque geste.
     lib : ArcadianSkins (celui de la page à défaut). Dessins : ArcadianSkinCanvas (web/js/skin-canvas.js).
     hooks, tous facultatifs : wear({ skin, color }) -> { ok, later?, heldBy? } ou sa promesse, la place dans le groupe
       (skin : identifiant ; color : 0 à 9), appelé une fois le compte écrit ; gold(n) ; signIn(done), done() rouvre l'onglet
       Or ; leaveToPay(), juste avant la page de paiement ; manage(done), la connexion, done() rouvre l'onglet quitté ; playing() ;
       game() ; closed(), la feuille se ferme ; news() -> { text, pic, call?, bad? } ou null, ce que la feuille cache du groupe
       (call : à toucher, elle ferme) ; held() -> l'or de son pari posé, qui ne se dépense pas avant la partie (2.14.8, D-554) ;
       ceux de la suite y sont décrits.
     news() redessine cette ligne ; paying() : un achat est en route, la feuille ne doit pas se fermer d'elle-même.
     update({ gold, grade, xp, skin, color, taken, held }) : gold se montre ; held, son pari a bougé, relu par le crochet ; un skin, une color, un grade ou un xp changés font relire
       le compte ; taken : { paire: pseudo }, les paires tenues par les AUTRES (paire = color × 32 + rang).
   Une seule vérité, le compte : la feuille seule l'écrit (PUT /players/me/skin, POST /players/me/skins/:id), puis demande la
     place par wear, qui n'écrit jamais le compte. Un refus de la place ne défait rien ici.
   Mêmes règles que la page du compte (web/js/account-skins.js, compte-boutique.js, account-progress.js), qui restent la référence :
     achat en deux gestes, prix vu envoyé, prix et or venus du serveur seul, une clé par commande, accord jamais précoché.
   Paiement : l'onglet s'ouvre vide dans le geste (un navigateur refuse un onglet ouvert après une attente), puis reçoit
     l'adresse ; refusé, la page de paiement prend la place de la manette. Seule l'origine https://checkout.stripe.com est suivie.
     Au retour, l'achat gardé (sessionStorage `arcadian.achat`, la clé de la page du compte) est relu au serveur ; /achat.html dit
     { id, etat: 'annule' | 'paye' } par localStorage `arcadian.achat.retour` : un signal de relecture, jamais la preuve d'un paiement.
   NOTE 2026-12-26 : un achat annulé reste gardé (off) : la page de Stripe se paie encore une demi-heure par « précédent ». Il se
     relit sans rien dire à chaque retour, jusqu'à ce que le serveur le dise payé ou clos.
   Invariants : tout texte reçu passe par textContent ; ni jeton, ni pseudo, ni code de groupe dans une adresse ; ne lit ni `state`
     ni le DOM de la manette ; rien à toucher dans la bande du bas (Y40) ; seul le contenu d'un onglet défile, jamais la page.
   Testé par : scripts/test-mon-compte.js ; à l'écran, recette RC-95. */
;(function () {
  'use strict'

  const suiteLib = () => globalThis.ArcadianMonCompteSuite
  const TABS = [['skin', 'Skin'], ['or', 'Or'], ['progression', 'Grades'], ...(suiteLib() ? [['compte', 'Compte']] : [])]
  const ico = (name, cls) => (suiteLib() ? suiteLib().icon(name, cls) : null)
  // Les couleurs se touchent en rafale : seul le choix où le joueur s'arrête part (débit borné du serveur).
  const SAVE_MS = 400
  const GAP_MS = 1600
  // Un double toucher enchaîne en moins de temps : le second appui n'est pas une confirmation.
  const CONFIRM_MS = 450
  const DISARM_MS = 8000
  const PARTY_MS = 1800
  // La ligne posée sur la liste s'efface d'elle-même ; un refus se lit plus longtemps.
  const NOTE_MS = 4000
  const NOTE_BAD_MS = 7000
  const REREAD_MS = 2000
  const TILE_PX = 160
  const HERO_PX = 360
  const FOLLOW_EVERY_MS = 1500
  const FOLLOW_MAX_MS = 40000
  const PAY_ORIGIN = 'https://checkout.stripe.com'
  const TRIP_KEY = 'arcadian.achat'
  const BACK_KEY = 'arcadian.achat.retour'
  const INDEX_URL = '/assets/games/index.json'
  const TERMS_URL = '/legal.html#vente'

  // L'espace fine d'Intl disparaît presque dans Plus Jakarta Sans : « 1 200 » se lisait « 1200 ».
  const frNumber = new Intl.NumberFormat('fr-FR')
  const num = (n) => frNumber.format(n).replace(/\u202f/g, '\u00a0')
  // 2.14.8 (D-556, SPEC Y42) : une somme d'or se montre avec sa pièce. goldText rend une phrase à jeton : phrase la dessine dans
  //   un nœud (ce qui vient d'un joueur par vars), words la dit en mots (aria-label).
  const goldText = (n) => num(n) + ' {or}'
  const plain = (text, vars) => String(text).replace(/\{(\w+)\}/g, (all, k) => (vars && own(vars, k) ? vars[k] : { or: 'or', xp: 'XP' }[k] || all))
  const words = (text, vars) => (kernel().orXp ? kernel().orXp.words(text, vars) : plain(text, vars))
  function phrase(node, text, vars) {
    if (kernel().orXp) kernel().orXp.fill(node, text, vars)
    else node.textContent = plain(text, vars)
    return node
  }
  const own = (o, k) => Boolean(o) && Object.prototype.hasOwnProperty.call(o, k)
  const isGold = (n) => Number.isInteger(n) && n >= 0
  const reduced = () => Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const sleep = (ms) => new Promise((resolve) => { window.setTimeout(resolve, ms) })

  function el(tag, props, children) {
    const node = document.createElement(tag)
    for (const [key, value] of Object.entries(props || {})) {
      if (value == null || value === false) continue
      if (key === 'text') node.textContent = value
      else if (key === 'phrase') phrase(node, ...[].concat(value))
      else node.setAttribute(key, value === true ? '' : value)
    }
    for (const child of children || []) if (child) node.append(child)
    return node
  }
  // Dessins constants de ce fichier et du noyau : seuls textes posés par innerHTML.
  function drawn(svg, name) {
    const span = el('span', { class: name, 'aria-hidden': 'true' })
    span.innerHTML = svg
    return span
  }
  const LOCK = '<svg viewBox="0 0 20 20" focusable="false"><path d="M6 9V6.5a4 4 0 0 1 8 0V9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><rect x="3.5" y="8.5" width="13" height="9" rx="2.6" fill="currentColor"/></svg>'
  const TICK = '<svg viewBox="0 0 20 20" focusable="false"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  const CROSS = '<svg viewBox="0 0 24 24" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'
  const kernel = () => globalThis.ArcadianKernel || {}
  const coin = () => drawn(typeof kernel().coinSvg === 'function' ? kernel().coinSvg() : '', 'mc-coin')
  // Le pack tel que la boutique du site le dessine (or-dessins.js) ; sans ce fichier, des piles de plus en plus hautes.
  const packArt = (id, rank) => (window.ArcadianGoldArt ? drawn(window.ArcadianGoldArt.pack(id), 'mc-pack__art') : pile(rank || 0))
  // L'insigne d'un grade : un écu dont le métal change tous les trois grades, son chiffre dedans.
  const METALS = [['#8a4f22', '#d08a4e', '#f3c08f'], ['#5d6a86', '#b9c5dc', '#eef3ff'], ['#8a5a0c', '#f2c063', '#fff0bf'], ['#4a2f9a', '#a98bff', '#e6dcff']]
  function badge(grade, cls) {
    const [edge, body, shine] = METALS[Math.min(METALS.length - 1, Math.floor((grade - 1) / 3))]
    const text = String(grade)
    return drawn('<svg viewBox="0 0 48 54" focusable="false"><path d="M24 2l20 7v17c0 13-8 21-20 26C12 47 4 39 4 26V9z" fill="' + edge + '"/><path d="M24 6l16 5.6V26c0 10.5-6.2 17-16 21.5C14.2 43 8 36.5 8 26V11.6z" fill="' + body +
      '"/><path d="M24 6l16 5.6V18C30 14 18 14 8 18v-6.4z" fill="' + shine + '" opacity=".75"/><text x="24" y="' + (text.length > 1 ? 34 : 36) + '" text-anchor="middle" font-family="inherit" font-weight="800" font-size="' +
      (text.length > 2 ? 15 : text.length > 1 ? 20 : 25) + '" fill="#1b1233">' + text + '</text></svg>', 'mc-badge' + (cls ? ' ' + cls : ''))
  }
  // Des pièces qui tombent dans le solde ; en mouvement réduit, mon-compte.css les tait.
  function rain() {
    return el('span', { class: 'mc-rain', 'aria-hidden': 'true' }, Array.from({ length: 9 }, (_, i) => {
      const c = coin()
      c.style.left = (6 + i * 10.5) + '%'
      c.style.animationDelay = ((i * 7) % 9) * 70 + 'ms'
      return c
    }))
  }
  function pile(rank) {
    const n = Math.max(1, Math.min(5, rank + 1))
    let out = ''
    for (let s = 0; s < n; s++) {
      const x = 50 + (s - (n - 1) / 2) * 18
      const high = 2 + rank - Math.abs(s - Math.floor(n / 2))
      for (let c = 0; c < Math.max(1, high); c++) {
        const y = 60 - c * 9
        out += '<ellipse cx="' + x + '" cy="' + (y + 4) + '" rx="13" ry="6" fill="#8a5a0c"/><ellipse cx="' + x + '" cy="' + y + '" rx="13" ry="6" fill="#f2c063" stroke="#b8862b" stroke-width="1.5"/><ellipse cx="' + x + '" cy="' + y + '" rx="7.5" ry="3.2" fill="#e2a536"/>'
      }
    }
    return drawn('<svg viewBox="0 0 100 72" focusable="false">' + out + '</svg>', 'mc-pack__art')
  }

  const MODE_NOTE = {
    essai: 'Achat d’essai : aucun argent n’est débité.',
    vitrine: 'Le paiement arrive bientôt : rien n’est débité ni crédité.',
    stripe: 'Paiement sécurisé par Stripe, prix toutes taxes comprises.',
  }
  const TEST_NOTE = 'Paiement d’essai : aucun argent n’est débité.'
  const FREE_NOTE = 'Rien à payer : ton or arrive tout de suite.'
  const REFUSALS = {
    SHOP_NOT_OPEN: MODE_NOTE.vitrine,
    SHOP_STRIPE_PENDING: 'Le paiement en ligne n’est pas encore branché : rien n’est débité ni crédité.',
    SHOP_PAY_DOWN: 'Le paiement est injoignable pour l’instant : rien n’est débité. Réessaie dans un instant.',
    GOLD_MAX: 'Ton solde dépasserait le plafond d’or : rien n’a été débité ni crédité.',
    BAD_CODE: 'Ce code n’existe pas.',
    TERMS_REQUIRED: 'Accepte d’abord les conditions de vente.',
    BAD_PACK: 'Ce pack n’existe plus. Ferme puis rouvre « Mon compte ».',
    GOOGLE_REQUIRED: 'L’or s’achète avec un compte.',
  }
  const TRIP = {
    leaving: 'Ouverture du paiement…',
    away: 'Termine ton paiement dans l’onglet qui vient de s’ouvrir.',
    waiting: 'On vérifie ton paiement…',
    late: 'Ton paiement n’est pas encore confirmé. S’il est fait, ton or arrive tout seul.',
    lost: 'Ton or arrive tout seul dès que l’achat est confirmé.',
    cancelled: 'Achat annulé, rien n’est débité.',
    failed: 'Le paiement n’a pas abouti, rien n’est débité.',
    refunded: 'Cet achat a été remboursé.',
    expired: 'Reconnecte-toi pour voir ton achat.',
    unknown: 'Le paiement est injoignable pour l’instant. Réessaie dans un instant.',
    badUrl: 'La page de paiement n’a pas pu s’ouvrir, rien n’est débité. Réessaie dans un instant.',
  }
  const OLD_SERVER = 'Pas encore disponible. Réessaie dans quelques minutes.'

  // Origine exacte, jamais un début de texte : « https://checkout.stripe.com.exemple » passerait.
  function isPayUrl(url) {
    if (typeof url !== 'string') return false
    try {
      const u = new URL(url)
      return u.origin === PAY_ORIGIN && !u.username && !u.password
    } catch { return false }
  }
  // Le joueur d'un jeton : un jeton renouvelé en cours de commande reste le même compte.
  function subOf(token) {
    try {
      const part = String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
      return JSON.parse(window.atob(part + '='.repeat((4 - (part.length % 4)) % 4))).sub || token
    } catch { return token }
  }
  function newIdem() {
    const bytes = new Uint8Array(16)
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') window.crypto.getRandomValues(bytes)
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256)
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  }
  function writeTrip(trip, store) {
    try {
      const at = store || window.sessionStorage
      if (trip) at.setItem(TRIP_KEY, JSON.stringify(trip))
      else at.removeItem(TRIP_KEY)
    } catch { /* stockage refusé : le webhook crédite quand même */ }
  }
  function readTrip() {
    try {
      const t = JSON.parse(window.sessionStorage.getItem(TRIP_KEY) || 'null')
      return t && /^[\w-]{1,64}$/.test(String(t.id)) ? t : null
    } catch { return null }
  }
  // Mot laissé par /achat.html, avec le numéro de son achat ; lu une fois.
  function takeBack() {
    try {
      const raw = window.localStorage.getItem(BACK_KEY)
      if (!raw) return null
      window.localStorage.removeItem(BACK_KEY)
      const b = JSON.parse(raw)
      return b && ['annule', 'paye'].includes(b.etat) ? { id: String(b.id), etat: b.etat } : null
    } catch { return null }
  }
  // Un pack sûr ou rien : un champ manquant ferait afficher un prix faux. Un prix nul n'est juste que rendu avec un code.
  function cleanPack(p, coded) {
    if (!p || typeof p.id !== 'string' || typeof p.name !== 'string') return null
    if (!Number.isInteger(p.gold) || p.gold <= 0 || !Number.isInteger(p.price_cents) || p.price_cents < (coded ? 0 : 1)) return null
    return { id: p.id, name: p.name, gold: p.gold, price_cents: p.price_cents, best: p.best === true }
  }

  function create(opts) {
    const root = opts.root
    const hooks = opts.hooks || {}
    const lib = () => (opts.lib && Array.isArray(opts.lib.LIST) ? opts.lib : globalThis.ArcadianSkins)
    const kit = () => globalThis.ArcadianSkinCanvas
    const ask = (name, ...args) => (typeof hooks[name] === 'function' ? hooks[name](...args) : undefined)
    // NOTE 2026-12-27 (D-554) : un pari posé ne baisse jamais ; son or ne part donc ni en Skin ni en don avant la partie.
    const held = () => { const n = ask('held'); return isGold(n) ? n : 0 }
    const freeGold = () => Math.max(0, (gold || 0) - held())
    const heldText = () => 'Ton pari de ' + goldText(held()) + ' est posé'
    const call = (method, path, body) => Promise.resolve().then(() => opts.call(method, path, body))
    const who = () => {
      const p = opts.player() || {}
      return { kind: ['google', 'compte'].includes(p.kind) ? p.kind : p.kind === 'guest' ? 'guest' : null, sub: p.token ? subOf(p.token) : '', name: typeof p.name === 'string' ? p.name : '', token: p.token || '' }
    }

    // Un compte connecté, Google ou mot de passe : mêmes droits partout (2.14.7, D-537) ; l'invité, qui s'efface, n'en est pas un.
    const signed = () => ['google', 'compte'].includes(who().kind)

    let ui = null
    let shown = false
    let tab = 'skin'
    // Vue de l'onglet Or : 'acheter', 'envoyer' ou 'historique'.
    let part = 'acheter'
    let suite = null
    let before = null
    let gold = null
    let taken = {}
    let told = {}
    // Compte que la feuille raconte : un autre compte connecté repart de zéro, sans rien emprunter au précédent.
    let holder = null

    // Skins : ce que le serveur a gardé (saved), ce que le joueur a choisi ici (mine).
    let skins = null
    let party = 0
    let hero = null
    // Progression.
    let grades = null
    // Or.
    let shop = null
    let order = null
    let done = null
    let trip = ''
    let tripKind = ''
    let following = false
    // Attente finie sans réponse : on n'interroge plus tout seul, jusqu'au prochain retour du joueur.
    let tired = false
    // Dernière commande partie payer, encore payable chez Stripe ; heure de la dernière relecture muette d'un achat annulé.
    let owing = null
    let quietAt = -Infinity
    // Solde tenu du serveur, après un achat : celui de l'écran, calculé sur l'ancien, ne le remplace pas sans relecture.
    let sure = false
    let heard = null

    const freshSkins = () => ({ ready: false, error: '', owned: new Set(), saved: { skin: '', colors: {} }, mine: { skin: '', colors: {} }, viewed: '', trial: null,
      prices: new Map(), armedAt: 0, armTimer: 0, noteTimer: 0, buying: false, saveTimer: 0, saving: false, sentAt: -Infinity, readAt: -Infinity, writes: 0, note: '', bad: false })
    const freshGrades = () => ({ data: null, index: null, error: '', readAt: -Infinity, busy: false })
    const freshShop = () => ({ mode: 'vitrine', test: false, packs: [], money: null, error: '', busy: false, loading: false })
    function reset() {
      if (skins) { window.clearTimeout(skins.saveTimer); window.clearTimeout(skins.armTimer); window.clearTimeout(skins.noteTimer) }
      skins = freshSkins()
      grades = freshGrades()
      shop = freshShop()
      order = done = owing = null
      gold = heard = null
      sure = false
      if (suite) suite.reset()
      setTrip('')
    }
    function sameHolder() {
      const p = who()
      const key = p.kind + ' ' + subOf(p.token)
      if (key === holder) return true
      holder = key
      reset()
      return false
    }

    /* ---------- Squelette ---------- */
    function button(cls, text, onTap, more) {
      const b = el('button', Object.assign({ class: cls, type: 'button', text }, more))
      b.addEventListener('click', onTap)
      return b
    }
    // Avec la suite, tout est dans l'onglet Compte.
    function manageLink() {
      return suite ? '' : button('btn mc-manage', 'Gérer mon compte', () => { close(); ask('manage') })
    }
    function build() {
      const x = button('mc__x', '', close, { 'aria-label': 'Fermer' })
      x.append(drawn(CROSS, 'mc__x-pic'))
      ui = {
        box: el('div', { class: 'mc', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'mc-title', tabindex: '-1', hidden: true }),
        gold: el('strong', { class: 'mc__gold-sum', id: 'mc-gold', text: '…' }),
        play: el('p', { class: 'mc__play', role: 'status', hidden: true }),
        call: button('mc__call', '', close, { hidden: true }),
        tabs: {}, panels: {}, tiles: new Map(), inks: [],
      }
      const list = el('div', { class: 'mc__tabs', role: 'tablist', 'aria-label': 'Mon compte' })
      ui.pics = {}
      for (const [id, label] of TABS) {
        ui.tabs[id] = button('mc__tab', '', () => show(id), { role: 'tab', id: 'mc-tab-' + id, 'aria-controls': 'mc-' + id })
        ui.panels[id] = el('section', { class: 'mc__panel', id: 'mc-' + id, role: 'tabpanel', 'aria-labelledby': 'mc-tab-' + id, 'data-tab': id, hidden: true })
        ui.pics[id] = el('span', { class: 'mc__tab-pic', 'aria-hidden': 'true' })
        // L'or se dit par sa pièce, le mot reste au lecteur d'écran (D-556).
        ui.tabs[id].append(ui.pics[id], el('span', { class: id === 'or' && 'mc-sr', text: label }))
        list.append(ui.tabs[id])
      }
      ui.pics.or.append(coin())
      if (suiteLib()) ui.pics.progression.append(ico('coupe'))
      if (suiteLib()) buildSuite()
      buildSkin()
      ui.grades = el('div', { class: 'mc__scroll mc-grades' })
      ui.shop = el('div', { class: 'mc__scroll mc-shop' })
      ui.panels.progression.append(ui.grades)
      // Sous la liste, jamais dedans : « Payer » et son refus restent en vue, sans rien coller au bas de l'écran.
      ui.foot = el('div', { class: 'mc-foot', hidden: true })
      if (suite) {
        ui.parts = {}
        const bar = el('div', { class: 'mc-parts', role: 'group', 'aria-label': 'Or' })
        for (const [id, label, pic] of [['acheter', 'Acheter', null], ['envoyer', 'Envoyer', 'envoyer'], ['historique', 'Historique', 'historique']]) {
          const b = ui.parts[id] = button('mc-part', '', () => showPart(id), { 'data-part': id })
          b.append(pic ? ico(pic) : coin(), el('span', { text: label }))
          bar.append(b)
        }
        ui.side = el('div', { class: 'mc__scroll mc-side', hidden: true })
        ui.bar = bar
        ui.panels.or.append(bar, ui.side)
      }
      ui.panels.or.append(ui.shop, ui.foot)
      ui.box.append(
        el('div', { class: 'mc__head' }, [
          el('h2', { class: 'mc__title', id: 'mc-title', text: 'Mon compte' }),
          list,
          el('p', { class: 'mc__gold', 'aria-live': 'polite' }, [coin(), ui.gold, el('span', { class: 'mc-sr', text: ' or' })]),
          x]),
        el('div', { class: 'mc__live', role: 'status' }, [ui.call]), ui.play, ...TABS.map(([id]) => ui.panels[id]))
      // La manette arrête tout glissement hors de ses propres feuilles, et lit les touches d'un clavier : rien ne sort d'ici.
      ui.box.addEventListener('touchmove', (e) => { if (e.target instanceof Element && e.target.closest('.mc__scroll, .mc__panel')) e.stopPropagation() }, { passive: true })
      for (const type of ['keydown', 'keyup']) {
        ui.box.addEventListener(type, (e) => {
          e.stopPropagation()
          if (type === 'keydown' && e.key === 'Escape') { e.preventDefault(); goBack() }
        })
      }
      root.append(ui.box)
    }

    // Échap : la commande, puis la vue ouverte, puis la feuille.
    function goBack() {
      if (order && tab === 'or' && part === 'acheter') return leaveOrder()
      if (suite && suite.back(tab, part)) return
      close()
    }
    function buildSuite() {
      suite = suiteLib().create({
        el, button, drawn, coin, num, goldText, phrase, gate, call, who, ask, setGold, failText, gameIndex, coverOf, rain,
        gold: () => gold, freeGold, held, heldText, packArt, skinOf: find,
        look: () => (skins.ready ? { skin: skins.mine.skin, color: colorOf(skins.mine.skin) } : { skin: lib().LIST[0].id, color: lib().LIST[0].ref }),
        shown: (t, p) => shown && tab === t && (!p || part === p),
        goCompte: (v) => { show('compte'); suite.compte.go(v) },
        leave: (then) => { if (then === 'manage') return toSign(); close(); if (then) ask(then) },
      })
      ui.compte = el('div', { class: 'mc__scroll mc-compte' })
      ui.panels.compte.append(ui.compte)
    }
    // Sans compte : la connexion, puis l'onglet d'où l'on vient.
    function toSign() {
      const back = tab
      close()
      ask('manage', () => open(back))
    }
    // Ce qui se passe dans le groupe sous la feuille : la manette le dit, une ligne le montre.
    function drawNews() {
      if (!ui || !shown) return
      const n = typeof hooks.news === 'function' ? hooks.news() : ask('playing') ? { text: 'La partie continue', pic: 'manette' } : null
      const key = n ? [n.vars ? words(n.text, n.vars) : n.text, n.pic, n.call, n.bad].join('|') : ''
      if (ui.news === key) return
      ui.news = key
      for (const [box, on] of [[ui.play, n && !n.call], [ui.call, n && n.call]]) {
        box.hidden = !on
        if (on) box.replaceChildren(...[ico(n.pic), el('span', n.vars ? { phrase: [n.text, n.vars] } : { text: n.text })].filter(Boolean))
      }
      ui.call.classList.toggle('is-bad', Boolean(n && n.bad))
    }
    function showPart(id) {
      part = id
      refresh()
    }
    // Une commande ouverte ou un achat reçu garde tout l'onglet : rien d'autre à toucher.
    function drawParts() {
      if (!suite) return
      if (!signed()) part = 'acheter'
      const buying = part === 'acheter'
      // Sans compte, l'or ne s'achète, ne se donne ni ne se reçoit : une phrase, un bouton, rien à parcourir.
      ui.bar.hidden = !signed() || (Boolean(order || done) && buying)
      for (const id of Object.keys(ui.parts)) ui.parts[id].setAttribute('aria-pressed', String(id === part))
      ui.shop.hidden = !buying
      ui.side.hidden = buying
      if (!buying) { ui.foot.hidden = true; suite.or.draw(ui.side, part) }
    }

    function showGold() {
      if (!ui) return
      const text = isGold(gold) ? num(gold) : '…'
      if (ui.climb) return
      ui.gold.textContent = text
    }
    // Le solde monte de l'ancien au nouveau après un achat ; d'un coup en mouvement réduit.
    function climb(from, to) {
      const live = ui.gold.parentElement
      if (reduced() || !isGold(from) || from >= to || typeof window.requestAnimationFrame !== 'function') return showGold()
      const t0 = performance.now()
      ui.climb = true
      live.setAttribute('aria-busy', 'true')
      const step = (now) => {
        const k = Math.max(0, Math.min(1, (now - t0) / 900))
        ui.gold.textContent = num(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))))
        if (k < 1 && shown) return window.requestAnimationFrame(step)
        ui.climb = false
        live.setAttribute('aria-busy', 'false')
        showGold()
      }
      window.requestAnimationFrame(step)
    }
    // `tell` : l'or a bougé ici, la manette doit le savoir ; sinon c'est elle, ou une simple lecture.
    function setGold(n, tell) {
      if (!isGold(n)) return
      const was = gold
      gold = n
      if (tell) sure = true
      if (ui && shown) {
        if (tell === 'monte') climb(was, n)
        else showGold()
        if (skins.ready && was !== n) drawSkin()
        if (order && was !== n) drawOrderGold()
        const sum = ui.grades.querySelector('.mc-bank__sum')
        if (sum) sum.textContent = num(n)
        if (suite && was !== n) suite.update({ gold: n })
      }
      if (tell) ask('gold', n)
    }

    function show(id) {
      tab = own(ui.panels, id) ? id : 'skin'
      for (const [key] of TABS) {
        ui.panels[key].hidden = key !== tab
        ui.tabs[key].setAttribute('aria-selected', String(key === tab))
      }
      if (tab !== 'skin') disarm()
      refresh()
    }
    function refresh() {
      if (!shown) return
      const kept = sameHolder()
      if (!kept) { skins.ready = false }
      drawNews()
      showGold()
      drawFace()
      drawSkin()
      if (tab === 'compte') drawCompte()
      // Onglet Or : le solde se relit, sauf si l'achat qu'on suit va le dire (le compteur monterait sous les pièces qui tombent).
      if (tab === 'skin' || gold === null || (tab === 'or' && !(readTrip() && !readTrip().off))) loadSkins()
      if (tab === 'progression') { drawGrades(); loadGrades() }
      if (tab === 'or') { drawShop(); loadPacks() }
      resume()
    }

    function open(id) {
      if (!ui) build()
      if (!shown) {
        shown = true
        before = document.activeElement
        ui.box.hidden = false
        ui.climb = false
        tired = false
        note('')
      }
      show(id || 'skin')
      if (!ui.box.contains(document.activeElement)) ui.box.focus({ preventScroll: true })
    }
    function close() {
      if (!shown) return
      // Fermée juste après un toucher : le choix part quand même.
      if (skins.saveTimer) save()
      disarm()
      shown = false
      ui.box.hidden = true
      if (hero) { hero.stop(); hero = null }
      if (before && before.isConnected && typeof before.focus === 'function') before.focus({ preventScroll: true })
      before = null
      ask('closed')
    }

    // Son Skin sur l'onglet Skin, son meilleur grade sur l'onglet Grades.
    function drawFace() {
      if (!ui || !suiteLib()) return
      const s = skins.ready ? skins.mine.skin : lib().LIST[0].id
      const c = skins.ready ? colorOf(s) : lib().LIST[0].ref
      const key = s + '-' + c
      if (ui.face === key) return
      ui.face = key
      ui.pics.skin.replaceChildren(suiteLib().head(s, c, who().name))
      ui.pics.compte.replaceChildren(ico('moi'))
    }
    function drawCompte() {
      if (who().kind === null) return ui.compte.replaceChildren(gate('Connecte-toi pour garder ton or.', 'Se connecter', toSign))
      suite.compte.draw(ui.compte)
    }

    // Une ligne et un geste : compte absent, lecture ratée, serveur d'avant.
    function gate(text, label, onTap) {
      return el('div', { class: 'mc-gate' }, [el('p', { class: 'mc-gate__text', text }), label ? button('btn btn--primary', label, onTap) : null])
    }
    const failText = (err) => (err && err.status === 404 ? OLD_SERVER : (err && err.message) || 'Une erreur est survenue. Réessaie dans un instant.')

    /* ---------- Skin ---------- */
    const find = (id) => lib().LIST.find((s) => s.id === id) || null
    const priceOf = (s) => (skins.prices.has(s.id) ? skins.prices.get(s.id) : s.price)
    const has = (id) => skins.owned.has(id)
    const colorOf = (id) => skins.mine.colors[id] ?? find(id).ref
    const shownColor = () => skins.trial ?? colorOf(skins.viewed)
    const holderOf = (id, color) => {
      const pair = lib().pair(color, lib().indexOf(id))
      return own(taken, pair) ? String(taken[pair] || 'un autre joueur') : ''
    }
    const inkOf = (c) => (c.b ? 'linear-gradient(' + c.a + ', ' + c.b + ')' : c.a)
    const canvasOf = (px, cls) => el('canvas', { class: cls, width: px, height: px, 'aria-hidden': 'true' })
    const paint = (canvas, skin, color) => { if (kit()) kit().paint(canvas, { skin, color }) }

    function buildSkin() {
      const s = ui.skin = {
        gate: el('div', { class: 'mc__scroll', hidden: true }),
        stage: el('div', { class: 'mc-stage' }),
        canvas: canvasOf(HERO_PX, 'mc-stage__pic'),
        tier: el('p', { class: 'mc-stage__tier' }),
        name: el('h3', { class: 'mc-stage__name', translate: 'no' }),
        worn: el('p', { class: 'mc-stage__worn', hidden: true }, [drawn(TICK, 'mc-tick'), 'Porté']),
        buy: button('btn btn--primary mc-stage__buy', '', buyPressed, { id: 'mc-buy' }),
        cancel: button('btn mc-stage__cancel', 'Annuler', () => { disarm(); drawSkin() }),
        get: button('btn mc-stage__get', '', () => { part = 'acheter'; show('or') }, { phrase: 'Acheter {or}', 'aria-label': 'Acheter de l’or' }),
        bar: el('div', { class: 'mc-stage__bar', hidden: true, 'aria-hidden': 'true' }, [el('span')]),
        colors: el('div', { class: 'mc-inks', role: 'group', 'aria-label': 'Couleurs' }),
        held: el('p', { class: 'mc-held', hidden: true }),
        note: el('p', { class: 'mc-stage__note', role: 'status' }),
        grid: el('div', { class: 'mc__scroll mc-skins' }),
      }
      s.stage.append(
        s.canvas,
        el('div', { class: 'mc-stage__side' }, [s.tier, s.name, s.worn, s.bar, el('div', { class: 'mc-stage__acts' }, [s.buy, s.cancel, s.get])]),
        s.colors, s.held, s.note)
      ui.panels.skin.append(s.gate, s.stage, s.grid)
    }
    // Une fois la bibliothèque là : un rang par étage, du plus mignon au plus féroce ; dans chacun, les siens d'abord.
    function buildTiles() {
      const s = ui.skin
      if (!ui.inks.length) {
        ui.inks = lib().COLORS.map((c, i) => {
          const b = button('mc-ink', '', () => paintWith(i), { 'data-color': i })
          const dot = el('span', { class: 'mc-ink__dot', 'aria-hidden': 'true' })
          dot.style.background = inkOf(c)
          b.append(dot)
          return b
        })
        s.colors.append(...ui.inks)
        for (const skin of lib().LIST) {
          const pic = canvasOf(TILE_PX, 'mc-tile__pic')
          const state = el('span', { class: 'mc-tile__state' })
          const b = button('mc-tile', '', () => look(skin.id), { 'data-skin': skin.id })
          const bar = el('span', { class: 'mc-tile__bar', 'aria-hidden': 'true' }, [el('span')])
          b.append(pic, drawn(LOCK, 'mc-tile__lock'), el('span', { class: 'mc-tile__name', translate: 'no', text: skin.label }), state, bar)
          ui.tiles.set(skin.id, { b, pic, state, bar, painted: '' })
        }
      }
      const key = lib().LIST.filter((x) => has(x.id)).map((x) => x.id).join()
      if (s.key === key) return
      s.key = key
      const row = (title, tier) => {
        const list = lib().LIST.filter((x) => x.tier === tier)
        const mine = list.filter((x) => has(x.id))
        return list.length ? el('section', { class: 'mc-skins__part', 'data-tier': tier + 1, 'aria-label': title }, [
          el('h3', { class: 'mc-skins__title' }, [title, el('small', { text: ' ' + mine.length + ' / ' + list.length })]),
          el('div', { class: 'mc-skins__tiles' }, mine.concat(list.filter((x) => !has(x.id))).map((x) => ui.tiles.get(x.id).b))]) : null
      }
      s.grid.replaceChildren(...[...lib().TIERS.map(row), manageLink()].filter(Boolean))
    }

    // Un Skin hors de portée se devine : sa forme pleine, à la couleur des textes discrets de la feuille.
    function shade(canvas) {
      const c = canvas.getContext('2d')
      if (!c) return
      c.save()
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.globalCompositeOperation = 'source-in'
      c.fillStyle = window.getComputedStyle(ui.box).getPropertyValue('--muted').trim() || '#9a94c4'
      c.fillRect(0, 0, canvas.width, canvas.height)
      c.restore()
    }

    function drawSkin() {
      if (!ui || !shown || tab !== 'skin') return
      const s = ui.skin
      const ok = skins.ready
      s.gate.hidden = ok
      s.stage.hidden = s.grid.hidden = !ok
      if (!ok) {
        if (hero) { hero.stop(); hero = null }
        const none = who().kind === null
        s.gate.replaceChildren(none ? gate('Connecte-toi pour choisir ton Skin et garder ton or.', 'Se connecter', toSign)
          : skins.error ? gate(skins.error, 'Réessayer', () => { skins.error = ''; drawSkin(); loadSkins(true) }) : gate('Chargement…'), ...(none ? [] : [manageLink()]))
        return
      }
      buildTiles()
      const skin = find(skins.viewed)
      const mine = has(skin.id)
      const worn = mine && skin.id === skins.mine.skin
      const price = priceOf(skin)
      // Sans compte, rien ne s'achète : le Skin partirait avec la place (D-510).
      const bare = who().kind === 'guest'
      const missing = mine || bare ? 0 : Math.max(0, price - freeGold())
      // Il a l'or, mais son pari en tient une part : le dire, au lieu de « Il manque ».
      const lack = missing > 0 && (gold || 0) >= price ? heldText() : 'Il manque ' + goldText(missing)
      drawFace()
      const armed = skins.armedAt > 0
      const color = shownColor()
      s.stage.dataset.tier = String(skin.tier + 1)
      s.stage.classList.toggle('is-locked', !mine)
      s.tier.textContent = lib().TIERS[skin.tier]
      s.name.textContent = skin.label
      s.worn.hidden = !worn
      s.buy.hidden = mine
      s.buy.disabled = skins.buying || missing > 0
      s.buy.classList.toggle('is-armed', armed)
      s.buy.replaceChildren(...(skins.buying ? ['Un instant…'] : bare ? ['Créer un compte'] : missing ? [el('span', { phrase: lack })] : armed ? ['Confirmer ' + num(price), coin()] : ['Acheter ' + num(price), coin()]))
      s.buy.setAttribute('aria-label', skins.buying ? 'Achat en cours' : bare ? 'Créer un compte pour débloquer ' + skin.label : missing ? words(lack) : (armed ? 'Confirmer : ' : 'Acheter ' + skin.label + ' : ') + words(goldText(price)))
      s.cancel.hidden = !armed || skins.buying
      // Un invité ne peut pas acheter d'or : à lui, ce bouton ne promettrait rien.
      s.get.hidden = !missing || !signed()
      s.bar.hidden = !missing
      s.bar.firstElementChild.style.width = Math.max(2, Math.floor((100 * freeGold()) / Math.max(1, price))) + '%'
      s.note.replaceChildren(...[skins.pic ? ico(skins.pic) : null, skins.note ? el('span', { phrase: skins.note }) : null].filter(Boolean))
      s.note.hidden = !skins.note
      s.note.classList.toggle('is-bad', skins.bad)
      const held = []
      ui.inks.forEach((b, i) => {
        const by = holderOf(skin.id, i)
        if (by) held.push([i, by])
        // La tête de qui la tient, dans la pastille même.
        if (b.dataset.by !== by + '|' + skin.id) {
          b.dataset.by = by + '|' + skin.id
          b.firstElementChild.replaceChildren(...(by && suiteLib() ? [suiteLib().head(skin.id, i, by)] : []))
        }
        b.setAttribute('aria-pressed', String(i === color))
        b.setAttribute('aria-label', lib().COLORS[i].label + (by ? ', pris par ' + by : ''))
        b.classList.toggle('is-taken', Boolean(by))
      })
      s.held.hidden = !held.length
      s.held.replaceChildren(...held.map(([i, by]) => {
        const dot = el('span', { class: 'mc-dot', 'aria-hidden': 'true' })
        dot.style.background = inkOf(lib().COLORS[i])
        // 2.16.0 (D-614) : un pseudo ne se traduit pas, « un autre joueur » si.
        return el('span', { class: 'mc-pal' }, [dot, el('span', { translate: by === 'un autre joueur' ? null : 'no', text: by })])
      }))
      for (const [id, tile] of ui.tiles) {
        const x = find(id)
        const mineToo = has(id)
        const on = id === skins.mine.skin
        const cost = priceOf(x)
        tile.b.classList.toggle('is-locked', !mineToo)
        tile.b.classList.toggle('is-worn', on)
        const near = !mineToo && !bare && isGold(gold) && freeGold() >= cost
        const dark = !mineToo && !near
        tile.b.classList.toggle('is-near', near)
        tile.bar.hidden = !dark || bare
        tile.bar.firstElementChild.style.width = Math.floor((100 * Math.min(freeGold(), cost)) / Math.max(1, cost)) + '%'
        if (id === skins.viewed) tile.b.setAttribute('aria-current', 'true')
        else tile.b.removeAttribute('aria-current')
        tile.state.replaceChildren(...(on ? [drawn(TICK, 'mc-tick'), 'Porté'] : mineToo ? [] : [coin(), num(cost)]))
        tile.b.setAttribute('aria-label', x.label + ', ' + (on ? 'porté' : mineToo ? 'à toi' : 'verrouillé, ' + words(goldText(cost))))
        const look = colorOf(id) + (dark ? ' forme' : '')
        if (tile.painted !== look) {
          tile.painted = look
          paint(tile.pic, id, colorOf(id))
          if (dark && kit()) shade(tile.pic)
        }
      }
      if (!hero && kit()) {
        hero = kit().live(s.canvas, () => Object.assign({ skin: skins.viewed, color: shownColor() }, Date.now() < party ? { pose: 'joie' } : {}))
      } else if (hero) hero.redraw()
    }
    function note(text, bad, pic) {
      window.clearTimeout(skins.noteTimer)
      skins.note = text
      skins.pic = pic || ''
      skins.bad = Boolean(bad)
      if (text) skins.noteTimer = window.setTimeout(() => { note(''); drawSkin() }, bad ? NOTE_BAD_MS : NOTE_MS)
    }
    function disarm() {
      window.clearTimeout(skins.armTimer)
      skins.armedAt = 0
    }

    function look(id) {
      if (skins.buying) return
      disarm()
      skins.viewed = id
      skins.trial = null
      note('')
      // Même déjà porté, un toucher redemande la place : la paire a pu se libérer dans le groupe.
      if (has(id)) { skins.mine = { skin: id, colors: skins.mine.colors }; later() }
      drawSkin()
      // Écran court : le grand Skin défile avec la liste, il revient en vue.
      ui.panels.skin.scrollTop = 0
    }
    function paintWith(color) {
      if (skins.buying) return
      disarm()
      if (!has(skins.viewed)) {
        skins.trial = color
        note('Couleur à l’essai')
        return drawSkin()
      }
      skins.mine = { skin: skins.viewed, colors: { ...skins.mine.colors, [skins.viewed]: color } }
      note('')
      drawSkin()
      later()
    }

    async function buyPressed() {
      // Compte changé dans un autre onglet : ce qui se montre n'est plus à lui, rien ne part en son nom.
      if (!sameHolder()) return refresh()
      const s = find(skins.viewed)
      const at = skins
      if (who().kind === 'guest') return toSign()
      if (at.buying || has(s.id) || !isGold(gold) || freeGold() < priceOf(s)) return
      if (!at.armedAt) {
        at.armedAt = Date.now()
        at.armTimer = window.setTimeout(() => { disarm(); drawSkin() }, DISARM_MS)
        note('')
        return drawSkin()
      }
      if (Date.now() - at.armedAt < CONFIRM_MS) return
      disarm()
      at.buying = true
      drawSkin()
      try {
        const data = await call('POST', '/players/me/skins/' + encodeURIComponent(s.id), { price: priceOf(s) })
        if (at !== skins) return
        at.buying = false
        at.writes += 1
        take(data || {}, true)
        at.trial = null
        at.mine = { skin: s.id, colors: at.mine.colors }
        // L'achat équipe déjà ; un Skin acheté ailleurs entre-temps (`bought` faux) reste à porter.
        if (data && data.skin === s.id) at.saved.skin = s.id
        party = Date.now() + PARTY_MS
        ui.skin.stage.classList.remove('is-party')
        // Relance l'effet si deux achats se suivent.
        void ui.skin.stage.offsetWidth
        ui.skin.stage.classList.add('is-party')
        window.setTimeout(() => { if (Date.now() >= party) { ui.skin.stage.classList.remove('is-party'); if (hero) hero.redraw() } }, PARTY_MS + 50)
        note(s.label + ' est à toi')
        if (same()) seat(s.label + ' est à toi')
        else later()
      } catch (err) {
        if (at !== skins) return
        at.buying = false
        const data = (err && err.data) || {}
        if (Number.isInteger(data.price)) at.prices.set(s.id, data.price)
        if (isGold(data.gold)) setGold(data.gold, true)
        if (err.status === 409) note('Le prix a changé : ' + goldText(priceOf(s)), true)
        // « Il manque… » est déjà sur le bouton.
        else note(err.status === 402 ? '' : failText(err), true)
      }
      drawSkin()
    }

    const dirty = () => Object.keys(skins.mine.colors).filter((id) => skins.mine.colors[id] !== skins.saved.colors[id])
    const same = () => skins.saved.skin === skins.mine.skin && !dirty().length
    function later() {
      window.clearTimeout(skins.saveTimer)
      skins.saveTimer = window.setTimeout(save, same() ? SAVE_MS : Math.max(SAVE_MS, skins.sentAt + GAP_MS - Date.now()))
    }
    // `last` : la page se ferme, ce qui reste part même si un envoi est en vol.
    async function save(last) {
      const at = skins
      window.clearTimeout(at.saveTimer)
      at.saveTimer = 0
      if (at.saving && last !== true) return
      if (same()) return seat('')
      at.saving = true
      at.sentAt = Date.now()
      // La couleur d'un Skin non touché ici ne part pas : elle effacerait celle choisie ailleurs entre-temps.
      const skin = at.mine.skin
      const sent = Object.fromEntries(dirty().map((id) => [id, at.mine.colors[id]]))
      const { [skin]: color, ...colors } = sent
      let failed = false
      try {
        const kept = await call('PUT', '/players/me/skin', Object.assign({ skin }, color === undefined ? {} : { color }, Object.keys(colors).length ? { colors } : {}))
        if (at !== skins) return
        at.writes += 1
        const now = { ...at.saved.colors, ...sent }
        if (color === undefined && kept && lib().COLORS[kept.color]) {
          if (at.mine.colors[skin] === at.saved.colors[skin]) at.mine = { skin: at.mine.skin, colors: { ...at.mine.colors, [skin]: kept.color } }
          now[skin] = kept.color
        }
        at.saved = { skin, colors: now }
        if (same()) await seat('Enregistré')
      } catch (err) {
        if (at !== skins) return
        failed = true
        window.clearTimeout(at.saveTimer)
        at.saveTimer = 0
        if (at.viewed === at.mine.skin) at.viewed = at.saved.skin
        at.mine = { ...at.saved }
        note(failText(err), true)
        // Skin refusé alors qu'il se montrait à soi : la liste du serveur fait foi.
        if (err && err.status === 403) loadSkins(true)
        drawSkin()
      } finally {
        at.saving = false
        // Choix changé pendant l'envoi : il part à son tour.
        if (at === skins && !failed && !at.saveTimer && !same()) later()
      }
    }
    // La place dans le groupe, demandée une fois le compte écrit ; `said` : ce qui se lit si elle suit sans histoire.
    async function seat(said) {
      const at = skins
      const skin = at.mine.skin
      const color = colorOf(skin)
      let got = null
      try { got = await ask('wear', { skin, color }) } catch { /* la place garde l'ancien, le compte a le neuf */ }
      if (at !== skins || at.mine.skin !== skin || colorOf(skin) !== color) return
      const g = got || {}
      if (g.heldBy) note('Tenu par ' + String(g.heldBy) + ' : gardé à ton compte')
      else if (g.later) note(said && said !== 'Enregistré' ? said + ', pour la prochaine partie' : 'Pour la prochaine partie', false, 'sablier')
      else if (said) note(said)
      drawSkin()
    }

    function take(data, tell) {
      if (isGold(data.gold)) setGold(data.gold, tell)
      if (Array.isArray(data.owned)) skins.owned = new Set([lib().LIST[0].id, ...data.owned.filter((id) => find(id))])
    }
    // tell : or crédité hors de cette feuille, la manette doit l'apprendre.
    async function loadSkins(again, tell) {
      const at = skins
      if (who().kind === null || !lib() || (!again && Date.now() - at.readAt < REREAD_MS)) return
      const busy = () => at.saveTimer || at.saving || at.buying || at.armedAt
      if (busy()) return
      at.readAt = Date.now()
      const n = at.writes
      try {
        const data = await call('GET', '/players/me/skins')
        if (at !== skins || at.writes !== n || at.buying || !data || !Array.isArray(data.owned)) return
        take(data, tell && data.gold !== gold)
        if (data.gold === heard) sure = false
        const kept = Object.entries(data.colors || {}).filter(([id, c]) => find(id) && lib().COLORS[c])
        const shownMine = at.viewed === at.mine.skin
        at.saved = { skin: has(data.skin) ? data.skin : lib().LIST[0].id, colors: Object.fromEntries(kept) }
        if (!at.saveTimer && !at.saving) at.mine = { ...at.saved }
        if (!find(at.viewed) || shownMine) at.viewed = at.mine.skin
        at.ready = true
        at.error = ''
      } catch (err) {
        if (at !== skins) return
        // Une relecture ratée garde ce qui se montrait déjà.
        if (!at.ready) at.error = failText(err)
        at.readAt = -Infinity
      }
      drawFace()
      drawSkin()
      if (tab === 'compte' && suite && shown) drawCompte()
    }

    /* ---------- Progression ---------- */
    let indexPromise = null
    function gameIndex() {
      if (!indexPromise) indexPromise = window.fetch(INDEX_URL, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
      return indexPromise
    }
    const cardOf = (index, slug) => (own(index, slug) && index[slug] && index[slug].card) || {}
    function coverOf(index, slug) {
      const entry = own(index, slug) ? index[slug] : null
      if (!entry) return ''
      if (entry.art && typeof entry.art.cover === 'string') return '/assets/games/' + entry.art.cover
      return entry.shots ? '/assets/games/' + encodeURIComponent(slug) + '/shot-1.png' : ''
    }
    // NOTE 2026-12 (D-592, PROTOCOL §136) : seuls les jeux montrés s'ajoutent. Le jeu en cours aussi s'il est caché (groupe
    //   ouvert avant l'envoi) : le serveur tait son grade, et l'ajouter ici l'annoncerait au grade 1. Page sans ce script :
    //   tous, comme avant, car seul un grand jeu garde une progression.
    const shownGame = (card, slug) => !globalThis.ArcadianCatalogue || globalThis.ArcadianCatalogue.isShown(Object.assign({}, card, { slug }))
    // Le jeu en cours d'abord, même jamais joué ; puis les autres dans l'ordre du serveur (le plus récent en tête).
    function gamesToShow(data, index) {
      const list = Array.isArray(data.games) ? data.games.filter((g) => g && typeof g.slug === 'string') : []
      const start = data.start || {}
      const now = String(ask('game') || '')
      const fresh = Object.keys(index).filter((slug) => {
        const card = cardOf(index, slug)
        return card.save === true && shownGame(card, slug) && !list.some((g) => g.slug === slug)
      }).map((slug) => ({ slug, title: cardOf(index, slug).title || slug, wins: 0, losses: 0, grade: 1, xp: 0, next: start.next }))
      const all = list.concat(fresh)
      return all.filter((g) => g.slug === now).concat(all.filter((g) => g.slug !== now))
    }
    function gradeRow(g, index, current) {
      const card = cardOf(index, g.slug)
      const cap = card.grades && Number.isInteger(card.grades.max) && card.grades.max >= 2 ? card.grades.max : (kernel().GRADES || {}).MAX || 10
      const grade = Number.isInteger(g.grade) && g.grade >= 1 ? g.grade : 1
      const top = grade >= cap
      const known = top || (isGold(g.xp) && Number.isInteger(g.next) && g.next > 0)
      const pct = top ? 100 : known ? Math.max(0, Math.min(100, Math.floor((100 * g.xp) / g.next))) : 0
      const text = top ? 'Grade maximal' : known ? 'Encore ' + num(Math.max(0, g.next - g.xp)) + ' XP pour le grade ' + (grade + 1) : ''
      const cover = coverOf(index, g.slug)
      const stat = (name, pic, n) => el('span', { class: 'mc-game__stat' }, [ico(pic), el('strong', { text: num(isGold(n) ? n : 0) }), el('span', { class: 'mc-sr', text: ' ' + name + (n > 1 ? 's' : '') })])
      return el('article', { class: 'mc-game' + (current ? ' is-now' : ''), 'data-slug': g.slug }, [
        cover ? el('img', { class: 'mc-game__cover', src: cover, alt: '', width: '320', height: '180', loading: 'lazy' }) : null,
        el('div', { class: 'mc-game__body' }, [
          el('h3', { class: 'mc-game__title', translate: 'no', text: g.title || g.slug }),
          // Seuil inconnu (serveur d'avant) : pas de barre, plutôt qu'une barre fausse.
          el('div', { class: 'mc-game__way' }, [
            el('p', { class: 'mc-game__grade' }, [badge(grade), el('span', { class: 'mc-sr', text: 'Grade ' + grade })]),
            known ? el('div', { class: 'mc-xp', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct), 'aria-valuetext': 'Grade ' + grade + ' : ' + text }, [
              el('span', { class: 'mc-xp__track' }, [el('span', { class: 'mc-xp__fill', style: 'width:' + pct + '%' })]),
              el('span', { class: 'mc-xp__text', phrase: top ? text : num(g.xp) + ' / ' + num(g.next) + ' {xp}' }),
            ]) : null,
            known && !top ? badge(grade + 1, 'mc-badge--next') : null,
          ]),
          el('p', { class: 'mc-game__stats' }, [stat('victoire', 'coupe', g.wins), stat('défaite', 'coup', g.losses)]),
        ]),
      ])
    }
    function drawGrades() {
      if (!ui || !shown || tab !== 'progression') return
      const box = ui.grades
      const p = who()
      if (p.kind === null) return box.replaceChildren(gate('Connecte-toi pour garder ton or et tes grades.', 'Se connecter', toSign))
      if (!grades.data) {
        return box.replaceChildren(grades.error ? gate(grades.error, 'Réessayer', () => { grades.error = ''; drawGrades(); loadGrades(true) }) : gate('Chargement…'), manageLink())
      }
      const now = String(ask('game') || '')
      const due = grades.data.due
      box.replaceChildren(
        el('div', { class: 'mc-bank' }, [coin(), el('div', { class: 'mc-bank__text' }, [
          el('p', { class: 'mc-bank__line' }, [el('strong', { class: 'mc-bank__sum', text: isGold(gold) ? num(gold) : '…' }), el('span', { class: 'mc-sr', text: ' or' })]),
          // Or gagné mais retenu par une borne horaire : dit, sinon le joueur le croit perdu.
          isGold(due) && due > 0 ? el('p', { class: 'mc-bank__due', phrase: '+' + goldText(due) + ' en route' }) : null,
        ])]),
        ...gamesToShow(grades.data, grades.index || {}).map((g) => gradeRow(g, grades.index || {}, g.slug === now)),
        manageLink())
    }
    async function loadGrades(again) {
      const at = grades
      if (who().kind === null || at.busy || (!again && Date.now() - at.readAt < REREAD_MS)) return
      at.readAt = Date.now()
      at.busy = true
      const n = skins.writes
      try {
        const [data, index] = await Promise.all([call('GET', '/players/me/progress'), gameIndex()])
        if (at !== grades) return
        Object.assign(at, { data: data || {}, index, error: '' })
        ui.pics.progression.replaceChildren(badge(Math.max(1, ...((data && data.games) || []).map((g) => (Number.isInteger(g.grade) ? g.grade : 1)))))
        // Un achat fini pendant la lecture : ce solde-ci est d'avant.
        if (data && skins.writes === n && !skins.buying) setGold(data.gold)
      } catch (err) {
        if (at !== grades) return
        at.error = failText(err)
        at.readAt = -Infinity
      } finally { at.busy = false }
      drawGrades()
    }

    /* ---------- Or ---------- */
    const money = (cents) => {
      if (!shop.money) shop.money = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: shop.currency || 'EUR' })
      return shop.money.format(cents / 100)
    }
    const modeNote = () => (shop.mode === 'stripe' && shop.test ? TEST_NOTE : MODE_NOTE[shop.mode] || MODE_NOTE.vitrine)
    function setTrip(text, kind) {
      trip = text
      tripKind = kind || ''
      if (ui && ui.trip) paintTrip()
    }
    function paintTrip() {
      phrase(ui.trip, trip)
      ui.trip.hidden = !trip
      ui.trip.className = 'notice mc-trip' + (tripKind ? ' notice--' + tripKind : '')
    }

    async function loadPacks(again) {
      const at = shop
      if (!signed() || at.loading || (at.packs.length && !again)) return
      at.loading = true
      try {
        const data = await call('GET', '/shop/packs')
        if (at !== shop) return
        at.mode = data && typeof data.mode === 'string' ? data.mode : 'vitrine'
        at.test = Boolean(data && data.test === true)
        at.currency = data && /^[A-Z]{3}$/.test(data.currency) ? data.currency : 'EUR'
        at.packs = (Array.isArray(data && data.packs) ? data.packs : []).map((p) => cleanPack(p)).filter(Boolean)
        at.error = at.packs.length ? '' : 'Aucun pack à montrer pour l’instant.'
      } catch (err) {
        if (at !== shop) return
        at.error = err && err.status === 404 ? 'La boutique n’est pas encore ouverte sur ce serveur.' : failText(err)
      } finally { at.loading = false }
      if (!order && !done) drawShop()
    }

    function drawShop() {
      if (!ui || !shown || tab !== 'or') return
      drawBuy()
      drawParts()
    }
    function drawBuy() {
      const box = ui.shop
      const p = who()
      ui.trip = el('p', { class: 'notice mc-trip', role: 'status' })
      paintTrip()
      if (done || !order || !signed()) { ui.foot.hidden = true; ui.foot.replaceChildren() }
      if (done) return drawDone()
      if (!signed()) {
        box.replaceChildren(el('div', { class: 'mc-gate' }, [
          packArt('tresor', 4),
          el('p', { class: 'mc-gate__text', text: 'L’or s’achète avec un compte.' }),
          button('btn btn--primary', p.kind === 'guest' ? 'Créer un compte' : 'Se connecter', toSign),
        ]))
        return
      }
      if (order) return drawOrder()
      if (!shop.packs.length) {
        box.replaceChildren(ui.trip, shop.error ? gate(shop.error, 'Réessayer', () => { shop.error = ''; drawShop(); loadPacks(true) }) : gate('Chargement…'), manageLink())
        return
      }
      box.replaceChildren(ui.trip,
        el('div', { class: 'mc-packs' }, shop.packs.map((pack, i) => {
          const b = button('mc-pack' + (pack.best ? ' is-best' : ''), '', () => openOrder(pack), { 'data-pack': pack.id, 'aria-label': pack.name + ', ' + words(goldText(pack.gold)) + ' pour ' + money(pack.price_cents) + (pack.best ? ', le plus choisi' : '') })
          b.append(packArt(pack.id, i), el('span', { class: 'mc-pack__text' }, [
            el('span', { class: 'mc-pack__name', text: pack.name }), el('strong', { class: 'mc-pack__gold', phrase: goldText(pack.gold) }),
            pack.best ? el('span', { class: 'mc-pack__best', text: 'Le plus choisi' }) : null]),
          el('span', { class: 'mc-pack__price', text: money(pack.price_cents) }))
          return b
        })),
        el('p', { class: 'mc-shop__mode', text: modeNote() }), manageLink())
    }

    function openOrder(pack) {
      done = null
      const t = readTrip()
      const open = owing && t && String(t.id) === String(owing.id) ? owing : null
      // Le même pack, pas encore payé : la même commande, jamais une seconde.
      const again = open && open.pack.id === pack.id
      order = again ? open : { pack, idem: newIdem(), code: '', cents: pack.price_cents, left: false, id: null, note: '', noteKind: '', opened: false }
      setTrip('')
      drawShop()
      sayOrder(open && !again ? 'Un autre paiement attend déjà.' : '')
      ui.shop.scrollTop = 0
      order.ui.title.focus({ preventScroll: true })
    }
    function leaveOrder() {
      if (shop.busy) return
      const id = order && order.pack.id
      order = done = null
      drawShop()
      const again = [...ui.shop.querySelectorAll('.mc-pack')].find((b) => b.dataset.pack === id)
      if (again) again.focus({ preventScroll: true })
    }
    function sayField(input, box, text, ok) {
      box.textContent = text
      box.hidden = !text
      box.classList.toggle('is-ok', Boolean(ok))
      if (text && !ok) input.setAttribute('aria-invalid', 'true')
      else input.removeAttribute('aria-invalid')
    }
    function sayOrder(text, kind) {
      if (!order) return
      Object.assign(order, { note: text, noteKind: kind || '' })
      const n = order.ui.note
      n.textContent = text
      n.className = 'notice mc-order__note' + (kind ? ' notice--' + kind : '')
      n.hidden = !text
    }
    // Un seul écran de commande, bâti une fois : le redessiner viderait la case et le code en cours de frappe.
    function drawOrder() {
      if (!order.ui) buildOrder()
      ui.shop.replaceChildren(ui.trip, order.ui.box)
      ui.foot.replaceChildren(...order.ui.foot)
      ui.foot.hidden = false
      drawOrderGold()
      drawPrice()
    }
    function buildOrder() {
      const o = order
      const u = o.ui = {
        title: el('h3', { class: 'mc-order__title', tabindex: '-1', text: o.pack.name }),
        price: el('dd', {}), had: el('dd', {}), after: el('dd', {}),
        mode: el('p', { class: 'mc-shop__mode' }),
        note: el('p', { class: 'notice mc-order__note', role: 'status', hidden: true }),
        back: button('btn mc-order__back', 'Retour', leaveOrder),
        pay: button('btn btn--primary mc-order__pay', '', () => { pay() }, { id: 'mc-pay' }),
      }
      const row = (label, dd, cls) => el('div', { class: 'mc-order__row' + (cls || '') }, [el('dt', { text: label }), dd])
      const deal = el('div', { class: 'mc-order__side' }, [
        el('div', { class: 'mc-order__pack' }, [packArt(o.pack.id, Math.max(0, shop.packs.indexOf(o.pack))), el('div', {}, [u.title, el('p', { class: 'mc-order__gold' }, [el('strong', { phrase: goldText(o.pack.gold) })])])]),
        el('dl', { class: 'mc-order__facts' }, [row('Prix TTC', u.price, ' is-price'), row('Solde avant', u.had), row('Solde après', u.after, ' is-after')]),
      ])
      const asks = el('div', { class: 'mc-order__side' }, [...(shop.mode === 'stripe' ? [buildCode(u), buildTerms(u)] : []), u.mode])
      u.box = el('div', { class: 'mc-order' }, [deal, asks])
      u.foot = [u.note, el('div', { class: 'mc-order__acts' }, [u.back, u.pay])]
    }
    function buildCode(u) {
      u.code = el('input', { class: 'input mc-order__input', id: 'mc-code', type: 'text', maxlength: '24', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', enterkeyhint: 'done', 'aria-describedby': 'mc-code-said' })
      u.use = button('btn', 'Appliquer', () => { applyCode() })
      u.said = el('p', { class: 'mc-order__said', id: 'mc-code-said', role: 'status', hidden: true })
      u.code.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyCode() } })
      return (u.codeBox = el('details', { class: 'mc-order__code' }, [el('summary', { text: 'Code' }),
        el('label', { class: 'mc-sr', for: 'mc-code', text: 'Code de réduction' }), el('div', { class: 'mc-order__code-row' }, [u.code, u.use]), u.said]))
    }
    function buildTerms(u) {
      u.terms = el('input', { type: 'checkbox', id: 'mc-terms', 'aria-describedby': 'mc-terms-said' })
      u.termsSaid = el('p', { class: 'mc-order__said', id: 'mc-terms-said', role: 'alert', hidden: true })
      u.waiver = el('span', { text: ' Je demande la livraison immédiate de l’or et je renonce à mon droit de rétractation de 14 jours.' })
      u.terms.addEventListener('change', () => { if (u.terms.checked) sayField(u.terms, u.termsSaid, '') })
      return el('div', { class: 'mc-order__terms' }, [el('label', { class: 'mc-order__check', for: 'mc-terms' }, [u.terms,
        el('span', {}, ['J’accepte les ', el('a', { href: TERMS_URL, target: '_blank', rel: 'noopener', text: 'conditions de vente' }), '.', u.waiver])]), u.termsSaid])
    }
    function drawOrderGold() {
      if (!order || !order.ui) return
      phrase(order.ui.had, isGold(gold) ? goldText(gold) : '…')
      phrase(order.ui.after, isGold(gold) ? goldText(gold + order.pack.gold) : '…')
    }
    function drawPrice() {
      const { ui: u, cents, pack } = order
      const free = cents === 0
      u.price.replaceChildren(...(cents < pack.price_cents ? [el('s', { text: money(pack.price_cents) }), ' '] : []), free ? 'Gratuit' : money(cents))
      phrase(u.pay, shop.busy ? 'Un instant…' : order.left ? 'Rouvrir le paiement' : free ? 'Recevoir ' + goldText(pack.gold) : 'Payer ' + money(cents))
      u.pay.disabled = shop.busy
      u.back.disabled = shop.busy
      u.mode.textContent = free ? FREE_NOTE : modeNote()
      if (u.terms) {
        // Pas de rétractation sans achat. Dans l'autre sens, la case se vide : la renonciation n'a pas été lue.
        if (!free && u.waiver.hidden) u.terms.checked = false
        u.waiver.hidden = free
        u.code.disabled = u.use.disabled = order.left || shop.busy || Boolean(order.coding)
      }
    }
    const typedCode = () => (order && order.ui.code ? order.ui.code.value.replace(/\s+/g, '').toUpperCase() : '')

    // Rend vrai si le prix montré est celui du code saisi. Le prix remisé vient du serveur, jamais d'un calcul d'ici.
    async function applyCode() {
      const o = order
      const code = typedCode()
      if (!o || o.coding || o.left) return false
      if (code === o.code) return true
      o.coding = true
      drawPrice()
      const u = o.ui
      try {
        const data = code ? await call('GET', '/shop/packs?code=' + encodeURIComponent(code)) : null
        const priced = code ? cleanPack(((data && data.packs) || []).find((p) => p && p.id === o.pack.id), true) : o.pack
        if (!priced || (code && !(data && data.code))) throw Object.assign(new Error('Ce code n’a pas pu être vérifié. Réessaie.'), { status: 200 })
        Object.assign(o, { code, idem: newIdem(), cents: priced.price_cents })
        sayField(u.code, u.said, !code ? '' : 'Code ' + code + ' appliqué : ' + (priced.price_cents === 0 ? 'c’est gratuit.' : '−' + num(data.code.off) + ' %.'), true)
        return true
      } catch (err) {
        // Le prix plein revient : un ancien code resté compté sous un code refusé tromperait.
        Object.assign(o, { code: '', idem: newIdem(), cents: o.pack.price_cents })
        sayField(u.code, u.said, codeOf(err) === 'BAD_CODE' ? REFUSALS.BAD_CODE : failText(err))
        u.codeBox.open = true
        return false
      } finally {
        o.coding = false
        if (order === o) drawPrice()
      }
    }
    const codeOf = (err) => (err && (err.code || (err.data && err.data.error))) || ''

    // Ouvert dans le geste, vide : après une attente, le navigateur le refuserait.
    function openTab() {
      let w = null
      try { w = window.open('', '_blank') } catch { return null }
      if (!w || w.closed) return null
      try {
        w.opener = null
        // Un onglet à part : la traduction de cette page ne l'atteint pas (D-614).
        const L = globalThis.ArcadianLangue, dit = (text) => (L ? L.t(text) : text)
        w.document.title = dit('Paiement')
        const b = w.document.body
        b.textContent = dit(TRIP.leaving)
        Object.assign(b.style, { background: '#141233', color: '#F1EEFC', font: '700 20px system-ui, sans-serif', textAlign: 'center', padding: '30vh 24px 0' })
      } catch { /* onglet sans document lisible : il reste blanc un instant */ }
      return w
    }
    const shut = (w) => { try { if (w) w.close() } catch { /* déjà fermé */ } }

    async function pay() {
      if (!sameHolder()) return refresh()
      const o = order
      if (!o || shop.busy || o.coding) return
      const u = o.ui
      if (u.terms && !u.terms.checked) {
        sayField(u.terms, u.termsSaid, o.cents === 0 ? 'Coche cette case pour recevoir ton or.' : 'Coche cette case pour payer.')
        u.terms.focus()
        // Sur un petit écran, le reproche tombe sous la case, hors de vue.
        ui.shop.scrollTop = ui.shop.scrollHeight
        return
      }
      // Code tapé mais pas appliqué : le prix change sous les yeux du joueur, qui confirme par un second appui.
      if (u.code && !o.left && typedCode() !== o.code) {
        if (await applyCode()) sayOrder(o.cents === 0 ? 'C’est gratuit. Appuie encore pour recevoir ton or.' : 'Prix mis à jour : ' + money(o.cents) + '. Appuie encore pour payer.')
        return
      }
      const at = shop
      const leaving = at.mode === 'stripe' && o.cents > 0
      const page = leaving ? openTab() : null
      const body = { pack: o.pack.id, idem: o.idem, from: 'manette' }
      if (u.terms) body.terms = true
      if (o.code) body.code = o.code
      // Langue de l'écran, pour que la page de paiement parle la même (D-614).
      if (globalThis.ArcadianLangue && globalThis.ArcadianLangue.code() !== 'fr') body.lang = globalThis.ArcadianLangue.code()
      at.busy = true
      setTrip('')
      drawPrice()
      sayOrder(o.cents === 0 ? 'Envoi de ton or…' : leaving ? TRIP.leaving : 'Paiement en cours…')
      const free = () => { at.busy = false; if (order === o) drawPrice() }
      try {
        const data = await call('POST', '/shop/checkout', body)
        // Autre compte connecté entre-temps : cette commande n'est plus celle de la feuille.
        if (at !== shop || order !== o) return shut(page)
        const bought = (data && data.purchase) || {}
        const given = bought.status === 'paid' && bought.price_cents === 0 && isGold(data.gold)
        if (bought.mode !== 'stripe' || given) {
          shut(page)
          at.busy = false
          return finish(data)
        }
        // Même clé rejouée après un paiement : plus d'adresse. Le serveur dit où en est l'achat.
        if (!data.url && bought.status !== 'failed') {
          shut(page)
          writeTrip({ id: bought.id, gold })
          o.id = bought.id
          tired = false
          free()
          sayOrder('')
          return follow()
        }
        if (!isPayUrl(data.url)) {
          shut(page)
          // Commande morte ou adresse refusée : jamais partie, donc une clé neuve ne peut rien doubler.
          Object.assign(o, { idem: newIdem(), left: false })
          free()
          return sayOrder(TRIP.badUrl, 'error')
        }
        // Onglet refermé pendant l'attente : le joueur a changé d'avis, on ne l'emmène nulle part.
        if (page && page.closed) {
          Object.assign(o, { left: true, id: bought.id })
          free()
          return sayOrder('')
        }
        takeBack()
        tired = false
        writeTrip({ id: bought.id, gold })
        // La commande garde sa clé : « Rouvrir le paiement » ramène à la même page, jamais à une seconde commande.
        Object.assign(o, { left: true, id: bought.id })
        owing = o
        ask('leaveToPay')
        free()
        sayOrder(TRIP.away)
        if (!page) return window.location.assign(data.url)
        // /achat.html s'ouvre dans cet onglet-là : l'achat à relire l'y attend.
        try { writeTrip({ id: bought.id, gold }, page.sessionStorage) } catch { /* il le retrouvera dans l'historique */ }
        page.location.replace(data.url)
      } catch (err) {
        shut(page)
        if (at !== shop || order !== o) return
        const code = codeOf(err)
        // Classée sans suite par le serveur, sans adresse : la relance en ouvre une autre. Partie payer une première fois,
        // elle garde sa clé : une commande neuve pourrait faire payer deux fois.
        if ((code === 'SHOP_PAY_DOWN' || code === 'SHOP_ORDER_CLOSED') && !o.left) o.idem = newIdem()
        free()
        if (code === 'SHOP_PAY_DOWN' && o.left) return sayOrder(TRIP.unknown, 'error')
        if (code === 'SHOP_NOT_OPEN' || code === 'SHOP_STRIPE_PENDING') return sayOrder(REFUSALS[code])
        const status = (err && err.status) || 0
        const retry = code !== 'SHOP_PAY_DOWN' && (status === 0 || status >= 500) ? ' Tu peux réessayer : cette commande ne sera comptée qu’une fois.' : ''
        sayOrder((REFUSALS[code] || failText(err)) + retry, 'error')
      }
    }

    // Une nouvelle d'achat sûre : le serveur l'a dite. Feuille fermée en pleine partie, elle attend la prochaine ouverture.
    function finish(data) {
      const bought = (data && data.purchase) || {}
      done = { gold: isGold(bought.gold) ? bought.gold : 0, mode: bought.mode, free: bought.price_cents === 0 }
      order = owing = null
      skins.writes += 1
      part = 'acheter'
      setTrip('')
      if (shown && tab === 'or') drawShop()
      if (data && isGold(data.gold)) setGold(data.gold, 'monte')
    }
    function drawDone() {
      const d = done
      const title = el('h3', { class: 'mc-done__title', tabindex: '-1', text: d.mode !== 'stripe' ? 'Crédité' : d.free ? 'C’est à toi' : 'Paiement reçu' })
      ui.shop.replaceChildren(el('div', { class: 'mc-done', role: 'status' }, [
        rain(), coin(), title,
        el('p', { class: 'mc-done__gain' }, ['+' + num(d.gold), el('span', { class: 'mc-sr', text: ' or' })]),
        d.mode === 'essai' ? el('p', { class: 'mc-shop__mode', text: MODE_NOTE.essai }) : d.mode === 'stripe' && !d.free && shop.test ? el('p', { class: 'mc-shop__mode', text: TEST_NOTE }) : null,
        el('div', { class: 'mc-order__acts' }, [button('btn', 'Fermer', leaveOrder), button('btn btn--primary', 'Choisir un Skin', () => { done = null; show('skin') })]),
      ]))
      title.focus({ preventScroll: true })
    }

    /* Suit l'achat gardé jusqu'à ce que le serveur le dise réglé. Une lecture ratée se retente ; seuls un jeton refusé et un
       achat inconnu arrêtent. La commande reste touchable pendant ce temps : un joueur revenu sans payer peut rouvrir. */
    async function follow() {
      const t = readTrip()
      if (!t || following || tired || !signed()) return
      // Annulé : relu une fois par retour, sans un mot tant que rien n'a changé.
      const quiet = t.off === true
      if (quiet && Date.now() - quietAt < FOLLOW_EVERY_MS) return
      quietAt = Date.now()
      following = true
      const key = holder
      const until = Date.now() + FOLLOW_MAX_MS
      if (!quiet) {
        if (order && order.left) sayOrder('')
        setTrip(TRIP.waiting)
      }
      const stop = (text, kind) => { if (quiet) return; if (order && order.left) sayOrder(''); setTrip(text, kind) }
      try {
        for (;;) {
          let data = null
          try {
            data = await call('GET', '/shop/purchases/' + encodeURIComponent(t.id))
          } catch (err) {
            if (key !== holder) return
            if (err && err.status === 401) return stop(TRIP.expired, 'error')
            if (err && err.status === 404) { writeTrip(null); return stop(TRIP.lost) }
          }
          // Autre compte, ou autre achat parti entre-temps : cette réponse ne se montre plus.
          const now = readTrip()
          if (key !== holder || !now || String(now.id) !== String(t.id)) return quiet ? undefined : setTrip('')
          const bought = (data && data.purchase) || {}
          if (bought.status === 'paid') {
            writeTrip(null)
            takeBack()
            if (!isGold(gold) && isGold(t.gold)) gold = t.gold
            const other = order && String(order.id) !== String(t.id)
            if (other) {
              // Une autre commande ouverte garde l'écran : la nouvelle se lit au-dessus.
              if (isGold(data.gold)) setGold(data.gold, 'monte')
              return setTrip('Paiement reçu : +' + goldText(bought.gold), 'ok')
            }
            finish(data)
            if (!shown && !ask('playing')) open('or')
            return
          }
          if (bought.status && bought.status !== 'pending') {
            writeTrip(null)
            owing = null
            // Classée sans suite : la clé ne sert plus à rien, la suivante ne peut rien doubler.
            if (order && String(order.id) === String(t.id)) { Object.assign(order, { left: false, idem: newIdem(), id: null }); if (order.ui) drawPrice() }
            if (isGold(data.gold)) setGold(data.gold, true)
            return stop(bought.status === 'failed' ? TRIP.failed : TRIP.refunded)
          }
          const back = takeBack()
          if (back && back.id !== String(t.id)) { if (back.etat === 'paye') paidElsewhere() }
          else if (back && back.etat === 'annule') { tired = true; writeTrip({ ...t, off: true }); return stop(TRIP.cancelled) }
          if (quiet) { tired = true; return }
          if (Date.now() >= until) { tired = true; return stop(TRIP.late) }
          await sleep(FOLLOW_EVERY_MS)
          if (document.visibilityState === 'hidden') return setTrip('')
        }
      } finally { following = false }
    }
    // Un autre achat que celui qu'on suit est payé : le serveur dit le solde, la manette l'apprend.
    function paidElsewhere() {
      skins.readAt = -Infinity
      loadSkins(true, true)
    }
    // Revenu devant : un achat gardé se relit ; sans achat, rien ne part.
    function resume() {
      if (document.visibilityState === 'hidden') return
      if (!readTrip()) {
        if (!signed()) return
        const back = takeBack()
        if (back && back.etat === 'paye') paidElsewhere()
        return
      }
      sameHolder()
      follow()
    }

    /* ---------- Vie de la feuille ---------- */
    function update(state) {
      const s = state || {}
      const kept = sameHolder()
      if (s.taken && typeof s.taken === 'object') taken = s.taken
      if (isGold(s.gold)) heard = s.gold
      if (isGold(s.gold) && !skins.buying && !shop.busy) {
        if (!sure) setGold(s.gold)
        else if (s.gold !== gold) { skins.readAt = -Infinity; if (shown) loadSkins(true) }
      }
      // Or reçu d'un joueur du groupe : le compte dit combien, jamais une addition d'ici.
      if (s.gift) {
        skins.readAt = -Infinity
        if (shown) loadSkins(true)
        else gold = null
      }
      // Un choix ou un grade changés ailleurs : la manette le signale, le serveur dit lequel (une seule vérité).
      const moved = (a, b) => (s[a] !== undefined && s[a] !== told[a]) || (s[b] !== undefined && s[b] !== told[b])
      const skinMoved = moved('skin', 'color')
      const gradeMoved = moved('grade', 'xp')
      for (const k of ['skin', 'color', 'grade', 'xp']) if (s[k] !== undefined) told[k] = s[k]
      if (skinMoved) skins.readAt = -Infinity
      if (gradeMoved) grades.readAt = -Infinity
      if (!shown) return resume()
      drawNews()
      if (!kept) return refresh()
      if (suite) suite.update(s)
      drawSkin()
      if (skinMoved && tab === 'skin') loadSkins()
      if (gradeMoved && tab === 'progression') loadGrades()
      resume()
    }

    function comeBack() {
      if (document.visibilityState === 'hidden') {
        // 2.14.8 (D-549, PROTOCOL §125.4) : même règle que la page du compte : un téléphone rangé peut mourir sans `pagehide`.
        if (skins.saveTimer) save(true)
        return
      }
      tired = false
      resume()
      if (shown) refresh()
    }
    document.addEventListener('visibilitychange', comeBack)
    window.addEventListener('focus', () => { tired = false; resume() })
    window.addEventListener('storage', (e) => { if (e.key === BACK_KEY) { tired = false; resume() } })
    window.addEventListener('pageshow', (e) => { if (e.persisted) comeBack() })
    window.addEventListener('pagehide', () => { if (skins.saveTimer || skins.saving) save(true) })
    reset()
    // Page rechargée après un paiement dans le même onglet : la manette finit d'abord de se monter.
    window.setTimeout(resume, 0)

    return { open, close, update, news: drawNews, isOpen: () => shown, paying: () => shop.busy || Boolean(readTrip() && !readTrip().off) }
  }

  globalThis.ArcadianMonCompte = { create }
})()
