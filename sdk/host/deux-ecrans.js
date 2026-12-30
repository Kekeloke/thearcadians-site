/* Un compte, deux écrans : le côté des écrans (2.14.0, D-409, SPEC §63, PROTOCOL §90).
   Rôle : montrer sur l'ordinateur ce que le téléphone du même compte ouvre pour le lire, et le fermer avec lui. Sert à
     l'écran du groupe et à l'écran qui regarde (R de shell.js) ; le dessin est celui d'ArcadianPanels (panels.js).
   Contrat : script classique attaché à globalThis.ArcadianScreens : create(env) ->
     { on(msg, tell), sync(), turn(), cut(), relink(), moved(a), shut(), pause(d), key(e), fits(), open, destroy() }.
     on(msg, tell) : message `pan` du relais ; tell(on, no) : ouvert par l'écran lui-même (QR code de l'hôte, D-443), la
     réponse lui revient au lieu de partir au relais ; fits() : une place existe à cet instant ; sync() : contenu relu et place revue (réglage changé, pause, reprise, fenêtre) ;
     turn() : la fenêtre de l'écran ne va plus ici (partie lancée, grille) : même lecture dans un panneau, sinon rendue au téléphone ;
     cut() : lien coupé ; relink() : lien revenu, l'écran redit ce qu'il montre ou ce qu'on y a fermé ; moved(a) : joueur, vue ou
       place changés ici ; shut() : tout fermer sans rien dire (autre jeu, fin) ;
     pause(d) : panneau de pause d'un écran qui regarde, null l'enlève ; key(e) : vrai si la touche est prise.
   env : { root, far, canvas(), screen(), ended() (écran de fin), covered(), send(msg), art(clé), data(k, a, msg), native(k, a, onclose, host) }
     far : écran qui regarde, donc un ordinateur personnel ; covered() : vrai quand une manche se joue à cet instant ;
     data : { title, data } ou null ; native : fenêtre que l'écran a déjà (chances, joueurs, gains), { close(muet), sync()?, go(a)? }, ou null ;
       host() rend le calque où la poser.
   Invariants : une étape, une phase, une coupure ne ferment rien (2.14.9, D-580, PROTOCOL §132) ; jamais une pause posée par un panneau, jamais un panneau sur le terrain des autres (écran du groupe, en
     manche : en marge ou refusé) ; `no: true` rend l'affichage au téléphone, qui montre alors tout lui-même.
   Testé par : scripts/test-deux-ecrans-pages.js (jsdom) ; à l'œil : recette RC-84. */
