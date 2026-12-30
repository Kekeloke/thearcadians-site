/*
   Rôle : les dessins de l'or partagés par la boutique du site (compte-boutique.js) et « Mon compte » au téléphone
     (sdk/controller/mon-compte.js) : un pack a la même image partout.
   Contrat : window.ArcadianGoldArt = { pack(id) → SVG du pack ('poignee', 'bourse', 'coffret', 'coffre', 'tresor' ; tout
     autre identifiant rend la poignée), face(cx, cy, r) → la pièce, à poser dans un SVG, coinSvg() et xpSvg() → les dessins
     de l'or et de l'XP, orXp → une phrase à jeton (« 30 {or} », « +12 {xp} ») en texte et dessins }. Les gemmes prennent leurs
     couleurs des classes shop-gem--c et shop-gem--r de la page.
   Testé par : scripts/test-mon-compte.js, scripts/test-stripe-page.js, scripts/test-or-xp-images.js.
*/
(() => {
  /*
   * Illustrations des packs : un dessin par pack, de la poignée de pièces au trésor, pour que la taille se lise avant le
   * chiffre (demande du 2026-12-19 : des visuels parlants). NOTE 2026-12 (S102) : vectoriel plat, jamais de pixel art ;
   * l'or garde les couleurs fixes de la pièce (coinSvg, plus bas), les gemmes prennent le rose et le
   * cyan de la salle par leurs classes (compte-or.css). Textes constants : posés par innerHTML sans risque.
   */
  const G = { dark: '#9a5c0c', mid: '#c4840c', body: '#f7c22c', inner: '#e9a616', light: '#fff3b0', shine: '#fffbe0' }
  const WOOD = { dark: '#4a2614', mid: '#6b3a1f', light: '#8c4f2a' }
  const CLOTH = { dark: '#3f2c7a', mid: '#5b3fa8', light: '#7a5cd0' }
  const r1 = (n) => Math.round(n * 10) / 10

  /*
   * NOTE 2026-12-27 (2.14.8, D-556, PROTOCOL §129) : copie mot pour mot de coinSvg, d'xpSvg (son résultat) et d'orXp de
   * sdk/kernel/kernel.js, que le site ne charge pas (plus de 700 Ko pour deux dessins) ; scripts/test-or-xp-images.js compare.
   * Le site avait une autre pièce que l'écran et la manette : DEPRECATED 2026-12, « une seule pièce, la même partout ».
   */
  function coinSvg() {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
      '<ellipse cx="50" cy="55" rx="44" ry="42" fill="#9a5c0c"/>' +
      '<circle cx="50" cy="50" r="44" fill="#e9a616"/>' +
      '<circle cx="50" cy="50" r="40" fill="#f7c22c" stroke="#c4840c" stroke-width="3"/>' +
      '<circle cx="50" cy="50" r="29" fill="#ffd54a" stroke="#d6960f" stroke-width="3"/>' +
      '<path d="M50 31L55.6 43.3L69 44.8L59 53.9L61.8 67.1L50 60.4L38.2 67.1L41 53.9L31 44.8L44.4 43.3Z" fill="#e3a012"/>' +
      '<path d="M50 35L54.2 44.9L64.6 46.1L56.8 53.2L59 63.5L50 58.3" fill="none" stroke="#fff3b0" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M22 38A30 30 0 0 1 40 19" fill="none" stroke="#fffbe0" stroke-width="5" stroke-linecap="round" opacity="0.85"/>' +
      '</svg>';
  }
  function xpSvg() {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
      '<path d="M44.4 10.9L46.7 7.5L48.9 5.8L51.1 5.8L53.4 7.5L55.6 10.9L66.5 31.6L89.6 35.6L93.5 36.7L95.8 38.3L96.5 40.4L95.6 43.1L93.1 46.3L76.8 63L80.1 86.2L80.3 90.2L79.5 92.9L77.6 94.2L74.8 94.2L71 92.8L50 82.4L29.1 92.8L25.2 94.2L22.4 94.2L20.6 92.9L19.8 90.2L20 86.2L23.3 63L7 46.3L4.4 43.1L3.5 40.4L4.2 38.3L6.5 36.7L10.4 35.6L33.5 31.6Z" fill="#2f8bff" stroke="#0a3aa0" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M50 12L50 54.3L9.2 41.2L36.1 35.2Z" fill="#8ccbff"/></svg>';
  }
  // <orXp>
  var orXp = (function () {
    var ART = { or: ['ar-coin', 'or', coinSvg], xp: ['ar-xp', 'XP', xpSvg] };
    var has = function (o, k) { return Boolean(o) && Object.prototype.hasOwnProperty.call(o, k); };
    // [{ t: texte } ou { d: 'or' | 'xp' }], dans l'ordre.
    function parts(text, vars) {
      var out = [];
      var say = function (t) {
        if (t === '') return;
        if (out.length > 0 && has(out[out.length - 1], 't')) out[out.length - 1].t += t;
        else out.push({ t: t });
      };
      String(text === undefined || text === null ? '' : text).split(/(\{[a-z]{1,12}\})/).forEach(function (bit, i) {
        var key = i % 2 ? bit.slice(1, -1) : '';
        if (key && has(vars, key)) say(String(vars[key]));
        else if (key && has(ART, key)) out.push({ d: key });
        else say(bit);
      });
      return out;
    }
    function words(text, vars) {
      return parts(text, vars).map(function (p) { return p.d ? ART[p.d][1] : p.t; }).join('');
    }
    // Pour un message vers une manette : text, en mots, que lit une vieille manette ; img, la phrase à jeton, s'il y en a un.
    function wire(text, vars) {
      var list = parts(text, vars);
      var out = { text: words(text, vars) };
      if (list.some(function (p) { return p.d; })) out.img = list;
      return out;
    }
    // Un dessin seul. said faux : muet au lecteur d'écran, quand la ligne se dit déjà en entier.
    function draw(doc, key, cls, said) {
      var art = ART[key === 'xp' ? 'xp' : 'or'];
      var span = doc.createElement('span');
      span.className = art[0] + (cls ? ' ' + cls : '');
      if (said === false) span.setAttribute('aria-hidden', 'true');
      else { span.setAttribute('role', 'img'); span.setAttribute('aria-label', art[1]); }
      span.innerHTML = art[2]();
      return span;
    }
    // Remplace le contenu de node ; text : phrase à jeton, ou la liste img d'un message. Le nombre et son dessin ne se
    // séparent jamais en fin de ligne (ar-mot).
    function fill(node, text, vars) {
      var list = (Array.isArray(text) ? text.slice(0, 40) : parts(text, vars)).filter(function (p) {
        return Boolean(p) && (has(ART, p.d) || typeof p.t === 'string');
      });
      show(node, list);
      follow(node, list);
      return node;
    }
    /*
     * 2.16.0 (D-614, PROTOCOL §142) : la phrase se traduit entière, jetons compris, avant d'être coupée autour de ses dessins :
     * « Envoyer 30 » et « à @zoe ? » ne sont des phrases dans aucune langue, et la pièce change de place d'une langue à l'autre.
     * Le français reste écrit derrière (ArcadianLangue.pose). Sans langue choisie ou sans traduction : la liste telle quelle.
     * Les accolades d'un texte voyagent voilées : un pseudo « {or} » ne doit pas revenir de la traduction en pièce d'or.
     */
    function veil(t) { return t.replace(/\{/g, '\ue000').replace(/\}/g, '\ue001'); }
    function unveil(t) { return t.replace(/\ue000/g, '{').replace(/\ue001/g, '}'); }
    function show(node, list) {
      var doc = node.ownerDocument, L = globalThis.ArcadianLangue;
      var fr = list.map(function (p) { return p.d ? '{' + p.d + '}' : veil(p.t); }).join('');
      var said = L && L.pose ? L.t(fr) : fr, told = said !== fr, rest = told ? list.map(function (p, i) { return p.d ? '' : list[i + 1] && list[i + 1].d ? p.t.replace(/ $/, '\u00a0') : p.t; }).join('') : '';
      if (told) list = parts(said).map(function (p) { return p.d ? p : { t: unveil(p.t) }; });
      // Le premier morceau garde toute la phrase française, les autres rien : qui relit le texte lit ce qu'il a écrit.
      var word = function (t) {
        var n = doc.createTextNode(t);
        if (told) { L.pose(n, rest); rest = ''; }
        return n;
      };
      node.textContent = '';
      list.forEach(function (p, i) {
        var next = list[i + 1], prev = list[i - 1];
        if (!p.d) {
          var cut = next && next.d ? p.t.search(/[^ \n]* ?$/) : p.t.length;
          if (cut > 0) node.appendChild(word(p.t.slice(0, cut)));
          return;
        }
        var one = draw(doc, p.d);
        var tail = prev && !prev.d ? prev.t.slice(prev.t.search(/[^ \n]* ?$/)) : '';
        if (tail === '') { node.appendChild(one); return; }
        var box = doc.createElement('span');
        box.className = 'ar-mot';
        box.appendChild(word(tail.replace(/ $/, '\u00a0')));
        box.appendChild(one);
        node.appendChild(box);
      });
    }
    // Une langue changée réécrit les phrases encore à l'écran ; un élément retiré ou réécrit par un autre sort de la liste.
    var alive = null;
    function follow(node, list) {
      var L = globalThis.ArcadianLangue;
      if (!L || !L.pose || typeof WeakRef !== 'function') return;
      if (alive === null) {
        alive = [];
        L.surChange(function () {
          alive = alive.filter(function (x) {
            var n = x.ref.deref();
            if (!n || n.firstChild !== x.first) return false;
            show(n, x.list);
            x.first = n.firstChild;
            return true;
          });
        });
      }
      // La manette refait ses lignes sans cesse : la liste se vide des éléments partis avant de grossir. Les cent derniers
      // restent : une ligne se remplit avant d'entrer dans la page.
      if (alive.length >= 400) alive = alive.filter(function (x, i) { var n = x.ref.deref(); return Boolean(n) && (n.isConnected || i >= alive.length - 100) && n.firstChild === x.first; });
      alive.push({ ref: new WeakRef(node), first: node.firstChild, list: list });
    }
    return Object.freeze({ parts: parts, words: words, wire: wire, draw: draw, fill: fill });
  })();
  // </orXp>
  const COIN = coinSvg().replace(/^<svg[^>]*>|<\/svg>$/g, '')
  // Pièce de face, la même, posée en (cx, cy) au rayon r.
  function face(cx, cy, r) {
    const s = r / 44
    return '<g transform="translate(' + r1(cx - 50 * s) + ' ' + r1(cy - 50 * s) + ') scale(' + r1(s * 100) / 100 + ')">' + COIN + '</g>'
  }
  // Pièce couchée, vue de biais.
  function flat(cx, cy, rx) {
    const ry = r1(rx * 0.38)
    return '<ellipse cx="' + cx + '" cy="' + r1(cy + 2.6) + '" rx="' + rx + '" ry="' + ry + '" fill="' + G.dark + '"/>' +
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + G.body + '" stroke="' + G.mid + '" stroke-width="1.2"/>' +
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r1(rx * 0.6) + '" ry="' + r1(ry * 0.6) + '" fill="' + G.inner + '"/>'
  }
  function stack(cx, baseY, n, rx) {
    let out = ''
    for (let i = 0; i < n; i++) out += flat(cx, baseY - i * 4.2, rx)
    return out
  }
  function spark(x, y, k) {
    const a = r1(6 * k), b = r1(1.6 * k)
    return '<path class="shop-spark" d="M' + x + ' ' + (y - a) + 'L' + (x + b) + ' ' + (y - b) + 'L' + (x + a) + ' ' + y + 'L' + (x + b) + ' ' + (y + b) +
      'L' + x + ' ' + (y + a) + 'L' + (x - b) + ' ' + (y + b) + 'L' + (x - a) + ' ' + y + 'L' + (x - b) + ' ' + (y - b) + 'Z" fill="' + G.shine + '"/>'
  }
  function gem(x, y, s, tone) {
    return '<path class="shop-gem shop-gem--' + tone + '" d="M' + (x - s) + ' ' + y + 'L' + r1(x - s / 2) + ' ' + r1(y - s * 0.7) + 'L' + r1(x + s / 2) + ' ' + r1(y - s * 0.7) +
      'L' + (x + s) + ' ' + y + 'L' + x + ' ' + r1(y + s) + 'Z"/>' +
      '<path d="M' + r1(x - s / 2) + ' ' + r1(y - s * 0.7) + 'L' + x + ' ' + y + 'L' + r1(x + s / 2) + ' ' + r1(y - s * 0.7) + '" fill="none" stroke="' + G.shine + '" stroke-width="1" opacity=".7"/>'
  }
  const shadow = (cx, w) => '<ellipse cx="' + cx + '" cy="82" rx="' + w + '" ry="3.5" fill="#000" opacity=".35"/>'

  const ART = {
    poignee: () => shadow(60, 40) + stack(38, 76, 2, 15) + flat(82, 77, 14) + face(60, 52, 19) + spark(84, 34, 1),
    bourse: () => shadow(60, 46) +
      '<path d="M40 42C22 52 24 80 60 80C96 80 98 52 80 42Z" fill="' + CLOTH.mid + '"/>' +
      '<path d="M40 42C30 52 32 74 50 79C34 74 30 56 40 42Z" fill="' + CLOTH.dark + '" opacity=".6"/>' +
      '<path d="M46 42L74 42L80 28Q60 34 40 28Z" fill="' + CLOTH.light + '"/>' +
      '<rect x="43" y="38" width="34" height="6" rx="3" fill="' + G.inner + '"/>' +
      face(60, 61, 11) + flat(24, 77, 11) + flat(97, 78, 10) + face(101, 63, 8) + spark(88, 26, 0.9),
    coffret: () => shadow(60, 44) +
      '<path d="M30 46L36 24H84L90 46Z" fill="' + WOOD.dark + '"/><path d="M36 24H84L82 29H38Z" fill="' + G.mid + '"/>' +
      flat(48, 45, 10) + flat(66, 44, 11) + face(58, 38, 9) + flat(76, 46, 8) +
      '<rect x="28" y="46" width="64" height="32" rx="4" fill="' + WOOD.mid + '"/>' +
      '<rect x="28" y="46" width="64" height="6" fill="' + WOOD.light + '"/>' +
      '<rect x="38" y="46" width="5" height="32" fill="' + G.mid + '"/><rect x="77" y="46" width="5" height="32" fill="' + G.mid + '"/>' +
      '<rect x="54" y="54" width="12" height="13" rx="2" fill="' + G.body + '"/><circle cx="60" cy="59" r="2" fill="' + WOOD.dark + '"/>' +
      gem(60, 50, 3.5, 'r') + flat(16, 79, 8) + spark(94, 22, 0.9),
    coffre: () => shadow(60, 54) +
      '<path d="M16 42Q16 14 60 14Q104 14 104 42Z" fill="' + WOOD.dark + '"/><path d="M22 40Q24 20 60 20Q96 20 98 40" fill="none" stroke="' + G.mid + '" stroke-width="3"/>' +
      flat(32, 42, 11) + flat(52, 40, 12) + flat(72, 41, 12) + flat(90, 43, 10) + face(44, 33, 9) + face(74, 31, 10) + gem(60, 34, 5, 'c') +
      '<rect x="14" y="42" width="92" height="38" rx="5" fill="' + WOOD.mid + '"/><rect x="14" y="42" width="92" height="7" fill="' + WOOD.light + '"/>' +
      '<rect x="26" y="42" width="6" height="38" fill="' + G.mid + '"/><rect x="88" y="42" width="6" height="38" fill="' + G.mid + '"/>' +
      '<rect x="52" y="52" width="16" height="16" rx="3" fill="' + G.body + '"/><circle cx="60" cy="58" r="2.4" fill="' + WOOD.dark + '"/>' +
      flat(10, 80, 8) + flat(110, 80, 8) + spark(14, 20, 1) + spark(106, 24, 0.8),
    tresor: () => shadow(60, 56) +
      '<path d="M6 80Q22 44 60 30Q98 44 114 80Z" fill="' + G.inner + '"/><path d="M6 80Q22 44 60 30Q40 48 34 80Z" fill="' + G.body + '" opacity=".7"/>' +
      flat(30, 70, 9) + flat(52, 60, 10) + flat(78, 66, 10) + flat(96, 76, 8) + flat(44, 76, 9) + flat(70, 50, 8) +
      face(28, 56, 9) + face(92, 58, 10) + gem(40, 46, 5, 'c') + gem(84, 44, 4.5, 'r') + gem(64, 72, 4, 'c') +
      '<path d="M46 30L48 14L55 22L60 10L65 22L72 14L74 30Z" fill="' + G.body + '" stroke="' + G.mid + '" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<rect x="46" y="28" width="28" height="5" rx="1.5" fill="' + G.mid + '"/>' + gem(60, 24, 3.2, 'r') +
      spark(18, 30, 1.1) + spark(102, 26, 1) + spark(88, 12, 0.7),
  }
  const pack = (id) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 88" focusable="false">' +
    (Object.prototype.hasOwnProperty.call(ART, id) ? ART[id] : ART.poignee)() + '</svg>'
  window.ArcadianGoldArt = { pack, face, coinSvg, xpSvg, orXp }
})()
