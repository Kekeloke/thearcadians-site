/*
   Rôle : retour d'un paiement parti d'une manette (web/achat.html, 2.14.5, D-494, PROTOCOL §100) : dit où en est l'achat,
     combien d'or est arrivé, puis rend le joueur à sa manette.
   Contrat : l'achat est celui que la manette a posé dans cet onglet (sessionStorage `arcadian.achat`, { id }), sinon le dernier
     achat payant de moins d'une heure (GET /api/shop/history) ; GET /api/shop/purchases/:id relu jusqu'au statut final ;
     GET /api/shop/packs (champ `test`). Jeton du joueur dans `arcadian.player`, en en-tête seulement. Annulé ou payé, il
     se dit à la manette, avec son numéro, par localStorage `arcadian.achat.retour` (mon-compte.js) : elle relit le serveur.
   Invariants :
     - rien n'est cru sur l'adresse : « Paiement reçu » ne se lit que si le serveur dit l'achat payé, quel que soit ?achat= ;
       le paramètre ne choisit que les mots d'un achat encore en attente (attendre, ou « Achat annulé ») ;
     - la page n'écrit ni compte, ni salle, ni or, et n'efface pas l'achat gardé : payé dans l'onglet même de la manette, elle
       a encore à le relire ;
     - tout texte du serveur passe par textContent.
   NOTE 2026-12 : une appli posée sur l'écran d'accueil d'un iPhone paie dans une page qui ne partage pas son stockage : sans
     jeton, la page ne dit rien de l'achat et renvoie à la manette.
   Testé par : scripts/test-achat.js.
*/
(() => {
  const api = window.ArcadianAPI
  const PLAYER_KEY = 'arcadian.player'
  // Place gardée par la manette (controller.js, STORE_PREFIX + 'seat').
  const SEAT_KEY = 'arcadian.pad.seat'
  const TRIP_KEY = 'arcadian.achat'
  const BACK_KEY = 'arcadian.achat.retour'
  const CODE_RE = /^[A-HJ-NP-Z]{4}$/
  const FOLLOW_EVERY_MS = 1500
  const FOLLOW_MAX_MS = 40000
  const RECENT_MS = 3600000
  const CLOSE_WAIT_MS = 400
  const $ = (id) => document.getElementById(id)
  const frNumber = new Intl.NumberFormat('fr-FR')
  // 2.14.8 (D-556) : la pièce à la place du mot « or » (or-dessins.js, chargé avant).
  const { orXp } = window.ArcadianGoldArt
  const num = (n) => frNumber.format(n).replace(/\u202f/g, '\u00a0')
  const sleep = (ms) => new Promise((resolve) => { window.setTimeout(resolve, ms) })

  const SAY = {
    wait: ['Confirmation du paiement…', ''],
    late: ['Paiement en cours', 'Ton or arrive tout seul dès que le paiement est confirmé. Tu peux retourner jouer.'],
    cancelled: ['Achat annulé', 'Rien n’est débité.'],
    failed: ['Paiement refusé', 'Rien n’est débité.'],
    refunded: ['Achat remboursé', ''],
    other: ['Autre compte', 'Cet achat est sur un autre compte. Reconnecte-toi avec celui qui a acheté.'],
    none: ['Aucun achat récent', 'Pour acheter de l’or, ouvre « Mon compte » sur ta manette.'],
    apart: ['Retourne à ta manette', 'Ton or s’y affiche dès que le paiement est confirmé.'],
  }
  function show(key, state) {
    $('achat').dataset.state = state || 'none'
    $('achat-title').textContent = SAY[key][0]
    $('achat-text').textContent = SAY[key][1]
    $('achat-gold').hidden = true
  }

  function readJson(key) {
    try { return JSON.parse(window.localStorage.getItem(key) || 'null') } catch { return null }
  }
  function token() {
    const p = readJson(PLAYER_KEY)
    return p && typeof p.token === 'string' && p.token && !(Number.isFinite(p.exp) && p.exp < Date.now()) ? p.token : ''
  }

  function tripId() {
    try {
      const t = JSON.parse(window.sessionStorage.getItem(TRIP_KEY) || 'null')
      return t && /^\d{1,15}$/.test(String(t.id)) ? String(t.id) : null
    } catch { return null }
  }

  // Rend le corps, ou null pour toute panne qui se retente ; lève { stop } quand relire ne changera rien.
  async function read(path) {
    const key = token()
    if (!key) throw Object.assign(new Error('compte'), { stop: 'apart' })
    let res
    try {
      res = await fetch(api.url(path), { cache: 'no-store', headers: { Accept: 'application/json', Authorization: 'Bearer ' + key } })
    } catch { return null }
    if (res.status === 401 || res.status === 403) throw Object.assign(new Error('compte'), { stop: 'apart' })
    // Achat posé par la manette, inconnu de ce compte : quelqu'un vient peut-être de payer, on ne l'invite pas à recommencer.
    if (res.status === 404) throw Object.assign(new Error('achat'), { stop: tripId() ? 'other' : 'none' })
    if (!res.ok) return null
    try { return await res.json() } catch { return null }
  }

  // L'adresse est nettoyée aussitôt : un rechargement relit l'achat, sans rejouer « annulé » sur un achat payé depuis.
  function takeReturn() {
    const url = new URL(window.location.href)
    const back = url.searchParams.get('achat')
    if (back === null) return ''
    window.history.replaceState(null, '', url.pathname)
    return back === 'merci' || back === 'annule' ? back : ''
  }

  function tell(id, etat) {
    try { window.localStorage.setItem(BACK_KEY, JSON.stringify({ id: String(id), etat })) } catch { /* la manette relira à son retour */ }
  }

  async function showPaid(data) {
    const gold = data.purchase.gold
    let test = false
    try { test = (await (await fetch(api.url('/shop/packs'), { cache: 'no-store' })).json()).test === true } catch { /* mention en moins */ }
    $('achat').dataset.state = 'paid'
    $('achat-title').textContent = 'Paiement reçu'
    if (Number.isInteger(gold) && gold > 0) {
      orXp.fill($('achat-gold'), '+{n} {or}', { n: num(gold) })
      $('achat-gold').hidden = false
    }
    const words = Number.isInteger(data.gold) ? ['Tu as maintenant ' + num(data.gold) + ' {or}.'] : []
    if (test) words.push('Paiement d’essai : aucun argent n’est débité.')
    orXp.fill($('achat-text'), words.join(' '))
  }

  const lastOrder = (rows) => (Array.isArray(rows) ? rows : [])
    .find((p) => p && p.mode === 'stripe' && p.price_cents !== 0 && Date.now() - Date.parse(p.at) < RECENT_MS)

  async function follow(back) {
    try { await api.wake() } catch { /* injoignable : chaque lecture se retente */ }
    const until = Date.now() + FOLLOW_MAX_MS
    let id = tripId()
    for (;;) {
      if (id === null) {
        const list = await read('/shop/history')
        if (list) {
          const row = lastOrder(list.purchases)
          if (!row) return show('none')
          id = row.id
        }
      }
      const data = id === null ? null : await read('/shop/purchases/' + encodeURIComponent(id))
      const status = data && data.purchase && data.purchase.status
      if (status === 'paid') { tell(id, 'paye'); return showPaid(data) }
      if (status === 'pending' && back === 'annule') {
        tell(id, 'annule')
        return show('cancelled')
      }
      if (status && status !== 'pending') return show(status === 'failed' ? 'failed' : 'refunded')
      if (Date.now() >= until || (status === 'pending' && back !== 'merci')) return show('late', 'wait')
      await sleep(FOLLOW_EVERY_MS)
    }
  }

  function padUrl() {
    const seat = readJson(SEAT_KEY)
    const code = seat && typeof seat.code === 'string' && CODE_RE.test(seat.code) ? seat.code : ''
    return '/c.html' + (code ? '?r=' + code : '')
  }

  // Onglet ouvert par la manette : le fermer la rend telle quelle, sans la recharger. Un navigateur qui refuse de le fermer
  //   (page de Stripe passée entre-temps, ou paiement fait dans l'onglet même de la manette) laisse la page en place.
  $('achat-back').addEventListener('click', () => {
    window.close()
    window.setTimeout(() => { window.location.assign(padUrl()) }, CLOSE_WAIT_MS)
  })

  follow(takeReturn()).catch((err) => { show(err && err.stop ? err.stop : 'late', err && err.stop ? 'none' : 'wait') })
})()
