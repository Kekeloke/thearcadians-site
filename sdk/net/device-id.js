/* Rôle : l'ancien compte de ce téléphone (2.14.5, D-510, PROTOCOL §104.5). Jusqu'à la 2.14.4, un téléphone sans compte gardait
     son or sous un identifiant tiré au hasard ; il se propose une dernière fois à un compte neuf, et l'identifiant s'efface.
   Contrat : globalThis.ArcadianDeviceId = { ask(call), kept(), give(), drop() }.
     ask(call) : promesse de { token, gold, grade }, null s'il n'y a rien. call(méthode, chemin, corps) rend { status, data }.
     kept() : la même chose, déjà demandée ; drop() : répondu, plus jamais proposé, identifiant effacé.
     give() : promesse de ce qui part avec une connexion (champ `old`) : le jeton rendu, sinon, le serveur n'ayant pas encore
       répondu, l'identifiant lui-même (2.14.6, PROTOCOL §109.3) ; '' s'il n'y a rien.
   Invariants : l'identifiant ouvre ce compte, jamais dans une adresse ni un journal ; effacé de ses trois endroits (stockage
     local, cookie, IndexedDB) dès que le serveur a répondu ; sans réponse, la visite suivante redemande. Rien de neuf n'est
     tiré : « garder l'identifiant en plusieurs endroits » (D-436) est DEPRECATED 2026-12.
   À retirer après le 31 janvier 2027, avec POST /players/old.
   Lu par : sdk/controller/controller.js, sdk/controller/sign-in.js, web/js/login.js. Testé par :
     scripts/test-compte-telephone-manette.js. */
(() => {
  const ID = /^[0-9a-f]{32}$/
  const COOKIE = 'arcadian_tel'
  const COOKIE_PATH = '/c.html'
  const DB = 'arcadian-telephone'
  const STORE = 'cle'
  const WAIT_MS = 3000
  const AGAIN_MS = 500

  function cookie() {
    try {
      const m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([0-9a-f]{32})(?:;|$)').exec(document.cookie)
      return m ? m[1] : ''
    } catch (err) { return '' }
  }
  function dropCookie() {
    try { document.cookie = COOKIE + '=; Path=' + COOKIE_PATH + '; Max-Age=0; SameSite=Strict' + (location.protocol === 'https:' ? '; Secure' : '') } catch (err) { /* cookies refusés : rien à effacer */ }
  }

  // Rend la valeur lue, undefined si la base est refusée (navigation privée), null si elle ne répond pas à temps.
  function withStore(mode, act) {
    return new Promise((resolve) => {
      let open
      const timer = setTimeout(() => resolve(null), WAIT_MS)
      const end = (v) => { clearTimeout(timer); resolve(v) }
      try { open = globalThis.indexedDB.open(DB, 1) } catch (err) { return end(undefined) }
      open.onupgradeneeded = () => open.result.createObjectStore(STORE)
      open.onerror = () => end(undefined)
      open.onsuccess = () => {
        const db = open.result
        try {
          const tx = db.transaction(STORE, mode)
          const req = act(tx.objectStore(STORE))
          tx.oncomplete = () => { db.close(); end(req.result) }
          tx.onerror = tx.onabort = () => { db.close(); end(undefined) }
        } catch (err) { db.close(); end(undefined) }
      }
    })
  }

  // L'une après l'autre : un effacement suivi d'une écriture ne doit jamais finir dans l'autre sens.
  let line = Promise.resolve()
  const next = (fn) => { line = line.then(fn, fn); return line }

  async function find() {
    const kept = cookie()
    if (kept) return kept
    if (!globalThis.indexedDB) return ''
    const look = () => next(() => withStore('readonly', (s) => s.get('id')))
    let v = await look()
    // Une seule erreur de la base ne vaut pas « rien » : une base refusée (navigation privée) rend deux fois l'erreur.
    if (v === undefined) {
      await new Promise((resolve) => setTimeout(resolve, AGAIN_MS))
      v = await look()
    }
    if (v === null) return null
    return ID.test(String(v)) ? v : ''
  }

  const DEVICE_KEY = 'arcadian.device'
  const KEPT_KEY = 'arcadian.ancien'
  const END = Date.parse('2027-02-01T00:00:00+01:00')
  let memo = null
  function state() {
    try { return JSON.parse(localStorage.getItem(KEPT_KEY) || 'null') || memo } catch (err) { return memo }
  }
  // « fait » : sans cette marque, chaque visite rouvrirait la base où l'identifiant était recopié.
  function write(v) {
    memo = v || { fait: true }
    try { localStorage.setItem(KEPT_KEY, JSON.stringify(memo)) } catch (err) { /* stockage refusé : le temps de la page */ }
  }
  function kept() {
    const v = state()
    return v && typeof v.token === 'string' && Date.now() < END ? v : null
  }
  // L'identifiant encore gardé ici, ou l'ancien jeton ; '' s'il n'y en a pas, null si la base ne répond pas.
  async function raw() {
    try {
      const d = JSON.parse(localStorage.getItem(DEVICE_KEY) || 'null')
      const v = d && (ID.test(String(d.id)) ? d.id : typeof d.token === 'string' ? d.token : '')
      if (v) return v
    } catch (err) { /* valeur illisible : les copies, s'il en reste */ }
    return find()
  }
  function clear() {
    try { localStorage.removeItem(DEVICE_KEY) } catch (err) { /* rien à retirer */ }
    dropCookie()
    if (globalThis.indexedDB) next(() => { try { globalThis.indexedDB.deleteDatabase(DB) } catch (err) { /* base refusée : rien n'y était */ } })
  }
  async function give() {
    if (state()) return (kept() || {}).token || ''
    return Date.now() < END ? (await raw()) || '' : ''
  }
  async function look(call) {
    if (state()) return kept()
    const device = await raw()
    if (device === null) return null
    let got = null
    if (device && Date.now() < END) {
      const { status, data } = await call('POST', '/players/old', { device })
      if (!status || status >= 500 || status === 429) return null
      if (status === 200 && data && data.old && typeof data.token === 'string') {
        got = { token: data.token, gold: Number(data.old.gold) || 0, grade: Number(data.old.grade) || 1 }
      }
    }
    // Donné à un compte pendant l'attente : cette réponse proposerait ce qui vient de partir.
    if (state()) return kept()
    clear()
    write(got)
    return got
  }
  let asking = null
  function ask(call) {
    if (!asking) asking = look(call).finally(() => { asking = null })
    return asking
  }

  globalThis.ArcadianDeviceId = { ask, kept, give, drop: () => { clear(); write(null) } }
})()
