/* Arcadian — page « Groupes » (web/groupes.html ; PROTOCOL §40.6, §40.9 et §44, contrat du lot S7 §1.1).
   Rôle : trois cartes, Créer un groupe, Rejoindre, Jouer seul (2.14.5, D-497), et la vue « Rejoindre » : tous les groupes
     ouverts en ce moment (GET /api/groups toutes les 10 s, onglet visible seulement), un gros bouton « Rejoindre » sur
     chacun ; dessous, « J'ai un code » pour un code reçu. « Créer » mène à /play.html?nouvelle= (l'écran ouvre un
     groupe neuf et demande « Privé ou public ? », D-603, §139.6), « Jouer seul » à /play.html?seul=1.
   Contrat : après /js/config.js, /js/api.js, /js/chrome.js, /js/taxonomy.js, /sdk/host/qr.js et /js/groupe-ruban.js (ruban
     du groupe ouvert, nourri par l'événement « arcadian:groups » à chaque lecture).
   Invariants : tout texte venu du serveur (pseudos, titres) est posé en textContent ; un code n'entre dans une
     adresse que s'il est fait de quatre lettres de l'alphabet du relais, un Skin que s'il a la forme d'une image du site ;
     la liste n'est redessinée que si elle change, pour ne pas voler le focus toutes les 10 s.
   NOTE 2026-12-26 (2.14.5, D-497, demande du propriétaire : « on doit voir les groupes actuellement dispo, tous, avec
     possibilité de les rejoindre ») : au téléphone on entre d'un toucher, sur un ordinateur la page montre le QR code de
     ce groupe et « Regarder ici ».
   NOTE 2026-12-28 (2.15.1, PROTOCOL §139.2, §139.4) : la liste ne porte plus aucun code. Un groupe public se rejoint et se
     regarde par sa carte (`groupe=`, `via`) ; des lettres tapées ici se vérifient au serveur (POST /api/groups/code) avant
     tout QR code. La fenêtre ouverte suit la liste : groupe ouvert, refermé ou parti (followAsk).
   NOTE 2026-12-28 (2.15.1, D-599, PROTOCOL §139) : cela ne vaut plus que d'un groupe public. Un groupe privé (`code`)
     montre un cadenas et demande ses quatre lettres : au téléphone dans la fenêtre de la
     manette, sur un ordinateur ici, avant le QR code. Le filtre « Tous / Publics / Privés » se retient (FILTER_KEY).
     « Aucun groupe de la liste ne demande son code » (D-497) : DEPRECATED 2026-12. DEPRECATED 2026-12 aussi : la
     recherche, « Actualiser », « Regarder » sur chaque ligne, la liste des jeux « S'entraîner seul ». */