(function () {
  'use strict'

  // Sous 300 px, une ligne de légende ne tient pas sans se couper à chaque mot.
  const MARGIN_MIN = 300
  const MARGIN_MAX = 560
  const [W, H] = [1920, 1080]
  // Lien revenu : trois demandes, puis ce que personne ne confirme se ferme (relais d'avant, téléphone parti).
  const BACK_MS = 1500
  const BACK_TRIES = 4

  function create(env) {
    const win = env.root.ownerDocument.defaultView
    const doc = env.root.ownerDocument
    let cur = null
    let far = null
    // due : lecture demandée que l'écran ne peut pas encore montrer ; gone : fermée ici pendant que le lien était coupé.
    let due = null
    let gone = null
    let down = false
    let backTimer = 0
    const lib = () => globalThis.ArcadianPanels

    // Hors de la toile : l'écran qui regarde (toile inerte) et la marge d'une manche (toile cachée).
    function layer(kind) {
      const el = doc.createElement('div')
      el.className = 'host-pans host-pans--' + kind
      const stage = doc.createElement('div')
      stage.className = 'host-pans__stage'
      el.append(stage)
      env.root.append(el)
      return { el, stage }
    }
    // Même échelle que la toile de l'écran du groupe : un panneau y a la même allure à toute taille de fenêtre.
    function fit(l) {
      const [w, h] = [win.innerWidth, win.innerHeight]
      const k = Math.min(w / W, h / H)
      if (!(k > 0)) return
      l.stage.style.transform = 'translate(' + ((w - W * k) / 2).toFixed(1) + 'px, ' + ((h - H * k) / 2).toFixed(1) + 'px) scale(' + k.toFixed(5) + ')'
    }

    // Bande libre à gauche ou à droite de l'image du jeu, ou null.
    function margin() {
      const rect = (n) => { const b = n ? n.getBoundingClientRect() : null; return b && b.width > 0 ? b : null }
      // Partie finie : l'image du jeu est partie, l'écran de fin occupe la toile.
      const r = rect(env.screen()) || (env.ended && env.ended() ? rect(env.canvas()) : null)
      if (!r) return null
      const right = win.innerWidth - r.right
      const side = right >= r.left ? 'right' : 'left'
      const free = Math.max(right, r.left)
      return free >= MARGIN_MIN ? { side, width: Math.min(MARGIN_MAX, Math.floor(free)) } : null
    }
    // Resté en marge toute la partie, il ne passe pas par-dessus le gagnant.
    const beside = (p) => Boolean(p && p.place === 'marge' && env.ended && env.ended() && margin())
    const placeNow = (p) => (env.far ? 'grand' : !env.covered() ? (beside(p) ? 'marge' : 'grand') : margin() ? 'marge' : '')

    const reply = (p, on, no) => p.tell ? p.tell(on, Boolean(no)) : env.send(Object.assign({ t: 'pan', k: p.k, on, n: p.n }, no ? { no: true } : null))

    function dropLayer(p) {
      if (p.layer) p.layer.el.remove()
      p.layer = null
    }
    // Le QR code de l'hôte passe devant ; ce qu'on lisait revient derrière lui.
    function shut() {
      if (!cur || !cur.tell) due = null
      dropCur()
    }
    function dropCur() {
      const p = cur
      cur = null
      win.clearTimeout(backTimer)
      if (!p) return
      if (p.win) p.win.close(true)
      dropLayer(p)
    }
    // Fermé ici, d'un geste : le téléphone ferme aussi. Une fenêtre d'avant rappelle sans qu'on le demande : seule compte
    // celle qui est encore ouverte.
    function closed(p) {
      if (cur !== p) return
      cur = null
      win.clearTimeout(backTimer)
      dropLayer(p)
      // Le téléphone l'apprendra au retour du lien.
      if (down && !p.tell) gone = { k: p.k, a: p.a, n: p.n }
      else reply(p, false)
    }

    function hostFor(p, place) {
      dropLayer(p)
      if (place === 'grand' && !env.far) return env.canvas()
      p.layer = layer(place)
      if (place === 'grand') fit(p.layer)
      else {
        const m = margin()
        p.layer.el.dataset.side = m.side
        p.layer.el.style.setProperty('--panel-w', m.width + 'px')
      }
      return p.layer.stage
    }

    function on(msg, tell) {
      const P = lib()
      const m = P ? P.clean(msg) : null
      if (!m) return
      if (!m.on) {
        if (due && due.k === m.k && due.n <= m.n) due = null
        if (cur && !cur.tell && cur.k === m.k && cur.n === m.n) shut()
        return
      }
      // NOTE 2026-12-25 (2.14.2) : le QR code de l'hôte (tell) reste : un arrivant le scanne. Remplacé par l'aide d'un autre,
      //   il disparaissait et la partie restait figée derrière rien. Ce qu'on lit reste alors au téléphone.
      if (!tell && cur && cur.tell) {
        due = { k: m.k, a: m.a, n: m.n, msg, tell, win: null, layer: null, place: '', sig: '' }
        return reply(due, false, true)
      }
      // Déjà là : étape, phase ou lien revenu, le téléphone redemande. Rien ne bouge à l'écran, sinon ce qui a changé.
      if (!tell && cur && cur.k === m.k && follow(cur, m, msg)) return reply(cur, true)
      const old = cur
      dropCur()
      if (tell && old) reply(old, false, true)
      due = tell && old && !old.tell ? old : tell ? due : null
      const p = { k: m.k, a: m.a, n: m.n, msg, tell, win: null, layer: null, place: '', sig: '' }
      const ok = show(p)
      // Jeu encore en chargement, réglage d'une autre étape : il s'affichera dès que l'écran saura quoi montrer (sync).
      if (!ok && !tell && placeNow()) due = p
      reply(p, ok, !ok)
    }

    function follow(p, m, msg) {
      if (p.a !== m.a) {
        if (p.own) { if (!p.win.go || !p.win.go(m.a)) return false } else {
          const got = env.data(m.k, m.a, msg)
          if (!got) return false
          p.sig = JSON.stringify(got)
          p.win.update(got.data, got.title)
          p.a = m.a
          if (crowded(p)) return false
        }
      }
      win.clearTimeout(backTimer)
      Object.assign(p, { a: m.a, n: m.n, msg: Object.assign({}, p.msg, msg) })
      return true
    }

    // D-584 (SPEC Y43), « soit tout s'affiche d'un coup, soit pas » : une marge trop étroite pour tout montrer rend la lecture
    // au téléphone. Une même fenêtre ne s'essaie qu'une fois.
    const room = () => win.innerWidth + 'x' + win.innerHeight
    function crowded(p) {
      const body = p.place === 'marge' && globalThis.ArcadianOnePage ? p.win.el.querySelector('.panel__body') : null
      if (!body) return false
      globalThis.ArcadianOnePage.fit(body)
      if (body.dataset.one !== 'trop') return false
      p.tight = room()
      return true
    }

    // plain : jamais la fenêtre de l'écran.
    function show(p, plain) {
      const place = placeNow()
      if (place === 'marge' && p.tight === room()) return false
      const own = !plain && place === 'grand' && env.native ? env.native(p.k, p.a, () => closed(p), () => hostFor(p, place)) : null
      if (own) p.win = own
      else {
        const got = place ? env.data(p.k, p.a, p.msg) : null
        if (!got) return false
        p.sig = JSON.stringify(got)
        const typing = doc.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(doc.activeElement.tagName)
        p.win = lib().open(hostFor(p, place), { k: p.k, title: got.title, data: got.data, artUrl: env.art, place,
          // Sur l'écran d'un joueur, le clavier joue ; en marge, il est à la partie ; un nom qu'on tape garde le sien.
          focus: !env.far && place === 'grand' && !typing, onclose: () => closed(p) })
      }
      p.place = place
      p.own = Boolean(own)
      if (!own && crowded(p)) { p.win.close(true); dropLayer(p); return false }
      cur = p
      return true
    }

    function turn() {
      const p = cur
      if (!p || !p.own) return
      dropCur()
      if (!show(p, true)) reply(p, false, true)
    }
    function moved(a) {
      const p = cur
      if (!p || p.tell || p.a === a) return
      p.a = a
      env.send({ t: 'pan', k: p.k, a, on: true, n: p.n })
    }

    function cut() {
      down = true
      win.clearTimeout(backTimer)
    }
    function relink() {
      down = false
      const g = gone
      gone = null
      if (g) env.send({ t: 'pan', back: true, k: g.k, a: g.a, on: false, n: g.n })
      let left = BACK_TRIES
      const say = () => {
        const p = cur
        if (!p || p.tell || down) return
        if (!left--) return shut()
        env.send({ t: 'pan', back: true, k: p.k, a: p.a, on: true, n: p.n })
        backTimer = win.setTimeout(say, BACK_MS)
      }
      win.clearTimeout(backTimer)
      say()
    }

    function sync() {
      if (far && far.layer) fit(far.layer)
      if (!cur && due && placeNow()) {
        const p = due
        if (show(p)) { due = null; reply(p, true) }
        return
      }
      const p = cur
      if (!p) return
      if (p.own) {
        if (p.layer) fit(p.layer)
        if (p.win.sync) p.win.sync()
        return
      }
      const place = placeNow(p)
      // Plus de place pour lui (la partie reprend) : il retourne au téléphone, il ne disparaît pas.
      const got = place ? env.data(p.k, p.a, p.msg) : null
      if (!got) {
        shut()
        if (place && !p.tell) due = p
        return reply(p, false, true)
      }
      const sig = JSON.stringify(got)
      const fresh = sig !== p.sig
      if (fresh) { p.sig = sig; p.win.update(got.data, got.title) }
      // Trop pour la marge : la lecture attend au téléphone, et revient en grand dès que l'écran se libère.
      const full = () => {
        if (!crowded(p)) return false
        shut()
        if (!p.tell) due = p
        reply(p, false, true)
        return true
      }
      if (place !== p.place) {
        p.place = place
        const was = p.layer
        p.layer = null
        hostFor(p, place).append(p.win.el)
        if (was) was.el.remove()
        p.win.move(place)
        full()
      } else if (p.layer && place === 'grand') fit(p.layer)
      else if (fresh && full()) return
      else if (p.layer) p.layer.el.style.setProperty('--panel-w', margin().width + 'px')
    }

    // Écran qui regarde : la pause du groupe, sans bouton ; les droits ne changent pas.
    function pause(d) {
      const P = lib()
      const sig = d ? JSON.stringify(d) : ''
      if (far && far.sig === sig) return
      if (!d || !P) {
        if (far) { far.win.close(true); far.layer.el.remove(); far = null }
        return
      }
      if (far) { far.sig = sig; far.win.update(d); return }
      const l = layer('pause')
      fit(l)
      far = { sig, layer: l, win: P.open(l.stage, { k: 'pause', data: d, artUrl: env.art, place: 'grand', focus: false }) }
    }

    function key(e) {
      if (!cur || e.ctrlKey || e.altKey || e.metaKey) return false
      // 2.14.6 (D-524) : Échap est au plein écran, Retour arrière ferme.
      if (e.code === 'Backspace') {
        if (!e.repeat) { const p = cur; if (p.win) p.win.close(); closed(p) }
        return true
      }
      return false
    }

    win.addEventListener('resize', sync)
    return { on, sync, turn, cut, relink, moved, shut, pause, key, fits: () => Boolean(placeNow()), get open() { return cur ? cur.k : '' }, get told() { return Boolean(cur && cur.tell) },
      destroy() { win.removeEventListener('resize', sync); shut(); pause(null) } }
  }

  globalThis.ArcadianScreens = { create, MARGIN_MIN }
})()
