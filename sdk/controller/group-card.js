/*
 * Carte d'un groupe de la liste et fenêtre du code, pour la page « Rejoindre » de la manette (2.13.1, S12, PROTOCOL §44,
 * CONTRAT §3.14). Script classique attaché à globalThis, sans dépendance, branché par controller.js ; son dessin suit
 * celui de la page « Groupes » du site (web/js/groupes.js), aux variables du site (S1 : ni pixel ni Press Start 2P).
 *
 * NOTE 2026-12-28 (2.15.1, D-599, PROTOCOL §139) : la carte redit l'accès, en tête : porte ouverte et « Public », on y
 *   entre d'un toucher ; cadenas et « Privé », le toucher ouvre la fenêtre du code. D'un groupe privé, son hôte se lit, pour
 *   savoir à qui demander les lettres, jamais les autres joueurs. « Ni son accès » (2.14.4, D-488) : DEPRECATED 2026-12.
 * NOTE 2026-12 (AV-38) : une carte compacte par groupe, nom et places sur une ligne, jeu et état sur la suivante, puis
 * les deux gestes ; la page Rejoindre défilait de 162 à 914 px avec les cartes de 330 px de la 2.13.0. Aucun bouton
 * n'est posé par-dessus la carte (S15) : ils ont leur rangée dans son flux.
 */
