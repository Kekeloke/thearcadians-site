/*
 * Connexion d'un joueur : Google, ou pseudo et mot de passe (2.14.0, D-401, PROTOCOL §88 ; « nom de compte », DEPRECATED
 * 2026-12, D-533, PROTOCOL §114 : c'est le pseudo, le même qu'en jeu et que le @). Une seule fabrique du
 * formulaire, pour le téléphone (controller.js) et pour l'ordinateur ; sign-in.css le dessine, aux variables de la page.
 * Script classique attaché à globalThis, sans dépendance.
 *
 * INTERFACE, globalThis.ArcadianSignIn :
 *   mount(box, opts) → { node, update(state), close(), open(mode) } : pose le formulaire à la fin de box, replié.
 *     opts.submit({ mode, login, password }) → Promise<{ ok, status, error, reason }> ; mode 'login' ou 'signup'. Absent : send()
 *       puis keep(), ce qui suffit à une page qui n'a rien d'autre à faire du compte.
 *     opts.done(res)      appelé après une réussite, formulaire refermé et mot de passe vidé
 *     opts.google(box)    → Promise<boolean> : dessine le bouton de Google dans box, une seule fois ; absent : pas de bouton
 *     opts.dev()          connexion de développement (serveur local) ; absent : pas de bouton
 *     opts.out()          « Changer de compte » ; absent : pas de bouton
 *     opts.lead, opts.note   phrases du dessus et du dessous ; absentes ou '' : aucune
 *     opts.guest      true : « Sans compte, tout s'efface en partant », son dessin, puis « Créer un compte » et « Se connecter »
 *       chacun son bouton (la manette, D-510) ; sinon un seul bouton déplie les deux champs
 *     opts.wide       true : Google reste au-dessus des deux champs dépliés (la feuille « Compte », qui a la place)
 *     opts.primary        true : « Se connecter » est le bouton principal de la page (l'ordinateur ; au téléphone, « Jouer »)
 *     opts.suggest()      pseudo porté jusque-là : proposé dans le champ à la création (D-533) ; absent : champ vide
 *     opts.toggled(open)  appelé quand les deux champs se déplient ou se replient
 *   update({ account, busy, msg, dev }) : account { name } connecté, null sinon ; msg, une phrase de la page sous les boutons ;
 *     dev false cache la connexion de développement. Un champ absent garde sa valeur.
 *   send(mode, { login, password }) → Promise<{ ok, status, error, reason, token, player }> : POST /players/login ou
 *     /players/signup ; status 0 : serveur injoignable. Ce que rend carry() part avec.
 *   carry() → Promise<{ guest?, old? }> : ce que ce téléphone a gagné sans compte (PROTOCOL §104.3), à joindre à toute connexion ;
 *     settled(data) : la réponse du serveur, pour ne plus le proposer.
 *   Création restée sans réponse (2.14.6, PROTOCOL §109.2) : le formulaire essaie aussitôt de se connecter au même nom, puis à
 *     chaque nouvel envoi que le serveur refuse par LOGIN_TAKEN ; submit reçoit alors un second appel, mode 'login'.
 *   slug(raw) → le même nom aux règles d'un pseudo de compte (« Zoé L. » → Zoé_L), '' s'il n'en reste rien.
 *   art(name) → texte SVG constant : 'part' (l'or s'efface à la porte), 'garde' (l'or et le grade au coffre).
 *   keep(res, login) → boolean : range le jeton sous arcadian.player { token, name, exp }, la clé de la manette et du site.
 *   message(status, error, reason) → { field: 'login' | 'password' | '', text } : l'erreur en clair, et le champ où la dire.
 *
 * Invariants : le mot de passe ne part que dans le corps de la requête ; jamais gardé, ni dans un message, ni au journal.
 * Testé par : scripts/test-connexion-pages.js.
 */
