/* Arcadian : lecteur de QR code sans dépendance (ISO/IEC 18004), le pendant de sdk/host/qr.js (D-536, PROTOCOL §117).
   Safari sur iPhone n'a pas BarcodeDetector ; ce fichier n'est chargé qu'au toucher de « Scanner le QR code »
   (sdk/controller/scanner.js), pour ne rien peser à l'ouverture de la manette.

   globalThis.ArcadianQRLecture
     decode(rgba, w, h, tour)  -> { text, version } ou null ; rgba : ImageData.data. `tour` : un seul réglage de
                                  binarisation par image (0, 1, 2…), pour rester léger à chaque image ; absent : tous.
     decodeMatrix(rows)        -> { text, version } ou null, d'une matrice déjà lue (rows[y][x] = 1 sombre).

   Versions 1 à 10, quatre niveaux de correction, modes numérique, alphanumérique et octet. */
(() => {
  'use strict'
  const MAX_VERSION = 10

  // Par niveau puis version : [codewords de correction par bloc, blocs du groupe 1, données par bloc, blocs du groupe 2].
  // NOTE 2026-12-26 : le nôtre est toujours au niveau M, mais il faut savoir lire celui des autres pour dire « pas un groupe ».
  const BLOCKS = {
    L: [null, [7, 1, 19, 0], [10, 1, 34, 0], [15, 1, 55, 0], [20, 1, 80, 0], [26, 1, 108, 0], [18, 2, 68, 0], [20, 2, 78, 0], [24, 2, 97, 0], [30, 2, 116, 0], [18, 2, 68, 2]],
    M: [null, [10, 1, 16, 0], [16, 1, 28, 0], [26, 1, 44, 0], [18, 2, 32, 0], [24, 2, 43, 0], [16, 4, 27, 0], [18, 4, 31, 0], [22, 2, 38, 2], [22, 3, 36, 2], [26, 4, 43, 1]],
    Q: [null, [13, 1, 13, 0], [22, 1, 22, 0], [18, 2, 17, 0], [26, 2, 24, 0], [18, 2, 15, 2], [24, 4, 19, 0], [18, 2, 14, 4], [22, 4, 18, 2], [20, 4, 16, 4], [24, 6, 19, 2]],
    H: [null, [17, 1, 9, 0], [28, 1, 16, 0], [22, 2, 13, 0], [16, 4, 9, 0], [22, 2, 11, 2], [28, 4, 15, 0], [26, 4, 13, 1], [26, 4, 14, 2], [24, 4, 12, 4], [28, 6, 15, 2]],
  }
  const LEVELS = ['M', 'L', 'H', 'Q']
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]]
  const ALNUM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:'
  const MASKS = [
    (x, y) => (x + y) % 2 === 0,
    (x, y) => y % 2 === 0,
    (x) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
  ]

  /* ---------- Corps de Galois GF(256) et Reed-Solomon ---------- */

  const EXP = new Uint8Array(510)
  const LOG = new Uint8Array(256)
  for (let i = 0, v = 1; i < 255; i++) {
    EXP[i] = v
    EXP[i + 255] = v
    LOG[v] = i
    v <<= 1
    if (v & 0x100) v ^= 0x11d
  }
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0)
  const inv = (a) => EXP[255 - LOG[a]]

  // Corrige le bloc sur place ; false quand il porte plus d'erreurs que sa correction n'en répare.
  function repair(block, ecLength) {
    const syndromes = () => {
      const out = []
      for (let i = 0; i < ecLength; i++) {
        let s = 0
        for (const byte of block) s = mul(s, EXP[i]) ^ byte
        out.push(s)
      }
      return out
    }
    const synd = syndromes()
    if (synd.every((s) => s === 0)) return true
    // Berlekamp-Massey : polynôme localisateur, coefficient constant en tête.
    let sigma = [1], prev = [1], L = 0, shift = 1, last = 1
    for (let n = 0; n < ecLength; n++) {
      let delta = synd[n]
      for (let i = 1; i <= L; i++) delta ^= mul(sigma[i] || 0, synd[n - i])
      if (!delta) { shift++; continue }
      const factor = mul(delta, inv(last))
      const next = sigma.slice()
      for (let i = 0; i < prev.length; i++) next[i + shift] = (next[i + shift] || 0) ^ mul(factor, prev[i])
      for (let i = 0; i < next.length; i++) next[i] = next[i] || 0
      if (2 * L <= n) { prev = sigma; L = n + 1 - L; last = delta; shift = 1 } else shift++
      sigma = next
    }
    if (L * 2 > ecLength) return false
    // Polynôme évaluateur, puis chaque racine (Chien) et sa valeur (Forney).
    const omega = []
    for (let i = 0; i < ecLength; i++) {
      let v = 0
      for (let j = 0; j <= i && j < sigma.length; j++) v ^= mul(sigma[j], synd[i - j])
      omega.push(v)
    }
    let found = 0
    for (let at = 0; at < block.length; at++) {
      const power = block.length - 1 - at
      const x = EXP[(255 - power) % 255]
      let value = 0
      for (let i = sigma.length - 1; i >= 0; i--) value = mul(value, x) ^ sigma[i]
      if (value) continue
      let top = 0, under = 0
      for (let i = omega.length - 1; i >= 0; i--) top = mul(top, x) ^ omega[i]
      for (let i = 1; i < sigma.length; i += 2) under ^= mul(sigma[i], EXP[(LOG[x] * (i - 1)) % 255])
      if (!under) return false
      block[at] ^= mul(EXP[power % 255], mul(top, inv(under)))
      found++
    }
    return found === L && syndromes().every((s) => s === 0)
  }

  /* ---------- De la matrice au texte ---------- */

  const formatBits = (data) => {
    let rem = data
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    return ((data << 10) | rem) ^ 0x5412
  }
  const FORMATS = Array.from({ length: 32 }, (_, i) => formatBits(i))
  const ones = (v) => { let n = 0; for (; v; v &= v - 1) n++; return n }

  // Les deux copies du format, chacune comparée aux 32 mots possibles : trois bits faux au plus se réparent.
  function readFormat(rows) {
    const size = rows.length
    let a = 0, b = 0
    const at = (x, y) => (rows[y][x] ? 1 : 0)
    for (let i = 0; i <= 5; i++) a |= at(8, i) << i
    a |= at(8, 7) << 6 | at(8, 8) << 7 | at(7, 8) << 8
    for (let i = 9; i < 15; i++) a |= at(14 - i, 8) << i
    for (let i = 0; i < 8; i++) b |= at(size - 1 - i, 8) << i
    for (let i = 8; i < 15; i++) b |= at(8, size - 15 + i) << i
    let best = null
    for (let i = 0; i < 32; i++) for (const bits of [a, b]) {
      const off = ones(FORMATS[i] ^ bits)
      if (off <= 3 && (!best || off < best.off)) best = { off, level: LEVELS[i >>> 3], mask: i & 7 }
    }
    return best
  }

  // Modules de fonction d'une version : ni données ni masque.
  const reservedOf = []
  function reserved(version) {
    if (reservedOf[version]) return reservedOf[version]
    const size = 17 + 4 * version
    const map = Array.from({ length: size }, () => new Uint8Array(size))
    const box = (x0, y0, x1, y1) => {
      for (let y = Math.max(0, y0); y <= Math.min(size - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(size - 1, x1); x++) map[y][x] = 1
    }
    box(0, 0, 8, 8); box(size - 8, 0, size - 1, 8); box(0, size - 8, 8, size - 1)
    box(6, 0, 6, size - 1); box(0, 6, size - 1, 6)
    const centers = ALIGN[version], last = centers[centers.length - 1]
    for (const cy of centers) for (const cx of centers) {
      if ((cx === 6 && cy === 6) || (cx === 6 && cy === last) || (cx === last && cy === 6)) continue
      box(cx - 2, cy - 2, cx + 2, cy + 2)
    }
    if (version >= 7) { box(size - 11, 0, size - 9, 5); box(0, size - 11, 5, size - 9) }
    return (reservedOf[version] = map)
  }

  function readCodewords(rows, version, mask) {
    const size = rows.length, skip = reserved(version), flip = MASKS[mask]
    const out = []
    let byte = 0, n = 0
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5
      const upward = ((right + 1) & 2) === 0
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, y = upward ? size - 1 - vert : vert
        if (skip[y][x]) continue
        byte = (byte << 1) | ((rows[y][x] ? 1 : 0) ^ (flip(x, y) ? 1 : 0))
        if (++n === 8) { out.push(byte); byte = 0; n = 0 }
      }
    }
    return out
  }

  function readData(codewords, version, level) {
    const [ec, n1, k1, n2] = BLOCKS[level][version]
    const total = n1 + n2
    if (codewords.length < n1 * (k1 + ec) + n2 * (k1 + 1 + ec)) return null
    const blocks = Array.from({ length: total }, () => [])
    let at = 0
    for (let i = 0; i <= k1; i++) for (let b = 0; b < total; b++) if (i < k1 || b >= n1) blocks[b].push(codewords[at++])
    for (let i = 0; i < ec; i++) for (let b = 0; b < total; b++) blocks[b].push(codewords[at++])
    const data = []
    for (const block of blocks) {
      if (!repair(block, ec)) return null
      for (let i = 0; i < block.length - ec; i++) data.push(block[i])
    }
    return data
  }

  function readText(data, version) {
    let at = 0
    const left = () => data.length * 8 - at
    const take = (n) => { let v = 0; for (let i = 0; i < n; i++, at++) v = (v << 1) | ((data[at >>> 3] >>> (7 - (at & 7))) & 1); return v }
    const wide = version >= 10
    const bytes = []
    const put = (s) => { for (const ch of s) bytes.push(ch.charCodeAt(0)) }
    while (left() >= 4) {
      const mode = take(4)
      if (mode === 0) break
      if (mode === 7) { // ECI : la page de code annoncée ; nos adresses et presque tous les QR code sont en UTF-8.
        if (left() < 8) return null
        const first = take(8)
        if (first >= 192) take(16)
        else if (first >= 128) take(8)
      } else if (mode === 4) {
        const n = take(wide ? 16 : 8)
        if (left() < n * 8) return null
        for (let i = 0; i < n; i++) bytes.push(take(8))
      } else if (mode === 2) {
        const n = take(wide ? 11 : 9)
        if (left() < Math.floor(n / 2) * 11 + (n % 2) * 6) return null
        for (let i = 0; i + 1 < n; i += 2) { const v = take(11); if (v >= 2025) return null; put(ALNUM[Math.floor(v / 45)] + ALNUM[v % 45]) }
        if (n % 2) { const v = take(6); if (v >= 45) return null; put(ALNUM[v]) }
      } else if (mode === 1) {
        const n = take(wide ? 12 : 10)
        if (left() < Math.floor(n / 3) * 10) return null
        for (let i = 0; i + 2 < n; i += 3) put(String(take(10)).padStart(3, '0'))
        if (n % 3) put(String(take(n % 3 === 2 ? 7 : 4)).padStart(n % 3, '0'))
      } else return null
    }
    try { return new TextDecoder('utf-8').decode(new Uint8Array(bytes)) } catch (err) { return null }
  }

  function decodeMatrix(rows) {
    const version = (rows.length - 17) / 4
    if (!Number.isInteger(version) || version < 1 || version > MAX_VERSION) return null
    const format = readFormat(rows)
    if (!format) return null
    const data = readData(readCodewords(rows, version, format.mask), version, format.level)
    const text = data && readText(data, version)
    return typeof text === 'string' ? { text, version } : null
  }

  /* ---------- De l'image aux modules ---------- */

  // Deux fenêtres : la petite suit un reflet ou une ombre ; la grande voit encore le blanc autour d'un très grand repère.
  const TRIES = [{ blur: 1, part: 8 }, { blur: 0, part: 10 }, { blur: 1, part: 3 }]

  function toGray(rgba, w, h) {
    const gray = new Uint8Array(w * h)
    for (let i = 0, j = 0; i < gray.length; i++, j += 4) gray[i] = (rgba[j] * 77 + rgba[j + 1] * 151 + rgba[j + 2] * 28) >>> 8
    return gray
  }

  // Flou 3 × 3 : le grain d'une caméra dans le noir coupait les repères en morceaux.
  function soften(gray, w, h) {
    const out = gray.slice()
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) {
      out[i] = (gray[i - w - 1] + gray[i - w + 1] + gray[i + w - 1] + gray[i + w + 1]
        + 2 * (gray[i - 1] + gray[i + 1] + gray[i - w] + gray[i + w]) + 4 * gray[i]) >>> 4
    }
    return out
  }

  // Seuil propre à chaque point : la moyenne de son voisinage, par image intégrale. 1 = sombre.
  function binarize(gray, w, h, part) {
    const sum = new Uint32Array((w + 1) * (h + 1))
    for (let y = 0, i = 0; y < h; y++) {
      let row = 0
      for (let x = 0; x < w; x++, i++) {
        row += gray[i]
        sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + row
      }
    }
    const r = Math.max(6, Math.round(Math.min(w, h) / part / 2))
    const bin = new Uint8Array(w * h)
    for (let y = 0, i = 0; y < h; y++) {
      const y0 = Math.max(0, y - r) * (w + 1), y1 = Math.min(h, y + r + 1) * (w + 1)
      const rows = (y1 - y0) / (w + 1)
      for (let x = 0; x < w; x++, i++) {
        const x0 = x > r ? x - r : 0, x1 = x + r + 1 < w ? x + r + 1 : w
        const mean = (sum[y1 + x1] - sum[y1 + x0] - sum[y0 + x1] + sum[y0 + x0]) / (rows * (x1 - x0))
        bin[i] = gray[i] < mean - 3 ? 1 : 0
      }
    }
    return bin
  }

  /* ---------- Repères d'angle ---------- */

  // Suite sombre, claire, sombre, claire, sombre aux proportions 1:1:3:1:1, à un demi-module près.
  function isFinder(c) {
    const total = c[0] + c[1] + c[2] + c[3] + c[4]
    if (total < 7 || !c[1] || !c[3]) return false
    const m = total / 7, slack = m * 0.6
    return Math.abs(c[0] - m) < slack && Math.abs(c[1] - m) < slack && Math.abs(c[2] - 3 * m) < 3 * slack
      && Math.abs(c[3] - m) < slack && Math.abs(c[4] - m) < slack
  }

  // Relit la suite depuis un point du centre, dans une direction ; rend le décalage du milieu et la longueur, ou null.
  function crossCheck(img, cx, cy, dx, dy, max) {
    const { bin, w, h } = img
    const c = [0, 0, 0, 0, 0]
    const walk = (dir) => {
      let x = cx, y = cy, k = 2
      if (dir > 0) { x += dx; y += dy }
      while (x >= 0 && y >= 0 && x < w && y < h) {
        const dark = bin[y * w + x] === 1
        if (dark !== (k % 2 === 0)) {
          k += dir
          if (k < 0 || k > 4) break
        }
        if (++c[k] > max) return false
        x += dir * dx; y += dir * dy
      }
      return true
    }
    if (bin[cy * w + cx] !== 1 || !walk(-1)) return null
    const before = c[2]
    if (!walk(1) || !isFinder(c)) return null
    return { off: (c[2] - before) - c[2] / 2 + 0.5, total: c[0] + c[1] + c[2] + c[3] + c[4] }
  }

  function finders(img) {
    const { bin, w, h } = img
    const found = []
    const consider = (x, y, total) => {
      const max = total * 2
      const v = crossCheck(img, x, y, 0, 1, max)
      if (!v || v.total > total * 2.6 || total > v.total * 2.6) return
      const cy = Math.round(y + v.off)
      if (cy < 0 || cy >= h) return
      const u = crossCheck(img, x, cy, 1, 0, max)
      if (!u) return
      const cx = Math.round(x + u.off)
      if (cx < 0 || cx >= w || (!crossCheck(img, cx, cy, 1, 1, max) && !crossCheck(img, cx, cy, 1, -1, max))) return
      const px = x + u.off, py = y + v.off, module = (u.total + v.total) / 14
      for (const f of found) {
        if (Math.abs(f.x - px) > f.module * 2 || Math.abs(f.y - py) > f.module * 2) continue
        const n = f.n + 1
        f.x += (px - f.x) / n; f.y += (py - f.y) / n; f.module += (module - f.module) / n; f.n = n
        return
      }
      found.push({ x: px, y: py, module, n: 1 })
    }
    for (let y = 1; y < h; y += 2) {
      const c = [0, 0, 0, 0, 0]
      let k = 0
      for (let x = 0, i = y * w; x <= w; x++, i++) {
        const dark = x < w && bin[i] === 1
        if (x < w && dark === (k % 2 === 0)) { c[k]++; continue }
        if (k < 4 && x < w) { if (k || c[0]) c[++k]++; continue }
        if (k === 4) {
          if (isFinder(c)) consider(Math.floor(x - c[4] - c[3] - c[2] / 2), y, c[0] + c[1] + c[2] + c[3] + c[4])
          c[0] = c[2]; c[1] = c[3]; c[2] = c[4]; c[3] = 1; c[4] = 0
          k = 3
        }
      }
    }
    return found
  }

  // Trois repères de même taille en coin d'équerre ; la perspective en fausse un peu l'angle, d'où un score et non un refus.
  function triples(found) {
    const best = found.sort((a, b) => b.n - a.n).slice(0, 12)
    const out = []
    for (let i = 0; i < best.length; i++) for (let j = i + 1; j < best.length; j++) for (let k = j + 1; k < best.length; k++) {
      const p = [best[i], best[j], best[k]]
      const mods = p.map((f) => f.module)
      const spread = Math.max(...mods) / Math.min(...mods)
      if (spread > 2) continue
      const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
      const sides = [[d(p[1], p[2]), 0, 1, 2], [d(p[0], p[2]), 1, 0, 2], [d(p[0], p[1]), 2, 0, 1]].sort((a, b) => b[0] - a[0])
      const [long, corner, a, b] = sides[0]
      const [m, n] = [sides[1][0], sides[2][0]]
      if (n < 10 * Math.min(...mods) || m / n > 2) continue
      const score = Math.abs(long * long / (m * m + n * n) - 1) * 2 + (m / n - 1) + (spread - 1) - Math.min(...p.map((f) => f.n), 6) * 0.02
      if (Math.abs(long * long / (m * m + n * n) - 1) > 0.6) continue
      const tl = p[corner]
      let tr = p[a], bl = p[b]
      if ((tr.x - tl.x) * (bl.y - tl.y) - (tr.y - tl.y) * (bl.x - tl.x) < 0) [tr, bl] = [bl, tr]
      out.push({ score, tl, tr, bl })
    }
    return out.sort((a, b) => a.score - b.score).slice(0, 5)
  }

  // Taille d'un module dans l'axe de deux repères : du centre au bord extérieur, il y en a trois et demi.
  function moduleAlong(img, a, b) {
    const { bin, w, h } = img
    const len = Math.hypot(b.x - a.x, b.y - a.y)
    const ux = (b.x - a.x) / len, uy = (b.y - a.y) / len
    const half = (dir) => {
      let k = 0
      for (let t = 0; t < a.module * 9; t += 0.5) {
        const x = Math.round(a.x + dir * ux * t), y = Math.round(a.y + dir * uy * t)
        if (x < 0 || y < 0 || x >= w || y >= h) return 0
        if ((bin[y * w + x] === 1) !== (k % 2 === 0) && ++k === 3) return t
      }
      return 0
    }
    const [one, two] = [half(1), half(-1)]
    return one && two ? (one + two) / 7 : (one || two) / 3.5
  }

  /* ---------- Perspective ---------- */

  // Projection qui envoie les quatre points « modules » (carré droit) sur les quatre points de l'image.
  function projection(from, to) {
    const m = []
    for (let i = 0; i < 4; i++) {
      const [u, v] = from[i], [x, y] = to[i]
      m.push([u, v, 1, 0, 0, 0, -u * x, -v * x, x], [0, 0, 0, u, v, 1, -u * y, -v * y, y])
    }
    for (let c = 0; c < 8; c++) {
      let p = c
      for (let r = c + 1; r < 8; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r
      if (Math.abs(m[p][c]) < 1e-9) return null;
      [m[c], m[p]] = [m[p], m[c]]
      for (let r = 0; r < 8; r++) {
        if (r === c) continue
        const f = m[r][c] / m[c][c]
        if (f) for (let k = c; k < 9; k++) m[r][k] -= f * m[c][k]
      }
    }
    const q = m.map((row, i) => row[8] / row[i])
    return (u, v) => { const z = q[6] * u + q[7] * v + 1; return [(q[0] * u + q[1] * v + q[2]) / z, (q[3] * u + q[4] * v + q[5]) / z] }
  }

  // Motif d'alignement du coin bas droit, cherché autour de sa place présumée ; les meilleurs d'abord, assez distants.
  function alignments(img, at, ux, uy, vx, vy) {
    const { bin, w, h } = img
    const step = Math.max(1, Math.hypot(ux, uy) / 4), reach = Math.ceil(6 * Math.hypot(ux, uy) / step)
    const hits = []
    for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) {
      const cx = at[0] + i * step, cy = at[1] + j * step
      let score = 0, n = 0
      for (let b = -2; b <= 2 && score > n - 5; b++) for (let a = -2; a <= 2; a++) {
        const x = Math.round(cx + a * ux + b * vx), y = Math.round(cy + a * uy + b * vy)
        n++
        if (x < 0 || y < 0 || x >= w || y >= h) continue
        if ((bin[y * w + x] === 1) === (Math.max(Math.abs(a), Math.abs(b)) !== 1)) score++
      }
      if (n === 25 && score >= 21) hits.push({ x: cx, y: cy, score })
    }
    // Un plateau de places aussi bonnes : son milieu est le centre du motif.
    const out = []
    for (const top of hits.sort((a, b) => b.score - a.score)) {
      const g = out.find((o) => Math.hypot(o.x0 - top.x, o.y0 - top.y) < 1.5 * step * 4)
      if (!g) { if (out.length < 4) out.push({ x0: top.x, y0: top.y, best: top.score, x: top.x, y: top.y, n: 1 }); continue }
      if (top.score === g.best) { g.n++; g.x += (top.x - g.x) / g.n; g.y += (top.y - g.y) / g.n }
    }
    return out.map((o) => [o.x, o.y])
  }

  function sample(img, size, project) {
    const { bin, w, h } = img
    const rows = []
    for (let y = 0; y < size; y++) {
      const row = new Uint8Array(size)
      for (let x = 0; x < size; x++) {
        let dark = 0
        for (const [a, b, k] of [[0.5, 0.5, 2], [0.3, 0.5, 1], [0.7, 0.5, 1], [0.5, 0.3, 1], [0.5, 0.7, 1]]) {
          const p = project(x + a, y + b)
          const px = Math.floor(p[0]), py = Math.floor(p[1])
          if (px >= 0 && py >= 0 && px < w && py < h && bin[py * w + px]) dark += k
        }
        row[x] = dark >= 3 ? 1 : 0
      }
      rows.push(row)
    }
    return rows
  }

  // Part des modules de synchronisation bien lus : écarte une taille fausse avant tout décodage.
  function timing(rows) {
    const size = rows.length
    let good = 0
    for (let i = 8; i < size - 8; i++) good += (rows[6][i] === (i + 1) % 2) + (rows[i][6] === (i + 1) % 2)
    return good / (2 * (size - 16))
  }

  function beat(img, size, project) {
    const { bin, w, h } = img
    let good = 0
    for (let i = 8; i < size - 8; i++) for (const [u, v] of [[i + 0.5, 6.5], [6.5, i + 0.5]]) {
      const p = project(u, v), x = Math.floor(p[0]), y = Math.floor(p[1])
      if (x >= 0 && y >= 0 && x < w && y < h && bin[y * w + x] === (i + 1) % 2) good++
    }
    return good / (2 * (size - 16))
  }

  function readTriple(img, t) {
    const { tl, tr, bl } = t
    const across = [moduleAlong(img, tl, tr), moduleAlong(img, tr, tl)], down = [moduleAlong(img, tl, bl), moduleAlong(img, bl, tl)]
    const mu = (across[0] + across[1]) / 2, mv = (down[0] + down[1]) / 2
    if (!across[0] || !across[1] || !down[0] || !down[1]) return null
    // Un repère plus loin paraît plus petit, au carré de son recul : de quoi deviner le quatrième coin, vu de biais.
    const zr = Math.sqrt(across[0] / across[1]), zb = Math.sqrt(down[0] / down[1]), z = zr + zb - 1
    const lean = z > 0.3 ? [(zr * tr.x + zb * bl.x - tl.x) / z, (zr * tr.y + zb * bl.y - tl.y) / z] : null
    const guess = (Math.hypot(tr.x - tl.x, tr.y - tl.y) / mu + Math.hypot(bl.x - tl.x, bl.y - tl.y) / mv) / 2 + 7
    const near = []
    for (let v = 1; v <= MAX_VERSION; v++) near.push(v)
    near.sort((a, b) => Math.abs(17 + 4 * a - guess) - Math.abs(17 + 4 * b - guess))
    for (const version of near.slice(0, 3)) {
      const size = 17 + 4 * version, span = size - 7
      const corners = [[3.5, 3.5], [size - 3.5, 3.5], [3.5, size - 3.5]]
      const points = [[tl.x, tl.y], [tr.x, tr.y], [bl.x, bl.y]]
      const flat = [tr.x + bl.x - tl.x, tr.y + bl.y - tl.y], end = [size - 3.5, size - 3.5]
      const guesses = lean ? [lean, flat] : [flat]
      const fourth = []
      for (const p of version > 1 ? guesses : []) {
        const project = projection(corners.concat([end]), points.concat([p]))
        // Les deux lignes de synchronisation ne dépendent guère du quatrième coin : un faux trio s'arrête ici, avant la
        //   recherche du motif d'alignement, qui coûte presque tout le temps d'une image sans QR code.
        if (!project || beat(img, size, project) < 0.65) continue
        const k = size - 6.5, at = project(k, k), u = project(k + 1, k), v = project(k, k + 1)
        for (const hit of alignments(img, at, u[0] - at[0], u[1] - at[1], v[0] - at[0], v[1] - at[1])) fourth.push([[k, k], hit])
      }
      // Sans motif d'alignement (version 1, ou motif caché) : le quatrième coin deviné.
      for (const p of guesses) fourth.push([end, p])
      for (const [from, to] of fourth) {
        const project = projection(corners.concat([from]), points.concat([to]))
        if (!project) continue
        const rows = sample(img, size, project)
        if (timing(rows) < 0.7) continue
        const got = decodeMatrix(rows)
        if (got) return got
      }
    }
    return null
  }

  function decode(rgba, w, h, tour) {
    if (!rgba || !(w > 20) || !(h > 20) || rgba.length < w * h * 4) return null
    const gray = toGray(rgba, w, h)
    const tries = Number.isInteger(tour) ? [TRIES[tour % TRIES.length]] : TRIES
    for (const { blur, part } of tries) {
      const img = { w, h, bin: binarize(blur ? soften(gray, w, h) : gray, w, h, part) }
      for (const t of triples(finders(img))) {
        const got = readTriple(img, t)
        if (got) return got
      }
    }
    return null
  }

  globalThis.ArcadianQRLecture = Object.freeze({ decode, decodeMatrix })
})()