(function () {
  'use strict'

  // Code d'un groupe : quatre lettres de l'alphabet du relais (sans I ni O, qui se confondent avec 1 et 0).
  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const CODE_LENGTH = 4
  const NAME_MAX = 24
  const COLOR_RE = /^#[0-9a-fA-F]{6}$/
  // Touches de validation et de retour, copie de ArcadianKernel.KEYBOARD.MENU (S22) quand le noyau n'est pas chargé.
  const MENU = { ok: ['Enter', 'NumpadEnter', 'Space'], back: ['Escape', 'Backspace'] }

  const str = (v, max) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '')
  const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null)

  // Mêmes délais que controller.js (PROTOCOL §71.4).
  const AGAIN_MS = [700, 2500, 7000]

  // 2.16.0 (D-614) : un nom de groupe ou de jeu, un pseudo, seul dans son élément, ne se traduit pas.
  function nom(tag, cls, text) {
    const node = el(tag, cls)
    node.setAttribute('translate', 'no')
    node.textContent = text
    return node
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag)
    if (cls) node.className = cls
    if (text !== undefined && text !== null) node.textContent = text
    return node
  }

  // Dessin d'une option d'Arcadian (manifeste /assets/options/), décoratif : le mot reste à côté.
  function pic(opts, key, cls) {
    const src = typeof opts.pic === 'function' ? opts.pic(key) : ''
    const img = el('img', cls || 'gcard__ico')
    Object.assign(img, { alt: '', decoding: 'async', width: 28, height: 28 })
    img.dataset.opt = key
    // NOTE 2026-12 (2.13.3, E1, PROTOCOL §71.4) : un dessin en échec se redemande trois fois ; sa place reste vide, sans cadre.
    let n = 0
    img.addEventListener('error', () => {
      img.style.visibility = 'hidden'
      const url = img.getAttribute('src')
      if (n < AGAIN_MS.length) setTimeout(() => { if (img.getAttribute('src') === url) img.setAttribute('src', url) }, AGAIN_MS[n++])
    })
    img.addEventListener('load', () => { img.style.visibility = '' })
    if (src) img.src = src
    else img.style.visibility = 'hidden'
    return img
  }

  /* D-599 (§139.5) : cadenas ou porte ouverte, au trait, à la couleur du mot d'à côté. Les dessins du manifeste (groupe.acces.*)
     montrent une porte et sa serrure : à 24 px, sur une carte, l'ouverte et la fermée se confondaient. Même dessin pour le
     bouton de l'hôte (controller.js). */
  function door(open, cls) {
    const NS = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(NS, 'svg')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('class', cls)
    svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('data-icon', open ? 'porte' : 'cadenas')
    const line = (d, full) => {
      const p = document.createElementNS(NS, 'path')
      for (const [k, v] of Object.entries({ d, fill: full ? 'currentColor' : 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })) p.setAttribute(k, v)
      svg.append(p)
    }
    if (open) {
      line('M3 21h18M18 21V3H7', false)
      line('M7 3l6 3v17l-6-2z', true)
    } else {
      line('M8 11V7a4 4 0 0 1 8 0v4', false)
      line('M5 11h14v10H5z', true)
    }
    return svg
  }

  function cleanCode(raw) {
    let out = ''
    for (const ch of String(raw || '').toUpperCase()) if (CODE_ALPHABET.includes(ch) && out.length < CODE_LENGTH) out += ch
    return out
  }

  // Ce qui se lit d'une ligne de GET /api/groups ; un relais 2.13.0 n'a ni `id`, ni `name`, ni `access` (groupe public).
  function read(row, words) {
    const r = row && typeof row === 'object' ? row : {}
    const access = r.access === 'code' || r.access === 'private' ? r.access : 'public'
    const members = access === 'public' && Array.isArray(r.members) ? r.members.slice(0, 8).map((m) => {
      const name = Array.isArray(m) ? str(m[0], NAME_MAX) : m && typeof m === 'object' ? str(m.name, NAME_MAX) : ''
      const color = Array.isArray(m) ? m[1] : m && m.color
      return name ? { name, color: COLOR_RE.test(color) ? color : '' } : null
    }).filter(Boolean) : []
    const host = str(r.host, NAME_MAX)
    const who = host || (members[0] && members[0].name) || ''
    const name = str(r.name, NAME_MAX) || (who ? (words.groupOf || 'Groupe de ') + who : (words.Group || 'Groupe'))
    const max = int(r.max, 1, 8) || 8
    const count = int(r.count, 0, 8) === null ? members.length : r.count
    const game = r.game && typeof r.game === 'object' ? str(r.game.title, 48) || str(r.game.slug, 48) : str(r.game, 48)
    return {
      // `named` : nom donné par le relais ; sans lui, « Groupe de ZOÉ » est une phrase, qui se traduit.
      name, named: name === str(r.name, NAME_MAX), members, max, count, game, host, open: access === 'public',
      // NOTE 2026-12-25 (D-462, PROTOCOL §95) : ce compte y a tenu une place ; il y rentre d'un toucher.
      mine: r.mine === true,
      playing: r.playing === true, paused: r.paused === true, watch: r.watch === true,
      step: typeof r.step === 'string' ? r.step : '',
    }
  }

  // État en mots : partie, pause, choix du jeu ou étape de l'avant-partie (mots donnés par la manette).
  function stateOf(g, opts) {
    if (g.paused) return { key: 'groupe.etape.pause', text: 'En pause' }
    if (g.playing) return { key: 'groupe.etape.partie', text: 'En partie' }
    if (g.step === 'groupe' || !g.step) return { key: 'groupe.etape.choix', text: 'Choix du jeu' }
    const word = typeof opts.stepWord === 'function' ? opts.stepWord(g.step) : ''
    return { key: 'groupe.etape.salon', text: word || 'Avant la partie' }
  }

  /*
   * render(row, { words, onJoin, onWatch, pic?, stepWord? }) -> HTMLElement. `pic(clé)` rend l'adresse d'un dessin du
   * manifeste des options, `stepWord(étape)` le nom court d'une étape (les deux facultatifs, ajoutés au contrat pour
   * que la carte n'ait pas à relire le manifeste ni les tables d'étapes de la manette).
   */
  function render(row, opts) {
    const o = opts || {}
    const words = o.words && typeof o.words === 'object' ? o.words : {}
    const g = read(row, words)
    const card = el('article', 'gcard')
    if (g.mine) card.dataset.mine = 'on'
    const head = el('div', 'gcard__head')
    head.append((g.named ? nom : el)('h3', 'gcard__name', g.name))
    if (g.mine) head.append(el('span', 'gcard__own', 'Ton groupe'))
    const seats = el('span', 'gcard__seats', g.count + ' / ' + g.max)
    seats.setAttribute('aria-label', g.count + (g.count > 1 ? ' joueurs' : ' joueur') + ' sur ' + g.max + ' places')
    head.append(seats)
    card.append(head)
    // Qui y est, couleur de chacun, quand le relais publie les pseudos ; d'un groupe privé, l'hôte seul (§139.4). Sur la
    //   ligne de l'accès : en tête, « Privé » repoussait le nom du groupe sur deux lignes.
    const who = el('p', 'gcard__who')
    const access = el('span', 'gcard__access', g.open ? words.public || 'Public' : words.code || 'Privé')
    access.dataset.access = g.open ? 'public' : 'code'
    access.prepend(door(g.open, 'gcard__door'))
    who.append(access)
    if (!g.open && g.host) who.append(el('span', 'gcard__host', (words.Host || 'Hôte') + ' : ' + g.host))
    g.members.forEach((m, i) => {
      const chip = nom('span', 'gcard__member', m.name + (i < g.members.length - 1 ? ',' : ''))
      if (m.color) chip.style.color = m.color
      who.append(chip)
    })
    card.append(who)
    const st = stateOf(g, o)
    const line = el('p', 'gcard__line')
    line.append(pic(o, st.key))
    if (g.game) line.append(nom('span', 'gcard__game', g.game))
    line.append(el('span', 'gcard__state', st.text))
    card.append(line)
    const foot = el('div', 'gcard__foot')
    // Complet, on regarde en attendant sa place (D-414, PROTOCOL §92), comme par le QR code : le bouton reste vivant.
    const full = !g.mine && g.count >= g.max
    // §139.5 : le bouton d'un groupe privé dit d'avance que des lettres seront demandées, mots et dessin de la page
    //   « Groupes ». `own` : la place gardée par ce téléphone l'en dispense, comme `mine`.
    const ask = !g.open && !g.mine && o.own !== true
    const join = el('button', 'btn btn--primary gcard__join')
    join.type = 'button'
    join.append(pic(o, full ? 'groupe.complet' : ask ? 'groupe.code' : 'groupe.rejoindre', 'gcard__lead'),
      document.createTextNode(full ? 'Attendre une place' : ask ? 'Entrer le code' : 'Rejoindre'))
    if (full && ask) join.setAttribute('aria-label', 'Attendre une place, code demandé')
    join.addEventListener('click', () => { if (typeof o.onJoin === 'function') o.onJoin() })
    foot.append(join)
    if (g.watch) {
      const look = el('button', 'btn gcard__watch')
      look.type = 'button'
      look.append(pic(o, 'groupe.regarder', 'gcard__lead'), document.createTextNode(words.watch || 'Regarder'))
      look.addEventListener('click', () => { if (typeof o.onWatch === 'function') o.onWatch() })
      foot.append(look)
    }
    card.append(foot)
    return card
  }

  /*
   * askCode(row, { onSubmit(code), onCancel(), onScan? }) -> { showError(code), busy(on), typed(), close() }. Fenêtre du code d'un groupe
   * privé (ou « Regarder » d'un tel groupe) : quatre lettres, Entrée valide, Échap revient (KEYBOARD.MENU, S22). Un code
   * faux se dit sous le champ, le focus y revient, la fenêtre reste ouverte (BAD_CODE).
   */
  const ERRORS = { BAD_CODE: 'Ce n’est pas le bon code.', SHORT: 'Quatre lettres' }
  function askCode(row, opts) {
    const o = opts || {}
    const kernel = globalThis.ArcadianKernel
    const menu = kernel && kernel.KEYBOARD && kernel.KEYBOARD.MENU ? kernel.KEYBOARD.MENU : MENU
    const g = read(row, (kernel && kernel.WORDS) || {})
    const before = document.activeElement
    const shade = el('div', 'gcode')
    const box = el('form', 'gcode__box')
    box.setAttribute('role', 'dialog')
    box.setAttribute('aria-modal', 'true')
    box.setAttribute('aria-labelledby', 'gcode-title')
    box.noValidate = true
    const title = (g.named ? nom : el)('h2', 'gcode__title', g.name)
    title.id = 'gcode-title'
    // D-599 : à qui demander les lettres.
    const host = g.host ? el('p', 'gcode__host', (kernel && kernel.WORDS && kernel.WORDS.Host || 'Hôte') + ' : ' + g.host) : ''
    // NOTE 2026-12 (2.13.3, E6) : « Tape le code que t’a donné l’hôte… » retiré, « Code » au-dessus du champ suffit.
    const label = el('label', 'gcode__label', 'Code')
    label.htmlFor = 'gcode-input'
    const input = el('input', 'gcode__input')
    Object.assign(input, { id: 'gcode-input', type: 'text', autocomplete: 'off', spellcheck: false, maxLength: CODE_LENGTH, inputMode: 'text' })
    input.setAttribute('autocapitalize', 'characters')
    // NOTE 2026-12-25 (D-462) : majuscules à l'affichage seulement ; le champ ne se réécrit que pour retirer un signe refusé.
    //   Réécrit au milieu d'une saisie (clavier Android, mot en cours), il pouvait doubler une lettre : code juste, refusé.
    input.style.textTransform = 'uppercase'
    input.setAttribute('aria-describedby', 'gcode-error')
    const error = el('p', 'gcode__error')
    error.id = 'gcode-error'
    error.setAttribute('role', 'alert')
    error.hidden = true
    // D-536 (PROTOCOL §117) : ou bien le QR code de l'écran, par la caméra ; la fenêtre s'efface devant elle.
    const scan = typeof o.onScan === 'function' && globalThis.ArcadianScanner ? globalThis.ArcadianScanner.button() : null
    if (scan) scan.addEventListener('click', () => { if (!ok.disabled) o.onScan() })
    const foot = el('div', 'gcode__foot')
    const ok = el('button', 'btn btn--primary gcode__ok', 'Entrer')
    ok.type = 'submit'
    const no = el('button', 'btn gcode__no', 'Annuler')
    no.type = 'button'
    foot.append(no, ok)
    box.append(title, ...(host ? [host] : []), label, input, error, ...(scan ? [scan] : []), foot)
    shade.append(box)
    document.body.append(shade)
    let open = true
    // Demande partie : la fenêtre le dit et ne reprend rien avant la réponse (close ou showError).
    const busy = (on) => {
      ok.disabled = on
      ok.textContent = on ? 'Connexion…' : 'Entrer'
    }
    const showError = (code) => {
      if (!open) return
      busy(false)
      error.textContent = ERRORS[code] || ERRORS.BAD_CODE
      error.hidden = false
      input.setAttribute('aria-invalid', 'true')
      input.focus()
      if (typeof input.select === 'function') input.select()
    }
    const close = () => {
      if (!open) return
      open = false
      shade.remove()
      if (before && typeof before.focus === 'function' && document.contains(before)) before.focus()
    }
    const cancel = () => {
      close()
      if (typeof o.onCancel === 'function') o.onCancel()
    }
    input.addEventListener('input', (e) => {
      const v = cleanCode(input.value)
      if (!e.isComposing && input.value.toUpperCase() !== v) input.value = v
      error.hidden = true
      input.removeAttribute('aria-invalid')
    })
    box.addEventListener('submit', (e) => {
      e.preventDefault()
      if (ok.disabled) return
      const code = cleanCode(input.value)
      if (code.length !== CODE_LENGTH) return showError('SHORT')
      if (typeof o.onSubmit === 'function') o.onSubmit(code)
    })
    no.addEventListener('click', cancel)
    // Échap (ou Retour arrière dans un champ vide) revient ; un toucher hors de la fenêtre aussi.
    shade.addEventListener('keydown', (e) => {
      if (menu.back.includes(e.code) && (e.code !== 'Backspace' || !input.value)) { e.preventDefault(); cancel() }
    })
    shade.addEventListener('click', (e) => { if (e.target === shade) cancel() })
    input.focus()
    return { showError, busy, typed: () => input.value !== '', close }
  }

  globalThis.ArcadianGroupCard = Object.freeze({ render, askCode, door })
})()
