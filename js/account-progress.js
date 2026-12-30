/*
   Rôle : ce qui compte pour le joueur sur la page du compte : son or en tête, ses grades jeu par jeu, ses parties, ses
     groupes et ses rivaux (2.13.3, E23, PROTOCOL §78 ; avant : §36.6, §41.6 ; SPEC §32, D-04).
   NOTE 2026-12 (lot S7, S7-11) : « session » devient « groupe » dans les textes ; l'API garde ses routes /sessions.
   Contrat : lit le jeton de joueur rangé par la connexion Google (localStorage `arcadian.player`, { token, name, exp }),
     jamais celui d'un invité, qui n'a pas de page (2.14.5, D-510, PROTOCOL §104 ; compte du téléphone DEPRECATED 2026-12) ;
     GET /api/players/me/progress, /players/me/activity et /players/me/sessions ; renomme (PATCH), oublie (DELETE) un groupe ; efface la
     progression (DELETE /api/players/me). Un 401 pose `arcadian.player.lost` ({ reason, at }) et oublie le jeton.
     Expose window.ArcadianProgress = { hasPlayer, eraseAll, signIn } (account.js, account-skins.js).
     NOTE 2026-12 (2.14.0, D-401, PROTOCOL §88) : le joueur connecté par un nom de compte et un mot de passe est rangé sous
     la même clé que Google ; signIn() dit lequel ('google', 'compte' ou ''), lu dans l'étiquette `k` du jeton.
   Invariants : tout texte venu du serveur passe par textContent ; le jeton ne part qu'en en-tête Authorization ; un jeu
     qui garde la progression paraît au grade 1 avant la première partie (seuil dit par le serveur, `start`), jamais en
     cas d'échec, où l'on ne montre pas un grade que l'on ignore.
   NOTE 2026-12 (2.13) : fichier à part d'account.js, pour que la page du compte garde ses crédits et ses jeux même
     sans joueur Google ; le lot W1a n'en fait que le style (classes acct-progress*, acct-session*).
*/
(() => {
  const api = window.ArcadianAPI
  const PLAYER_KEY = 'arcadian.player'
  const LOST_KEY = 'arcadian.player.lost'
  const NAME_MAX = 32
  const RENAME_MS = 15000
  const ERASE_WORD = 'SUPPRIMER'
  // 2.16.0 (D-614) : un pseudo ne se traduit pas, sauf ceux que le serveur ou l'écran donnent à qui n'en a pas.
  const nomTenu = (name) => (/^(HÔTE|Joueur|JOUEUR)( \d+)?$/.test(String(name || '')) ? null : 'no')
  const INDEX_URL = '/assets/games/index.json'
  const dayFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })
  const momentFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
  // L'espace fine d'Intl (U+202F) disparaît presque dans Plus Jakarta Sans : « 12 450 » se lisait « 12450 ».
  const frNumber = new Intl.NumberFormat('fr-FR')
  const numberFormat = { format: (n) => frNumber.format(n).replace(/\u202f/g, '\u00a0') }
  const ROUNDS_FIRST = 5
  // « 23 déc. 21:40 » : la ligne d'une partie tient sur un téléphone.
  const roundFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  const $ = (id) => document.getElementById(id)

  function el(tag, props, children) {
    const node = document.createElement(tag)
    for (const [key, value] of Object.entries(props || {})) {
      if (value == null || value === false) continue
      if (key === 'text') node.textContent = value
      // `mots` (2.14.8, D-556) : [phrase à jeton, valeurs] ; l'or et l'XP se montrent en dessins (orXp), une valeur reste du texte.
      else if (key === 'mots') window.ArcadianGoldArt.orXp.fill(node, value[0], value[1])
      else node.setAttribute(key, value)
    }
    for (const child of children || []) if (child) node.append(child)
    return node
  }

  function readJson(key) {
    try { return JSON.parse(window.localStorage.getItem(key) || 'null') } catch { return null }
  }
  function writeKey(key, value) {
    try {
      if (value === null) window.localStorage.removeItem(key)
      else window.localStorage.setItem(key, JSON.stringify(value))
    } catch { /* stockage refusé : rien à garder */ }
  }

  function player() {
    const p = readJson(PLAYER_KEY)
    if (!p || typeof p.token !== 'string' || !p.token) return null
    return Number.isFinite(p.exp) && p.exp < Date.now() ? null : p
  }
  const account = () => { const p = player(); return p ? { token: p.token, kind: signIn() } : null }
  const hasPlayer = () => Boolean(player())

  const claimsOf = (token) => {
    try {
      const part = String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
      return JSON.parse(atob(part + '='.repeat((4 - (part.length % 4)) % 4))) || {}
    } catch { return {} }
  }
  function signIn() {
    const p = player()
    return p ? (claimsOf(p.token).k === 'compte' ? 'compte' : 'google') : ''
  }
  // Jeton rendu neuf par le serveur (§72.2), ou après un changement de mot de passe, qui ferme les autres : pour le même
  // compte seulement.
  function renew(token) {
    const { sub, exp } = claimsOf(token)
    const p = readJson(PLAYER_KEY)
    if (!sub || !Number.isFinite(exp) || !p || !p.token || p.token === token || claimsOf(p.token).sub !== sub) return
    writeKey(PLAYER_KEY, Object.assign(p, { token, exp: exp * 1000 }))
  }
  /* 2.13.3 (demande E21, SPEC W25, PROTOCOL §77.4) : fins de partie que la manette n'a pas pu écrire (réseau coupé, page
     fermée) : elles partent avant de lire le compte, sinon son or manquerait ici. Même clé que la manette : jamais deux fois. */
  const OUTBOX_KEY = 'arcadian.outbox'
  async function sendOwed() {
    const list = readJson(OUTBOX_KEY)
    const who = player()
    for (const e of who && Array.isArray(list) ? list : []) {
      if (!e || typeof e.g !== 'string' || !e.m || typeof e.m.n !== 'string' || claimsOf(who.token).sub !== e.s) continue
      const res = await fetch(api.url('/saves/' + encodeURIComponent(e.g)), { method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + who.token }, body: JSON.stringify(e.m) }).catch(() => null)
      if (!res || (!res.ok && ![400, 404, 409, 413, 422].includes(res.status))) return
      const left = (readJson(OUTBOX_KEY) || []).filter((x) => x && x.m && x.m.n !== e.m.n)
      writeKey(OUTBOX_KEY, left.length ? left : null)
    }
  }

  // Un jeton refusé ne se garde pas : la page et le menu du site disent alors de se reconnecter (§36.4).
  function lose(reason, message) {
    window.ArcadianAPI?.holdAccount?.()
    writeKey(PLAYER_KEY, null)
    writeKey(LOST_KEY, { reason: reason || 'unknown', message: message || '', at: Date.now() })
  }

  const offline = () => Object.assign(new Error('Serveur injoignable. Vérifie ta connexion puis réessaie.'), { status: 0 })
  // Un serveur muet ne garde pas la main du joueur : au bout de `ms`, c'est une panne comme une autre.
  function within(promise, ms) {
    let timer = 0
    return Promise.race([promise, new Promise((_, reject) => { timer = window.setTimeout(() => reject(offline()), ms) })])
      .finally(() => window.clearTimeout(timer))
  }

  async function call(method, path, body, who, again) {
    const p = who || account()
    if (!p) throw Object.assign(new Error('Connecte-toi.'), { status: 401, data: { reason: 'missing' } })
    let res
    try {
      res = await fetch(api.url(path), {
        method,
        headers: Object.assign({ Accept: 'application/json', Authorization: 'Bearer ' + p.token },
          body === undefined ? {} : { 'Content-Type': 'application/json' }),
        body: body === undefined ? undefined : JSON.stringify(body),
        // Une écriture partie juste avant de quitter la page arrive quand même (Skin, nom d'un groupe).
        keepalive: method !== 'GET',
      })
    } catch {
      throw offline()
    }
    let data = null
    try { data = await res.json() } catch { /* réponse sans JSON : celle d'un hébergeur ou d'un serveur ancien */ }
    if (res.ok) return data
    const message = data && typeof data.message === 'string' ? data.message : 'Une erreur est survenue. Réessaie dans un instant.'
    if (res.status === 401) {
      const now = api.playerMoved(p.token)
      if (now === 'neuf' && !again) return call(method, path, body, null, true)
      if (now === 'autre') throw Object.assign(new Error(api.OTHER_PLAYER), { status: 0 })
      if (!now) lose(data && data.reason, message)
    }
    throw Object.assign(new Error(message), { status: res.status, data })
  }

  // Illustrations des jeux officiels : couverture d'un jeu plat, sinon premier aperçu.
  let indexPromise = null
  function gameIndex() {
    if (!indexPromise) indexPromise = fetch(INDEX_URL, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
    return indexPromise
  }
  function coverOf(index, slug) {
    const entry = index && Object.prototype.hasOwnProperty.call(index, slug) ? index[slug] : null
    if (!entry) return ''
    if (entry.art && typeof entry.art.cover === 'string') return '/assets/games/' + entry.art.cover
    return entry.shots ? '/assets/games/' + encodeURIComponent(slug) + '/shot-1.png' : ''
  }

  const ordinal = (n) => (n === 1 ? '1re' : n + 'e')
  const plural = (n, one, many) => numberFormat.format(n) + ' ' + (n > 1 ? many || one + 's' : one)
  function sessionTitle(s) {
    if (s.name) return s.name
    const d = new Date(s.startedAt)
    return Number.isNaN(d.getTime()) ? 'Groupe' : 'Groupe du ' + dayFormat.format(d)
  }

  // Pour les deux endroits que la page ne traduit pas d'elle-même (2.16.0, D-614) : un champ à remplir, un nom dans une phrase.
  const sessionSaid = (s) => s.name || (window.ArcadianLangue ? window.ArcadianLangue.t(sessionTitle(s)) : sessionTitle(s))

  // Même boîte de confirmation que le reste de la page (account.html, #confirm), une seule ouverte à la fois.
  function confirmAsk(title, text, okLabel) {
    const dialog = $('confirm')
    if (!dialog || typeof dialog.showModal !== 'function') return Promise.resolve(window.confirm([title, text].map((m) => (window.ArcadianLangue ? window.ArcadianLangue.t(m) : m)).join('\n\n')))
    $('confirm-title').textContent = title
    $('confirm-text').textContent = text
    $('confirm-ok').textContent = okLabel
    dialog.returnValue = ''
    return new Promise((resolve) => {
      dialog.addEventListener('close', () => resolve(dialog.returnValue === 'ok'), { once: true })
      dialog.showModal()
    })
  }

  function setStatus(message, kind) {
    const box = $('acct-progress-status')
    box.textContent = message || ''
    box.className = 'notice acct-progress__status' + (kind ? ' notice--' + kind : '')
    box.hidden = !message
  }

  // Sans jeton (ou jeton refusé) : une ligne et les deux connexions, rien d'autre (§36.6, §88).
  function showLogin(message) {
    $('acct-progress-body').hidden = true
    for (const id of ['acct-hero-bank', 'account-at-choose', 'account-at-change', 'acct-rounds', 'acct-sessions', 'acct-mates']) $(id).hidden = true
    delete $('account-name').dataset.pseudo
    $('acct-progress-erase').classList.add('hidden')
    window.ArcadianPassword?.hide()
    window.ArcadianMySkins?.hide()
    const line = $('acct-progress-login-text')
    line.textContent = message || 'Connecte-toi pour retrouver ta progression et tes groupes.'
    $('acct-progress-login').hidden = false
  }

  /*
   * 2.13.1 (S32, SPEC V20, feuille s31-interfaces §4) : la pièce d'or dessinée, après tout solde d'or du site.
   * 2.14.8 (D-556) : or-dessins.js, chargé avant, la tient pour tout le site ; la copie qui vivait ici n'était pas la même pièce
   *   que celle de l'écran. Couleurs fixes de l'or, jamais celles d'un jeu ; texte constant, donc posé par innerHTML sans risque.
   */
  const coin = () => window.ArcadianGoldArt.orXp.draw(document, 'or')

  /*
   * S32 : la barre vers le grade suivant, même calcul que `ArcadianKernel.GRADES.bar` (pct entier, « Grade maximal »).
   * `xp` et `next` viennent du serveur (progress.js : XP gardée dans le grade, XP qu'il faut à ce grade) ; `next` nul
   * veut dire seuil inconnu, et un serveur d'avant ne donne ni l'un ni l'autre : pas de barre, plutôt qu'une barre fausse.
   * Le plafond vient de la fiche du jeu (grades.max, SPEC V13) ; GRADE_TOP recopie `ArcadianKernel.GRADES.MAX` (10, SPEC
   * V14), que la page ne charge pas, pour un index d'avant la 2.13.3.
   */
  const GRADE_TOP = 10
  const gradeOf = (game) => (Number.isInteger(game.grade) && game.grade >= 1 ? game.grade : 1)
  function gradeBar(game, topGrade) {
    const grade = gradeOf(game)
    const top = grade >= topGrade
    if (!top && (!Number.isInteger(game.xp) || game.xp < 0 || !Number.isInteger(game.next) || game.next <= 0)) return null
    const pct = top ? 100 : Math.max(0, Math.min(100, Math.floor((100 * game.xp) / game.next)))
    const text = top ? 'Grade maximal' : 'Encore ' + numberFormat.format(Math.max(0, game.next - game.xp)) + ' {xp} pour le grade ' + (grade + 1)
    return el('div', { class: 'ar-grade acct-progress__grade-box' + (top ? ' is-top' : ''), role: 'progressbar',
      'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct), 'aria-valuetext': 'Grade ' + grade + ' : ' + window.ArcadianGoldArt.orXp.words(text) }, [
      el('span', { class: 'ar-grade__track', 'aria-hidden': 'true' }, [el('span', { class: 'ar-grade__fill', style: 'width:' + pct + '%' })]),
      top ? null : el('span', { class: 'ar-grade__xp', mots: [numberFormat.format(game.xp) + ' / ' + numberFormat.format(game.next) + ' {xp}'] }),
      el('span', { class: 'ar-grade__text', mots: [text] }),
    ])
  }

  const cardFor = (index, slug) => (index && Object.prototype.hasOwnProperty.call(index, slug) && index[slug] && index[slug].card) || {}

  // Victoires, défaites, taux, meilleure série, et le record que le jeu déclare (SPEC W26 : `account.record` dit son nom,
  // la sauvegarde ne porte que le nombre). Rien avant la première partie : quatre zéros n'apprennent rien.
  function statsOf(game, card) {
    const played = game.wins + game.losses
    const label = card.account && typeof card.account.record === 'string' ? card.account.record : ''
    const rows = []
    if (played > 0) {
      rows.push(['Victoires', numberFormat.format(game.wins)], ['Défaites', numberFormat.format(game.losses)],
        ['Taux', Math.round((100 * game.wins) / played) + '\u00a0%'])
    }
    if (Number.isInteger(game.streak) && game.streak > 0) rows.push(['Série max', numberFormat.format(game.streak)])
    if (label && Number.isInteger(game.record)) rows.push([label, numberFormat.format(game.record)])
    if (!rows.length) return null
    return el('dl', { class: 'acct-progress__stats' }, rows.map(([name, value]) => el('div', { class: 'acct-progress__stat' }, [
      el('dt', { text: name }), el('dd', { text: value })])))
  }

  function progressTile(game, index, first) {
    const cover = coverOf(index, game.slug)
    const card = cardFor(index, game.slug)
    const max = card.grades && Number.isInteger(card.grades.max) && card.grades.max >= 2 ? card.grades.max : GRADE_TOP
    const slug = encodeURIComponent(game.slug)
    return el('article', { class: 'acct-progress__tile', 'data-slug': game.slug }, [
      cover ? el('img', { class: 'acct-progress__cover', src: cover, alt: '', width: '320', height: '180' }) : null,
      el('div', { class: 'acct-progress__head' }, [
        el('h3', { class: 'acct-progress__title' }, [el('a', { href: '/jeux/' + slug + '.html', text: game.title })]),
        el('p', { class: 'ar-grade__label acct-progress__grade' }, ['Grade ', el('strong', { text: String(gradeOf(game)) })]),
      ]),
      gradeBar(game, max),
      statsOf(game, card),
      // Un seul bouton allumé par écran (charte) : celui du jeu le plus récent. Il ouvre le jeu proposé au groupe, comme
      // « Créer un groupe » sur sa fiche (§40.9) ; sans ticket, l'écran demande avant de fermer un groupe encore ouvert.
      el('a', { class: 'btn acct-progress__play' + (first ? ' btn--primary' : ''), href: '/play.html?nouvelle=1&propose=' + slug, rel: 'nofollow',
        'aria-label': 'Jouer à ' + game.title, text: 'Jouer' }),
    ])
  }

  // Jeux qui gardent la progression et que le joueur n'a pas encore ouverts : grade 1, 0 XP. Aucun nom en dur : un jeu
  // montré (sdk/kernel/catalogue.js) à `save: true` y vient de lui-même (index généré par make-shots.js).
  function untouched(index, known, start) {
    const s = start || {}
    return Object.keys(index || {}).filter((slug) => {
      const card = cardFor(index, slug)
      return card.save === true && window.ArcadianCards.isShown({ ...card, slug }) && !known.has(slug)
    }).map((slug) => ({ slug, title: cardFor(index, slug).title || slug, wins: 0, losses: 0, grade: 1, xp: 0, next: s.next, streak: 0 }))
  }

  /*
   * v1.16 (PROTOCOL §41.6, lot S7, D-24) : un seul solde d'or par compte. 2.13.3 (E23) : en tête de page, sous le pseudo,
   * en très grand ; « Mon or : N » suivi de sa phrase est DEPRECATED 2026-12. Un serveur d'avant (sans `gold`) le tait.
   */
  // S32 : petit effet (classe is-bump, une fois) quand le solde change sous les yeux, après un achat ou un envoi.
  let shownGold = null
  function showGold(gold, due) {
    const line = $('acct-progress-gold')
    const known = Number.isInteger(gold) && gold >= 0
    $('acct-hero-bank').hidden = !known
    if (!known) return line.replaceChildren()
    const piece = coin()
    line.replaceChildren(el('strong', { class: 'acct-progress__wallet-sum', text: numberFormat.format(gold) }), ' ', piece)
    // Or gagné mais retenu par une borne horaire (§77) : dit, sinon le joueur le croit perdu.
    if (due !== undefined) {
      const wait = $('acct-progress-due')
      window.ArcadianGoldArt.orXp.fill(wait, due > 0 ? '+' + numberFormat.format(due) + ' {or} en route' : '')
      wait.hidden = !(due > 0)
    }
    if (shownGold !== null && shownGold !== gold) {
      piece.classList.add('is-bump')
      piece.addEventListener('animationend', () => piece.classList.remove('is-bump'), { once: true })
    }
    shownGold = gold
  }
  // NOTE 2026-12 (2.13.1, S102 et S103, BILAN-OR.md, revue justesse n° 5) : un achat (compte-boutique.js) ou un envoi
  //   (compte-envoi.js) change le solde sans recharger la page ; l'en-tête le suit, une fois le solde affiché.
  document.addEventListener('arcadian:gold', (e) => {
    const gold = e && e.detail ? e.detail.gold : undefined
    if (Number.isInteger(gold) && gold >= 0 && !$('acct-hero-bank').hidden) showGold(gold)
  })

  async function loadProgress() {
    const [data, index] = await Promise.all([call('GET', '/players/me/progress'), gameIndex()])
    if (data && typeof data.token === 'string') renew(data.token)
    const games = Array.isArray(data && data.games) ? data.games : []
    showGold(data ? data.gold : undefined, data && Number.isInteger(data.due) ? data.due : 0)
    const all = games.concat(untouched(index, new Set(games.map((g) => g.slug)), data && data.start))
    const list = $('acct-progress-list')
    list.replaceChildren(...all.map((g, i) => progressTile(g, index, i === 0)))
    // Index des jeux illisible et aucune partie : un chemin vers les jeux plutôt qu'une rubrique vide.
    if (!all.length) list.append(el('a', { class: 'btn btn--primary acct-progress__none', href: '/games.html', text: 'Choisir un jeu' }))
    $('acct-progress-durable').hidden = Boolean(data && data.durable)
  }

  /* ---------- Parties et rivaux (2.13.3, E23, PROTOCOL §78.3 : GET /players/me/activity) ---------- */
  const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + numberFormat.format(Math.abs(n))

  function roundItem(r, index) {
    const cover = coverOf(index, r.slug)
    const at = new Date(r.at)
    // Une égalité partagée par tous est écrite place 1 sans gagnant (§78.2) : « 1er sur 4 » se lirait comme une victoire.
    const rank = r.place === 1 && r.won === null && r.players > 1 ? 'Égalité'
      : Number.isInteger(r.place) && r.players > 1 ? ordinal(r.place) + ' sur ' + r.players
      : r.won === true ? 'Gagné' : r.won === false ? 'Perdu' : r.players > 1 ? 'À ' + r.players : 'Seul'
    const gains = []
    if (Number.isInteger(r.gold) && r.gold !== 0) gains.push(['gold', signed(r.gold) + ' {or}'])
    if (Number.isInteger(r.xp) && r.xp !== 0) gains.push(['xp', signed(r.xp) + ' {xp}'])
    if (Array.isArray(r.grade) && r.grade[0] !== r.grade[1]) gains.push(['grade', 'Grade ' + r.grade[0] + ' → ' + r.grade[1]])
    return el('li', { class: 'acct-round' + (r.won === true ? ' is-won' : '') }, [
      cover ? el('img', { class: 'acct-round__cover', src: cover, alt: '', loading: 'lazy', width: '96', height: '54' }) : el('span', { class: 'acct-round__cover' }),
      el('span', { class: 'acct-round__game' }, [
        el('span', { class: 'acct-round__title', text: r.title }),
        Number.isNaN(at.getTime()) ? null : el('time', { class: 'acct-round__when', datetime: at.toISOString(), text: roundFormat.format(at) }),
      ]),
      el('span', { class: 'acct-round__rank', text: rank }),
      gains.length ? el('span', { class: 'acct-round__gains' }, gains.map(([kind, text]) => el('span', { class: 'acct-round__gain acct-round__gain--' + kind, mots: [text] }))) : null,
    ])
  }

  async function loadActivity() {
    let data
    try {
      data = await call('GET', '/players/me/activity')
    } catch (err) {
      // Le site et le serveur sont mis en ligne séparément : un serveur d'avant la 2.13.3 n'a pas cette route.
      if (err.status === 404) return
      throw err
    }
    const index = await gameIndex()
    const rounds = Array.isArray(data && data.rounds) ? data.rounds : []
    const items = rounds.map((r) => roundItem(r, index))
    items.slice(ROUNDS_FIRST).forEach((item) => { item.hidden = true })
    $('acct-rounds-list').replaceChildren(...items)
    $('acct-rounds-empty').hidden = rounds.length > 0
    $('acct-rounds-more').hidden = rounds.length <= ROUNDS_FIRST
    $('acct-rounds').hidden = false
    const mates = Array.isArray(data && data.mates) ? data.mates : []
    $('acct-mates-list').replaceChildren(...mates.map((m) => el('li', { class: 'acct-mate' }, [
      el('span', { class: 'acct-session__dot', style: 'background:' + m.color, 'aria-hidden': 'true' }),
      el('strong', { class: 'acct-mate__name', translate: nomTenu(m.name), text: m.name }),
      el('span', { class: 'acct-mate__times', text: plural(m.times, 'groupe') }),
    ])))
    $('acct-mates').hidden = !mates.length
  }

  function showAllRounds() {
    for (const item of $('acct-rounds-list').children) item.hidden = false
    $('acct-rounds-more').hidden = true
    const sixth = $('acct-rounds-list').children[ROUNDS_FIRST]
    if (sixth) { sixth.tabIndex = -1; sixth.focus() }
  }

  // Liste des groupes : les derniers d'abord, puis « Voir plus » par pages de 20. Vingt d'entrée repoussaient la boutique
  // et l'envoi d'or à plusieurs écrans de là.
  const GROUPS_FIRST = 4
  let lastStarted = null

  // NOTE 2026-12-25 (2.14.2, D-454) : un groupe dit qui a joué et combien de parties ; « 3e sur 4 · 14 points du groupe »
  //   est DEPRECATED 2026-12, chaque partie étant indépendante (sa place se lit dans la rubrique « Parties »).
  function sessionSummary(s) {
    return plural(s.players, 'joueur') + ' · ' + plural(s.rounds, 'partie')
  }

  function boardOf(s) {
    const head = el('p', { class: 'acct-session__board-head', text: 'Joueurs du groupe' })
    const list = el('ul', { class: 'acct-session__board' }, s.board.map((row, i) => el('li', {
      class: 'acct-session__row' + (i === s.me ? ' is-me' : ''), 'aria-current': i === s.me ? 'true' : null,
    }, [
      el('span', { class: 'acct-session__dot', style: 'background:' + row.color, 'aria-hidden': 'true' }),
      el('span', { class: 'acct-session__pseudo', translate: nomTenu(row.name), text: row.name }),
    ])))
    return el('div', { class: 'acct-session__boardbox' }, [head, list])
  }

  function sessionItem(s) {
    const item = el('li', { class: 'acct-session', 'data-id': s.id })
    const title = el('span', { class: 'acct-session__name', translate: s.name ? 'no' : null, text: sessionTitle(s) })
    const when = el('span', { class: 'acct-session__when', text: momentFormat.format(new Date(s.startedAt)) })
    // NOTE 2026-12-19 (2.13.1, demande du propriétaire : des visuels parlants) : les jeux joués se voient en vignettes
    //   (game-card.js, gameThumbs) sous le bouton ; leurs titres restent dans le bouton pour le lecteur d'écran.
    const games = el('span', { class: 'acct-session__games sr-only', text: s.games.map((g) => g.title).join(', ') })
    const cardsLib = window.ArcadianCards
    const thumbs = cardsLib && typeof cardsLib.gameThumbs === 'function' && s.games.length
      ? cardsLib.gameThumbs(s.games, { max: 5, className: 'acct-session__thumbs' }) : null
    if (thumbs) thumbs.setAttribute('aria-hidden', 'true')
    else games.classList.remove('sr-only')
    const summary = el('span', { class: 'acct-session__summary', text: sessionSummary(s) })
    const detailId = 'acct-session-' + s.id
    const toggle = el('button', { class: 'acct-session__toggle', type: 'button', 'aria-expanded': 'false', 'aria-controls': detailId }, [title, when, games, summary])
    const rename = el('button', { class: 'btn btn--sm acct-session__rename', type: 'button', text: 'Renommer' })
    const forget = el('button', { class: 'btn btn--sm btn--danger acct-session__forget', type: 'button', text: 'Oublier ce groupe' })
    const note = el('p', { class: 'acct-session__note', role: 'status' })
    const detail = el('div', { class: 'acct-session__detail', id: detailId, hidden: 'hidden' }, [boardOf(s), forget])
    item.append(toggle, rename, ...(thumbs ? [thumbs] : []), note, detail)

    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true'
      toggle.setAttribute('aria-expanded', String(open))
      detail.hidden = !open
    })

    /*
     * Renommer en place : « OK » ou Entrée valide ; « Annuler », Échap ou un clic ailleurs rend la ligne.
     * NOTE 2026-12 (2.13.3, E43) : le champ s'ouvrait vide, sur toute la largeur, à la place des deux boutons du groupe,
     *   sans rien pour valider ni annuler ; et un serveur muet le laissait grisé pour toujours (un champ grisé ne reçoit
     *   plus Échap). Il porte le nom actuel, garde ses deux boutons, et l'attente est bornée.
     */
    rename.addEventListener('click', () => {
      const now = sessionSaid(s)
      const input = el('input', { class: 'input acct-session__input', type: 'text', maxlength: String(NAME_MAX),
        'aria-label': 'Nom du groupe', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done' })
      input.value = now
      const ok = el('button', { class: 'btn btn--sm acct-session__ok', type: 'submit', text: 'OK' })
      const cancel = el('button', { class: 'btn btn--sm acct-session__cancel', type: 'button', text: 'Annuler' })
      const form = el('form', { class: 'acct-session__form', novalidate: '' }, [input, ok, cancel])
      let busy = false
      const close = (focus) => {
        document.removeEventListener('click', outside, true)
        document.removeEventListener('mousedown', press, true)
        form.remove()
        note.textContent = ''
        toggle.hidden = rename.hidden = false
        if (focus) rename.focus()
      }
      // Le clic garde son effet sur ce qu'il visait. Pendant l'envoi, on attend la réponse : le reste de la page répond.
      // Un texte sélectionné à la souris qui finit hors du champ donne aussi un clic dehors : il n'annule rien.
      let inside = false
      function press(e) { inside = form.contains(e.target) }
      function outside(e) {
        if (!busy && !inside && !form.contains(e.target)) close(false)
        inside = false
      }
      form.addEventListener('submit', async (e) => {
        e.preventDefault()
        if (busy) return
        const value = input.value.trim()
        if (value === now) return close(true)
        busy = ok.disabled = input.readOnly = true
        note.textContent = ''
        try {
          const data = await within(call('PATCH', '/players/me/sessions/' + encodeURIComponent(s.id), { name: value || null }), RENAME_MS)
          Object.assign(s, data.session)
          if (s.name) title.setAttribute('translate', 'no')
          else title.removeAttribute('translate')
          title.textContent = sessionTitle(s)
          if (form.isConnected) close(true)
        } catch (err) {
          if (err.status === 401) showLogin(err.message)
          if (!form.isConnected) return
          busy = ok.disabled = input.readOnly = false
          note.textContent = err.message
          input.focus()
        }
      })
      cancel.addEventListener('click', () => close(true))
      form.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); close(true) } })
      // En capture : l'écoute posée pendant ce clic-ci ne l'entend pas.
      document.addEventListener('click', outside, true)
      document.addEventListener('mousedown', press, true)
      toggle.hidden = rename.hidden = true
      item.insertBefore(form, note)
      input.focus()
      input.select()
    })

    forget.addEventListener('click', async () => {
      const ok = await confirmAsk('Oublier ce groupe ?', '« ' + sessionSaid(s) + ' » disparaîtra de ton compte. Les autres joueurs gardent le leur.', 'Oublier')
      if (!ok) return
      forget.disabled = true
      try {
        await call('DELETE', '/players/me/sessions/' + encodeURIComponent(s.id))
        item.remove()
        if (!$('acct-sessions-list').children.length) $('acct-sessions').hidden = true
      } catch (err) {
        forget.disabled = false
        note.textContent = err.message
        if (err.status === 401) showLogin(err.message)
      }
    })
    return item
  }

  // NOTE 2026-12-25 (2.14.2, D-462, PROTOCOL §95) : ses groupes encore ouverts, en tête, privés compris : au téléphone un
  //   toucher y ramène sans code ; un ordinateur n'est jamais membre, il montre le QR sur la page « Groupes ».
  function liveItem(g) {
    const phone = window.matchMedia('(pointer: coarse)').matches && Math.min(window.innerWidth, window.innerHeight) <= 820
    const count = Number.isInteger(g.count) && Number.isInteger(g.max) ? ' · ' + g.count + ' / ' + g.max : ''
    return el('li', { class: 'acct-session', 'data-live': g.id }, [
      el('div', null, [
        el('strong', { class: 'acct-session__name', translate: g.name ? 'no' : null, text: typeof g.name === 'string' && g.name ? g.name.slice(0, NAME_MAX) : 'Ton groupe' }),
        el('div', { class: 'acct-session__summary', text: 'Ouvert' + count }),
      ]),
      el('a', { class: 'btn btn--sm btn--primary', rel: 'nofollow', text: 'Rejoindre',
        href: phone ? '/c.html?groupe=' + encodeURIComponent(g.id) : '/groupes.html' }),
    ])
  }
  async function liveGroups() {
    try {
      const data = await call('GET', '/groups')
      return (Array.isArray(data && data.groups) ? data.groups : [])
        .filter((g) => g && g.mine === true && typeof g.id === 'string' && /^[A-Za-z0-9_-]{8,32}$/.test(g.id))
    } catch { return [] }
  }

  async function loadSessions(more) {
    const live = more ? [] : liveGroups()
    const query = more && lastStarted ? '?before=' + encodeURIComponent(lastStarted) : '?limit=' + GROUPS_FIRST
    const data = await call('GET', '/players/me/sessions' + query)
    const sessions = Array.isArray(data && data.sessions) ? data.sessions : []
    const list = $('acct-sessions-list')
    if (!more) list.replaceChildren(...(await live).map(liveItem))
    list.append(...sessions.map(sessionItem))
    if (sessions.length) lastStarted = sessions[sessions.length - 1].startedAt
    // Aucun groupe : la rubrique se tait, « Parties » a déjà dit que rien n'est joué.
    $('acct-sessions').hidden = list.children.length === 0
    $('acct-sessions-more').hidden = !(data && data.more)
  }

  // Efface un joueur, ses sauvegardes et ses groupes (§61.8).
  async function eraseOne(who) {
    try {
      await call('DELETE', '/players/me', { confirm: ERASE_WORD }, who)
    } catch (err) {
      // Joueur déjà inconnu du serveur : il n'y a plus rien à effacer, le but est atteint.
      if (!(err.status === 401 && err.data && err.data.error === 'UNKNOWN_PLAYER')) throw err
    }
    // 2.13.3 (§77.4) : ce que la manette devait encore à ce compte s'efface avec lui.
    const left = (readJson(OUTBOX_KEY) || []).filter((x) => x && x.s !== claimsOf(who.token).sub)
    writeKey(OUTBOX_KEY, left.length ? left : null)
    // 2.13.3 (E17, §70.5) : sa copie des réglages d'hôte aussi, jamais celle d'un autre compte de cet appareil.
    const kept = readJson('arcadian.reglages')
    if (kept) {
      delete kept['c:' + claimsOf(who.token).a]
      delete kept['u:' + claimsOf(who.token).sub]
      writeKey('arcadian.reglages', Object.keys(kept).length ? kept : null)
    }
    writeKey(PLAYER_KEY, null)
    writeKey(LOST_KEY, null)
  }

  // Suppression du compte Arcadian, case cochée (§61.8).
  async function eraseAll() {
    const who = account()
    if (who) await eraseOne(who)
    return Boolean(who)
  }

  async function eraseClicked() {
    const who = account()
    if (!who) return
    // Un compte à mot de passe n'est rien d'autre que ce joueur : son nom et son mot de passe partent avec lui (§88).
    const named = who.kind === 'compte'
    const ok = await confirmAsk(named ? 'Supprimer ton compte ?' : 'Effacer ta progression et tes groupes ?',
      'Ton or, tes Skins, et dans chaque jeu ton grade, tes victoires et défaites, et l’historique de tes parties et de tes groupes seront effacés, sans retour. ' +
      (named ? 'Ton pseudo sera libre dans 30 jours.' : 'Ton compte Arcadian reste.'),
      'Tout effacer')
    if (!ok) return
    const button = $('acct-progress-erase')
    button.disabled = true
    try {
      await eraseOne(who)
      showLogin(named ? 'Ton compte est supprimé.' : 'Ta progression et tes groupes sont effacés.')
      // Le @ et l'or sont partis avec le joueur ; la boutique relit l'appareil et repropose la connexion.
      for (const id of ['or-handle', 'or-envoi', 'or-histo']) $(id).hidden = true
      if (window.ArcadianShop) window.ArcadianShop.refresh()
      // Le bouton est tout en bas de la page, sa réponse tout en haut : le focus y mène.
      $('acct-progress-login').focus()
    } catch (err) {
      button.disabled = false
      const note = $('acct-erase-note')
      note.textContent = err.message
      note.className = 'notice notice--error'
      note.hidden = false
    }
  }

  // 2.14.0 (D-401, §88) : joueur à mot de passe : son nom de compte en tête, son mot de passe dans les réglages. Le
  // reste, or compris, est le même que pour Google (2.14.7, D-537).
  function namedMode() {
    const name = String((player() || {}).name || '').trim()
    if (name && !api.session()) { $('account-name').setAttribute('translate', 'no'); $('account-name').textContent = name }
    $('acct-progress-erase').textContent = 'Supprimer mon compte et ma progression'
    window.ArcadianPassword?.start({ call, name, renew })
  }

  // Trois lectures indépendantes : une rubrique en échec ne cache pas les autres, et tout se dit au même endroit, avec
  // « Réessayer ». Serveur qui se réveille (offre gratuite) : « Chargement… » reste le temps qu'il réponde.
  async function load() {
    const retry = $('acct-progress-retry')
    retry.hidden = true
    setStatus('Chargement…')
    if (!hasPlayer()) return showLogin('')
    await sendOwed()
    // 2.14.0 : à part des trois lectures : sans elle, « Mes Skins » se tait et le reste de la page se remplit.
    window.ArcadianMySkins?.start({ call }).catch(() => {})
    const [grades, rounds, groups] = await Promise.allSettled([loadProgress(), loadActivity(), loadSessions(false)])
    const failed = [grades, rounds, groups].filter((r) => r.status === 'rejected').map((r) => r.reason)
    const refused = failed.find((err) => err.status === 401)
    if (refused) return showLogin(refused.message)
    if (!failed.length) return setStatus('')
    setStatus(grades.status === 'rejected' ? grades.reason.message : rounds.status === 'rejected' ? 'Tes parties n’ont pas pu se charger.' : 'Tes groupes n’ont pas pu se charger.', 'error')
    retry.hidden = false
  }

  async function start() {
    if (!$('acct-progress')) return
    $('acct-progress-retry').addEventListener('click', load)
    $('acct-rounds-more').addEventListener('click', showAllRounds)
    $('acct-progress-erase').addEventListener('click', eraseClicked)
    $('acct-sessions-more').addEventListener('click', () => loadSessions(true).catch((err) => setStatus(err.message, 'error')))
    const lost = readJson(LOST_KEY)
    if (!player()) return showLogin(lost && lost.message ? lost.message : '')
    writeKey(LOST_KEY, null)
    if (signIn() === 'compte') namedMode()
    load()
  }

  window.ArcadianProgress = { hasPlayer, eraseAll, signIn }
  start()
})()