(function (root) {
  'use strict'

  const KEY = 'arcadian.player'
  const CALL_MS = 20000
  const DAYS_180 = 180 * 86400000
  // Bornes du serveur (server/shop/handles.js, server/auth.js) : la page n'évite que l'aller et retour, il reste seul juge.
  const LOGIN_MAX = 20
  const PASSWORD_MIN = 10
  const PASSWORD_MAX = 200

  const BAD_NAME = 'Pseudo : 2 à 20 lettres, chiffres, _, - ou point, sans espace.'
  const HANDLE = /^[a-z0-9_.àáâãäåçèéêëìíîïñòóôõöùúûüýÿ-]{2,20}$/i
  const TOO_SHORT = 'Mot de passe : ' + PASSWORD_MIN + ' caractères au moins.'
  const ERRORS = {
    LOGIN_TAKEN: ['login', 'Déjà pris. C’est le tien ? Connecte-toi.'],
    BAD_LOGIN_NAME: ['login', BAD_NAME],
    BAD_PASSWORD: ['password', TOO_SHORT],
    WEAK_PASSWORD: ['password', TOO_SHORT],
    BAD_LOGIN: ['password', 'Pseudo ou mot de passe incorrect.'],
    TOO_MANY_ACCOUNTS: ['', 'Trop de nouveaux comptes sur ce réseau. Réessaie plus tard.'],
  }

  // Même lecture que nearNames (server/shop/handles.js), qui reste seul juge.
  function slug(raw) {
    const s = String(raw || '').replace(/œ/g, 'oe').replace(/Œ/g, 'Oe').replace(/æ/g, 'ae').replace(/Æ/g, 'Ae').normalize('NFKC')
      .replace(/[\s'’]+/g, '_').replace(/[^a-z0-9_.àáâãäåçèéêëìíîïñòóôõöùúûüýÿ-]/ig, '').slice(0, LOGIN_MAX).replace(/^[_.-]+|[_.-]+$/g, '')
    // Le pseudo d'une manette vient en capitales (le jeu les montre ainsi) : personne ne les a choisies.
    const out = s === s.toUpperCase() ? s.toLowerCase() : s
    return HANDLE.test(out) ? out : ''
  }

  function message(status, error, reason) {
    if (error === 'BAD_LOGIN_NAME' && reason === 'RESERVED') return { field: 'login', text: 'Ce pseudo n’est pas possible. Choisis-en un autre.' }
    const known = Object.prototype.hasOwnProperty.call(ERRORS, error) ? ERRORS[error] : null
    if (known) return { field: known[0], text: known[1] }
    if (!status) return { field: '', text: 'Le serveur ne répond pas. Réessaie.' }
    if (status === 429) return { field: '', text: 'Trop d’essais. Réessaie dans quelques minutes.' }
    if (status === 404) return { field: '', text: 'Connexion indisponible sur ce serveur.' }
    if (status === 503) return { field: '', text: 'Serveur occupé. Réessaie dans un instant.' }
    return { field: '', text: 'Connexion ratée. Réessaie.' }
  }

  function apiUrl(path) {
    const api = root.ArcadianAPI
    if (api && typeof api.url === 'function') return api.url(path)
    return String((root.ARCADIAN && root.ARCADIAN.API_URL) || '').replace(/\/+$/, '') + '/api' + path
  }

  /* NOTE 2026-12-26 (2.14.5, D-510, PROTOCOL §104.3) : on se crée souvent son compte sur le site, manette ouverte à côté. La
     place gardée par la manette rend le jeton du même invité : ce qu'il a gagné passe au compte neuf, d'où qu'on le crée. */
  async function carry() {
    const out = {}
    const past = root.ArcadianDeviceId && root.ArcadianDeviceId.give ? await root.ArcadianDeviceId.give() : ''
    if (past) out.old = past
    try {
      const seat = JSON.parse(root.localStorage.getItem('arcadian.pad.seat') || 'null')
      if (!seat || !seat.code || !seat.token) return out
      const res = await root.fetch(apiUrl('/players/guest'), { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ room: seat.code, seat: seat.token }) })
      const d = res.ok ? await res.json() : null
      if (d && typeof d.token === 'string') out.guest = d.token
    } catch (err) { /* serveur muet ou place finie : la connexion se fait sans */ }
    return out
  }
  function settled(d) {
    const was = d && d.old && d.old.status
    if (was && was !== 'kept' && was !== 'failed' && root.ArcadianDeviceId && root.ArcadianDeviceId.drop) root.ArcadianDeviceId.drop()
  }

  // Jamais par api.js : il porte la session du site, pas celle du joueur, et l'efface sur un 401.
  async function send(mode, fields) {
    const body = Object.assign({ login: fields.login, password: fields.password }, await carry())
    const ctrl = typeof root.AbortController === 'function' ? new root.AbortController() : null
    const timer = ctrl ? setTimeout(() => ctrl.abort(), CALL_MS) : 0
    const init = { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
    if (ctrl) init.signal = ctrl.signal
    try {
      const res = await root.fetch(apiUrl(mode === 'signup' ? '/players/signup' : '/players/login'), init)
      let data = null
      try { data = await res.json() } catch (err) { data = null }
      const d = data && typeof data === 'object' ? data : {}
      settled(d)
      // D-614 : à la connexion, ce compte et cet appareil s'accordent sur la langue (sdk/langues/compte.js).
      if (res.ok && root.ArcadianLangues && root.ArcadianLangues.compte) root.ArcadianLangues.compte(d)
      const token = typeof d.token === 'string' ? d.token : ''
      return { ok: res.status >= 200 && res.status < 300 && token !== '', status: res.status, error: typeof d.error === 'string' ? d.error : '',
        reason: typeof d.reason === 'string' ? d.reason : '', near: typeof d.near === 'string' ? d.near : '', token, player: d.player || null }
    } catch (err) {
      return { ok: false, status: 0, error: '', token: '', player: null }
    } finally { clearTimeout(timer) }
  }

  function keep(res, login) {
    if (!res || !res.ok) return false
    let exp = Date.now() + DAYS_180
    try {
      const part = res.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
      const n = JSON.parse(root.atob(part + '='.repeat((4 - (part.length % 4)) % 4))).exp
      if (Number.isFinite(n)) exp = n * 1000
    } catch (err) { /* jeton opaque : la durée du serveur */ }
    const name = res.player && typeof res.player.name === 'string' && res.player.name ? res.player.name : String(login || '')
    try {
      root.localStorage.setItem(KEY, JSON.stringify({ token: res.token, name, exp }))
      return true
    } catch (err) { return false }
  }

  function make(parent, tag, cls, text) {
    const n = parent.ownerDocument.createElement(tag)
    n.className = cls
    if (text) n.textContent = text
    parent.appendChild(n)
    return n
  }
  const show = (n, on) => { if (n && n.hidden !== !on) n.hidden = !on }

  // Dessins constants, avec la pièce du noyau (coinSvg, comparée par test-or-xp-images.js) ; le reste suit la couleur du texte de la page.
  const COIN = (x, y, r, more) => '<g transform="translate(' + x + ' ' + y + ') scale(' + r / 44 + ') translate(-50 -50)"' + (more || '') + '><ellipse cx="50" cy="55" rx="44" ry="42" fill="#9a5c0c"/><circle cx="50" cy="50" r="44" fill="#e9a616"/><circle cx="50" cy="50" r="40" fill="#f7c22c" stroke="#c4840c" stroke-width="3"/><circle cx="50" cy="50" r="29" fill="#ffd54a" stroke="#d6960f" stroke-width="3"/><path d="M50 31L55.6 43.3L69 44.8L59 53.9L61.8 67.1L50 60.4L38.2 67.1L41 53.9L31 44.8L44.4 43.3Z" fill="#e3a012"/><path d="M50 35L54.2 44.9L64.6 46.1L56.8 53.2L59 63.5L50 58.3" fill="none" stroke="#fff3b0" stroke-width="2" stroke-linejoin="round"/><path d="M22 38A30 30 0 0 1 40 19" fill="none" stroke="#fffbe0" stroke-width="5" stroke-linecap="round" opacity="0.85"/></g>'
  const LINE = 'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"'
  const ARTS = {
    part: '<path d="M92 8H64v48h28" ' + LINE + '/><path d="M74 32h34M98 21l11 11-11 11" ' + LINE + '/>' + COIN(46, 32, 13) + COIN(24, 32, 10, ' opacity=".5"') + COIN(8, 32, 7, ' opacity=".22"'),
    garde: '<path d="M22 34h76v24H22z" ' + LINE + '/><path d="M22 34c0-10 6-16 16-16M98 34c0-10-6-16-16-16" ' + LINE + '/><path d="M60 40v9" ' + LINE + '/>' + COIN(47, 17, 12) + '<path d="M75 4l3.8 8 8.8 1.1-6.5 6 1.7 8.7L75 23.6l-7.8 4.2 1.7-8.7-6.5-6 8.8-1.1z" fill="#00f5ff" stroke="#141233" stroke-width="1.5"/>',
  }
  const art = (name) => '<svg viewBox="0 0 120 64" aria-hidden="true" focusable="false">' + (ARTS[name] || '') + '</svg>'

  let serial = 0

  function mount(box, opts) {
    const o = opts || {}
    const id = 'sign-' + ++serial
    const s = { open: false, mode: 'login', sending: false, account: null, busy: false, msg: '', told: '', dev: true, drawn: false, unsure: '' }

    const node = make(box, 'section', 'ar-sign')
    node.setAttribute('aria-label', 'Connexion')
    const lead = make(node, 'p', 'ar-sign__lead', o.guest ? 'Sans compte, tout s’efface en partant' : o.lead || '')
    if (o.guest) {
      const pic = lead.ownerDocument.createElement('span')
      pic.className = 'ar-sign__art'
      pic.innerHTML = art('part')
      lead.prepend(pic)
    }
    const google = make(node, 'div', 'ar-sign__google')
    const dev = make(node, 'button', 'btn ar-sign__dev', 'Connexion de développement')
    const row = o.guest ? make(node, 'div', 'ar-sign__two') : node
    const fresh = o.guest ? make(row, 'button', 'btn ar-sign__new', 'Créer un compte') : null
    const fold = make(row, 'button', 'btn ar-sign__open', o.guest ? 'Se connecter' : 'Pseudo et mot de passe')
    fold.setAttribute('aria-expanded', 'false')
    fold.setAttribute('aria-controls', id + '-form')

    // Un vrai <form> : la touche « Aller » du clavier l'envoie, et le gestionnaire de mots de passe le reconnaît.
    const form = make(node, 'form', 'ar-sign__form')
    Object.assign(form, { id: id + '-form', noValidate: true, hidden: true })
    const field = (key, label, props) => {
      const l = make(form, 'label', 'ar-sign__label', label)
      l.htmlFor = id + '-' + key
      const line = make(form, 'div', 'ar-sign__line')
      const input = make(line, 'input', 'input ar-sign__input')
      Object.assign(input, { id: id + '-' + key, spellcheck: false }, props)
      input.setAttribute('autocapitalize', 'none')
      input.setAttribute('autocorrect', 'off')
      input.setAttribute('aria-describedby', id + '-' + key + '-err')
      const err = make(form, 'p', 'ar-sign__err')
      Object.assign(err, { id: id + '-' + key + '-err', hidden: true })
      err.setAttribute('role', 'alert')
      input.addEventListener('input', () => fault(key, ''))
      return { input, err, line }
    }
    const login = field('login', 'Pseudo', { type: 'text', name: 'username', autocomplete: 'username', maxLength: LOGIN_MAX + 1, enterKeyHint: 'next' })
    // NOTE 2026-12-26 (2.14.6, D-533) : « déjà pris » ne laisse pas chercher : un nom libre, posé d'un toucher.
    const near = make(form, 'button', 'btn ar-sign__near')
    near.hidden = true
    const password = field('password', 'Mot de passe', { type: 'password', name: 'password', autocomplete: 'current-password', maxLength: PASSWORD_MAX, enterKeyHint: 'go' })
    // Sans e-mail, un mot de passe mal tapé à la création est un compte perdu : il peut se relire avant d'envoyer.
    const see = make(password.line, 'button', 'ar-sign__see', 'Voir')
    see.setAttribute('aria-pressed', 'false')
    const once = make(form, 'p', 'ar-sign__once', 'Retiens-les bien : un mot de passe perdu ne se retrouve pas.')
    const acts = make(form, 'div', 'ar-sign__acts')
    const go = make(acts, 'button', 'btn ar-sign__go' + (o.primary ? ' btn--primary' : ''), 'Se connecter')
    const other = make(acts, 'button', 'btn ar-sign__other', 'Créer un compte')
    go.type = 'submit'

    const on = make(node, 'p', 'ar-sign__on')
    const swap = make(node, 'button', 'btn ar-sign__swap', 'Changer de compte')
    const msg = make(node, 'p', 'ar-sign__msg')
    msg.setAttribute('role', 'status')
    const note = make(node, 'p', 'ar-sign__note', o.note || '')
    for (const b of [dev, fold, fresh, see, other, swap, near]) if (b) b.type = 'button'

    function offer(name) {
      near.textContent = name ? 'Prendre ' + name : ''
      near.dataset.near = name || ''
      show(near, Boolean(name))
    }
    function fault(key, text) {
      const f = key === 'login' ? login : password
      if (key === 'login') offer('')
      if (f.err.textContent !== text) f.err.textContent = text
      show(f.err, Boolean(text))
      if (text) f.input.setAttribute('aria-invalid', 'true')
      else f.input.removeAttribute('aria-invalid')
    }
    function peek(yes) {
      password.input.type = yes ? 'text' : 'password'
      see.textContent = yes ? 'Cacher' : 'Voir'
      see.setAttribute('aria-pressed', String(yes))
    }

    function draw() {
      const out = !s.account
      const busy = s.busy || s.sending
      node.dataset.open = out && s.open ? '1' : '0'
      node.dataset.mode = s.mode
      show(lead, out && !s.open && Boolean(lead.textContent))
      const offer = out && (!s.open || o.wide === true)
      show(google, offer && typeof o.google === 'function')
      show(dev, offer && typeof o.dev === 'function' && s.dev)
      // Deux boutons : une fois l'un touché, le formulaire porte déjà le nom de ce qu'il fait, l'autre le referme. Dans la
      //   feuille (wide), « Fermer » suffit : un « Annuler » de plus repoussait les champs sous le pli à 320 × 480.
      if (fresh) show(row, out && !(s.open && o.wide === true))
      if (fresh) {
        show(fresh, !s.open)
        fold.textContent = s.open ? 'Annuler' : 'Se connecter'
      }
      show(fold, out)
      fold.setAttribute('aria-expanded', String(out && s.open))
      show(form, out && s.open)
      const signup = s.mode === 'signup'
      go.textContent = signup ? 'Créer un compte' : 'Se connecter'
      other.textContent = signup ? 'Se connecter' : 'Créer un compte'
      password.input.autocomplete = signup ? 'new-password' : 'current-password'
      show(once, signup)
      for (const b of [dev, go, other]) b.disabled = busy
      on.textContent = s.account ? 'Connecté : ' + (s.account.name || 'Joueur') : ''
      show(on, !out)
      show(swap, !out && typeof o.out === 'function')
      // Sa propre erreur d'abord, puis ce que dit la page (told), puis l'attente.
      const said = s.msg || s.told || (s.sending ? 'Connexion…' : '')
      // 2.14.8 (D-556) : une somme se montre avec sa pièce. orXp : le noyau sur la manette, or-dessins.js sur le site ; sans eux, la phrase telle quelle.
      if (msg.said !== said) {
        msg.said = said
        const art = root.ArcadianGoldArt || root.ArcadianKernel
        if (art && art.orXp) art.orXp.fill(msg, said)
        else msg.textContent = said
      }
      show(msg, Boolean(said))
      show(note, out && !s.open && !said && Boolean(note.textContent))
      // Dessiné une fois : redessiné à chaque mise à jour, le bouton de Google sauterait sous le doigt.
      if (offer && !s.drawn && typeof o.google === 'function') {
        s.drawn = true
        Promise.resolve(o.google(google)).catch(() => false).then((ok) => {
          if (ok) return
          show(google, false)
          o.google = null
          s.msg = 'Google ne répond pas.'
          draw()
        })
      }
    }

    // Le pseudo déjà porté devient celui du compte ; ce qui est écrit au champ passe avant, et une connexion ne propose rien.
    function proposed() {
      const have = login.input.value
      if (s.mode === 'signup' && !have && typeof o.suggest === 'function') login.input.value = s.put = slug(o.suggest())
      else if (s.mode === 'login' && have && have === s.put) login.input.value = s.put = ''
    }

    function toggle(yes, mode) {
      if (s.open === yes) return
      s.open = yes
      if (yes) s.mode = mode === 'signup' ? 'signup' : 'login'
      if (yes) proposed()
      if (!yes) {
        password.input.value = ''
        peek(false)
        s.mode = 'login'
        fault('login', '')
        fault('password', '')
      }
      s.msg = ''
      draw()
      if (typeof o.toggled === 'function') o.toggled(yes)
    }

    const ask = (mode, name, pass) => Promise.resolve(typeof o.submit === 'function' ? o.submit({ mode, login: name, password: pass })
      : send(mode, { login: name, password: pass })).catch(() => null)
    /* NOTE 2026-12-26 (2.14.6, suite de D-510, PROTOCOL §109.2) : une réponse perdue laissait un compte créé, avec les 120 or, que
       son propriétaire ne savait pas ouvrir (« Ce nom est déjà pris »), et un autre nom repartait de 0. C'est la connexion
       ordinaire qui tranche, avec ses compteurs d'essais : le serveur ne dit rien de plus à qui n'a pas le mot de passe.
       s.unsure : nom d'une création sans réponse, jamais son mot de passe. Rend { res, name }. */
    async function attempt(mode, name, pass) {
      if (mode !== 'signup') return { res: await ask(mode, name, pass), name }
      const late = s.unsure
      if (late && late !== name) {
        const was = await ask('login', late, pass)
        if (was && was.ok) return { res: was, name: late }
        // Toujours muet : la première création reste en suspens, une seconde sous un autre nom la ferait oublier.
        if (!was || !was.status) return { res: was, name }
        s.unsure = ''
      }
      const res = await ask('signup', name, pass)
      if (res && res.ok) return { res, name }
      const mute = !res || !res.status || (res.status >= 500 && res.error !== 'AUTH_BUSY')
      if (mute) s.unsure = name
      if (s.unsure !== name || !(mute || res.error === 'LOGIN_TAKEN')) return { res, name }
      const was = await ask('login', name, pass)
      if (was && was.ok) return { res: was, name }
      // Le nom est à quelqu'un d'autre : rien ne reste en suspens, les essais suivants n'en coûtent plus aucun.
      if (!mute && was && was.status === 401) s.unsure = ''
      return { res, name }
    }

    async function submit(e) {
      e.preventDefault()
      if (s.busy || s.sending || s.account) return
      // Le @ s'écrit souvent devant : c'est le même pseudo.
      const name = login.input.value.trim().replace(/^@/, '')
      const pass = password.input.value
      const signup = s.mode === 'signup'
      fault('login', name ? '' : 'Écris ton pseudo.')
      fault('password', !pass ? 'Écris ton mot de passe.' : signup && Array.from(pass).length < PASSWORD_MIN ? TOO_SHORT : '')
      const wrong = !login.err.hidden ? login : !password.err.hidden ? password : null
      if (wrong) return wrong.input.focus()
      s.sending = true
      s.msg = ''
      draw()
      const { res, name: used } = await attempt(s.mode, name, pass)
      s.sending = false
      if (res && res.ok) {
        s.unsure = ''
        if (typeof o.submit !== 'function') keep(res, used)
        toggle(false)
        login.input.value = ''
        draw()
        if (typeof o.done === 'function') o.done(res)
        return
      }
      const said = message(res ? res.status : 0, res ? res.error : '', res ? res.reason : '')
      s.msg = said.field ? '' : said.text
      if (said.field) {
        fault(said.field, said.text)
        if (said.field === 'login' && res && s.mode === 'signup') offer(HANDLE.test(res.near || '') ? res.near : '')
        ;(said.field === 'login' ? login : password).input.focus()
      }
      draw()
    }

    function update(next) {
      const n = next || {}
      if (n.account !== undefined) s.account = n.account
      if (n.busy !== undefined) s.busy = Boolean(n.busy)
      if (n.msg !== undefined) s.told = String(n.msg || '')
      if (s.account) s.msg = ''
      if (n.dev !== undefined) s.dev = Boolean(n.dev)
      if (s.account && s.open) toggle(false)
      draw()
    }

    form.addEventListener('submit', submit)
    login.input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || password.input.value) return
      e.preventDefault()
      password.input.focus()
    })
    fold.addEventListener('click', () => {
      toggle(!s.open)
      // Dans le geste même : un téléphone n'ouvre son clavier qu'à cette condition.
      if (s.open) login.input.focus()
    })
    if (fresh) fresh.addEventListener('click', () => { toggle(true, 'signup'); login.input.focus() })
    other.addEventListener('click', () => {
      s.mode = s.mode === 'signup' ? 'login' : 'signup'
      proposed()
      s.msg = ''
      fault('password', '')
      fault('login', '')
      draw()
    })
    near.addEventListener('click', () => { login.input.value = near.dataset.near; fault('login', ''); password.input.focus() })
    see.addEventListener('click', () => peek(password.input.type === 'password'))
    dev.addEventListener('click', () => { if (typeof o.dev === 'function') o.dev() })
    swap.addEventListener('click', () => { if (typeof o.out === 'function') o.out() })

    draw()
    return { node, update, open: (mode) => toggle(true, mode), close: () => toggle(false) }
  }

  root.ArcadianSignIn = { mount, send, carry, settled, art, keep, message, slug }
})(globalThis)
