/* Arcadian : la suite de « Mon compte » au téléphone (D-494, SPEC §71, PROTOCOL §100.7) : tout ce que fait la page du compte
   sur ordinateur et que mon-compte.js ne fait pas.
   Rôle : dans l'onglet Or, « Envoyer » (à quelqu'un du groupe, ou à un pseudo) et « Historique » ; l'onglet Compte : langue (2.16.0, D-614), pseudo (celui
     d'un compte est son @, un seul nom et un seul bouton, D-533, PROTOCOL §114 ; « Ton @ » à part, DEPRECATED 2026-12), mot de passe, groupes, parties et rivaux, déconnexion, effacement.
   Contrat : globalThis.ArcadianMonCompteSuite = { create(ctx) -> { or, compte, reset, update }, icon(nom), head(skin, couleur, nom) }.
     ctx : les outils de mon-compte.js (el, button, drawn, coin, num, goldText, gate, call, who, ask, gold, setGold, failText, gameIndex,
       coverOf), goCompte(vue), goOr(vue) et shown().
     or.draw(boîte, vue) : 'envoyer' ou 'historique' ; compte.draw(boîte) ; back() : vrai s'il a fermé une vue.
     update({ members, name, nameBad }) : le groupe a bougé, l'écran a redit ou refusé le pseudo.
     Crochets de la manette, par ctx.ask : members(tout de suite) -> [{ name, skin, color, body, no?, wait? }] ou sa promesse, body envoyé tel quel ; pseudo()
       -> { name, own, free } (own : le nom écrit, sans le chiffre d'un doublon) ; rename(nom) -> { ok, wait?, name } ; signOut() ; erase() -> { ok, text } ; inGroup().
   Invariants : mêmes routes et mêmes règles que account-progress.js, account-password.js et compte-envoi.js, aucune route neuve ; un
     envoi tient sur une page (D-534), part d'un bouton qui dit la somme et le nom, et garde sa clé tant que sa réponse n'est pas sûre,
     page rechargée comprise ; un mot de passe ne se
     garde ni ne s'affiche ; tout texte reçu passe par textContent ; une saisie en cours n'est jamais redessinée.
   Testé par : scripts/test-mon-compte.js, qui compare aussi les actions d'ici à celles de la page du compte ; RC-95. */