(() => {
  const conf = window.ARCADIAN || {}
  const api = window.ArcadianAPI
  const tax = window.ArcadianTaxonomy
  const My = window.ArcadianMyGroups
  const WORDS = (tax && tax.WORDS) || { group: 'groupe', groups: 'groupes' }
  const EVERY_MS = 10 * 1000
  // Alphabet des codes du relais (server/relay.js, ALPHABET) : ni I ni O, qu'on confond avec 1 et 0.
  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const CODE_RE = /^[A-HJ-NP-Z]{4}$/
  const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/
  // Étapes de `step` (§40.6, égales à `seats.step` du §23.7.2, plus `groupe`), dans les mots de l'écran du groupe.
  // NOTE 2026-12 (2.13.1, S9, PROTOCOL §43) : même table que STEP_LABELS de screen-hint.js (Terrain, Règles, Mises puis
  //   Persos) ; `prereglage` gardée pour un écran 2.13.0, DEPRECATED 2026-12.
  // NOTE 2026-12 (2.13.1, S38 bis, S33, S41, PROTOCOL §54) : même table neuve que screen-hint.js (catégories, Persos puis
  //   Paris, `pret` gardée pour un écran d'avant).
  const STEP_LABELS = { groupe: 'Choix du jeu', accueil: 'Accueil', mode: 'Mode', camps: 'Équipes', rythme: 'Rythme', terrain: 'Terrain', prereglage: 'Préréglage', reglages: 'Règles', mort: 'Règles', depart: 'Stats', persos: 'Skins', mises: 'Paris', pret: 'Lancement', manche: 'Partie en cours', podium: 'Podium' }
  const cap = (word) => word.charAt(0).toUpperCase() + word.slice(1)

  const $ = (id) => document.getElementById(id)
  function el(tag, attrs, children) {
    const node = document.createElement(tag)
    for (const [key, value] of Object.entries(attrs || {})) {
      if (value === null || value === undefined || value === false) continue
      if (key === 'text') node.textContent = value
      else if (key === 'class') node.className = value
      else node.setAttribute(key, value === true ? '' : value)
    }
    for (const child of children || []) if (child) node.append(child)
    return node
  }
  function say(text) {
    const node = $('groupes-status')
    node.textContent = text || ''
    node.classList.toggle('hidden', !text)
  }

  /* ---------- Lecture de la liste ---------- */

  const str = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
  const int = (value, lo, hi) => (Number.isInteger(value) && value >= lo && value <= hi ? value : null)
  // Identifiant public d'un groupe de la liste (`id`, le `lid` du relais, PROTOCOL §44) : 16 signes base64url, sans lien
  // avec le code. Bornes larges pour qu'un relais plus récent puisse l'allonger.
  const ID_RE = /^[A-Za-z0-9_-]{8,32}$/
  const SKIN_RE = /^[a-z]{2,24}-\d$/
  const COLOR_RE = /^#[0-9a-f]{6}$/i

  // Seules les lignes bien formées comptent : un relais plus récent peut ajouter des champs, jamais forcer un texte dans
  // la page. D'un groupe privé, le serveur ne dit que l'hôte, à qui demander les lettres (§139.4).
  function cleanGroup(g) {
    if (!g || typeof g !== 'object') return null
    // NOTE 2026-12-25 (2.14.2, D-462, PROTOCOL §95) : `mine`, un groupe où ce compte a tenu une place ; le seul cas où un
    //   groupe hors liste (`private`) paraît, et le téléphone du même compte y rentre sans code.
    const mine = g.mine === true
    const open = g.access === undefined || g.access === 'public'
    if (!open && g.access !== 'code' && !(g.access === 'private' && mine)) return null
    const id = typeof g.id === 'string' && ID_RE.test(g.id) ? g.id : ''
    if (!id) return null
    const max = int(g.max, 1, 8)
    const count = int(g.count, 0, 8)
    if (max === null || count === null) return null
    const host = str(g.host, 24)
    const game = gameOf(g.game)
    const heads = (open && Array.isArray(g.members) ? g.members : []).slice(0, 8).map((m) => ({
      name: Array.isArray(m) ? str(m[0], 24) : '', color: Array.isArray(m) && COLOR_RE.test(m[1]) ? m[1] : '',
      skin: Array.isArray(m) && SKIN_RE.test(m[2]) ? m[2] : '' }))
    // Nom du groupe (§44) : donné par l'hôte ou tiré par le relais ; un relais d'avant n'en a pas, d'où « Groupe de … »,
    //   qui se traduit, alors qu'un vrai nom (`named`) reste tel quel (2.16.0, D-614).
    const named = str(g.name, 24)
    const name = named || (host ? cap(WORDS.group) + ' de ' + host : cap(WORDS.group) + ' sans nom')
    return {
      id, mine, open, name, named: Boolean(named), host, heads, count, max, game, playing: g.playing === true, paused: g.paused === true,
      watch: g.watch === true,
      step: Object.prototype.hasOwnProperty.call(STEP_LABELS, g.step) ? g.step : null,
    }
  }

  // Un jeu de la liste : { slug, title }, titre venu du catalogue côté serveur (A.md n° 144) ; un slug seul se garde.
  function gameOf(value) {
    if (typeof value === 'string') return SLUG_RE.test(value) ? { slug: value, title: '' } : null
    if (!value || typeof value !== 'object') return null
    const slug = SLUG_RE.test(value.slug) ? value.slug : ''
    const title = str(value.title, 48)
    return slug || title ? { slug, title } : null
  }

  // Ce qui se voit d'un groupe : la carte n'est refaite que si l'un de ces éléments change.
  const shapeOf = (list) => JSON.stringify(list.map((g) => [g.id, g.mine, g.open, g.name, g.host, g.heads,
    g.count, g.max, g.game && g.game.title, g.playing, g.paused, g.step, Boolean(g.gone)]))

  /* ---------- Dessins d'une ligne ---------- */

  const art = (key) => (tax && typeof tax.optionSrc === 'function' ? tax.optionSrc(key) : '')
  const icon = (key, cls) => el('img', { class: cls || 'opt-ico', src: art(key), alt: '', width: '28', height: '28' })

  // Étape du groupe en un picto : choix du jeu, partie, pause, ou avant-partie (accueil, mode, terrain, règles…).
  function stepKey(g) {
    if (g.paused) return 'groupe.etape.pause'
    if (g.playing || g.step === 'manche') return 'groupe.etape.partie'
    if (g.step === 'groupe' || !g.step) return 'groupe.etape.choix'
    return 'groupe.etape.salon'
  }
  function stateLine(g) {
    if (g.paused) return 'En pause'
    if (g.playing) return 'Partie en cours'
    return g.step ? STEP_LABELS[g.step] : STEP_LABELS.groupe
  }

  // Un pseudo ne se traduit pas, sauf ceux que le serveur ou l'écran donnent à qui n'en a pas (2.16.0, D-614).
  const nomTenu = (name) => (/^(HÔTE|Joueur|JOUEUR)( \d+)?$/.test(String(name || '')) ? null : 'no')

  // Places : la tête de chacun en son Skin, une silhouette à sa couleur sans Skin connu, en pointillé si la place est libre.
  const SVG_NS = 'http://www.w3.org/2000/svg'
  function seat(taken, who) {
    if (who && who.skin) {
      const img = el('img', { src: '/assets/skins/' + who.skin + '.png', alt: '', width: '48', height: '48' })
      const li = el('li', { class: 'seat--taken seat--skin', translate: nomTenu(who.name), title: who.name || null }, [img])
      // Image absente (Skin plus récent que cette page) : la silhouette, jamais un cadre cassé.
      img.addEventListener('error', () => li.replaceWith(seat(true, { name: who.name, color: who.color })), { once: true })
      return li
    }
    const svg = document.createElementNS(SVG_NS, 'svg')
    svg.setAttribute('viewBox', '0 0 22 26')
    svg.setAttribute('aria-hidden', 'true')
    for (const [tag, attrs] of [['circle', { cx: 11, cy: 7, r: 5 }], ['path', { d: 'M2 25c0-7 4-11 9-11s9 4 9 11z' }]]) {
      const shape = document.createElementNS(SVG_NS, tag)
      for (const [k, v] of Object.entries(attrs)) shape.setAttribute(k, v)
      shape.setAttribute('fill', taken ? 'currentColor' : 'none')
      shape.setAttribute('stroke', 'currentColor')
      shape.setAttribute('stroke-width', '2')
      if (!taken) shape.setAttribute('stroke-dasharray', '3 2')
      svg.append(shape)
    }
    const li = el('li', { class: taken ? 'seat--taken' : 'seat--free', translate: who && who.name ? nomTenu(who.name) : null, title: (who && who.name) || null }, [svg])
    if (who && who.color) li.style.color = who.color
    return li
  }
  function seatsLine(g) {
    const seats = []
    for (let i = 0; i < g.max; i++) seats.push(seat(i < g.count, g.heads[i]))
    return el('div', { class: 'seats-line' }, [
      el('ul', { class: 'seats', 'aria-hidden': 'true' }, seats),
      el('span', { class: 'srv-row__count', 'aria-label': g.count + ' sur ' + g.max + (g.max > 1 ? ' places' : ' place'), text: g.count + ' / ' + g.max }),
    ])
  }

  /* ---------- Une carte par groupe ---------- */

  // Ce qui se passe dans le groupe, en une ligne : partie (avec le jeu), pause, choix du jeu, avant-partie.
  // « En jeu » part à part de son titre : « En jeu : ZOÉ », sur la manette, est la même phrase dans un autre sens (2.16.0, D-614).
  function nowLine(g) {
    if (g.gone) return 'Fermé'
    if (g.paused) return 'En pause'
    if (g.playing) return g.game && g.game.title ? ['En jeu', ' : ' + g.game.title] : 'Partie en cours'
    if (g.step && g.step !== 'groupe' && g.game && g.game.title) return g.game.title + ' · ' + STEP_LABELS[g.step]
    return stateLine(g)
  }

  function groupRow(g) {
    // NOTE 2026-12-25 (D-414, PROTOCOL §92) : complet, on y regarde en attendant sa place, comme par le QR code ; le bouton
    //   grisé « Complet » privait la liste de cette file.
    const full = !g.mine && g.count >= g.max
    // 2.14.0 (D-408) : une partie en cours ne ferme jamais la porte ; openJoin dit qu'on jouera à la suivante.
    // D-599 : le bouton dit d'avance que des lettres seront demandées ; à qui y a déjà sa place, elles ne le sont pas.
    const ask = !g.open && !g.mine
    const word = full ? 'Attendre une place' : ask ? 'Entrer le code' : 'Rejoindre'
    const join = el('button', { type: 'button', class: 'btn btn--lg ' + (ask ? 'btn--b' : 'btn--primary'), 'data-join': g.id, 'aria-label': word + ' : ' + g.name + (full && ask ? ', code demandé' : ''), disabled: Boolean(g.gone) }, [
      icon(full ? 'groupe.complet' : ask ? 'groupe.code' : 'groupe.rejoindre'),
      document.createTextNode(word),
    ])
    join.addEventListener('click', () => openJoin(g))
    return el('li', { class: 'srv-row' + (g.gone ? ' srv-row--gone' : ''), 'data-group': g.id }, [
      el('div', { class: 'srv-row__id' }, [
        el('h3', { class: 'srv-row__name', translate: g.named ? 'no' : null, text: g.name }),
        el('p', { class: 'srv-row__sub' }, [
          el('span', { class: 'srv-row__access srv-row__access--' + (g.open ? 'public' : 'code') }, [icon(g.open ? 'groupe.acces.public' : 'groupe.acces.prive', ''), document.createTextNode(g.open ? 'Public' : 'Privé')]),
          g.mine ? el('strong', { text: 'Ton ' + WORDS.group }) : null,
          g.host ? el('span', { class: 'srv-row__host', translate: nomTenu(g.host) }, [icon('groupe.hote'), document.createTextNode(g.host)]) : null,
          full ? el('strong', { class: 'srv-row__full', text: 'Complet' }) : null,
        ]),
      ]),
      seatsLine(g),
      el('p', { class: 'srv-row__state' }, [icon(g.gone ? 'groupe.vide' : stepKey(g), ''), ...[].concat(nowLine(g)).map((bit) => document.createTextNode(bit))]),
      join,
    ])
  }

  /* ---------- Liste : chaque ligne garde sa place, un groupe parti reste 10 s « Fermé » ---------- */

  const GONE_MS = 10 * 1000
  const known = new Map()   // id → ligne lue (avec `gone`, l'heure où elle a quitté la liste)
  let total = 0
  let shape = ''

  // Une nouvelle ligne s'ajoute à la fin, une ligne connue garde sa place : la liste ne saute pas sous le doigt toutes
  // les 10 s (conception-serveurs-critique.md §3.2). L'ordre d'arrivée du serveur (place libre d'abord) vaut au départ.
  function merge(list) {
    const now = Date.now()
    const seen = new Set()
    for (const g of list) { seen.add(g.id); known.set(g.id, Object.assign(g, { gone: 0 })) }
    for (const [id, g] of known) {
      if (seen.has(id)) continue
      if (!g.gone) g.gone = now
      else if (now - g.gone >= GONE_MS) known.delete(id)
    }
  }

  // Les siens en tête (tri stable : les autres gardent leur place).
  const all = () => [...known.values()].sort((a, b) => Number(b.mine) - Number(a.mine))

  // Filtre (D-599), retenu sur cet appareil. Un groupe qui change d'accès change de filtre, il ne quitte jamais « Tous ».
  const FILTER_KEY = 'arcadian.groupes.filtre'
  const FILTERS = { tous: () => true, public: (g) => g.open, code: (g) => !g.open }
  let filter = 'tous'
  try { const kept = window.localStorage.getItem(FILTER_KEY); if (kept && Object.prototype.hasOwnProperty.call(FILTERS, kept)) filter = kept } catch { /* stockage refusé : tout se montre */ }
  function setFilter(next) {
    filter = next
    try { window.localStorage.setItem(FILTER_KEY, next) } catch { /* stockage refusé : le choix vaut pour cette page */ }
    render()
  }
  // Les nombres comptent ce que la liste montre ; sans aucun groupe, il n'y a rien à filtrer.
  function paintFilter(list) {
    const box = $('groupes-filtre')
    if (!box) return
    box.hidden = !list.length
    for (const b of box.querySelectorAll('[data-filtre]')) {
      const key = b.getAttribute('data-filtre')
      const n = list.filter((g) => !g.gone && FILTERS[key](g)).length
      b.setAttribute('aria-pressed', String(key === filter))
      b.querySelector('.srv-filtre__n').textContent = String(n)
    }
  }

  // Rien à montrer : dire pourquoi, et donner le geste qui sert. Un filtre vide n'est pas une salle vide.
  function emptyRow(list) {
    const others = list.filter((g) => !g.gone).length
    if (others) {
      const see = el('button', { type: 'button', class: 'btn btn--primary btn--lg', 'data-voir-tous': '', text: 'Voir tous les ' + WORDS.groups })
      see.addEventListener('click', () => {
        setFilter('tous')
        const first = $('groupes-list').querySelector('[data-join]:not([disabled])')
        if (first) first.focus()
      })
      return el('li', { class: 'srv-empty' }, [icon(filter === 'public' ? 'groupe.acces.public' : 'groupe.acces.prive', 'opt-art'),
        el('p', { style: 'margin:0', text: 'Aucun ' + WORDS.group + (filter === 'public' ? ' public' : ' privé') + ' en ce moment' }), see])
    }
    const make = el('a', { class: 'btn btn--primary btn--lg', href: '/play.html?nouvelle=1', rel: 'nofollow', text: 'Créer un ' + WORDS.group })
    // Au téléphone, on n'en crée pas : il reste à ouvrir Arcadian sur un ordinateur.
    const can = wireCreate(make)
    return el('li', { class: 'srv-empty' }, [icon('groupe.vide', 'opt-art'),
      el('p', { style: 'margin:0', text: 'Aucun ' + WORDS.group + ' ouvert' + (can ? '' : '. Crée le tien sur un ordinateur.') }), can ? make : null])
  }

  function render() {
    const box = $('groupes-list')
    box.setAttribute('aria-busy', 'false')
    const whole = all()
    const list = whole.filter(FILTERS[filter])
    paintFilter(whole)
    followAsk()
    const more = $('groupes-more')
    const others = Math.max(0, total - [...known.values()].filter((g) => !g.gone).length)
    if (more) {
      more.textContent = others ? 'et ' + others + ' autre' + (others > 1 ? 's ' + WORDS.groups + ' ouverts' : ' ' + WORDS.group + ' ouvert') + ', que la liste ne montre pas' : ''
      more.classList.toggle('hidden', !others)
    }
    const n = $('rejoindre-n')
    const open = whole.filter((g) => !g.gone).length + others
    if (n) { n.hidden = !open; n.textContent = open + (open > 1 ? ' ' + WORDS.groups + ' ouverts' : ' ' + WORDS.group + ' ouvert') }
    const next = filter + (whole.some((g) => !g.gone) ? '+' : '') + shapeOf(list)
    if (next === shape) return
    shape = next
    const act = document.activeElement
    const had = act && act.closest ? act.closest('[data-group]') : null
    const hadId = had ? had.getAttribute('data-group') : ''
    if (!list.length) return box.replaceChildren(emptyRow(whole))
    box.replaceChildren(...list.map(groupRow))
    // Le bouton qui avait le focus le garde quand sa ligne est refaite.
    const again = hadId && [...box.querySelectorAll('[data-join]')].find((b) => b.getAttribute('data-join') === hadId)
    if (again && !again.disabled) again.focus()
  }

  /* ---------- Lecture toutes les 10 s, onglet visible ---------- */

  let timer = 0
  let busy = false
  let fetchedAt = 0
  let codeOpened = false

  function failText(err) {
    const status = err && Number(err.status)
    const code = err && err.data && typeof err.data.error === 'string' ? err.data.error : ''
    // Route absente : serveur d'avant la 2.13 (§40.10) ; la page le dit au lieu d'une liste vide trompeuse.
    // NOTE 2026-12-22 (chasse ch-site-relais D6) : le champ du code est replié SOUS la liste depuis la 2.13.2 : « ci-dessus »
    //   DEPRECATED 2026-12 ; la page l'ouvre elle-même, une seule fois : la lecture revient toutes les 10 s, et un panneau
    //   que le visiteur a refermé ne se rouvre pas sous ses doigts.
    if (status === 404) {
      if (!codeOpened && $('code-box')) { $('code-box').open = true; codeOpened = true }
      return 'La liste des ' + WORDS.groups + ' n’est pas encore disponible. Ouvre « J’ai un code » ci-dessous.'
    }
    if (status === 429) return 'Trop de demandes à la fois : nouvel essai dans un instant.'
    if (code === 'RELAY_DOWN' || status === 503) return 'Le serveur des parties ne répond pas pour le moment. Nouvel essai dans quelques secondes.'
    if (!status) return 'Serveur injoignable. Vérifie ta connexion : nouvel essai dans quelques secondes.'
    return 'La liste des ' + WORDS.groups + ' n’a pas pu se charger. Nouvel essai dans quelques secondes.'
  }

  async function lookOnce() {
    if (!api || typeof api.get !== 'function') return say('La liste des ' + WORDS.groups + ' n’est pas disponible sur cette page.')
    busy = true
    try {
      const data = await (My ? My.read() : api.get('/groups'))
      // Coupe du relais à 100 lignes (GROUPS_LIST_MAX, §44) ; `total` compte aussi les autres (« et N autres »).
      const list = (data && Array.isArray(data.groups) ? data.groups : []).map(cleanGroup).filter(Boolean).slice(0, 100)
      total = data && Number.isInteger(data.total) && data.total >= list.length ? data.total : list.length
      say('')
      merge(list)
      render()
      // Le ruban « Ton groupe est ouvert » (groupe-ruban.js) se fie à cette lecture : pas de requête de plus.
      tellRibbon(true, data && Array.isArray(data.groups) ? data.groups : [])
    } catch (err) {
      tellRibbon(false, null)
      say(failText(err))
      // Rien de lu encore : « Recherche… » mentirait sous le message d'erreur.
      if (!shape) { $('groupes-list').setAttribute('aria-busy', 'false'); $('groupes-list').replaceChildren() }
    } finally {
      busy = false
      fetchedAt = Date.now()
    }
  }

  function tellRibbon(ok, rows) {
    try { window.dispatchEvent(new CustomEvent('arcadian:groups', { detail: { ok, rows } })) } catch { /* ruban absent */ }
  }

  async function tick() {
    clearTimeout(timer)
    timer = 0
    if (document.visibilityState !== 'hidden' && !busy) await lookOnce()
    clearTimeout(timer)
    timer = setTimeout(tick, EVERY_MS)
  }

  /* ---------- Rejoindre, regarder ---------- */

  const siteUrl = () => String(conf.SITE_URL || window.location.origin).replace(/\/+$/, '')
  const joinPath = (code) => '/c.html?r=' + code
  // Carte de la liste (§44, §139.5) : la manette y entre d'un toucher, ou demande les lettres d'un groupe privé ; l'adresse ne porte que l'identifiant public.
  const cardPath = (id) => '/c.html?groupe=' + encodeURIComponent(id)
  // Visionneur libre (§40.5, point 3) : la vue regard de l'écran entre par le code, sans place ni clavier ; `via` dit de
  // quelle carte de la liste on vient (§44, un code faux y vaut BAD_CODE).
  const watchUrl = (code, id) => '/play.html?regard=1' + (code ? '&voir=' + code : '') + (id && id !== code ? '&via=' + encodeURIComponent(id) : '')

  // On rejoint un groupe avec son téléphone, qui devient la manette : sur un téléphone, on y va tout droit ; sur un
  // ordinateur, la page montre le QR à scanner (contrat S7 §1.1). Un ordinateur n'est jamais membre.
  function onPhone() {
    const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches
    // Le petit côté : tenu couché, un téléphone dépasse 820 px de large et passait pour un ordinateur.
    return coarse && Math.min(window.innerWidth, window.innerHeight) <= 820
  }

  // Le QR vient du générateur du SDK (/sdk/host/qr.js), celui de l'écran du groupe ; s'il manque, le lien suffit.
  function qrCanvas(url) {
    const gen = window.ArcadianQR
    if (!gen || typeof gen.matrix !== 'function') return null
    let rows
    try { rows = gen.matrix(url) } catch { return null }
    const margin = 4
    const size = rows.length + margin * 2
    const canvas = el('canvas', { width: size, height: size, role: 'img', 'aria-label': 'QR code pour rejoindre le ' + WORDS.group,
      style: 'width:220px;height:220px;image-rendering:pixelated;border-radius:8px' })
    const c = canvas.getContext && canvas.getContext('2d')
    if (!c) return null
    c.fillStyle = '#ffffff'
    c.fillRect(0, 0, size, size)
    c.fillStyle = '#000000'
    rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x]) c.fillRect(x + margin, y + margin, 1, 1) })
    return canvas
  }

  // La fenêtre ouverte : le groupe privé dont elle attend les lettres (`asked`), ou celui dont elle montre le QR code sans
  //   qu'un code ait été tapé (`carded`) ; `shut` : elle dit que ce groupe est fermé.
  let asked = null
  let carded = null
  let shut = false
  // Appelée à chaque lecture de la liste. L'hôte l'ouvre à tous pendant qu'on cherchait son code : la fenêtre passe au QR
  //   code, sauf si des lettres sont déjà tapées ; il le referme : le QR code redemande les lettres. Parti, elle le dit : on
  //   cherchait encore un code qui n'ouvrait plus rien.
  function followAsk() {
    const g = asked || carded
    if (!g) return
    const now = known.get(g.id)
    if (!now || now.gone) return shut ? undefined : showShut()
    if (shut || (asked ? now.open && !$('ask-input').value : !now.open && !now.mine)) openJoin(now)
  }
  function showShut() {
    shut = true
    $('groupes-ask').hidden = true
    for (const id of ['join-code', 'join-watch']) $(id).classList.add('hidden')
    $('join-qr').replaceChildren(icon('groupe.vide', 'opt-art'))
    $('join-share').replaceChildren()
    $('join-help').textContent = 'Ce ' + WORDS.group + ' est fermé.'
  }
  // Privé : les lettres d'abord, vérifiées avant le QR code (enterCode).
  function askFor(g) {
    asked = g
    carded = null
    shut = false
    $('ask-input').value = ''
    $('ask-error').classList.add('hidden')
    $('groupes-ask').hidden = false
    titleJoin(g)
    $('join-help').textContent = (g.host ? 'Demande le code à ' + g.host : 'Demande le code à l’hôte') + '\u00a0: quatre lettres, sous son QR code.'
    for (const id of ['join-code', 'join-watch']) $(id).classList.add('hidden')
    $('join-qr').replaceChildren(icon('groupe.acces.prive', 'opt-art'))
    $('join-share').replaceChildren()
    showPanel($('ask-input'))
  }
  // 2.16.0 (D-614) : le nom donné à un groupe et ses lettres ne se traduisent pas ; « Groupe de Zoé » et l'étiquette, si.
  function titleJoin(g) {
    if (g.named) $('join-title').setAttribute('translate', 'no')
    else $('join-title').removeAttribute('translate')
    $('join-title').textContent = g.name || 'Scanne avec ton téléphone'
  }
  function showPanel(focus) {
    $('groupes-join').classList.remove('hidden')
    focus.focus()
    // Bouton du bas d'une longue liste : la fenêtre s'ouvrait hors de l'écran.
    if (typeof $('groupes-join').scrollIntoView === 'function') $('groupes-join').scrollIntoView({ block: 'nearest' })
  }

  // `g` : une ligne de la liste, ou { code } pour un code tapé ; `other` : ces lettres ne sont pas celles de la carte touchée.
  function openJoin(g) {
    tries++
    const path = g.code ? joinPath(g.code) : cardPath(g.id)
    // Par la carte, le téléphone entre aussitôt ; l'adresse à code s'arrête sur « Jouer » (contrat §6).
    if (onPhone()) return window.location.assign(ID_RE.test(g.id) ? cardPath(g.id) : path)
    if (!g.code && !g.open && !g.mine) return askFor(g)
    asked = null
    carded = g.code ? null : g
    shut = false
    $('groupes-ask').hidden = true
    const url = siteUrl() + path
    titleJoin(g)
    $('join-code').replaceChildren(el('span', { translate: 'no', text: g.code || '' }))
    $('join-code').classList.toggle('hidden', !g.code)
    // NOTE 2026-12 (2.13.2, demande du 2026-12-21, VAGUE-2 §30) : le QR et le lien portent déjà le code ; montré ici, il
    //   n'est qu'un repère pour reconnaître le groupe.
    $('join-code').setAttribute('aria-label', 'Code du ' + WORDS.group + ', pour le reconnaître sur son écran')
    $('join-help').textContent = (g.other ? 'Ce code ouvre un autre ' + WORDS.group + '. ' : '') + 'Scanne avec ton téléphone.' + (g.playing ? ' Partie en cours : tu joueras à la prochaine.' : '')
      + (g.code || g.open ? '' : ' Connecté au même compte, il entre sans code.')
    const qr = qrCanvas(url)
    $('join-qr').replaceChildren(...(qr ? [qr] : []))
    showJoinLink(url, path)
    const watch = $('join-watch')
    // NOTE 2026-12-22 (chasse ch-site-relais D3) : « Regarder » suit `g.watch` (le relais refuse WATCH_OFF), et un code tapé
    //   passe `watch: true` (le relais tranche). Sans code ni compte du groupe, rien ne prouverait qu'on peut regarder un groupe privé.
    const canWatch = Boolean(g.watch && (g.code || g.open || g.mine))
    watch.classList.toggle('hidden', !canWatch)
    // NOTE 2026-12-25 (§95) : le sien s'ouvre comme au téléphone, le compte faisant la preuve.
    if (canWatch) watch.setAttribute('href', watchUrl(g.code, g.id))
    showPanel($('join-title'))
  }

  // NOTE 2026-12 (2.13.2, vague 2 point 8, PROTOCOL §58) : sous le QR, l'adresse exacte qu'il encode et « Copier le
  // lien » (composant du SDK), pour l'envoyer par message ; qui l'ouvre arrive comme s'il avait scanné. Le clic sur
  // l'adresse garde le chemin relatif d'avant (path), qui reste sur ce site même quand SITE_URL vise la production.
  // Sans le composant (script absent), l'adresse reste un lien lisible.
  function showJoinLink(url, path) {
    const box = $('join-share')
    const link = window.ArcadianJoinLink
    if (link && typeof link.mount === 'function') {
      link.mount(box, url, { label: 'Lien pour rejoindre le ' + WORDS.group, title: 'Arcadian', href: path, buttonClass: 'btn' })
      return
    }
    box.replaceChildren(el('a', { href: path, rel: 'nofollow', text: url }))
  }

  function closeJoin() {
    asked = carded = null
    tries++
    $('groupes-ask').hidden = true
    $('groupes-join').classList.add('hidden')
    $('join-qr').replaceChildren()
    $('join-share').replaceChildren()
  }

  /* ---------- Code tapé ---------- */

  // Quatre lettres de l'alphabet du relais, I et O refusés pendant la frappe, collage admis.
  function cleanCode(input) {
    let out = ''
    for (const ch of input.value.toUpperCase()) if (CODE_ALPHABET.includes(ch) && out.length < 4) out += ch
    if (input.value !== out) input.value = out
    return out
  }

  function withCode(field, errorId, act) {
    const code = cleanCode($(field))
    const error = $(errorId)
    if (!CODE_RE.test(code)) {
      error.textContent = 'Quatre lettres, sous le QR code de l’hôte.'
      error.classList.remove('hidden')
      $(field).focus()
      return
    }
    error.classList.add('hidden')
    act(code)
  }

  // NOTE 2026-12-28 (2.15.1, §139.2) : n'importe quelles quatre lettres donnaient un QR code, sous le nom du groupe touché ;
  //   l'erreur ne se lisait qu'après l'avoir scanné. Le serveur les juge d'abord, avec les mêmes essais comptés qu'au
  //   téléphone, et dit de quelle carte elles sont. Au téléphone, c'est la manette qui demande : rien à vérifier ici.
  let tries = 0
  async function enterCode(code, errorId, g) {
    if (onPhone()) return openJoin({ code, id: g ? g.id : code })
    const n = ++tries
    const fail = (text) => { $(errorId).textContent = text; $(errorId).classList.remove('hidden') }
    let said
    try { said = await api.post('/groups/code', { code }) } catch (err) {
      const status = err && Number(err.status)
      // Serveur d'avant cette route : il ne sait pas juger, le téléphone le dira.
      if (status === 404) said = { ok: true, id: g ? g.id : null }
      else if (n === tries) return fail(status === 429 ? 'Trop d’essais. Réessaie dans un instant.' : 'Serveur injoignable. Réessaie dans un instant.')
    }
    // Fenêtre fermée, ou autres lettres envoyées depuis.
    if (n !== tries) return
    if (!said || said.ok !== true) return fail(said && said.boot ? 'Code introuvable. Le serveur redémarre\u00a0: réessaie dans un instant.' : 'Ce n’est pas le bon code.')
    const row = (said.id && known.get(said.id)) || null
    openJoin(Object.assign({ id: said.id || code }, row, { code, watch: row ? row.watch : true, other: Boolean(g && said.id !== g.id) }))
  }

  /* ---------- Créer un groupe : toujours un groupe neuf (2.13.2, vague 2 point 5) ---------- */

  // NOTE 2026-12 (2.13.2, demande du propriétaire du 2026-12-21) : « Créer un groupe » menait à /play.html, qui reprend
  //   le groupe gardé par cet ordinateur (startGroup de sdk/host/shell.js), même quitté ou brûlé entre-temps. Le lien
  //   porte désormais ?nouvelle= avec le ticket du bandeau (sessionStorage « arcadian.fin », même règle que chrome.js) :
  //   l'écran ouvre aussitôt un groupe neuf, puis ferme l'ancien (openRelay, afterEnd) ; « Privé ou public ? » se demande
  //   là-bas, pendant que les jeux chargent, jamais ici (2.15.1, D-603, PROTOCOL §139.6). Sans
  //   sessionStorage, ?nouvelle=1 seul : l'écran pose d'abord sa question sur l'ancien.
  const TICKET_KEY = 'arcadian.fin'

  // NOTE 2026-12-23 (2.13.3, E46, PROTOCOL §84) : un groupe et l'entraînement demandent un ordinateur et un compte
  //   (2.14.0, D-401, PROTOCOL §88 : Google, ou un nom de compte et un mot de passe, au choix sur la page de connexion).
  //   La page le dit avant le clic, et mène droit à la connexion, qui revient à l'écran demandé. L'écran pose la même
  //   question de son côté : sans ce script, rien n'est ouvert à tort.
  const hostAccount = () => {
    const ha = window.ArcadianHostAccount
    return ha && ha.on() ? ha : null
  }
  const withAccount = (path) => {
    const ha = hostAccount()
    return !ha || !ha.computer() || ha.current() ? path : '/login.html?google=1&next=' + encodeURIComponent(path)
  }
  function createTicket() {
    try {
      const bytes = window.crypto.getRandomValues(new Uint8Array(16))
      const t = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
      window.sessionStorage.setItem(TICKET_KEY, t)
      return t
    } catch { return '' }
  }
  // Une carte ou un bouton qui ouvre un écran : la connexion d'abord s'il en faut une ; au téléphone, chrome.js (phoneCards)
  //   a déjà fermé la carte et le dit. Vrai si le lien mène quelque part.
  function wireScreen(link, path) {
    if (!link) return false
    const ha = hostAccount()
    if (ha && !ha.computer()) return false
    link.addEventListener('click', () => link.setAttribute('href', withAccount(path())))
    return true
  }
  const wireCreate = (link) => wireScreen(link, () => '/play.html?nouvelle=' + (createTicket() || '1'))

  function wireCards() {
    wireCreate($('create-link'))
    wireScreen($('seul-link'), () => '/play.html?seul=1')
    // Un groupe encore ouvert sur cet ordinateur (ruban du haut) : le créer en ferme un, on le dit avant le clic.
    const note = $('create-note')
    const tell = (d) => {
      if (!note) return
      const on = Boolean(d && d.open)
      // NOTE 2026-12-26 (D-497) : jouer seul laisse les amis attendre l'écran ; on le dit aussi.
      note.textContent = on ? 'Créer fermera ' + (d.name ? '« ' + d.name + ' »' : 'ton ' + WORDS.group + ' ouvert') + ' pour tous. Jouer seul le met en pause.' : ''
      note.classList.toggle('hidden', !on)
    }
    window.addEventListener('arcadian:ribbon', (e) => tell(e.detail))
    const rib = window.ArcadianGroupRibbon
    if (rib && typeof rib.state === 'function') tell(rib.state())
  }

  /* ---------- Deux vues : les cartes, ou la liste seule ---------- */

  // NOTE 2026-12 (2.13.2, vague 2 point 6, demande du propriétaire du 2026-12-21) : « Rejoindre un groupe » est une vue
  //   à part, plus une section plus bas. L'adresse #rejoindre la tient (lien de la carte, liens de l'accueil), si bien que
  //   le Retour du navigateur ramène aux cartes par « hashchange » ; le bouton « Retour » recule dans l'historique quand
  //   on est venu des cartes, sinon il y pose les cartes (lien direct, ?code=).
  const JOIN_HASH = '#rejoindre'
  let cameFromCards = false
  function setView(view, focus) {
    const main = $('groupes-main')
    if (!main || main.getAttribute('data-vue') === view) return
    const was = main.getAttribute('data-vue')
    main.setAttribute('data-vue', view)
    if (!focus) return
    if (view === 'rejoindre') {
      cameFromCards = was === 'cartes'
      window.scrollTo(0, 0)
      $('rejoindre-title').focus({ preventScroll: true })
    } else {
      closeJoin()
      window.scrollTo(0, 0)
      const link = $('rejoindre-link')
      if (link) link.focus({ preventScroll: true })
    }
  }
  const viewOfHash = () => (window.location.hash === JOIN_HASH ? 'rejoindre' : 'cartes')
  function leaveJoin() {
    if (cameFromCards && window.history.length > 1) return window.history.back()
    window.history.pushState(null, '', window.location.pathname + window.location.search)
    setView('cartes', true)
  }
  function wireViews() {
    const back = $('rejoindre-back')
    if (back) { back.hidden = false; back.addEventListener('click', leaveJoin) }
    window.addEventListener('hashchange', () => setView(viewOfHash(), true))
    // Un code reçu (?code=) ouvre sa fenêtre, qui vit dans la liste : on y va d'office.
    const view = viewOfHash()
    setView(view, view === 'rejoindre')
  }
  function showJoin() {
    if (viewOfHash() !== 'rejoindre') window.history.replaceState(null, '', window.location.pathname + window.location.search + JOIN_HASH)
    setView('rejoindre', true)
  }

  /* ---------- Départ ---------- */

  function start() {
    // D-536 (PROTOCOL §117) : le téléphone lit le QR code de l'écran ; sans caméra, le lien ne mènerait à rien.
    if ($('scan-box')) $('scan-box').hidden = !(onPhone() && navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
    $('code-form').addEventListener('submit', (event) => {
      event.preventDefault()
      withCode('code-input', 'code-error', (code) => enterCode(code, 'code-error'))
    })
    $('code-input').addEventListener('input', () => cleanCode($('code-input')))
    $('groupes-ask').addEventListener('submit', (event) => {
      event.preventDefault()
      const g = asked
      if (g) withCode('ask-input', 'ask-error', (code) => enterCode(code, 'ask-error', g))
    })
    $('ask-input').addEventListener('input', () => cleanCode($('ask-input')))
    for (const b of document.querySelectorAll('#groupes-filtre [data-filtre]')) b.addEventListener('click', () => setFilter(b.getAttribute('data-filtre')))
    $('join-close').addEventListener('click', closeJoin)
    wireCards()
    // Échap ferme la fenêtre du QR code (KEYBOARD.MENU du noyau : Échap revient).
    // Sans fenêtre ouverte, Échap quitte la liste comme « Retour », sauf dans un champ (Échap y efface la saisie).
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return
      if (!$('groupes-join').classList.contains('hidden')) closeJoin()
      else if (viewOfHash() === 'rejoindre' && !event.defaultPrevented) {
        const t = event.target
        if (!(t && t.closest && t.closest('input, textarea, select, #groupe-ruban'))) leaveJoin()
      }
    })
    // Onglet revenu au premier plan : la liste est relue tout de suite si la dernière lecture date.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && !busy && Date.now() - fetchedAt >= EVERY_MS) tick()
    })
    // Lien direct vers un code (« /groupes.html?code=KPRT », envoyé par un ami) : le panneau s'ouvre tout seul.
    const given = new URLSearchParams(window.location.search).get('code')
    wireViews()
    if (given && CODE_RE.test(given.toUpperCase())) {
      showJoin()
      if ($('code-box')) $('code-box').open = true
      $('code-input').value = given.toUpperCase()
      enterCode(given.toUpperCase(), 'code-error')
    }
    tick()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
})()
