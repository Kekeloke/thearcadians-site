/* Le détail des gains d'un parieur (2.14.8, D-571, SPEC §80, PROTOCOL §128).
   Rôle : une fenêtre par parieur : ce qu'il reçoit à chaque place, du moins au plus, et, pour la place touchée, une arrivée qui
     donne le moins et une qui donne le plus, avec l'or de chacun. Le même composant sert à l'écran et au téléphone. Sa seconde vue, « Graphe »
     (D-576), dessine les paris : un trait par paire de parieurs, avec l'or que chacun des deux y met.
   Contrat : script classique, sans dépendance, attaché à globalThis.ArcadianGains :
     range(pair) -> « 54 - 82 » (D-574), ou « 20 » quand les deux bouts sont égaux ;
     pairs(bets) -> { stake: [or en jeu par place], list: [{ a, b, gold }] }, une entrée par trait ;
     can(bets) -> vrai quand il y a un détail à montrer : chacun pour soi, deux parieurs au moins ;
     open(host, opts) -> { el, update(opts), go(seat, view, at), close(muet), seat, view, at } ou null ; go : l'autre écran a changé.
   opts : { bets: { want, gold, min } (les entrées de betGain du noyau), seat (le parieur montré), at (sa place, 0 pour 1er),
     who(seat) -> { name, face: Node ou null, me, color: sa couleur ou rien }, coin() -> la pièce dessinée de la page, onclose, onseat(seat),
     onat(at), view ('graphe' ou rien), onview(view) }.
   Invariants : aucune règle de pari ici, tout vient de betGain, betCases et betDuels ; seul l'arrondi des traits s'y fait ; aucun innerHTML ; un nombre ne se coupe jamais ; update garde le
     joueur et la place choisis, et ferme la fenêtre s'il n'y a plus rien à détailler.
   Testé par : scripts/test-gains.js (jsdom). */