;(function () {
  'use strict'

  // Un double toucher enchaîne en moins de temps : le second appui n'est pas une confirmation.
  const CONFIRM_MS = 450
  const REREAD_MS = 3000
  const HANDLE_WAIT_MS = 300
  const SEARCH_WAIT_MS = 250
  const SEARCH_MIN = 2
  const LIST_MAX = 8
  const SUM_MAX = 999999999
  const RAIN_MS = 2400
  const ROUNDS_FIRST = 6
  const GROUPS_FIRST = 4
  const PASS_MIN = 10
  const ERASE_WORD = 'SUPPRIMER'
  // Un envoi sans réponse sûre se rejoue sous la même clé pendant ce temps ; plus vieux, c'en est un autre.
  const PENDING_MS = 15 * 60 * 1000
  const PENDING_KEY = 'arcadian.don'
  const PENDING_MAX = 20

  const SAID = {
    GOLD_LOW: 'Tu n’as pas assez d’or.',
    GOLD_MAX: 'Il ne peut pas recevoir autant.',
    GOOGLE_REQUIRED: 'L’or se donne entre comptes.',
    HANDLE_REQUIRED: 'Choisis d’abord ton pseudo.',
    HANDLE_UNKNOWN: 'Personne ne porte ce pseudo.',
    HANDLE_TAKEN: 'Déjà pris.',
    HANDLE_RESERVED: 'Pas possible : choisis-en un autre.',
    HANDLE_FORMAT: 'Lettres, chiffres, _, - ou point.',
    SELF: 'C’est toi !',
    NOT_IN_GROUP: 'Tu n’es plus dans ce groupe.',
    TOO_MANY_GOLD_SENDS: 'Trop d’envois : réessaie plus tard.',
    TOO_MANY_SEARCHES: 'Trop de recherches : attends un peu.',
    BAD_CURRENT_PASSWORD: 'Ce n’est pas ton mot de passe.',
    BAD_NAME: 'Nom refusé.',
    OFF: 'Pas de réponse. Réessaie : ton or ne part qu’une fois.',
  }
  // Signes d'un pseudo (HANDLE_RE, server/shop/handles.js), qui reste seul juge.
  const HANDLE = /^[a-z0-9_.àáâãäåçèéêëìíîïñòóôõöùúûüýÿ-]{2,20}$/i
  const NOT_HANDLE = /[^a-z0-9_.àáâãäåçèéêëìíîïñòóôõöùúûüýÿ-]/i
  // Signes d'un pseudo lus dans un groupe et dans les jeux (NAME_MAX du relais) ; le pseudo d'un compte peut en avoir 20.
  const SHOWN_MAX = 12
  // 2.16.0 (D-614) : pour ce qu'on pose dans un champ ou qu'on y relit, que la page ne traduit pas.
  const dit = (text) => (globalThis.ArcadianLangue ? globalThis.ArcadianLangue.t(text) : text)
  const codeOf = (err) => (err && (err.code || (err.data && err.data.error))) || ''

  const line = (d, w) => '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round"/>'
  const ICONS = {
    retour: line('M15 5l-7 7 7 7', 2.8),
    pseudo: line('M4 20l1-4L16 5l3 3L8 19z') + line('M14 7l3 3'),
    cle: '<circle cx="8" cy="8" r="4.4" fill="none" stroke="currentColor" stroke-width="2.4"/>' + line('M11.2 11.2L20 20M16.4 16.4l2.6-2.6', 2.4),
    groupes: '<circle cx="8" cy="8" r="3.4" fill="currentColor"/><circle cx="16.6" cy="9" r="2.8" fill="currentColor"/><path d="M1.8 20c0-4.2 2.6-7 6.2-7s6.2 2.8 6.2 7zM15.6 20c0-2.6-.7-4.7-1.9-6.2 3.9-1.5 8.5.6 8.5 6.2z" fill="currentColor"/>',
    parties: line('M5 21V4') + '<path d="M6 4h13l-3 4.5 3 4.5H6z" fill="currentColor"/>',
    porte: line('M13 4H5v16h8M10 12h10M16.5 8.5L20 12l-3.5 3.5', 2.4),
    corbeille: line('M4.5 7h15M9.5 7V4h5v3M6.5 7l1 13h9l1-13M10.3 11v5.5M13.7 11v5.5'),
    envoyer: '<path d="M2.5 11.2L21.5 3 15 21.5l-3.6-7.4z" fill="currentColor"/>',
    recu: line('M12 3v11M7.5 10L12 14.5 16.5 10M4 20h16', 2.6),
    historique: '<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.4"/>' + line('M12 7v5.4l3.6 2.2', 2.4),
    coupe: '<path d="M7 3h10v6a5 5 0 0 1-10 0zM10.7 13.6h2.6V18H16v3H8v-3h2.7z" fill="currentColor"/>' + line('M7 5H3.6c0 3.4 1.2 5 3.6 5.4M17 5h3.4c0 3.4-1.2 5-3.6 5.4', 2),
    coup: '<path d="M12 1.8l2.4 5.4 5.6-2-2 5.6 5.2 2.4-5.4 2.2 1.8 5.8-5.4-2.6-2.6 4.6-2.2-5-5.6 2 2-5.6-5-2.8 5.4-2-1.8-5.6 5.4 2.6z" fill="currentColor"/>',
    manette: '<path d="M7 7h10a6 6 0 0 1 5.6 7.6c-.7 3.3-4.3 3.6-5.9.9L16 14H8l-.7 1.5c-1.6 2.7-5.2 2.4-5.9-.9A6 6 0 0 1 7 7z" fill="currentColor"/>',
    lien: line('M9.5 14.5l5-5M10.5 6.8l2-2a4 4 0 0 1 5.7 5.7l-2 2M13.5 17.2l-2 2a4 4 0 0 1-5.7-5.7l2-2M3.5 3.5l17 17', 2.4),
    question: line('M8 8.6a4 4 0 1 1 5.8 3.6c-1.2.7-1.8 1.4-1.8 2.9', 2.8) + '<circle cx="12" cy="19" r="1.8" fill="currentColor"/>',
    pause: line('M8 5v14M16 5v14', 4.4),
    sablier: line('M6 3h12M6 21h12M7.5 3c0 5 9 5.5 9 9s-9 4-9 9M16.5 3c0 5-9 5.5-9 9s9 4 9 9'),
    langue: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/>' + line('M3 12h18M12 3c2.6 2.5 3.9 5.5 3.9 9s-1.3 6.5-3.9 9c-2.6-2.5-3.9-5.5-3.9-9S9.4 5.5 12 3z', 2),
    moi: '<circle cx="12" cy="8" r="4.6" fill="currentColor"/><path d="M3 21.5c0-5 3.7-8 9-8s9 3 9 8z" fill="currentColor"/>',
  }
  const svg = (name) => '<svg viewBox="0 0 24 24" focusable="false">' + (ICONS[name] || '') + '</svg>'
  // Dessins constants de ce fichier : seuls textes posés par innerHTML.
  function icon(name, cls) {
    const span = document.createElement('span')
    span.className = 'mc-ico' + (cls ? ' ' + cls : '')
    span.setAttribute('aria-hidden', 'true')
    span.innerHTML = svg(name)
    return span
  }
  // La tête d'un joueur : l'image de son Skin à sa couleur, sinon sa première lettre.
  function head(skin, color, name, cls) {
    const box = document.createElement('span')
    box.className = 'mc-head' + (cls ? ' ' + cls : '')
    box.setAttribute('aria-hidden', 'true')
    box.setAttribute('translate', 'no')
    const letter = () => { box.textContent = (Array.from(String(name || '?'))[0] || '?').toUpperCase() }
    if (/^[a-z]{1,24}$/.test(skin || '') && Number.isInteger(color)) {
      const img = document.createElement('img')
      img.alt = ''
      img.addEventListener('error', letter, { once: true })
      img.src = '/assets/skins/' + skin + '-' + color + '.png'
      box.append(img)
    } else letter()
    return box
  }
  function newIdem() {
    const bytes = new Uint8Array(16)
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') window.crypto.getRandomValues(bytes)
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256)
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  }
  // NOTE 2026-12-26 : une clé par don resté sans réponse. Avec une seule, un don à BOB effaçait celle du don à ANA, et le refaire
  //   le payait deux fois.
  function pendings() {
    try {
      const list = JSON.parse(window.sessionStorage.getItem(PENDING_KEY) || '[]')
      return (Array.isArray(list) ? list : []).filter((p) => p && typeof p.idem === 'string' && typeof p.sign === 'string' && Date.now() - p.at < PENDING_MS)
    } catch { return [] }
  }
  const readPending = (sign) => pendings().find((p) => p.sign === sign) || null
  function writePending(sign, idem) {
    const list = pendings().filter((p) => p.sign !== sign).concat(idem ? { sign, idem, at: Date.now() } : []).slice(-PENDING_MAX)
    try {
      if (list.length) window.sessionStorage.setItem(PENDING_KEY, JSON.stringify(list))
      else window.sessionStorage.removeItem(PENDING_KEY)
    } catch { /* stockage refusé : la clé vit tant que la page est ouverte */ }
  }
  // Même lecture que searchOf (server/shop/handles.js) : casse, accents et @ de tête ignorés.
  const term = (raw) => String(raw || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[@\s]/g, '')
  const own = (o, k) => Boolean(o) && Object.prototype.hasOwnProperty.call(o, k)

  function create(ctx) {
    const { el, button, coin, num, goldText, phrase, gate, call, who, ask } = ctx
    const google = () => who().kind === 'google'
    const named = () => who().kind === 'compte'
    const say = (err) => SAID[codeOf(err)] || (err && !err.status ? 'Serveur injoignable.' : ctx.failText(err))
    // Bouton image et mot ; data-act : nom de l'action, comparé par la suite à la page du compte.
    function act(name, ico, text, onTap, cls, more) {
      const b = button(cls || 'btn', '', onTap, Object.assign({ 'data-act': name }, more))
      b.append(...[ico ? icon(ico) : null, el('span', { text })].filter(Boolean))
      return b
    }
    const status = (cls) => el('p', { class: 'notice ' + (cls || ''), role: 'status', hidden: true })
    // vars : la phrase est à jeton (D-556), un pseudo y passe par là.
    function tell(box, text, kind, vars) {
      if (vars) phrase(box, text, vars)
      else box.textContent = text || ''
      box.hidden = !text
      box.classList.toggle('notice--error', kind === 'error')
      box.classList.toggle('notice--ok', kind === 'ok')
    }
    // Entrée valide, sans envoyer de formulaire à la page.
    function form(cls, children, onSubmit) {
      const f = el('form', { class: cls, novalidate: true }, children)
      f.addEventListener('submit', (e) => { e.preventDefault(); onSubmit() })
      return f
    }

    let me, send, histo, view
    function reset() {
      if (send) window.clearTimeout(send.timer)
      me = { known: false, busy: false, handle: '', offer: null }
      send = { lost: false, node: null, members: null, readAt: -Infinity, to: null, amount: 0, idem: '', sign: '', busy: false, timer: 0, seq: 0, cache: new Map(), said: null }
      histo = { items: null, packs: new Map(), error: '', readAt: -Infinity, busy: false }
      view = { name: '', node: null, box: null }
    }
    reset()

    async function loadMe(again) {
      const at = me
      if (at.busy || (at.known && !again) || !['google', 'compte'].includes(who().kind)) return
      at.busy = true
      try {
        const p = ((await call('GET', '/players/me')) || {}).player || {}
        Object.assign(at, { known: true, handle: typeof p.handle === 'string' ? p.handle : '' })
      } catch { /* pseudo inconnu : ni « Choisir ton pseudo », ni un nom faux */ } finally { at.busy = false }
      if (at !== me) return
      if (at.known && !at.handle && !at.offer) propose(at)
      if (send.refresh) send.refresh()
      if (view.box && !view.name) drawCompte(view.box)
    }

    /* NOTE 2026-12-26 (2.14.6, D-533), PROTOCOL §114 : « il y a 2 boutons @ et pseudo, ça doit être la même chose non ? ».
       Un compte Google d'avant n'a que son pseudo de jeu : le garder tient en un toucher. Pris, ou écrit avec un accent, le
       serveur en rend un libre et proche (near) ; un serveur d'avant n'en rend pas, et le champ reste. */
    async function propose(at) {
      at.offer = { name: '', same: false }
      const p = pseudo()
      const raw = String(p.own || p.name || who().name || '').trim()
      if (!raw) return
      try {
        const got = (await call('GET', '/handles/check?h=' + encodeURIComponent(raw))) || {}
        const name = got.ok ? raw.replace(/^@/, '') : got.near
        if (!HANDLE.test(name || '')) return
        at.offer = { name, same: got.ok === true }
        if (at === me && !me.handle && view.box && !view.name) drawCompte(view.box)
      } catch { /* sans réponse, « Pseudo » reste */ }
    }
    // Seul endroit qui change le pseudo d'un compte ; lève l'erreur du serveur.
    async function takeName(want) {
      const got = (await call('PUT', '/players/me/handle', { handle: want })) || {}
      Object.assign(me, { known: true, handle: got.handle || want })
    }

    /* ---------- Envoyer ---------- */
    /* NOTE 2026-12-26 (2.14.6, D-534, PROTOCOL §115) : une seule page : la somme et son or en haut, aux boutons mêmes des paris ;
       son groupe dessous ; un pseudo à chercher pour les autres ; un seul bouton, « Envoyer 20 or à LÉA », qui dit tout et valide.
       DEPRECATED 2026-12 : trois écrans (à qui, combien, « Confirmer »). Un double toucher ne paie qu'une fois : `busy`, puis la
       somme revenue à 0 dès que l'or est parti. */
    function drawSend(box) {
      loadMe()
      if (!send.node) send.node = buildSend()
      if (send.node.parentNode !== box || box.children.length !== 1) box.replaceChildren(send.node)
      send.refresh()
      loadMembers()
    }

    async function loadMembers(again) {
      const at = send
      if (!again && Date.now() - at.readAt < REREAD_MS) return
      at.readAt = Date.now()
      const take = (list) => {
        at.members = Array.isArray(list) ? list.filter((m) => m && typeof m.name === 'string' && m.body) : []
        keepMate(at)
        if (at.refresh) at.refresh()
      }
      // Les gens du groupe se voient tout de suite ; qui peut recevoir, une fois le serveur lu.
      if (!at.members) { const now = ask('members', true); if (Array.isArray(now)) take(now) }
      let list = null
      try { list = await ask('members') } catch { /* sans elle, le pseudo reste */ }
      if (at === send) take(list)
    }
    // Celui qu'on avait choisi a pu partir, ou sa place changer de main : le bouton ne garde jamais un nom qui n'est plus le bon.
    function keepMate(at) {
      const to = at.to
      if (!to || to.body.member === undefined || at.busy || at.lost) return
      const m = at.members.find((x) => x.body.member === to.body.member)
      if (m && m.wait) return
      if (m && !m.no && JSON.stringify(m.body) === JSON.stringify(to.body)) { at.to = m; return }
      at.to = null
      at.said = [to.name + (m && m.no ? ' : ' + m.no + '.' : ' n’est plus là.'), 'error']
    }

    function buildSend() {
      const s = send
      // Les boutons de l'étape Paris, faits par la même fonction : un seul dessin, un seul geste à apprendre.
      const tune = globalThis.ArcadianController.tuner('Somme à envoyer, en or', (d) => setSum(d === 'max' ? most() || 0 : s.amount + d))
      const { field } = tune
      field.id = 'mc-send-amount'
      field.maxLength = 9
      const have = el('p', { class: 'mc-hint' })
      const group = el('div', { class: 'mc-mates', id: 'mc-send-group' })
      const alone = el('p', { class: 'mc-hint' })
      const input = el('input', { class: 'input', id: 'mc-send-to', type: 'text', maxlength: '21', autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'search', placeholder: 'Chercher un pseudo', 'aria-label': 'Chercher un pseudo', 'data-act': 'chercher' })
      const choose = act('pseudo-choisir', 'pseudo', 'Choisir ton pseudo', () => ctx.goCompte('pseudo'), 'btn mc-wide')
      const hint = el('p', { class: 'mc-hint', role: 'status' })
      const found = el('div', { class: 'mc-found' })
      const note = status()
      const ok = act('envoyer', 'envoyer', '', () => go(), 'btn btn--primary mc-send__ok')
      const locked = () => s.busy || s.lost
      const same = (a, b) => Boolean(a && b) && JSON.stringify(a.body) === JSON.stringify(b.body)

      // Tout son or, moins son pari posé (D-554) ; pas encore lu : aucune borne ici, le serveur refuse.
      const most = () => (Number.isInteger(ctx.gold()) ? ctx.freeGold() : null)
      function setSum(n) {
        const max = most()
        s.amount = Math.max(0, Math.min(Number.isInteger(max) ? max : SUM_MAX, n))
        s.said = null
        s.refresh()
      }
      field.addEventListener('focus', () => field.select())
      field.addEventListener('input', () => setSum(parseInt(field.value.replace(/\D/g, ''), 10) || 0))
      field.addEventListener('change', () => { field.value = String(s.amount) })
      field.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); field.blur() } })
      const pick = (to) => {
        if (locked()) return
        Object.assign(s, { to, said: null })
        s.refresh()
      }

      let mates = ''
      function drawMates() {
        const list = s.members || []
        const sign = JSON.stringify(list)
        // Redessinée seulement quand elle change : le groupe bouge souvent, et un doigt posé sur un nom perdrait son toucher.
        if (sign !== mates) {
          mates = sign
          group.replaceChildren(...list.map((m) => {
            const b = button('mc-mate', '', () => pick(m), { 'aria-label': m.no ? m.name + ', ' + m.no : 'Donner de l’or à ' + m.name })
            b.append(head(m.skin, m.color, m.name, 'mc-head--mate'), el('span', { class: 'mc-mate__text' }, [el('span', { class: 'mc-mate__name', translate: 'no', text: m.name }), m.no ? el('small', { class: 'mc-mate__why', text: m.no }) : null]))
            return b
          }))
        }
        list.forEach((m, i) => {
          group.children[i].disabled = Boolean(m.no) || locked()
          group.children[i].setAttribute('aria-pressed', String(same(m, s.to)))
        })
        alone.hidden = list.length > 0
        alone.textContent = !s.members ? 'Un instant…' : ask('inGroup') ? 'Personne d’autre pour l’instant.' : 'Tu n’es dans aucun groupe.'
      }

      let hits = []
      function drawHits() {
        hits.forEach((to, i) => {
          found.children[i].disabled = locked()
          found.children[i].setAttribute('aria-pressed', String(same(to, s.to)))
        })
      }
      const list = (players, q) => {
        const got = players.filter((p) => p && typeof p.handle === 'string' && term(p.handle).includes(q))
        got.sort((a, b) => !term(a.handle).startsWith(q) - !term(b.handle).startsWith(q) || a.handle.length - b.handle.length)
        hits = got.slice(0, LIST_MAX).map((p) => ({ name: p.handle, skin: p.skin, color: p.color, body: { to: p.handle } }))
        found.replaceChildren(...hits.map((to) => {
          const b = button('mc-found__one', '', () => pick(to), { 'data-handle': to.name })
          b.append(head(to.skin, to.color, to.name), el('span', { translate: 'no', text: to.name }))
          return b
        }))
        hint.textContent = hits.length ? '' : 'Personne.'
        drawHits()
        // Trouvés sous le bouton collé en bas, ou sous le clavier du téléphone, ils ne se verraient pas : le champ remonte en haut.
        const view = s.node.parentNode
        if (view && hits.length) view.scrollTop += input.getBoundingClientRect().top - view.getBoundingClientRect().top - 6
      }
      input.addEventListener('input', () => {
        window.clearTimeout(s.timer)
        const seq = ++s.seq
        const q = term(input.value)
        hits = []
        found.replaceChildren()
        hint.textContent = !q ? '' : q.length < SEARCH_MIN ? 'Encore une lettre.' : /[^a-z0-9_.-]/.test(q) ? 'Personne.' : '…'
        if (q.length < SEARCH_MIN || /[^a-z0-9_.-]/.test(q)) return
        // Une liste de moins de huit joueurs est complète : toute suite plus longue se filtre sans redemander.
        for (const [key, players] of s.cache) if (q === key || (players.length < LIST_MAX && q.includes(key))) return list(players, q)
        s.timer = window.setTimeout(async () => {
          try {
            const data = await call('GET', '/handles/search?q=' + encodeURIComponent(q))
            const players = Array.isArray(data && data.players) ? data.players : []
            s.cache.set(q, players)
            if (seq === s.seq) list(players, q)
          } catch (err) { if (seq === s.seq) hint.textContent = say(err) }
        }, SEARCH_WAIT_MS)
      })

      async function go() {
        if (s.busy || ok.disabled) return
        const to = s.to
        const n = s.amount
        if (!s.lost) {
          const sign = JSON.stringify([who().sub, to.body, n])
          // Le même don resté sans réponse : même clé, il ne part qu'une fois.
          const held = readPending(sign)
          s.idem = (s.sign === sign && s.idem) || (held ? held.idem : newIdem())
          s.sign = sign
        }
        Object.assign(s, { busy: true, said: null })
        s.refresh()
        writePending(s.sign, s.idem)
        try {
          const data = (await call('POST', '/gold/send', Object.assign({}, to.body, { amount: n, idem: s.idem }))) || {}
          writePending(s.sign)
          // Autre compte connecté pendant l'envoi : ce solde n'est pas le sien.
          if (s !== send) return
          const t = data.transfer || {}
          Object.assign(s, { busy: false, lost: false, idem: '', amount: 0, said: data.again === true ? ['Déjà parti, rien de plus.', 'ok'] : ['Parti : ' + goldText(Number.isInteger(t.amount) ? t.amount : n) + ' pour {qui}.', 'ok', { qui: to.name }] })
          histo.readAt = -Infinity
          if (Number.isInteger(data.gold)) ctx.setGold(data.gold, true)
          const drops = ctx.rain()
          s.node.append(drops)
          window.setTimeout(() => drops.remove(), RAIN_MS)
        } catch (err) {
          const code = codeOf(err)
          const st = (err && err.status) || 0
          // Refus net : la clé ne sert plus. Sans réponse, l'or est peut-être parti : elle reste.
          const lost = !st || st >= 500 || st === 408
          // 401 : refusé avant que le serveur ait regardé la clé ; un essai d'avant est peut-être parti.
          if (!lost && st !== 401) { writePending(s.sign); s.idem = '' }
          if (s !== send) return
          // Sans réponse sûre, ni la somme ni le joueur ne changent plus d'ici : un autre envoi paierait peut-être deux fois.
          Object.assign(s, { busy: false, lost, said: [lost ? SAID.OFF : say(err), 'error'] })
          if (err && err.data && Number.isInteger(err.data.gold)) ctx.setGold(err.data.gold, true)
          if (code === 'MEMBER_GONE' || code === 'NOT_IN_GROUP' || code === 'HANDLE_UNKNOWN' || code === 'BAD_MEMBER') {
            Object.assign(s, { to: null, said: [code === 'MEMBER_GONE' || code === 'BAD_MEMBER' ? to.name + ' n’est plus là : rien n’est parti.' : SAID[code], 'error'] })
            s.cache.clear()
            loadMembers(true)
          }
        }
        s.refresh()
      }

      s.refresh = () => {
        const max = most()
        // L'or a pu baisser ailleurs (une mise, un achat) : jamais plus que ce qu'il a. Sans réponse sûre, la somme en jeu reste.
        if (!locked() && Number.isInteger(max) && s.amount > max) s.amount = max
        const typed = document.activeElement === field && (parseInt(field.value, 10) || 0) === s.amount && !/\D/.test(field.value)
        if (!typed) field.value = String(s.amount)
        field.disabled = locked()
        for (const { b, d } of tune.steps) b.disabled = locked() || (d < 0 ? s.amount === 0 : Number.isInteger(max) ? s.amount >= max : d === 'max')
        phrase(have, max === null ? '' : ctx.gold() === 0 ? 'Tu n’as pas d’or.' : 'Tu as ' + goldText(ctx.gold()) + (ctx.held() ? '. ' + ctx.heldText() + '.' : ''))
        drawMates()
        drawHits()
        const bare = me.known && !me.handle
        input.hidden = bare
        input.disabled = locked()
        choose.hidden = !bare
        tell(note, ...(s.said || ['', '']))
        ok.disabled = s.busy || (!s.lost && (s.amount < 1 || !s.to))
        phrase(ok.lastChild, s.busy ? 'Un instant…' : s.lost ? 'Réessayer' : s.amount < 1 ? 'Choisis la somme' : !s.to ? 'Choisis à qui' : 'Envoyer ' + goldText(s.amount) + ' à {qui}', { qui: s.to ? s.to.name : '' })
      }
      return el('div', { class: 'mc-send' }, [
        el('div', { class: 'mc-send__sum' }, [tune.box, have]),
        el('div', { class: 'mc-send__who' }, [
          el('section', { class: 'mc-send__part', 'aria-label': 'Ton groupe' }, [el('h3', { class: 'mc-skins__title', text: 'Ton groupe' }), group, alone]),
          el('section', { class: 'mc-send__part', 'aria-label': 'Un autre joueur' }, [el('h3', { class: 'mc-skins__title', text: 'Un autre joueur' }), input, choose, hint, found])]),
        el('div', { class: 'mc-send__go' }, [note, ok])])
    }

    /* ---------- Historique ---------- */
    const moment = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    const when = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : moment.format(d) }
    // Justificatif d'un achat payé (D-396) : replié, il n'encombre pas la liste.
    function receipt(it) {
      if (it.kind !== 'achat' || it.mode !== 'stripe' || it.test === true || !Number.isInteger(it.price_cents)) return null
      const money = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: /^[A-Z]{3}$/.test(it.currency) ? it.currency : 'EUR' })
      const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(it.terms_version || '')
      const code = typeof it.code === 'string' && it.code ? ' (code ' + it.code + ')' : ''
      return el('details', { class: 'mc-receipt' }, [el('summary', { text: 'Reçu' }), el('p', {}, [
        it.price_cents === 0 ? 'Gratuit' + code : money.format(it.price_cents / 100) + code + ' · TheArcadians · TVA non applicable, art. 293 B du CGI',
        day ? ' · ' : null, day ? el('a', { href: '/legal.html#vente', target: '_blank', rel: 'noopener', text: 'conditions du ' + day[3] + '/' + day[2] + '/' + day[1] }) : null])])
    }
    function histoRow(it) {
      const n = Number.isInteger(it.amount) ? it.amount : 0
      // 2.16.0 (D-614) : sans @, la ligne se lit par la phrase à @, qu'on lui ôte ensuite : « À {x} » dans les dictionnaires
      //   prendrait toute phrase qui commence par « À » pour un nom.
      const bare = !it.handle && it.name ? String(it.name) : ''
      const mate = (way, gone) => (it.handle ? way + '\u00a0@' + it.handle : bare ? dit(way + '\u00a0@' + bare).replace('@' + bare, () => bare) : gone)
      const pack = histo.packs.get(it.pack) || 'Achat'
      const undone = it.kind === 'achat' ? { refunded: 'Remboursé', disputed: 'Contesté' }[it.status] || '' : ''
      const free = it.mode === 'essai' || it.test === true
      const of = {
        achat: () => [ctx.packArt(it.pack), pack + (undone ? ' · ' + undone : free ? ' · essai' : ''), undone ? '' : '+'],
        remboursement: () => [ctx.packArt(it.pack), 'Remboursé', '−'],
        envoi: () => [icon('envoyer', 'mc-ico--out'), mate('À', 'À\u00a0un compte effacé'), '−'],
        recu: () => [icon('recu', 'mc-ico--in'), mate('De', 'D’un compte effacé'), '+'],
        skin: () => { const s = ctx.skinOf(it.skin); return [head(it.skin, s ? s.ref : 0, it.label), typeof it.label === 'string' ? it.label : 'Skin', '−'] },
      }
      if (!own(of, it.kind)) return null
      const [pic, label, sign] = of[it.kind]()
      return el('li', { class: 'mc-line', 'data-kind': it.kind }, [el('span', { class: 'mc-line__pic' }, [pic]),
        el('span', { class: 'mc-line__text' }, [el('strong', { translate: it.kind === 'skin' || (bare && it.kind !== 'achat') ? 'no' : null, text: label }), el('time', { text: when(it.at) })]),
        el('span', { class: 'mc-line__sum' + (sign === '+' ? ' is-in' : '') }, [sign + num(n), coin()]), receipt(it)])
    }
    function drawHisto(box) {
      histo.box = box
      if (histo.error) return box.replaceChildren(gate(histo.error, 'Réessayer', () => { histo.error = ''; drawHisto(box); loadHisto(true) }))
      if (!histo.items) box.replaceChildren(gate('Chargement…'))
      else if (!histo.items.length) box.replaceChildren(gate('Aucun mouvement d’or.'))
      else box.replaceChildren(el('ol', { class: 'mc-lines' }, histo.items.map(histoRow)))
      loadHisto()
    }
    async function loadHisto(again) {
      const at = histo
      if (at.busy || (!again && Date.now() - at.readAt < REREAD_MS)) return
      Object.assign(at, { busy: true, readAt: Date.now() })
      try {
        const [data, shop] = await Promise.all([call('GET', '/gold/history'), call('GET', '/shop/packs').catch(() => null)])
        at.items = Array.isArray(data && data.items) ? data.items : []
        at.packs = new Map(((shop && shop.packs) || []).map((p) => [p.id, p.name]))
      } catch (err) { if (!at.items) { at.error = say(err); at.readAt = -Infinity } } finally { at.busy = false }
      if (at === histo && at.box && at.box.isConnected && ctx.shown('or', 'historique')) drawHisto(at.box)
    }

    /* ---------- Compte ---------- */
    const member = () => google() || named()
    const playing = () => Boolean(ask('playing'))
    const pseudo = () => Object.assign({ name: who().name, free: false }, ask('pseudo') || {})
    // Une vue ouverte se bâtit une fois : la redessiner viderait un champ en cours de frappe.
    const VIEWS = { pseudo: (body) => (member() ? viewHandle(body) : viewPseudo(body)), motdepasse: viewPass, langue: viewLangue, groupes: viewGroups, parties: viewRounds, effacer: viewErase }
    const TITLES = { pseudo: 'Pseudo', motdepasse: 'Mot de passe', langue: 'Langue', groupes: 'Groupes', parties: 'Parties', effacer: 'Tout effacer' }
    function goView(name) {
      Object.assign(view, { name: own(VIEWS, name) ? name : '', node: null })
      if (view.box) { drawCompte(view.box); view.box.scrollTop = 0 }
    }
    function drawCompte(box) {
      view.box = box
      if (!who().kind) return
      if (view.name) {
        if (!view.node) {
          view.node = el('div', { class: 'mc-view', 'data-view': view.name }, [
            el('div', { class: 'mc-view__head' }, [(() => { const b = button('mc-view__back', '', () => goView(''), { 'aria-label': 'Retour' }); b.append(icon('retour')); return b })(),
              el('h3', { class: 'mc-view__title', text: TITLES[view.name] })]),
            el('div', { class: 'mc-view__body' })])
          VIEWS[view.name](view.node.lastChild)
        }
        if (view.node.parentNode !== box) box.replaceChildren(view.node)
        return
      }
      loadMe()
      const p = pseudo()
      const look = ctx.look()
      const live = playing()
      const kind = google() ? 'Compte Google' : named() ? 'Compte avec mot de passe' : 'Sans compte'
      const tile = (name, ico, text, sub, onTap, more) => {
        const b = act(name, ico, text, onTap, 'mc-act' + (more && more.danger ? ' is-danger' : ''), { disabled: more && more.off })
        if (sub) b.append(typeof sub === 'string' ? el('small', { text: sub }) : sub)
        return b
      }
      const name = me.handle || (named() ? who().name : p.name) || who().name || 'Joueur'
      const offer = google() && me.known && !me.handle && me.offer && me.offer.name ? me.offer : null
      const note = status()
      const keep = offer && act('garder', 'pseudo', (offer.same ? 'Garder ' : 'Prendre ') + offer.name + ' comme pseudo', async () => {
        keep.disabled = true
        try { await takeName(offer.name); if (view.box && !view.name) drawCompte(view.box) } catch (err) {
          keep.disabled = false
          tell(note, say(err), 'error')
        }
      }, 'btn btn--primary mc-wide')
      box.replaceChildren(el('div', { class: 'mc-me' }, [
        el('div', { class: 'mc-me__card' }, [head(look.skin, look.color, name, 'mc-head--hero'), el('div', { class: 'mc-me__text' }, [
          el('strong', { class: 'mc-me__name', translate: name === 'Joueur' ? null : 'no', text: name }),
          el('span', { class: 'mc-me__kind', text: kind })])]),
        member() ? null : el('p', { class: 'mc-hint', text: 'En partant, tout s’efface.' }),
        member() ? null : act('connexion', 'moi', 'Créer un compte', () => ctx.leave('manage'), 'btn btn--primary mc-wide'),
        keep || null, keep ? note : null,
        el('div', { class: 'mc-acts' }, [
          tile('pseudo', 'pseudo', 'Pseudo', member() || p.free ? '' : 'Après la partie', () => goView('pseudo'), { off: !member() && !p.free }),
          named() ? tile('motdepasse', 'cle', 'Mot de passe', '', () => goView('motdepasse')) : null,
          // 2.16.0 (D-614, PROTOCOL §142) : absente d'une page gardée en cache sans sdk/langues/bouton.js.
          langues() ? tile('langue', 'langue', 'Langue', langueNow(), () => goView('langue')) : null,
          tile('groupes', 'groupes', 'Groupes', '', () => goView('groupes')),
          tile('parties', 'parties', 'Parties', '', () => goView('parties')),
          member() ? tile('deconnexion', 'porte', 'Déconnexion', '', () => { ctx.leave(''); ask('signOut') }) : null,
          tile('effacer', 'corbeille', 'Tout effacer', live ? 'Après la partie' : '', () => goView('effacer'), { off: live, danger: true }),
        ]),
      ]))
    }

    const langues = () => globalThis.ArcadianLangueBouton && globalThis.ArcadianLangue
    function langueNow() {
      const L = globalThis.ArcadianLangue
      const code = (globalThis.ArcadianLangues || L).code()
      const small = el('small', { translate: 'no', text: L.LANGUES.find((l) => l.code === code).nom })
      return small
    }
    // Les six langues à plat : un menu déroulé dans une liste qui défile s'ouvrirait hors de l'écran.
    function viewLangue(body) {
      const list = langues() ? globalThis.ArcadianLangueBouton.liste({ forme: 'manette' }) : null
      if (list) body.append(list)
      if (member()) body.append(el('p', { class: 'mc-hint', text: 'La langue par défaut de ton compte, sur tous tes appareils.' }))
    }

    function viewPseudo(body) {
      const p = pseudo()
      const input = el('input', { class: 'input', id: 'mc-pseudo', type: 'text', maxlength: '12', autocomplete: 'nickname', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Pseudo' })
      input.value = p.name
      const note = status()
      const ok = act('pseudo-ok', '', 'Enregistrer', () => save(), 'btn btn--primary', { type: 'submit' })
      function save() {
        const got = ask('rename', input.value) || { ok: false }
        view.waitName = Boolean(got.ok && got.wait)
        tell(note, !got.ok ? (input.value.trim() ? 'Pas maintenant : réessaie après la partie.' : 'Écris ton pseudo.') : got.wait ? 'Un instant…' : 'C’est noté.', got.ok ? (got.wait ? '' : 'ok') : 'error')
      }
      view.heard = (s) => { if (s.name) input.value = s.name; tell(note, s.nameBad ? 'Pseudo refusé : essaie-en un autre.' : 'C’est noté.', s.nameBad ? 'error' : 'ok') }
      body.append(form('mc-form', [input, note, ok], save))
    }

    // 2.14.9 (D-577) : autant de changements qu'on veut, tel qu'on l'écrit ; seul un pseudo déjà pris se refuse.
    function viewHandle(body) {
      const now = el('p', { class: 'mc-at__now' })
      const input = el('input', { class: 'input', id: 'mc-handle', type: 'text', maxlength: '21', autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Pseudo', 'aria-describedby': 'mc-handle-said' })
      const said = el('p', { class: 'mc-hint', id: 'mc-handle-said', role: 'status' })
      const ok = act('pseudo-ok', '', 'Choisir', () => save(), 'btn btn--primary', { type: 'submit', disabled: true })
      const near = act('pseudo-proche', '', '', () => { input.value = near.dataset.name; read() }, 'btn mc-wide', { hidden: true })
      let timer = 0
      let seq = 0
      let free = ''
      function draw() {
        now.setAttribute('translate', 'no')
        now.textContent = me.handle
        now.hidden = !me.handle
        offer('')
        ok.firstChild.textContent = me.handle ? 'Changer' : 'Choisir'
        said.textContent = me.handle ? 'Change quand tu veux.' + (named() ? ' Tu te connecteras avec le nouveau.' : '') : 'Le même en jeu et pour t’envoyer de l’or.'
      }
      function offer(name) {
        near.hidden = !HANDLE.test(name || '')
        near.dataset.name = near.hidden ? '' : name
        near.lastChild.textContent = near.hidden ? '' : 'Prendre ' + name
      }
      const free12 = (v) => 'Libre !' + (v.length > SHOWN_MAX ? ' En jeu : ' + v.slice(0, SHOWN_MAX).toUpperCase() + '.' : '')
      const mark = (text, good) => { said.textContent = text; said.classList.toggle('is-ok', Boolean(good)); ok.disabled = !good }
      input.addEventListener('input', read)
      function read() {
        const v = input.value.replace(/[@\s]/g, '').slice(0, 20).normalize('NFC')
        // Réécrire à chaque frappe casserait un accent en cours ; seuls un @ et une espace s'en vont.
        if (/[@\s]/.test(input.value)) input.value = v
        window.clearTimeout(timer)
        free = ''
        offer('')
        const n = ++seq
        if (!v) return mark('')
        if (NOT_HANDLE.test(v)) return mark(SAID.HANDLE_FORMAT)
        if (v.length < 2) return mark('Encore un signe.')
        if (v === me.handle) return mark('C’est déjà le tien.')
        mark('…')
        timer = window.setTimeout(async () => {
          try {
            const got = (await call('GET', '/handles/check?h=' + encodeURIComponent(v))) || {}
            if (n !== seq) return
            if (got.ok) { free = v; mark(free12(v), true) } else { mark(SAID['HANDLE_' + got.reason] || SAID.HANDLE_FORMAT); offer(got.near) }
          } catch (err) { if (n === seq) mark(say(err)) }
        }, HANDLE_WAIT_MS)
      }
      async function save() {
        if (!free || ok.disabled) return
        const want = free
        ok.disabled = true
        try {
          await takeName(want)
          input.value = free = ''
          draw()
          // Le nom d'une partie en cours ne bouge jamais (le noyau le fige au départ).
          said.textContent = playing() ? 'C’est fait. En jeu dès la fin de la partie.' : 'C’est fait.'
          said.classList.add('is-ok')
        } catch (err) {
          mark(say(err))
          offer(err && err.data && err.data.near)
        }
      }
      body.append(form('mc-form', [now, input, said, near, ok], save))
      // Sans pseudo encore : le sien est déjà écrit et vérifié, il ne reste qu'à dire oui.
      const start = () => { draw(); if (!me.handle && me.offer && me.offer.name && !input.value) { input.value = me.offer.name; read() } }
      start()
      if (!me.known) loadMe().then(() => { if (!input.value) start() })
    }

    function viewPass(body) {
      const field = (id, label, auto) => el('input', { class: 'input', id, type: 'password', maxlength: '200', autocomplete: auto, placeholder: label, 'aria-label': label })
      // Le gestionnaire de mots de passe range le nouveau sous ce nom ; sans lui, il ouvrirait une seconde fiche.
      const login = el('input', { class: 'mc-sr', type: 'text', autocomplete: 'username', tabindex: '-1', 'aria-hidden': 'true', readonly: true })
      login.value = who().name
      const now = field('mc-pass-now', 'Mot de passe actuel', 'current-password')
      const next = field('mc-pass-new', 'Le nouveau : 10 signes au moins', 'new-password')
      const see = button('btn', 'Voir', () => { const on = now.type === 'password'; now.type = next.type = on ? 'text' : 'password'; see.textContent = on ? 'Cacher' : 'Voir' })
      const note = status()
      const ok = act('motdepasse-ok', '', 'Changer', () => save(), 'btn btn--primary', { type: 'submit' })
      async function save() {
        if (ok.disabled) return
        if (!now.value) { tell(note, 'Écris ton mot de passe actuel.', 'error'); return now.focus() }
        if (Array.from(next.value).length < PASS_MIN) { tell(note, PASS_MIN + ' signes au moins.', 'error'); return next.focus() }
        ok.disabled = true
        tell(note, 'Un instant…')
        try {
          await call('PUT', '/players/me/password', { current: now.value, password: next.value })
          now.value = next.value = ''
          tell(note, 'Changé. Tes autres appareils se reconnecteront.', 'ok')
        } catch (err) { tell(note, say(err), 'error') } finally { ok.disabled = false }
      }
      body.append(form('mc-form', [login, now, next, el('p', { class: 'mc-hint', text: 'Perdu, il ne se retrouve pas.' }), note, el('div', { class: 'mc-order__acts' }, [see, ok])], save))
    }

    function viewErase(body) {
      const input = el('input', { class: 'input', id: 'mc-erase', type: 'text', autocomplete: 'off', autocapitalize: 'characters', autocorrect: 'off', spellcheck: 'false', placeholder: ERASE_WORD, 'aria-label': 'Tape ' + ERASE_WORD })
      const note = status()
      const ok = act('effacer-ok', 'corbeille', 'Tout effacer', () => save(), 'btn mc-danger', { type: 'submit', disabled: true })
      input.addEventListener('input', () => { ok.disabled = ![ERASE_WORD, dit(ERASE_WORD).toUpperCase()].includes(input.value.trim().toUpperCase()) })
      async function save() {
        if (ok.disabled || playing()) return
        ok.disabled = input.disabled = true
        tell(note, 'Un instant…')
        let got = null
        try { got = await ask('erase') } catch { /* dit plus bas */ }
        if (got && got.ok) { body.replaceChildren(gate(got.text || 'Tout est effacé.', 'Fermer', () => ctx.leave(''))); return }
        ok.disabled = input.disabled = false
        tell(note, (got && got.text) || 'Rien n’est effacé. Réessaie.', 'error')
      }
      body.append(form('mc-form', [el('div', { class: 'mc-lost', 'aria-hidden': 'true' }, [coin(), head(ctx.look().skin, ctx.look().color, ''), icon('coupe'), icon('parties')]),
        el('p', { class: 'mc-gate__text', text: 'Or, Skins, grades, parties : tout part, sans retour.' }),
        named() ? el('p', { class: 'mc-hint', text: 'Ton pseudo sera libre dans 30 jours.' }) : null,
        el('label', { for: 'mc-erase', text: 'Tape ' + ERASE_WORD }), input, note, ok], save))
    }

    // Liste lue une fois par ouverture de vue ; ratée, elle se redemande d'un toucher.
    async function fill(body, read, paint) {
      body.replaceChildren(gate('Chargement…'))
      try {
        const got = await read()
        if (body.isConnected) paint(got)
      } catch (err) { if (body.isConnected) body.replaceChildren(gate(say(err), 'Réessayer', () => fill(body, read, paint))) }
    }
    const pic = (index, slug) => { const src = ctx.coverOf(index, slug); return src ? el('img', { class: 'mc-line__cover', src, alt: '', loading: 'lazy' }) : icon('manette') }

    function viewRounds(body) {
      fill(body, () => Promise.all([call('GET', '/players/me/activity'), ctx.gameIndex()]), ([data, index]) => {
        const rounds = Array.isArray(data && data.rounds) ? data.rounds : []
        const mates = Array.isArray(data && data.mates) ? data.mates : []
        const signed = (n) => (n > 0 ? '+' : '−') + num(Math.abs(n))
        const rows = rounds.map((r) => {
          // Une égalité partagée par tous est écrite place 1 sans gagnant : « 1er » se lirait comme une victoire.
          const rank = r.place === 1 && r.won === null && r.players > 1 ? 'Égalité' : Number.isInteger(r.place) && r.players > 1 ? (r.place === 1 ? '1er' : r.place + 'e') + ' / ' + r.players
            : r.won === true ? 'Gagné' : r.won === false ? 'Perdu' : r.players > 1 ? 'À ' + r.players : 'Seul'
          return el('li', { class: 'mc-line' + (r.won === true ? ' is-won' : '') }, [el('span', { class: 'mc-line__pic' }, [pic(index, r.slug)]),
            el('span', { class: 'mc-line__text' }, [el('strong', {}, [r.won === true ? icon('coupe') : null, rank]), el('time', { text: when(r.at) })]),
            el('span', { class: 'mc-line__gains' }, [
              Number.isInteger(r.gold) && r.gold ? el('span', { class: r.gold > 0 ? 'is-in' : '' }, [signed(r.gold), coin()]) : null,
              Number.isInteger(r.xp) && r.xp ? el('span', { phrase: signed(r.xp) + ' {xp}' }) : null,
              Array.isArray(r.grade) && r.grade[0] !== r.grade[1] ? el('span', { class: 'is-in', text: 'Grade ' + r.grade[1] }) : null])])
        })
        rows.slice(ROUNDS_FIRST).forEach((n) => { n.hidden = true })
        const more = act('parties-plus', '', 'Voir plus', () => { rows.forEach((n) => { n.hidden = false }); more.remove() }, 'btn mc-wide')
        body.replaceChildren(...[
          mates.length ? el('section', { class: 'mc-send__part', 'aria-label': 'Rivaux' }, [el('h4', { class: 'mc-skins__title', text: 'Rivaux' }), el('ul', { class: 'mc-rivals' }, mates.map((m) => {
            const dot = el('span', { class: 'mc-dot', 'aria-hidden': 'true' })
            dot.style.background = m.color
            return el('li', { 'aria-label': m.name + ', ' + m.times + (m.times > 1 ? ' groupes' : ' groupe') }, [dot, el('strong', { translate: 'no', text: m.name }), el('span', { text: '× ' + m.times })])
          }))]) : null,
          rows.length ? el('ol', { class: 'mc-lines' }, rows) : gate('Aucune partie pour l’instant.'), rows.length > ROUNDS_FIRST ? more : null].filter(Boolean))
      })
    }

    const day = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })
    const titleOf = (s) => { const d = new Date(s.startedAt); return s.name || (Number.isNaN(d.getTime()) ? 'Groupe' : 'Le ' + day.format(d)) }
    function groupRow(s, index) {
      const title = el('strong', { translate: s.name ? 'no' : null, text: titleOf(s) })
      const note = status()
      const names = (Array.isArray(s.board) ? s.board : []).map((r, i) => {
        const dot = el('span', { class: 'mc-dot', 'aria-hidden': 'true' })
        dot.style.background = r.color
        return el('span', { class: 'mc-pal' + (i === s.me ? ' is-me' : ''), translate: 'no' }, [dot, r.name])
      })
      const rename = act('groupe-renommer', 'pseudo', 'Renommer', () => edit(true), 'btn')
      const forget = act('groupe-oublier', 'corbeille', 'Oublier', () => sure(), 'btn')
      const input = el('input', { class: 'input', type: 'text', maxlength: '32', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Nom du groupe' })
      const ok = button('btn btn--primary', 'OK', () => save(), { type: 'submit' })
      const field = form('mc-rename', [input, ok], save)
      const acts = el('div', { class: 'mc-order__acts' }, [rename, forget])
      field.hidden = true
      const games = (Array.isArray(s.games) ? s.games : []).slice(0, 5).map((g) => pic(index, g.slug))
      const row = el('li', { class: 'mc-group', 'data-id': s.id }, [el('details', {}, [
        el('summary', {}, [el('span', { class: 'mc-line__text' }, [title, el('time', { text: when(s.startedAt) })]), el('span', { class: 'mc-group__games', 'aria-hidden': 'true' }, games)]),
        el('p', { class: 'mc-pals' }, names), field, acts, note])])
      // 2.16.0 (D-614) : le titre tel qu'il se lit. En français dans le champ sous un titre traduit, il s'enregistrerait en français.
      const shownName = () => s.name || dit(titleOf(s))
      function edit(on) {
        field.hidden = !on
        acts.hidden = on
        tell(note, '')
        if (on) { input.value = shownName(); input.focus(); input.select() }
      }
      async function save() {
        const v = input.value.trim()
        if (ok.disabled) return
        if (v === shownName()) return edit(false)
        ok.disabled = true
        try {
          const got = await call('PATCH', '/players/me/sessions/' + encodeURIComponent(s.id), { name: v || null })
          Object.assign(s, (got && got.session) || {})
          if (s.name) title.setAttribute('translate', 'no')
          else title.removeAttribute('translate')
          title.textContent = titleOf(s)
          edit(false)
        } catch (err) { tell(note, say(err), 'error') } finally { ok.disabled = false }
      }
      function sure() {
        if (forget.dataset.armed !== '1') {
          Object.assign(forget.dataset, { armed: '1', at: String(Date.now()) })
          forget.lastChild.textContent = 'Oublier ?'
          return
        }
        if (Date.now() - Number(forget.dataset.at) < CONFIRM_MS || forget.disabled) return
        forget.disabled = true
        call('DELETE', '/players/me/sessions/' + encodeURIComponent(s.id)).then(() => row.remove(), (err) => {
          delete forget.dataset.armed
          forget.disabled = false
          forget.lastChild.textContent = 'Oublier'
          tell(note, say(err), 'error')
        })
      }
      return row
    }
    function viewGroups(body) {
      let last = null
      // Ses groupes encore ouverts, pour qui n'en tient aucun ici : un toucher y ramène sans code (§95).
      const live = ask('inGroup') ? Promise.resolve([]) : call('GET', '/groups').then((d) => ((d && d.groups) || []).filter((g) => g && g.mine === true && /^[A-Za-z0-9_-]{8,32}$/.test(String(g.id)))).catch(() => [])
      fill(body, () => Promise.all([call('GET', '/players/me/sessions?limit=' + GROUPS_FIRST), ctx.gameIndex(), live]), ([data, index, open]) => {
        const list = el('ol', { class: 'mc-lines' }, open.map((g) => el('li', { class: 'mc-group is-live' }, [icon('groupes'),
          el('strong', { translate: g.name ? 'no' : null, text: typeof g.name === 'string' && g.name ? g.name.slice(0, 32) : 'Ton groupe' }),
          el('a', { class: 'btn btn--primary', 'data-act': 'groupe-rejoindre', href: '/c.html?groupe=' + encodeURIComponent(g.id), text: 'Rejoindre' })])))
        const more = act('groupes-plus', '', 'Voir plus', async () => {
          more.disabled = true
          try { add(await call('GET', '/players/me/sessions?before=' + encodeURIComponent(last))) } catch { more.disabled = false }
        }, 'btn mc-wide')
        function add(d) {
          const page = Array.isArray(d && d.sessions) ? d.sessions : []
          list.append(...page.map((s) => groupRow(s, index)))
          if (page.length) last = page[page.length - 1].startedAt
          more.hidden = !(d && d.more)
          more.disabled = false
        }
        add(data)
        body.replaceChildren(list.children.length ? list : gate('Aucun groupe pour l’instant.'), more)
      })
    }

    /* ---------- Vie ---------- */
    // Vrai s'il restait une vue à refermer (retour, touche Échap).
    function back(tab, or) {
      if (tab === 'compte' && view.name) { goView(''); return true }
      // Sans réponse sûre (« Réessayer »), l'écran reste : le joueur doit savoir si son or est parti.
      if (tab === 'or' && or === 'envoyer' && (send.lost || send.busy)) return true
      return false
    }
    function update(s) {
      if (s.members !== undefined) { send.readAt = -Infinity; if (ctx.shown('or', 'envoyer')) loadMembers(true) }
      if ((s.gold !== undefined || s.held !== undefined) && send.refresh) send.refresh()
      if (s.name === undefined) return
      if (view.name === 'pseudo' && view.heard && view.waitName) { view.waitName = false; view.heard(s) } else if (view.box && !view.name && ctx.shown('compte')) drawCompte(view.box)
    }
    return {
      or: { draw: (box, name) => (name === 'historique' ? drawHisto(box) : drawSend(box)) },
      compte: { draw: drawCompte, go: goView },
      back, reset, update,
    }
  }

  globalThis.ArcadianMonCompteSuite = { create, icon, head }
})()
