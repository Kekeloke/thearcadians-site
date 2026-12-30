/* Arcadian : « Scanner le QR code », la caméra du téléphone à la page Rejoindre (D-536, PROTOCOL §117).
   Script classique attaché à globalThis, sans dépendance ; feuille : scanner.css (classes scan-). Il ne rejoint rien
   lui-même : il rend le code lu, et controller.js entre par le même chemin qu'un code tapé.

   globalThis.ArcadianScanner
     supported()                      le navigateur sait ouvrir une caméra (sinon, aucun bouton ne se montre)
     button()                         -> le bouton « Scanner le QR code »
     target(text)                     -> { code } ou { id } d'une adresse de groupe Arcadian, null pour tout autre QR code
     open({ onFound, onClose, ask })  -> { close() }. À appeler depuis un toucher : la caméra s'ouvre aussitôt.
                                      `ask` : page ouverte par un lien, la caméra attend le toucher de son bouton.

   L'image ne quitte jamais le téléphone : lue en mémoire, jamais gardée ni envoyée (web/legal.html le dit). */
(function () {
  'use strict'

  const CODE = /^[A-HJ-NP-Z]{4}$/
  const GROUP_ID = /^[A-Za-z0-9_-]{8,32}$/
  // Entre deux lectures : 8 à 10 par seconde, le reste du temps est laissé à l'image et au téléphone.
  const EVERY_MS = 100
  const SIDE = 640
  // NOTE 2026-12-26 : BarcodeDetector peut exister et ne jamais rien rendre (services Google absents ou en cours de
  //   téléchargement) ; passé ce délai sans rien lire, notre lecteur travaille aussi.
  const OWN_AFTER_MS = 2500
  const WRONG_MS = 2500
  const HINT = 'Vise le QR code du groupe'
  const WRONG = 'Ce n’est pas le QR code d’un groupe'
  const ERRORS = {
    refus: 'La caméra est bloquée. Tu peux l’autoriser dans les réglages du navigateur, ou taper le code.',
    appli: 'Cette application bloque la caméra. Ouvre la page dans ton navigateur, ou tape le code.',
    absente: 'Aucune caméra trouvée. Tape le code.',
    prise: 'La caméra sert déjà ailleurs. Ferme l’autre application, puis réessaie.',
    autre: 'La caméra ne s’ouvre pas. Réessaie, ou tape le code.',
  }
  // Navigateur intégré à une application : lui seul décide de la caméra, un réglage du navigateur n'y changerait rien.
  const IN_APP = /FBAN|FBAV|Instagram|LinkedInApp|Line\/|MicroMessenger|Snapchat|TikTok|musical_ly|Twitter|; wv\)/i

  const ICON = '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">'
    + '<path d="M3 10V6a3 3 0 0 1 3-3h4M22 3h4a3 3 0 0 1 3 3v4M29 22v4a3 3 0 0 1-3 3h-4M10 29H6a3 3 0 0 1-3-3v-4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'
    + '<path d="M8 8h6v6H8zM18 8h6v6h-6zM8 18h6v6H8zM18 18h3v3h-3zM21 21h3v3h-3z" fill="currentColor"/></svg>'
  const CROSS = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">'
    + '<path d="M5 5l14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'

  function el(tag, cls, text) {
    const node = document.createElement(tag)
    if (cls) node.className = cls
    if (text) node.textContent = text
    return node
  }
  function press(cls, text, onTap) {
    const b = el('button', cls, text)
    b.type = 'button'
    b.addEventListener('click', onTap)
    return b
  }

  const supported = () => Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function')

  function button() {
    const b = el('button', 'btn scan-open')
    b.type = 'button'
    b.innerHTML = ICON
    b.append(el('span', 'scan-open__word', 'Scanner le QR code'))
    return b
  }

  // Un QR code vient de n'importe qui : on n'ouvre jamais son adresse, on n'en tire que le code d'un groupe, et seulement
  // si elle mène à cette page-ci, sur ce site (ou sur celui que nomme web/js/config.js).
  function target(text) {
    let url
    try { url = new URL(String(text).trim()) } catch (err) { return null }
    const origins = [location.origin]
    try { origins.push(new URL((globalThis.ARCADIAN || {}).SITE_URL).origin) } catch (err) { /* pas d'adresse de site */ }
    if (!/^https?:$/.test(url.protocol) || !origins.includes(url.origin) || !/^\/c(\.html)?$/.test(url.pathname)) return null
    const code = (url.searchParams.get('r') || '').toUpperCase()
    if (CODE.test(code)) return { code }
    // Le QR code de la page Groupes, sur un ordinateur, porte la carte du groupe et non son code (§44).
    const id = url.searchParams.get('groupe') || ''
    return GROUP_ID.test(id) ? { id } : null
  }

  // Adresse à empreinte posée par deploy-pages.js (STAMPED_BY) : sans elle, un vieux lecteur pourrait rester en cache.
  function stamped(url) {
    const table = document.querySelector('meta[name="arcadian-empreintes"]')
    const hit = table && (table.getAttribute('content') || '').split(' ').find((u) => u.split('?')[0] === url)
    return hit || url
  }
  let loading = null
  function ownReader() {
    if (globalThis.ArcadianQRLecture) return Promise.resolve(globalThis.ArcadianQRLecture)
    if (!loading) {
      loading = new Promise((resolve) => {
        const s = document.createElement('script')
        s.src = stamped('/sdk/controller/qr-lecture.js')
        s.onload = () => resolve(globalThis.ArcadianQRLecture || null)
        // Réseau coupé : la prochaine ouverture le redemande.
        s.onerror = () => { loading = null; s.remove(); resolve(null) }
        document.head.append(s)
      })
    }
    return loading
  }
  async function nativeReader() {
    const D = globalThis.BarcodeDetector
    try {
      return D && (await D.getSupportedFormats()).includes('qr_code') ? new D({ formats: ['qr_code'] }) : null
    } catch (err) { return null }
  }

  let current = null

  function open(opts) {
    const o = opts || {}
    if (current) current.close()
    const before = document.activeElement
    const shade = el('div', 'scan')
    shade.setAttribute('role', 'dialog')
    shade.setAttribute('aria-modal', 'true')
    shade.setAttribute('aria-label', 'Scanner le QR code')
    const video = el('video', 'scan__video')
    // Sans ces trois attributs, Safari ouvre la caméra dans son propre lecteur, en plein écran.
    for (const k of ['playsinline', 'muted', 'autoplay']) video.setAttribute(k, '')
    video.muted = true
    const frame = el('div', 'scan__frame')
    frame.setAttribute('aria-hidden', 'true')
    const say = el('p', 'scan__say')
    say.setAttribute('role', 'status')
    const panel = el('div', 'scan__panel')
    const why = el('p', 'scan__why')
    why.setAttribute('role', 'alert')
    const acts = el('div', 'scan__acts')
    const again = press('btn btn--primary scan__go', '', () => start())
    const type = press('btn scan__type', 'Taper le code', () => close())
    acts.append(again, type)
    panel.append(why, acts)
    const cross = press('scan__close', '', () => close())
    cross.innerHTML = CROSS
    cross.setAttribute('aria-label', 'Fermer')
    shade.append(video, frame, say, panel, cross)

    let alive = true
    // Numéro de l'ouverture en cours : une réponse de la caméra arrivée après la fermeture se coupe aussitôt.
    let turn = 0
    let stream = null, timer = 0, wrongTimer = 0
    const cut = (s) => { if (s) for (const track of s.getTracks()) track.stop() }

    function stop() {
      turn++
      clearTimeout(timer)
      clearTimeout(wrongTimer)
      cut(stream)
      stream = null
      video.srcObject = null
    }
    function close(found) {
      if (!alive) return
      alive = false
      stop()
      document.removeEventListener('visibilitychange', hidden)
      removeEventListener('pagehide', gone)
      document.removeEventListener('keydown', keys, true)
      shade.remove()
      current = null
      if (!found && before && document.contains(before) && typeof before.focus === 'function') before.focus()
      if (!found && typeof o.onClose === 'function') o.onClose()
    }
    const gone = () => close()
    // La demande d'autorisation cache la page sur certains Android : on ne ferme que si la caméra tourne déjà.
    const hidden = () => { if (document.hidden && stream) close() }
    const keys = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() }
      if (e.key !== 'Tab') return
      const all = [...shade.querySelectorAll('button')].filter((b) => !panel.contains(b) || shade.dataset.state === 'arret')
      const i = all.indexOf(document.activeElement)
      e.preventDefault()
      all[(i + (e.shiftKey ? all.length - 1 : 1)) % all.length].focus()
    }

    function halt(text, word) {
      stop()
      shade.dataset.state = 'arret'
      say.textContent = ''
      why.textContent = text
      again.textContent = word
      again.focus()
    }
    function wrong() {
      // Lu dix fois par seconde tant qu'on le vise : redit une seule fois à un lecteur d'écran.
      if (say.textContent !== WRONG) say.textContent = WRONG
      say.dataset.wrong = 'on'
      clearTimeout(wrongTimer)
      wrongTimer = setTimeout(() => { say.textContent = HINT; delete say.dataset.wrong }, WRONG_MS)
    }

    async function start() {
      stop()
      const mine = turn
      shade.dataset.state = 'ouvre'
      say.textContent = 'Ouverture de la caméra…'
      delete say.dataset.wrong
      why.textContent = ''
      cross.focus()
      let got
      try {
        got = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } })
      } catch (err) {
        if (!alive || mine !== turn) return
        const name = err && err.name
        const key = name === 'NotAllowedError' || name === 'SecurityError' ? (IN_APP.test(navigator.userAgent || '') ? 'appli' : 'refus')
          : name === 'NotFoundError' || name === 'OverconstrainedError' ? 'absente' : name === 'NotReadableError' ? 'prise' : 'autre'
        halt(ERRORS[key], 'Réessayer')
        return
      }
      if (!alive || mine !== turn) return cut(got)
      stream = got
      if (document.hidden) return close()
      // Débranchée ou reprise par le téléphone (un appel) : l'image se figerait sans rien dire.
      for (const track of got.getTracks()) track.addEventListener('ended', () => { if (alive && stream === got) halt(ERRORS.autre, 'Réessayer') })
      video.srcObject = got
      try { await video.play() } catch (err) { /* autoplay prend le relais */ }
      if (!alive || mine !== turn) return
      shade.dataset.state = 'vise'
      say.textContent = HINT
      look(mine)
    }

    async function look(mine) {
      const live = () => alive && mine === turn
      const detector = await nativeReader()
      let own = detector ? null : await ownReader()
      if (!live()) return
      if (!detector && !own) return halt('La lecture ne se charge pas. Vérifie ta connexion, ou tape le code.', 'Réessayer')
      const canvas = document.createElement('canvas')
      const c = canvas.getContext('2d', { willReadFrequently: true })
      const since = Date.now()
      let round = 0, heard = false, asked = false
      const mineRead = () => {
        const w = video.videoWidth, h = video.videoHeight
        if (!w || !h || !c) return ''
        // Une image sur deux en entier, l'autre au centre sans réduction : un écran loin y garde assez de points.
        const near = round % 2 === 1 && Math.max(w, h) > SIDE
        const cw = near ? Math.min(w, SIDE) : w, ch = near ? Math.min(h, SIDE) : h
        const scale = near ? 1 : Math.min(1, SIDE / Math.max(w, h))
        const tw = Math.round(cw * scale), th = Math.round(ch * scale)
        if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th }
        c.drawImage(video, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, tw, th)
        // Un réglage du lecteur par paire d'images : chacune reste légère, tous passent en moins d'une seconde.
        const got = own.decode(c.getImageData(0, 0, tw, th).data, tw, th, round >> 1)
        return got ? got.text : ''
      }
      const tick = async () => {
        if (!live()) return
        let texts = []
        if (detector) {
          try { texts = (await detector.detect(video)).map((r) => r.rawValue) } catch (err) { /* image pas prête, ou lecteur muet : le nôtre suit */ }
          if (!live()) return
        }
        if (texts.length) heard = true
        else if (own) { try { texts = [mineRead()] } catch (err) { texts = [] } }
        round++
        if (detector && !own && !heard && !asked && Date.now() - since > OWN_AFTER_MS) {
          asked = true
          ownReader().then((r) => { own = r })
        }
        texts = texts.filter(Boolean)
        const hit = texts.map(target).find(Boolean)
        if (hit) {
          try { if (typeof navigator.vibrate === 'function') navigator.vibrate(60) } catch (err) { /* iPhone : aucune vibration */ }
          close(true)
          if (typeof o.onFound === 'function') o.onFound(hit)
          return
        }
        if (texts.length) wrong()
        timer = setTimeout(tick, EVERY_MS)
      }
      tick()
    }

    document.body.append(shade)
    document.addEventListener('visibilitychange', hidden)
    addEventListener('pagehide', gone)
    document.addEventListener('keydown', keys, true)
    const api = { close: () => close() }
    current = api
    if (o.ask) halt('La caméra lit le QR code affiché sur l’écran du groupe.', 'Ouvrir la caméra')
    else start()
    return api
  }

  globalThis.ArcadianScanner = Object.freeze({ supported, button, target, open })
})()