(function () {
  'use strict'

  const TITLE = 'Gains'
  const GRAPH = 'Graphe'
  const SVG = 'http://www.w3.org/2000/svg'
  const SAME = 'Quel que soit l’ordre des autres'
  const K = () => globalThis.ArcadianKernel
  const num = (n) => n.toLocaleString('fr-FR')
  const range = (pair) => (pair[0] === pair[1] ? num(pair[0]) : num(pair[0]) + ' - ' + num(pair[1]))
  const rank = (i) => (i ? i + 1 + 'e' : '1er')

  const gainOf = (bets, seat) => K().betGain(Object.assign({}, bets, { seat }))
  function can(bets) {
    if (!K() || typeof K().betCases !== 'function' || !bets || !Array.isArray(bets.want) || bets.sides) return false
    return bets.want.some((v, i) => v > 0 && gainOf(bets, i).gold.length > 1)
  }

  /* L'or des traits, en pièces entières. Arrondis chacun de leur côté, les traits d'un joueur ne feraient plus son pari : on part de
     l'entier du dessous, puis chaque pièce manquante va au trait qui en était le plus près et dont les deux bouts en manquent. Ce qui manque
     encore à deux joueurs sans trait à monter entre eux passe par deux autres : +1, −1, +1. */
  function pairs(bets) {
    const stake = K().betStakes(bets), duel = K().betDuels(stake), list = []
    const miss = stake.slice()
    duel.forEach((row, a) => row.forEach((v, b) => {
      if (a >= b || !(v > 0)) return
      const gold = Math.floor(v + 1e-6)
      miss[a] -= gold
      miss[b] -= gold
      list.push({ a, b, gold, v })
    }))
    for (const p of list.slice().sort((x, y) => (y.v - y.gold) - (x.v - x.gold) || x.a - y.a || x.b - y.b)) {
      if (p.v - p.gold > 1e-6 && miss[p.a] > 0 && miss[p.b] > 0) { p.gold++; miss[p.a]--; miss[p.b]-- }
    }
    const edge = (a, b) => list.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a))
    for (let more = stake.length * 2; more > 0; more--) {
      const lack = miss.flatMap((v, i) => (v > 0 ? Array(Math.min(v, 2)).fill(i) : []))
      if (lack.length < 2) break
      const [u, v] = [lack[0], lack[lack.length - 1]]
      let best = null
      for (const p of list) for (const [x, y] of [[p.a, p.b], [p.b, p.a]]) {
        const up = edge(u, x), to = edge(v, y)
        if (!up || !to || up === p || to === p || up === to || p.gold < 1) continue
        const far = Math.max(up.gold + 1 - up.v, to.gold + 1 - to.v, p.v - p.gold + 1)
        if (!best || far < best.far) best = { far, up, to, p }
      }
      if (!best) break
      best.up.gold++
      best.to.gold++
      best.p.gold--
      miss[u]--
      miss[v]--
    }
    return { stake, list: list.map(({ a, b, gold }) => ({ a, b, gold })) }
  }

  function node(doc, tag, cls, text) {
    const n = doc.createElement(tag)
    if (cls) n.className = cls
    if (text != null) n.textContent = text
    return n
  }

  // 2.16.0 (D-614) : un pseudo ne se traduit pas ; un nom de repli, écrit par nous, si (comme nomSeul de shell.js).
  function nameOf(doc, who) {
    const n = node(doc, 'span', 'gains__name')
    if (!/^(Joueur( \d+)?|IA|un joueur|Sur cet écran|Joueur au clavier)$/i.test(who.name)) n.setAttribute('translate', 'no')
    n.textContent = who.name
    return n
  }

  function open(host, first) {
    if (!can(first.bets)) return null
    const doc = host.ownerDocument
    const back = doc.activeElement
    let opts = first
    let seat = first.seat
    let at = first.at || 0
    let view = first.view === 'graphe' ? 'graphe' : ''
    let closed = false

    const el = node(doc, 'div', 'gains')
    el.setAttribute('role', 'dialog')
    el.setAttribute('aria-modal', 'true')
    el.tabIndex = -1
    const box = node(doc, 'div', 'gains__box')
    const head = node(doc, 'div', 'gains__head')
    const shut = node(doc, 'button', 'btn btn--primary gains__close', 'Fermer')
    shut.type = 'button'
    const title = node(doc, 'h2', 'gains__title')
    const flip = node(doc, 'button', 'btn gains__flip')
    flip.type = 'button'
    const graph = node(doc, 'div', 'gains__graph')
    graph.setAttribute('role', 'group')
    graph.setAttribute('aria-label', 'Graphe des paris')
    const legend = node(doc, 'p', 'gains__legend')
    legend.append(node(doc, 'span', '', 'Sur un trait : l’or de chacun. Qui finit devant prend tout.'), ' ', node(doc, 'span', '', 'À égalité, chacun reprend le sien.'))
    const people = node(doc, 'div', 'gains__people')
    people.setAttribute('role', 'group')
    people.setAttribute('aria-label', 'Joueur')
    const body = node(doc, 'div', 'gains__body')
    const places = node(doc, 'div', 'gains__places')
    places.setAttribute('role', 'group')
    places.setAttribute('aria-label', 'Place à l’arrivée')
    const cases = node(doc, 'div', 'gains__cases')
    cases.setAttribute('aria-live', 'polite')
    const free = node(doc, 'p', 'gains__free')
    head.append(title, flip, shut)
    body.append(places, cases)
    box.append(head, people, body, graph, legend, free)
    el.append(box)

    const gold = (text, cls, word) => {
      const s = node(doc, 'span', 'gains__gold ' + cls)
      s.append(node(doc, 'span', 'gains__n', text), opts.coin())
      s.setAttribute('role', 'img')
      s.setAttribute('aria-label', (word || text) + ' or')
      return s
    }
    const face = (who) => {
      const f = node(doc, 'span', 'gains__face')
      f.setAttribute('aria-hidden', 'true')
      if (who.face) f.append(who.face)
      return f
    }
    function button(cls, on, tap) {
      const b = node(doc, 'button', cls)
      b.type = 'button'
      b.setAttribute('aria-pressed', String(on))
      b.addEventListener('click', tap)
      return b
    }
    // Une arrivée entière, du premier au dernier, avec l'or de chacun.
    function caseBox(c, word, tone) {
      const sec = node(doc, 'section', 'gains__case')
      sec.dataset.tone = tone
      const h = node(doc, 'h3', 'gains__case-title')
      h.append(node(doc, 'span', 'gains__word', word), gold(num(c.gold), 'gains__case-gold'))
      const ol = node(doc, 'ol', 'gains__order')
      ol.append(...c.order.map((x, i) => {
        const who = opts.who(x.seat), li = node(doc, 'li', 'gains__line')
        li.dataset.seat = String(x.seat)
        if (x.seat === seat) li.classList.add('is-him')
        li.append(node(doc, 'span', 'gains__rank', rank(i)), face(who), nameOf(doc, who), gold(num(x.gold), 'gains__line-gold'))
        return li
      }))
      sec.append(h, ol)
      return sec
    }
    let spots = []
    // Plus haut que large (téléphone debout) : deux parieurs s'y posent l'un sur l'autre, sinon leur trait n'aurait pas de place.
    const tall = () => graph.clientHeight > graph.clientWidth
    let upright = false
    // Chaque somme glisse le long de son trait jusqu'à ne plus rien couvrir ; celles du joueur choisi se placent d'abord, une autre qui
    // ne trouve pas de place s'efface : toucher son joueur la montre.
    function settle() {
      const taken = [...graph.querySelectorAll('.gains__node')].map((b) => b.getBoundingClientRect())
      if (!taken.length || !taken[0].width) return
      taken.push(...[head, legend].map((n) => n.getBoundingClientRect()))
      const pad = taken[0].height * 0.03
      // Hors de la fenêtre, une somme ne se lirait pas : cela compte comme la recouvrir.
      const all = box.getBoundingClientRect(), beyond = (r) => (Math.max(0, all.left + pad * 2 - r.left) + Math.max(0, r.right - all.right + pad * 2)) * r.height * 2
      const cover = (r) => beyond(r) + taken.reduce((s, o) => s + Math.max(0, Math.min(r.right, o.right) - Math.max(r.left, o.left) + pad) * Math.max(0, Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top) + pad), 0)
      for (const p of spots.slice().sort((x, y) => y.his - x.his)) {
        p.tag.hidden = false
        let best = null
        // Deux joueurs trop proches pour qu'elle tienne entre eux : juste à côté de leur trait, dessous, dessus, puis à gauche ou à droite.
        const along = [p.his && spots.length > 1 ? 0.6 : 0.5, 0.55, 0.65, 0.5, 0.7, 0.45, 0.4, 0.75, 0.35, 0.3, 0.25].map((t) => [t, 0, 0])
        const near = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5].flatMap((d) => [[0.5, 0, d], [0.35, 0, d], [0.65, 0, d], [0.5, d / 2, 0], [0.5, d / 2, d / 2], [0.5, d / 2, -d / 2]])
        for (const [t, dx, dy] of along.concat(near)) {
          p.at(t)
          p.tag.style.margin = dx || dy ? dy * p.tag.offsetHeight + 'px 0 0 ' + dx * p.tag.offsetWidth + 'px' : ''
          const r = p.tag.getBoundingClientRect(), over = cover(r)
          if (!best || over < best.over) best = { over, t, r, off: p.tag.style.margin }
          if (!over) break
        }
        if (best.over && !p.his) { p.tag.hidden = true; continue }
        p.at(best.t)
        p.tag.style.margin = best.off
        taken.push(best.r)
      }
    }
    // Les joueurs en cercle, un trait par paire. Ceux du joueur choisi ressortent ; au-delà de cinq, eux seuls portent leur somme.
    function drawGraph(bettors) {
      upright = tall()
      const g = pairs(opts.bets), n = bettors.length, turn = n === 2 ? (upright ? -Math.PI / 2 : -Math.PI) : n === 4 ? -Math.PI * 0.75 : n === 8 ? -Math.PI * 0.625 : -Math.PI / 2
      // À cinq et plus, le cercle s'élargit vers les bords : les joueurs y gagnent de quoi être grands. Jamais tout à fait un rectangle, où
      // un trait passerait derrière un autre joueur.
      const wide = (c) => Math.sign(c) * Math.abs(c) ** (n > 4 ? 0.6 : 1), most = Math.max(1, ...g.list.map((q) => q.gold))
      const ring = bettors.map((i, k) => [wide(Math.cos(turn + 2 * Math.PI * k / n)), Math.sin(turn + 2 * Math.PI * k / n)])
      // Trois ou quatre points d'un cercle n'en touchent pas les bords : étirés jusqu'à eux, ils prennent toute la fenêtre.
      const fill = (axis) => { const all = ring.map((r) => r[axis]), low = Math.min(...all), span = Math.max(...all) - low; return (v) => (span < 0.01 ? 50 : (v - low) / span * 100) }
      const [across, down] = [fill(0), fill(1)]
      const spot = new Map(bettors.map((i, k) => [i, [across(ring[k][0]), down(ring[k][1])]]))
      const field = node(doc, 'div', 'gains__field')
      const svg = doc.createElementNS(SVG, 'svg')
      svg.setAttribute('viewBox', '0 0 100 100')
      svg.setAttribute('preserveAspectRatio', 'none')
      svg.setAttribute('aria-hidden', 'true')
      const put = (nod, x, y) => { nod.style.left = x.toFixed(2) + '%'; nod.style.top = y.toFixed(2) + '%'; return nod }
      const tags = []
      spots = []
      for (const p of g.list.map((q) => ({ q, his: q.a === seat || q.b === seat })).sort((x, y) => x.his - y.his)) {
        const from = p.q.b === seat ? p.q.b : p.q.a, to = from === p.q.a ? p.q.b : p.q.a
        const [x1, y1] = spot.get(from), [x2, y2] = spot.get(to)
        const line = doc.createElementNS(SVG, 'line')
        for (const [k, v] of Object.entries({ x1, y1, x2, y2 })) line.setAttribute(k, v.toFixed(2))
        if (p.his) line.setAttribute('class', 'is-his')
        // Plus il y a d'or, plus le trait est épais : on voit qui a parié gros contre qui avant de lire un nombre.
        line.style.setProperty('--fat', Math.sqrt(p.q.gold / most).toFixed(2))
        svg.append(line)
        if (!p.his && n > 5) continue
        const text = p.q.gold ? num(p.q.gold) : '< 1'
        const tag = gold(text, 'gains__edge', opts.who(p.q.a).name + ' et ' + opts.who(p.q.b).name + ' : ' + (p.q.gold ? text : 'moins de 1'))
        const at = (t) => put(tag, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)
        at(p.his && n > 2 ? 0.6 : 0.5)
        spots.push({ tag, at, his: p.his })
        if (p.his) tag.classList.add('is-his')
        tags.push(tag)
      }
      field.append(svg, ...tags, ...bettors.map((i) => {
        const who = opts.who(i), b = button('gains__node', i === seat, () => pick(i)), bet = num(g.stake[i])
        b.dataset.key = 'who' + i
        // Le pseudo et l'or prennent toute la largeur de leur carte : la feuille de style tire leur taille du nombre de signes.
        b.style.setProperty('--len', String(Math.max(4, who.name.length)))
        b.style.setProperty('--digits', String(bet.length + 2))
        if (who.color) b.style.setProperty('--gains-me', who.color)
        b.append(face(who), nameOf(doc, who), gold(bet, 'gains__node-gold'))
        return put(b, ...spot.get(i))
      }))
      graph.dataset.n = String(n)
      graph.replaceChildren(field)
      settle()
    }
    const pick = (i) => { seat = i; draw(); if (opts.onseat) opts.onseat(i) }
    function draw() {
      const bettors = opts.bets.want.map((v, i) => i).filter((i) => gainOf(opts.bets, i).gold.length)
      if (!bettors.includes(seat)) seat = bettors[0]
      const pay = gainOf(opts.bets, seat), list = K().betCases(Object.assign({}, opts.bets, { seat }))
      at = Math.min(at, list.length - 1)
      const was = box.contains(doc.activeElement) ? doc.activeElement.dataset.key : ''
      const drawn = view === 'graphe'
      box.dataset.view = view || 'gains'
      box.dataset.n = String(bettors.length)
      title.textContent = drawn ? GRAPH : TITLE
      flip.textContent = drawn ? TITLE : GRAPH
      el.setAttribute('aria-label', drawn ? 'Graphe des paris' : TITLE)
      for (const x of [people, body]) x.hidden = drawn
      for (const x of [graph, legend]) x.hidden = !drawn
      if (drawn) drawGraph(bettors)
      else drawGains(bettors, pay, list)
      free.hidden = !pay.extra
      free.replaceChildren(...(pay.extra ? [gold('+\u00a0' + num(pay.extra), 'gains__free-gold', num(pay.extra)), node(doc, 'span', '', (pay.extra > 1 ? 'rendus' : 'rendu') + ' quoi qu’il arrive')] : []))
      const same2 = was ? box.querySelector('[data-key="' + was + '"]') : null
      if (same2) same2.focus({ preventScroll: true })
    }
    function drawGains(bettors, pay, list) {
      graph.replaceChildren()
      people.replaceChildren(...bettors.map((i) => {
        const who = opts.who(i)
        const b = button('gains__who', i === seat, () => pick(i))
        b.dataset.key = 'who' + i
        b.append(face(who), nameOf(doc, who), gold(num(opts.bets.gold ? Math.min(opts.bets.want[i], opts.bets.gold[i]) : opts.bets.want[i]), 'gains__who-gold'))
        return b
      }))
      places.replaceChildren(...pay.gold.map((pair, i) => {
        const b = button('gains__place', i === at, () => { at = i; draw(); if (opts.onat) opts.onat(i) })
        b.dataset.key = 'at' + i
        b.append(node(doc, 'span', 'gains__rank', rank(i)), gold(range(pair), 'gains__range', range(pair).replace(' - ', ' à ')))
        return b
      }))
      const c = list[at], same = c.low.gold === c.high.gold
      cases.dataset.same = String(same)
      cases.replaceChildren(...(same ? [caseBox(c.high, SAME, 'same')] : [caseBox(c.low, 'Au moins', 'low'), caseBox(c.high, 'Au plus', 'high')]))
    }
    // muet : fermée par l'autre écran, qui le sait déjà.
    const close = (mute) => {
      if (closed) return
      closed = true
      el.remove()
      if (watch) watch.disconnect()
      if (mute !== true && opts.onclose) opts.onclose()
      if (back && back.isConnected && typeof back.focus === 'function') back.focus({ preventScroll: true })
    }
    shut.addEventListener('click', () => close())
    flip.addEventListener('click', () => { view = view ? '' : 'graphe'; draw(); if (opts.onview) opts.onview(view) })
    el.addEventListener('click', (e) => { if (e.target === el) close() })
    el.addEventListener('keydown', (e) => {
      // Fenêtre ouverte, aucune touche ne règle le pari dessous ni ne recule d'une étape.
      e.stopPropagation()
      const all = [shut, flip, ...box.querySelectorAll(view ? '.gains__node' : '.gains__who, .gains__place')], i = all.indexOf(doc.activeElement)
      const go = (d) => { e.preventDefault(); all[(i + d + all.length) % all.length].focus({ preventScroll: true }) }
      if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); close() }
      else if (e.key === 'Tab') go(e.shiftKey ? -1 : 1)
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') go(-1)
    })
    host.append(el)
    draw()
    // Téléphone tourné, fenêtre redimensionnée : les sommes se replacent.
    const Watch = doc.defaultView && doc.defaultView.ResizeObserver, watch = Watch ? new Watch(() => { if (view && upright !== tall()) draw(); else settle() }) : null
    if (watch) watch.observe(graph)
    shut.focus({ preventScroll: true })
    let sign = JSON.stringify(opts.bets)
    return {
      el, close,
      get seat() { return seat },
      get view() { return view },
      get at() { return at },
      // NOTE 2026-12-27 (2.14.9, D-580, PROTOCOL §132) : joueur, vue ou place changés à l'autre écran : suivis en place, sans le redire.
      go(who, what, place) {
        if (closed || (who === seat && what === view && place === at)) return
        seat = who
        view = what === 'graphe' ? what : ''
        at = place
        draw()
      },
      // Un pari vient de monter : mêmes joueur et place, montants neufs. Rien n'est refait sous le doigt sans raison.
      update(next) {
        if (closed) return
        opts = Object.assign({}, opts, next)
        if (!can(opts.bets)) return close()
        const now = JSON.stringify(opts.bets)
        if (now === sign) return
        sign = now
        draw()
      }
    }
  }

  globalThis.ArcadianGains = { TITLE, GRAPH, range, pairs, can, open }
})()
