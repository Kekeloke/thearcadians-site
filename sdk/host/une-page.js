/* Tout sur une page (2.14.9, D-584, SPEC Y43, PROTOCOL §135).
   Rôle : ce que l'ordinateur affiche pour être lu (aide, règles, « i », joueurs, chances, gains, pause, panneau d'un jeu) tient en
     entier dans l'écran, sans jamais défiler : celui qui l'ouvre a son téléphone en main, pas de souris, et les autres lisent de loin.
   Contrat : script classique attaché à globalThis.ArcadianOnePage :
     watch(root) -> { fit(), stop() } : toute fenêtre de la liste WINDOWS posée sous root est ajustée, et l'est encore quand son
       contenu, ses images, les polices ou l'écran changent ;
     fit(el) -> l'échelle retenue, 1 quand rien ne débordait, 0 si même MIN ne suffit pas ou si la fenêtre ne se voit pas.
   Invariants : la disposition d'abord (data-page, colonnes dans une-page.css), la taille du texte ensuite, la même pour toute la
     fenêtre ; aucun défilement tant que MIN suffit ; une fenêtre neuve de l'écran s'ajoute à WINDOWS, jamais un `overflow: auto` seul.
   Testé par : scripts/test-une-page.js ; à l'œil : recette RC-132. */
(function () {
  'use strict'

  const WINDOWS = ['.panel__body', '.odds__body', '.gains__body', '.host-pause__how', '.host-exit__box', '.host-setup__box', '.host-roster-view']
  // Dispositions essayées, dans l'ordre : à taille égale, la première gagne.
  const PAGES = ['', 'b', 'c', 'd']
  // 30 px de toile à la moitié : 15 px sur un écran de 1080, la limite de ce qui se lit. Le validateur (S10) garde un jeu bien au-dessus.
  const MIN = 0.5
  const STEP = 0.02

  const over = (el) => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1
  // Par moitiés, puis en remontant : à une taille plus petite, une colonne coupe ailleurs et peut déborder quand la plus grande
  // tenait. than : la meilleure taille déjà trouvée ; une disposition qui ne la bat pas ne coûte qu'une mesure (10 ms chacune sur
  // un ordinateur chargé : tout essayer figeait l'écran une demi-seconde).
  function scaleOf(el, than) {
    const fits = (n) => { const k = Math.round((1 - n * STEP) * 100) / 100; if (k < 1) el.style.setProperty('zoom', String(k)); else el.style.removeProperty('zoom'); return !over(el) }
    if (fits(0)) return 1
    let [high, low] = [0, Math.round((1 - Math.max(than + STEP, MIN)) / STEP)]
    if (low <= 0) return 0
    let tries = 3
    while (!fits(low)) if (!--tries || --low <= 0) return 0
    while (low - high > 1) { const mid = (low + high) >> 1; if (fits(mid)) low = mid; else high = mid }
    while (low > 0 && fits(low - 1)) low--
    return Math.round((1 - low * STEP) * 100) / 100
  }
  function fit(el) {
    delete el.dataset.page
    if (!el.clientHeight) return 0
    let best = ['', 0]
    for (const page of PAGES) {
      if (page) el.dataset.page = page
      const k = scaleOf(el, best[1])
      if (k) best = [page, k]
      if (best[1] === 1) break
    }
    if (best[0]) el.dataset.page = best[0]; else delete el.dataset.page
    const k = best[1] || MIN
    if (k < 1) el.style.setProperty('zoom', String(k)); else el.style.removeProperty('zoom')
    el.dataset.one = best[1] ? String(best[1]) : 'trop'
    if (best[1] && el.scrollTop) el.scrollTop = 0
    return best[1]
  }

  function watch(root) {
    const win = root.ownerDocument.defaultView
    const all = WINDOWS.join(',')
    const seen = new Set()
    const list = () => [...root.querySelectorAll(all)].filter((el) => !el.parentElement.closest(all))
    const size = typeof win.ResizeObserver === 'function' ? new win.ResizeObserver((rows) => { for (const r of rows) if (r.target.isConnected) again(r.target) }) : null
    // L'ajustement change la taille de la fenêtre, ce qui rappelle ici : seule une taille ou un contenu neufs le relancent.
    const mark = (el) => [el.clientWidth, el.clientHeight, el.scrollHeight, el.dataset.page || '', el.style.getPropertyValue('zoom')].join()
    const last = new WeakMap()
    function again(el) {
      if (last.get(el) === mark(el)) return
      fit(el)
      last.set(el, mark(el))
    }
    function fitAll(force, some) {
      const now = list()
      for (const el of seen) if (!el.isConnected) { seen.delete(el); if (size) size.unobserve(el) }
      for (const el of now) {
        if (!seen.has(el)) { seen.add(el); if (size) size.observe(el) }
        if (some && !some.has(el)) continue
        if (force) last.delete(el)
        again(el)
      }
    }
    // Avant la peinture de l'image : une fenêtre ne se voit jamais trop grande, même un instant.
    const eyes = new win.MutationObserver((rows) => {
      const now = list()
      if (!now.length && !seen.size) return
      const some = new Set(now.filter((el) => !seen.has(el) || rows.some((r) => el.contains(r.target))))
      if (some.size || now.length !== seen.size) fitAll(true, some)
    })
    eyes.observe(root, { childList: true, characterData: true, subtree: true })
    // Une image a déjà sa place : elle ne relance rien, sauf si elle fait déborder.
    const loaded = (e) => { const el = e.target && e.target.closest && e.target.closest(all); if (el && over(el)) fitAll(true) }
    const resized = () => fitAll(true)
    root.addEventListener('load', loaded, true)
    win.addEventListener('resize', resized)
    if (root.ownerDocument.fonts && root.ownerDocument.fonts.ready) root.ownerDocument.fonts.ready.then(resized, () => {})
    fitAll()
    return { fit: resized, stop() { eyes.disconnect(); if (size) size.disconnect(); root.removeEventListener('load', loaded, true); win.removeEventListener('resize', resized) } }
  }

  globalThis.ArcadianOnePage = { WINDOWS, MIN, fit, watch }
})()
