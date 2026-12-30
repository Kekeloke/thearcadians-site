/* Arcadian : à qui donner de l'or dans son groupe, et l'annonce de l'or reçu (D-494, SPEC §71, PROTOCOL §106).
   Rôle : la liste des joueurs du groupe pour « Envoyer » de « Mon compte » (mon-compte-suite.js dessine et envoie) ; et, au
     téléphone de qui reçoit, « +50 or de TOM », pièces comprises, à toute phase.
   Contrat : globalThis.ArcadianDon.create({ call, group, player, changed }) -> { members(tout de suite), moved() }.
       call(méthode, chemin sans /api, corps) : promesse du corps, ou lève ; group() : { room, me, members: [{ pid, name, on, face }] } ou null ;
       player() : le compte connecté, Google ou mot de passe, '' sinon ; changed() : la liste est à redemander.
       members() : promesse de [{ name, skin, color, body: { member, room, key }, no?, wait? }] ; `no`, la raison d'une carte grisée ;
         `wait`, le serveur n'a pas encore dit. members(true) rend la liste elle-même, sans rien lire : on voit son groupe tout de suite.
       moved() : le groupe ou le compte a pu changer.
     globalThis.ArcadianDon.got(racine, { by, n }, visage?) : l'annonce, avec le Skin de qui donne s'il est connu, l'une après l'autre ; rend faux si le message ne tient pas debout.
   Invariants : ce téléphone n'apprend ni le compte ni le @ de personne ; `key` lie le don au joueur montré, le serveur refuse
     si la place a changé de main ; tout texte reçu passe par textContent ; l'annonce laisse passer les doigts.
   Testé par : scripts/test-or-groupe.js ; à l'écran, recette RC-103 et RC-110. */
;(function () {
  'use strict'

  const FRESH_MS = 3000
  const RETRY_MS = 4000
  const GIFT_MS = 4500
  const WHY = { compte: 'Sans compte', plein: 'Or au maximum' }
  const AWAY = 'Absent'
  const MUTE = 'Un instant…'

  function wornBy(face) {
    const lib = globalThis.ArcadianSkins
    const worn = lib && Number.isInteger(face) && face >= 0 ? lib.LIST[face % lib.STRIDE] : null
    return worn ? { skin: worn.id, color: Math.floor(face / lib.STRIDE) } : null
  }

  function create(o) {
    let known = null
    let sign = ''
    let readAt = -Infinity
    let job = null
    let timer = 0

    const now = () => {
      const g = o.player() ? o.group() : null
      const list = g ? g.members.filter((m) => m.pid !== g.me) : []
      return { room: g ? g.room : '', list, sign: list.length ? o.player() + ' ' + g.room + ' ' + JSON.stringify(list.map((m) => [m.pid, m.name, m.face, m.on])) : '' }
    }

    // Le Skin d'un joueur, d'après son visage dans le groupe.
    const row = (m, room, said) => {
      const lib = globalThis.ArcadianSkins
      const worn = wornBy(m.face)
      const no = !said ? MUTE : said.no ? WHY[said.no] || WHY.compte : m.on ? '' : AWAY
      return { name: m.name, skin: worn ? worn.skin : lib.LIST[0].id, color: worn ? worn.color : lib.LIST[0].ref,
        body: { member: m.pid, room, key: (said && said.key) || '' }, ...(no ? { no } : {}), ...(said ? {} : { wait: true }) }
    }
    function members(quick) {
      const g = now()
      // Ce qu'on sait déjà d'un autre groupe ou d'un autre compte ne vaut rien ici.
      return quick ? g.list.map((m) => row(m, g.room, g.sign === sign && known ? known[m.pid] : null)) : read(g)
    }
    async function read(g) {
      if (!g.list.length) return []
      if (g.sign !== sign || !known || Date.now() - readAt > FRESH_MS) {
        // Un groupe qui bouge pendant la lecture : la réponse vaut encore, la marque de chaque place la tient à jour.
        if (!job) job = o.call('POST', '/gold/who', { room: g.room }).then((d) => (d && d.members) || null, () => null).finally(() => { job = null })
        known = await job
        sign = g.sign
        readAt = Date.now()
        if (!known) {
          window.clearTimeout(timer)
          timer = window.setTimeout(o.changed, RETRY_MS)
        }
      }
      const at = now()
      return at.list.map((m) => row(m, at.room, known && known[m.pid]))
    }
    let told = ''
    function moved() {
      const s = now().sign
      if (s === told) return
      told = s
      o.changed()
    }
    return { members, moved }
  }

  /* ---------- Reçu ---------- */
  const frNumber = new Intl.NumberFormat('fr-FR')
  // L'espace fine d'Intl disparaît presque dans Plus Jakarta Sans.
  const num = (n) => frNumber.format(n).replace(/\u202f/g, '\u00a0')
  // Dessin constant du noyau : seul texte posé par innerHTML.
  function coin(cls) {
    const k = globalThis.ArcadianKernel || {}
    const span = document.createElement('span')
    span.className = cls
    span.setAttribute('aria-hidden', 'true')
    span.innerHTML = typeof k.coinSvg === 'function' ? k.coinSvg() : ''
    return span
  }
  const waiting = []
  let showing = false
  function got(root, gift, face) {
    if (!gift || !Number.isInteger(gift.n) || gift.n < 1) return false
    waiting.push({ root, n: gift.n, worn: wornBy(face), by: typeof gift.by === 'string' && gift.by.trim() ? gift.by.trim().slice(0, 20) : 'quelqu’un du groupe' })
    if (!showing) next()
    return true
  }
  function next() {
    const g = waiting.shift()
    showing = Boolean(g)
    if (!g) return
    const box = document.createElement('div')
    box.className = 'don'
    box.setAttribute('role', 'status')
    const text = document.createElement('span')
    text.className = 'don__text'
    const sum = document.createElement('strong')
    // D-556 : la pièce, à gauche, dit l'or ; le mot reste au lecteur d'écran.
    const word = document.createElement('span')
    word.className = 'sr-only'
    word.textContent = ' or'
    sum.append('+' + num(g.n), word)
    const by = document.createElement('span')
    by.className = 'don__by'
    by.textContent = 'de ' + g.by
    text.append(sum, ' ', by)
    box.append(...[1, 2, 3, 4, 5].map(() => coin('don__fall')))
    if (g.worn) {
      const img = document.createElement('img')
      img.className = 'don__skin'
      img.alt = ''
      img.addEventListener('error', () => img.remove(), { once: true })
      img.src = '/assets/skins/' + g.worn.skin + '-' + g.worn.color + '.png'
      box.append(img)
    }
    box.append(coin('don__coin'), text)
    g.root.append(box)
    window.setTimeout(() => { box.remove(); next() }, GIFT_MS)
  }

  globalThis.ArcadianDon = { create, got }
})()
