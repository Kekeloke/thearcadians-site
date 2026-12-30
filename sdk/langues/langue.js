/*
 * Langues d'Arcadian : le code écrit en français, chaque appareil lit dans sa langue (D-614, SPEC §86, PROTOCOL §142).
 * Rôle : traduire un texte français au moment où il s'affiche, à partir d'un dictionnaire dont la clé est la phrase
 *   française elle-même ; tenir la langue de l'appareil ; brancher cette traduction sur la page (texte et étiquettes).
 * Contrat : globalThis.ArcadianLangue (et require() sous Node) =
 *   { LANGUES, CODES, traducteur(code, dictionnaire), t(texte), code(), locale(), choisir(code, { par }), surChange(fn),
 *     charger(code, paquets), brancher(window), pose(noeud, fr), devine(langues), manques() }.
 *   Clé du dictionnaire : la phrase telle que le code l'écrit, avec ses trous : {n} un nombre (réécrit à la façon de la
 *   langue), {x} un texte laissé tel quel (pseudo, code, @), {m} un mot du jeu, traduit à son tour. Un deuxième trou du
 *   même genre s'écrit {n2}, {x2}, {m2}. Dans la traduction, {n|joueur|joueurs} accorde un mot selon {n},
 *   et {n#} l'écrit en rang (2nd, 3rd, 4th en anglais ; 2.º, 2., 2º ailleurs).
 * Invariants :
 *   - en français, rien n'est branché : la page est à l'octet celle d'avant ;
 *   - rien de traduit ne voyage : relais, sauvegardes, état d'un jeu et rejeu du miroir restent en français, si bien que
 *     deux appareils d'une même partie lisent chacun leur langue ;
 *   - un texte lu par le code (textContent, getAttribute) rend le français écrit : une comparaison reste vraie ;
 *   - ce qui est sous translate="no" (pseudo, code du groupe, @) ne se traduit jamais ;
 *   - une phrase sans traduction reste en français, et manques() la nomme (scripts/test-langues.js).
 * NOTE 2026-12 (2.16.0) : traduire à la sortie plutôt que réécrire 4 000 appels. Les suites, le validateur et les robots
 *   lisent toujours le français, et un texte oublié se voit au lieu de casser l'écran.
 * Testé par : scripts/test-langues.js.
 */
(function (root) {
  'use strict'

  var LANGUES = Object.freeze([
    Object.freeze({ code: 'fr', nom: 'Français', locale: 'fr-FR' }),
    Object.freeze({ code: 'en', nom: 'English', locale: 'en-GB' }),
    Object.freeze({ code: 'es', nom: 'Español', locale: 'es-ES' }),
    Object.freeze({ code: 'de', nom: 'Deutsch', locale: 'de-DE' }),
    Object.freeze({ code: 'pt', nom: 'Português', locale: 'pt-BR' }),
    Object.freeze({ code: 'it', nom: 'Italiano', locale: 'it-IT' }),
  ])
  var CODES = Object.freeze(LANGUES.map(function (l) { return l.code }))
  var SOURCE = 'fr'
  var CLE = 'arcadian.langue'
  var ATTRS = ['aria-label', 'title', 'placeholder', 'alt', 'aria-description', 'aria-valuetext', 'aria-roledescription', 'data-label']
  var CACHE_MAX = 4000
  var MANQUES_MAX = 3000
  var NOMBRE = '[+\\-\\u2212]?\\d+(?: \\d{3})*(?:,\\d+)?(?: [kM](?![A-Za-zÀ-ÿ]))?'
  // Un nom ou un mot du jeu ne franchit pas un « · » : « A : Sauter · B : Tirer » se lit en deux morceaux.
  var TEXTE = '((?:(?! · ).)+?)'
  var MOIS = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc']
  var DATE = /^(\d{1,2})(?:er)? (janv|févr|mars|avr|mai|juin|juil|août|sept|oct|nov|déc)[a-zé]*(\.?)(?: (\d{4}))?(?:(?:,| à) (\d{2}):(\d{2}))?$/i
  var TROU = /\{([nxm])(\d*)\}/g
  // Les dessins de l'or et de l'XP dans une phrase (orXp du noyau) : ni des mots, ni des trous.
  var DESSIN = /\{(or|xp)\}/g

  function langueDe(code) {
    for (var i = 0; i < LANGUES.length; i++) if (LANGUES[i].code === code) return LANGUES[i]
    return LANGUES[0]
  }
  function connue(code) { return CODES.indexOf(code) >= 0 }

  // Mêmes mots, même clé : les espaces insécables et l'apostrophe courbe ne font pas deux phrases.
  function norme(texte) { return String(texte).replace(/[\s\u00a0\u202f\u2007]+/g, ' ').replace(/[\u2019\u02bc]/g, "'").trim() }
  function lettres(texte) { return /[a-zà-öø-ÿœæ]/i.test(texte) }
  function echappe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }
  // Le noyau retire les accents de ce qu'il dessine : « MECHE ECLAIR » et « MÈCHE ÉCLAIR » sont la même phrase.
  function sansAccents(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/Œ/g, 'OE') }
  function capitale(s) { return s.charAt(0).toUpperCase() + s.slice(1) }

  // Première langue de l'appareil que nous parlons ; aucune des nôtres : l'anglais, que le plus de monde lit.
  function devine(langues) {
    var liste = Array.isArray(langues) ? langues : []
    for (var i = 0; i < liste.length; i++) {
      var c = String(liste[i] || '').slice(0, 2).toLowerCase()
      if (connue(c)) return c
    }
    return liste.length ? 'en' : SOURCE
  }

  function traducteur(code, dictionnaire, nu) {
    var langue = langueDe(code)
    var exacts = new Map(), hauts = new Map(), motifs = new Map(), cache = new Map(), manques = new Set()
    var pluriel = null, nombres = null
    try { pluriel = new Intl.PluralRules(langue.locale); nombres = new Intl.NumberFormat(langue.locale, { maximumFractionDigits: 6 }) } catch (e) { /* navigateur sans Intl : règle « un ou plusieurs » */ }

    // Un motif se range sous son plus long morceau fixe : on n'essaie que ceux dont ce morceau est dans la phrase.
    function ajoute(cle, valeur) {
      var fr = norme(cle)
      if (!fr || typeof valeur !== 'string' || !valeur) return
      if (!/\{[nxm]\d*\}/.test(fr)) { exacts.set(fr, valeur); hauts.set(fr.toUpperCase(), valeur); return }
      var trous = [], source = '^', fin = 0, m, fixes = []
      TROU.lastIndex = 0
      while ((m = TROU.exec(fr))) {
        var fixe = fr.slice(fin, m.index)
        if (fixe) fixes.push(fixe)
        source += echappe(fixe) + (m[1] === 'n' ? '(' + NOMBRE + ')' : TEXTE)
        trous.push(m[1] + m[2])
        fin = m.index + m[0].length
      }
      var reste = fr.slice(fin)
      if (reste) fixes.push(reste)
      var ancre = fixes.sort(function (a, b) { return b.length - a.length })[0] || ''
      // Expression compilée au premier essai (essaie) : les 800 d'un coup figeaient l'image un tiers de seconde.
      var motif = { source: source + echappe(reste) + '$', re: null, ri: null, trous: trous, valeur: valeur, poids: fixes.join('').length * 4 - trous.length, ancre: ancre.toUpperCase() }
      // La clé de rangement est le premier mot de l'ancre ; un motif sans mot fixe (« {n} / {n2} ») va dans « ».
      var mot = (motif.ancre.match(/[A-ZÀ-ÖØ-ÞŒÆ]{2,}/) || [''])[0]
      if (!motifs.has(mot)) motifs.set(mot, [])
      motifs.get(mot).push(motif)
    }
    function essaie(motif, fr, sansCasse) {
      var k = sansCasse ? 'ri' : 're'
      return (motif[k] || (motif[k] = new RegExp(motif.source, sansCasse ? 'i' : ''))).exec(fr)
    }
    var d = dictionnaire || {}
    var tient = function (cle) { return Object.prototype.hasOwnProperty.call(d, cle) }
    for (var cle in d) if (tient(cle)) ajoute(cle, d[cle])
    // « Miser {n} {or} » se lit aussi en mots (étiquette, boîte du navigateur) : « Miser 20 or ». Une entrée écrite l'emporte.
    if (tient('or')) {
      for (cle in d) {
        if (!tient(cle) || cle.search(DESSIN) < 0) continue
        var enMots = cle.replace('{or}', 'or').replace('{xp}', 'XP')
        if (!tient(enMots)) ajoute(enMots, d[cle].replace('{or}', d.or).replace('{xp}', d.XP || 'XP'))
      }
    }
    motifs.forEach(function (liste) { liste.sort(function (a, b) { return b.poids - a.poids }) })

    // « 1 250 », « −3 », « 19,99 », « 12,5 k » (Intl compact) : la valeur d'un nombre écrit à la française.
    function valeurDe(brut) {
      var fin = brut.slice(-1), fois = fin === 'k' ? 1e3 : fin === 'M' ? 1e6 : 1
      return Number(brut.replace(/[ kM]/g, '').replace(',', '.').replace('\u2212', '-')) * fois
    }
    function nombre(brut) {
      if (!nombres || !/[ ,]/.test(brut)) return brut
      var v = valeurDe(brut)
      if (!isFinite(v)) return brut
      var dec = (brut.split(',')[1] || '').replace(/\D/g, '').length
      var forme = /[kM]$/.test(brut) ? { notation: 'compact', maximumFractionDigits: 1 } : { minimumFractionDigits: dec, maximumFractionDigits: dec }
      try { return (brut.charAt(0) === '+' ? '+' : '') + new Intl.NumberFormat(langue.locale, forme).format(v) } catch (e) { return brut }
    }
    /* NOTE 2026-12 (2.16.0) : le code écrit toujours nombres, prix et dates à la française ('fr-FR'), seuls ou dans une phrase, et
       eux seuls se réécrivent ici. Une page qui les écrirait déjà dans la langue les verrait abîmés : « 1,250 » se relit 1,25.
       Une langue changée en cours de route les refait donc aussi, sans que la page se redessine. */
    function sansMots(fr) {
      var prix = new RegExp('^(' + NOMBRE + ') €$').exec(fr)
      if (prix) {
        var dec = prix[1].indexOf(',') < 0 ? 0 : 2
        try { return new Intl.NumberFormat(langue.locale, { style: 'currency', currency: 'EUR', minimumFractionDigits: dec, maximumFractionDigits: dec }).format(valeurDe(prix[1])) } catch (e) { return fr }
      }
      var dit = fr.replace(new RegExp(NOMBRE, 'g'), nombre)
      return langue.code === 'es' || langue.code === 'de' ? dit : dit.replace(/ %/g, '%')
    }
    function date(fr) {
      var m = DATE.exec(fr)
      if (!m) return null
      var heure = m[5] !== undefined, forme = { day: 'numeric', month: heure || m[3] ? 'short' : 'long', timeZone: 'UTC' }
      if (m[4]) forme.year = 'numeric'
      if (heure) { forme.hour = '2-digit'; forme.minute = '2-digit' }
      // Sans année, une année bissextile : le 29 février existe toujours.
      try { return new Intl.DateTimeFormat(langue.locale, forme).format(new Date(Date.UTC(Number(m[4] || 2024), MOIS.indexOf(m[2].toLowerCase()), Number(m[1]), Number(m[5] || 0), Number(m[6] || 0)))) } catch (e) { return null }
    }
    function accorde(brut, un, plusieurs) {
      var v = Math.abs(valeurDe(String(brut)))
      return (pluriel ? pluriel.select(v) === 'one' : v === 1) ? un : plusieurs
    }
    // « 2e » : l'anglais a quatre terminaisons, que deux formes au choix ne savent pas dire.
    var FIN_EN = { one: 'st', two: 'nd', few: 'rd', other: 'th' }
    var FIN = { es: '.º', de: '.', pt: 'º', it: 'º' }
    function rang(brut) {
      var v = Math.abs(valeurDe(String(brut)))
      if (langue.code !== 'en') return nombre(brut) + (FIN[langue.code] || '')
      try { return nombre(brut) + FIN_EN[new Intl.PluralRules('en', { type: 'ordinal' }).select(v)] } catch (e) { return '#' + brut }
    }
    function remplit(motif, pris, profondeur) {
      var bruts = {}
      for (var i = 0; i < motif.trous.length; i++) bruts[motif.trous[i]] = pris[i + 1]
      return motif.valeur
        .replace(/\{(n\d*)\|([^|{}]*)\|([^|{}]*)\}/g, function (tout, nom, un, plusieurs) { return nom in bruts ? accorde(bruts[nom], un, plusieurs) : tout })
        .replace(/\{(n\d*)#\}/g, function (tout, nom) { return nom in bruts ? rang(bruts[nom]) : tout })
        .replace(/\{([nxm]\d*)\}/g, function (tout, nom) {
          if (!(nom in bruts)) return tout
          if (nom.charAt(0) === 'n') return nombre(bruts[nom])
          // Un nom reste tel quel ; une date ou un prix glissé dans la phrase, non.
          if (nom.charAt(0) === 'x') return date(bruts[nom]) || (/^[\d ,]+ €$/.test(bruts[nom]) ? sansMots(bruts[nom]) : bruts[nom])
          var dedans = cherche(bruts[nom], profondeur + 1)
          // Un {m} est un mot du jeu : laissé en français au milieu d'une phrase traduite, il manque vraiment.
          if (dedans === null && manques.size < MANQUES_MAX) manques.add(bruts[nom])
          return dedans === null ? bruts[nom] : dedans
        })
    }
    // Un trou qui tient une fin de phrase (« Je pars. ZOÉ choisit » pour « {x} choisit ») a avalé la phrase d'avant : on laisse
    // la coupe par morceaux la traduire. Un mot du jeu {m} qui se traduit, ou une date, garde son point.
    function avale(motif, pris, profondeur, strict) {
      for (var i = 0; i < motif.trous.length; i++) {
        var nom = motif.trous[i].charAt(0), brut = pris[i + 1]
        if (nom === 'n') continue
        // « VAGUE 1/3 » n'est pas « {m} {n}/{n2} » : sans lettre à lui, ce motif ne dit rien quand son {m} est inconnu, et il cacherait
        // « Vague {n}/{n2} », cherché ensuite sans les capitales.
        if (nom === 'm' && (strict ? lettres(brut) : !lettres(motif.ancre)) && cherche(brut, profondeur + 1) === null) return true
        // Ni un pseudo ni un code ne porte de deux-points : « Bataille, Aventure : l'hôte choisit » n'est pas quelqu'un qui choisit.
        if (/^ ?: /.test(brut) || (nom === 'x' && / : /.test(brut))) return true
        if (/[.!?…] /.test(brut) && !date(brut) && (nom === 'x' || cherche(brut, profondeur + 1) === null)) return true
      }
      return false
    }
    var nue = null
    function sansLesAccents() {
      if (nue) return nue
      var plat = {}
      for (var c in d) if (tient(c)) { var p = sansAccents(c); if (!(p in plat)) plat[p] = d[c] }
      return (nue = traducteur(code, plat, true))
    }
    function meilleur(fr, profondeur, sansCasse, strict) {
      var haut = fr.toUpperCase(), mots = haut.match(/[A-ZÀ-ÖØ-ÞŒÆ]{2,}/g) || [], vus = {}, bon = null
      mots.push('')
      for (var i = 0; i < mots.length; i++) {
        if (vus[mots[i]]) continue
        vus[mots[i]] = true
        var liste = motifs.get(mots[i])
        if (!liste) continue
        for (var j = 0; j < liste.length; j++) {
          var m = liste[j]
          if (bon && m.poids <= bon.motif.poids) break
          if (haut.indexOf(m.ancre) < 0) continue
          var pris = essaie(m, fr, sansCasse)
          if (pris && !avale(m, pris, profondeur, strict)) { bon = { motif: m, pris: pris }; break }
        }
      }
      return bon
    }
    function parMotif(fr, profondeur, sansCasse) {
      var bon = meilleur(fr, profondeur, sansCasse)
      return bon ? remplit(bon.motif, bon.pris, profondeur) : null
    }
    function entiere(fr) { return hauts.has(fr) ? hauts.get(fr).toLocaleUpperCase(langue.locale) : null }
    function direct(fr, profondeur) {
      if (exacts.has(fr)) return exacts.get(fr)
      var r = parMotif(fr, profondeur, false)
      if (r !== null) return r
      // Tout en capitales (toUpperCase posé après coup) : on retrouve la phrase, puis on remet les capitales.
      if (fr === fr.toUpperCase()) {
        if (hauts.has(fr)) return hauts.get(fr).toLocaleUpperCase(langue.locale)
        // « TOUCHE » (le bouton) et « TOUCHÉ » se confondraient : ce qui est écrit avec ses accents passe d'abord. Mais une phrase connue
        // l'emporte sur un motif qui en avalerait la fin : « POUR PREPARER TES 3 ACTIONS » n'est pas « Pour {x} », ni « TOUCHE 3 FOIS » « touche {x} ».
        // Le Œ, que le noyau garde, n'est pas un accent : « DE LA, UN NŒUD EST A PRENDRE » n'en porte aucun.
        var sans = fr.replace(/Œ/g, 'OE'), plat = nu || sans !== sansAccents(fr) || !lettres(fr) ? null : sansLesAccents()
        r = plat ? plat.entiere(sans) : null
        if (r !== null) return r
        var ici = meilleur(fr, profondeur, true, true), la = plat ? plat.meilleur(sans, profondeur, true, true) : null
        r = la && (!ici || la.motif.poids > ici.motif.poids) ? plat.remplit(la.motif, la.pris, profondeur) : ici ? remplit(ici.motif, ici.pris, profondeur) : parMotif(fr, profondeur, true)
        return r === null ? null : r.toLocaleUpperCase(langue.locale)
      }
      var bas = fr.charAt(0).toLowerCase() + fr.slice(1), cap = capitale(fr)
      if (bas !== fr && exacts.has(bas)) return capitale(exacts.get(bas))
      if (cap !== fr && exacts.has(cap)) { var v = exacts.get(cap); return langue.code === 'de' ? v : v.charAt(0).toLowerCase() + v.slice(1) }
      return null
    }
    // Phrase absente telle quelle : sans sa ponctuation de fin, puis morceau par morceau (« A · B », « A. B », « A : B »).
    function cherche(fr, profondeur) {
      if (!lettres(fr.replace(DESSIN, '')) || new RegExp('^' + NOMBRE + '$').test(fr)) return sansMots(fr)
      var r = date(fr)
      if (r !== null) return r
      // Une phrase connue mot pour mot l'emporte sur un motif à trous : « : Ils emportent joueurs et bombes » n'est pas « : {x} et {x2} ».
      var tete = /^([:·•—–] )(.+)$/.exec(fr)
      if (tete && !exacts.has(fr) && exacts.has(tete[2])) return tete[1] + exacts.get(tete[2])
      r = direct(fr, profondeur)
      if (r !== null || profondeur > 3) return r
      var fin = /^(.*[^\s.!?:…,;])(\s?[.!?:…,;]+)$/.exec(fr)
      if (fin) {
        r = direct(fin[1], profondeur)
        if (r !== null) return r + fin[2].replace(/^ /, '')
      }
      // « <b>Coffre</b> : deux coups : le nombre écrit » : le texte qui suit le mot en gras commence par ses deux-points, et la
      // phrase qu'on connaît est derrière eux.
      if (tete) {
        r = cherche(tete[2], profondeur + 1)
        if (r !== null) return tete[1] + r
      }
      // « Coffre : deux coups : le nombre écrit » : au premier deux-points d'abord, la suite pouvant être une phrase entière.
      var deux = fr.indexOf(' : ')
      if (deux > 0 && fr.indexOf(' : ', deux + 3) > 0) {
        r = cherche(fr.slice(0, deux), profondeur + 1)
        var suite = r === null ? null : cherche(fr.slice(deux + 3), profondeur + 1)
        if (suite !== null) return r + ': ' + suite
      }
      var coupes = [/( [·|•—–] )/, /([.!?…] )/, /( ?: )/, /( ?; )/, /(, )/]
      for (var i = 0; i < coupes.length; i++) {
        var bouts = fr.split(coupes[i])
        if (bouts.length < 3) continue
        var sortie = '', tout = true
        for (var j = 0; j < bouts.length && tout; j++) {
          if (j % 2) { sortie += bouts[j].replace(/^ (?=[:;!?])/, ''); continue }
          if (!bouts[j]) continue
          // La ponctuation de fin de phrase a été prise par la coupe : on cherche d'abord la phrase avec elle.
          var signe = j + 1 < bouts.length && /^[.!?…]/.test(bouts[j + 1]) ? bouts[j + 1].trim() : ''
          var avec = signe ? direct(bouts[j] + signe, profondeur) : null
          if (avec !== null) { sortie += avec; bouts[j + 1] = ' '; continue }
          var part = cherche(bouts[j], profondeur + 1)
          if (part === null) tout = false
          else sortie += part
        }
        if (tout) return sortie
      }
      return profondeur ? null : enPartie(fr)
    }
    // Dernier recours : « Bobine · Ciel » ou « Zoé : 3 joueurs ». Le morceau inconnu (un nom, le plus souvent) reste tel quel, et
    // manques() le nomme, pour qu'une vraie phrase oubliée se voie quand même.
    function enPartie(fr) {
      var coupes = [/( [·|•—–] )/, /( ?: )/, /([.!?…] )/]
      for (var i = 0; i < coupes.length; i++) {
        var bouts = fr.split(coupes[i]), su = 0, inconnus = []
        if (bouts.length < 3) continue
        for (var j = 0; j < bouts.length; j++) {
          if (j % 2) { bouts[j] = bouts[j].replace(/^ (?=[:!?])/, ''); continue }
          if (!bouts[j]) continue
          var part = cherche(bouts[j], 1)
          if (part === null) inconnus.push(bouts[j])
          else { bouts[j] = part; su++ }
        }
        if (!su) continue
        inconnus.forEach(function (x) { if (manques.size < MANQUES_MAX) manques.add(x) })
        return bouts.join('')
      }
      return null
    }
    function t(texte) {
      if (typeof texte !== 'string' || langue.code === SOURCE) return texte
      var deja = cache.get(texte)
      if (deja !== undefined) return deja
      var fr = norme(texte), sortie = texte
      if (fr && /[\dA-Za-zÀ-ÿŒœ]/.test(fr)) {
        var r = cherche(fr, 0)
        if (r !== null) sortie = (/^\s+[:;!?]/.test(texte) ? '' : /^\s*/.exec(texte)[0]) + r + /\s*$/.exec(texte)[0]
        else if (manques.size < MANQUES_MAX) manques.add(fr)
      }
      if (cache.size >= CACHE_MAX) cache.clear()
      cache.set(texte, sortie)
      return sortie
    }
    var rendus = null
    // Ce texte est-il déjà l'une de nos traductions ? « or » (ou, en anglais) n'est pas le mot français « or ».
    function rendu(texte) {
      if (!rendus) { rendus = new Set(); for (var c in d) if (tient(c)) rendus.add(String(d[c]).trim()) }
      return rendus.has(String(texte).trim())
    }
    return { code: langue.code, locale: langue.locale, t: t, rendu: rendu, meilleur: meilleur, remplit: remplit, entiere: entiere, connait: function (texte) { return cherche(norme(texte), 0) !== null }, manques: function () { return Array.from(manques) } }
  }

  /* Un texte déjà dans la langue de la page, avec le français qu'il remplace : la page ne le retraduit pas, et qui le relit
     (textContent) retrouve le français. Pour une phrase coupée par ses dessins (orXp.fill) : ses morceaux ne sont pas des phrases. */
  var poses = new WeakMap()
  function pose(noeud, fr) { poses.set(noeud, fr); return noeud }

  var courant = traducteur(SOURCE, null)
  var dictionnaires = {}
  var ecoutes = new Set()
  var pages = []

  function t(texte) { return courant.t(texte) }
  function previens(par) {
    pages.forEach(function (page) { page.relit() })
    ecoutes.forEach(function (fn) { try { fn(courant.code, par) } catch (e) { setTimeout(function () { throw e }) } })
  }
  // Ajoute un paquet de phrases à une langue ; la langue en cours se relit aussitôt.
  function charger(code, paquet) {
    dictionnaires[code] = Object.assign(dictionnaires[code] || {}, paquet)
    if (code === courant.code) { courant = traducteur(code, dictionnaires[code]); previens('paquet') }
  }
  function choisir(code, opts) {
    var neuf = connue(code) ? code : SOURCE
    if (neuf === courant.code) return false
    courant = traducteur(neuf, dictionnaires[neuf])
    previens(opts && opts.par || 'choix')
    return true
  }

  /*
   * Page : les textes et les étiquettes se traduisent à l'écriture (une mesure faite juste après voit déjà la bonne
   * longueur), et un observateur rattrape ce qu'aucune écriture n'annonce (innerHTML, page lue par le navigateur).
   */
  function brancher(win) {
    var doc = win.document
    for (var i = 0; i < pages.length; i++) if (pages[i].doc === doc) return pages[i]
    var sources = new WeakMap()
    var etiquettes = new WeakMap()
    var branchee = false, guet = null, calme = 0
    var N = win.Node.prototype, E = win.Element.prototype, C = win.CharacterData.prototype
    var texteDe = Object.getOwnPropertyDescriptor(N, 'textContent')
    var dataDe = Object.getOwnPropertyDescriptor(C, 'data')
    var valeurDe = Object.getOwnPropertyDescriptor(N, 'nodeValue')
    var poseAttr = E.setAttribute, litAttr = E.getAttribute, oteAttr = E.removeAttribute

    // Comme en HTML, le translate le plus proche l'emporte : « IA » reste à traduire à l'intérieur d'un pseudo qui ne l'est pas.
    function laisse(el) {
      var tenu = el && el.nodeType === 1 && el.closest ? el.closest('[translate],script,style,textarea,noscript,[contenteditable]:not([contenteditable="false"])') : null
      return !!tenu && litAttr.call(tenu, 'translate') !== 'yes'
    }
    // Une page produite dans une langue (/en/…) porte déjà ses phrases traduites : seul ce que ses scripts y écrivent est français.
    var ecrite = doc.documentElement.getAttribute('data-langue-page')
    function dis(fr) { return ecrite === courant.code && ecrite !== SOURCE && courant.rendu(fr) ? fr : courant.t(fr) }
    function ecritTexte(noeud, valeur) { calme++; try { dataDe.set.call(noeud, valeur) } finally { calme-- } }
    // Réseau lent : le navigateur montre « Jouer », déjà traduit, puis allonge ce même texte de « seul ». Le français est alors
    // celui d'avant plus la suite, sans quoi « Play seul » resterait à l'écran.
    function source(noeud, la) {
      var connu = sources.get(noeud)
      if (!connu) return la
      if (connu.dit === la) return connu.fr
      return la.length > connu.dit.length && la.lastIndexOf(connu.dit, 0) === 0 ? connu.fr + la.slice(connu.dit.length) : la
    }
    function traduitTexte(noeud) {
      if (poses.has(noeud)) return
      var la = dataDe.get.call(noeud), fr = source(noeud, la)
      var dit = laisse(noeud.parentNode) ? fr : dis(fr)
      if (dit !== la) ecritTexte(noeud, dit)
      if (dit !== fr) sources.set(noeud, { fr: fr, dit: dit })
      else sources.delete(noeud)
    }
    function frDe(noeud) {
      return poses.has(noeud) ? poses.get(noeud) : source(noeud, dataDe.get.call(noeud))
    }
    function traduitAttr(el, nom) {
      var la = litAttr.call(el, nom)
      if (la === null) return
      var tous = etiquettes.get(el), connu = tous && tous[nom]
      var fr = connu && connu.dit === la ? connu.fr : la
      // Ce qu'on écrit dans un champ reste tel quel ; son texte d'exemple, lui, se traduit.
      var dit = laisse(el.tagName === 'TEXTAREA' && el.getAttribute('translate') !== 'no' ? el.parentNode : el) ? fr : dis(fr)
      if (dit !== la) { calme++; try { poseAttr.call(el, nom, dit) } finally { calme-- } }
      if (dit !== fr) { if (!tous) etiquettes.set(el, tous = {}); tous[nom] = { fr: fr, dit: dit } }
      else if (connu) delete tous[nom]
    }
    function parcourt(racine) {
      if (racine.nodeType === 3) { traduitTexte(racine); return }
      if (racine.nodeType !== 1 && racine.nodeType !== 9 && racine.nodeType !== 11) return
      var suite = doc.createTreeWalker(racine, 5), noeud = racine
      while (noeud) {
        if (noeud.nodeType === 3) traduitTexte(noeud)
        else if (noeud.nodeType === 1) for (var i = 0; i < ATTRS.length; i++) if (noeud.hasAttribute(ATTRS[i])) traduitAttr(noeud, ATTRS[i])
        noeud = suite.nextNode()
      }
    }
    function lisFr(noeud) {
      if (noeud.nodeType === 3) return frDe(noeud)
      var suite = doc.createTreeWalker(noeud, 4), sortie = '', n
      while ((n = suite.nextNode())) sortie += frDe(n)
      return sortie
    }
    function accroche() {
      if (branchee) return
      branchee = true
      Object.defineProperty(N, 'textContent', { configurable: true, enumerable: true,
        get: function () { return this.nodeType === 1 || this.nodeType === 3 || this.nodeType === 11 ? lisFr(this) : texteDe.get.call(this) },
        set: function (v) {
          texteDe.set.call(this, v)
          if (this.nodeType === 3) { poses.delete(this); sources.delete(this); traduitTexte(this) } else if (this.firstChild && this.firstChild.nodeType === 3) traduitTexte(this.firstChild)
        } })
      var posePar = function (proto, nom, avant) {
        Object.defineProperty(proto, nom, { configurable: true, enumerable: true,
          get: function () { return this.nodeType === 3 ? frDe(this) : avant.get.call(this) },
          set: function (v) { avant.set.call(this, v); if (this.nodeType === 3) { poses.delete(this); sources.delete(this); traduitTexte(this) } } })
      }
      posePar(C, 'data', dataDe)
      posePar(N, 'nodeValue', valeurDe)
      E.setAttribute = function (nom, v) {
        poseAttr.call(this, nom, v)
        if (ATTRS.indexOf(String(nom).toLowerCase()) >= 0) { var tous = etiquettes.get(this); if (tous) delete tous[nom]; traduitAttr(this, nom) }
      }
      E.getAttribute = function (nom) {
        var la = litAttr.call(this, nom), tous = la === null ? null : etiquettes.get(this), connu = tous && tous[nom]
        return connu && connu.dit === la ? connu.fr : la
      }
      E.removeAttribute = function (nom) { var tous = etiquettes.get(this); if (tous) delete tous[nom]; return oteAttr.call(this, nom) }
      // Une chaîne donnée à append() devient un texte traduit avant d'entrer dans la page.
      ;[E, win.DocumentFragment.prototype].forEach(function (proto) {
        ['append', 'prepend', 'replaceChildren', 'before', 'after', 'replaceWith'].forEach(function (nom) {
          var avant = proto[nom]
          if (!avant) return
          proto[nom] = function () {
            var hote = nom === 'before' || nom === 'after' || nom === 'replaceWith' ? this.parentNode : this
            var muet = laisse(hote)
            var enfants = Array.prototype.map.call(arguments, function (x) {
              if (x && typeof x === 'object' && x.nodeType) return x
              var noeud = doc.createTextNode(String(x))
              if (!muet) traduitTexte(noeud)
              return noeud
            })
            return avant.apply(this, enfants)
          }
        })
      })
      // Une copie emporte le français de son modèle : sinon « Play » y passerait pour le texte écrit, et resterait au retour.
      var copie = N.cloneNode
      N.cloneNode = function (profond) {
        var neuf = copie.call(this, profond)
        if (this.nodeType !== 1 && this.nodeType !== 3 && this.nodeType !== 11) return neuf
        var deLa = doc.createTreeWalker(this, 5), dIci = doc.createTreeWalker(neuf, 5), a = this, b = neuf
        while (a && b) {
          if (sources.has(a)) sources.set(b, sources.get(a))
          if (poses.has(a)) poses.set(b, poses.get(a))
          if (etiquettes.has(a)) etiquettes.set(b, Object.assign({}, etiquettes.get(a)))
          a = deLa.nextNode()
          b = dIci.nextNode()
        }
        return neuf
      }
      guet = new win.MutationObserver(function (lots) {
        if (calme) return
        for (var i = 0; i < lots.length; i++) {
          var l = lots[i]
          if (l.type === 'characterData') traduitTexte(l.target)
          // translate posé ou ôté après le texte : un nom de groupe qui redevient « Ton groupe » se traduit de nouveau.
          else if (l.attributeName === 'translate') parcourt(l.target)
          else if (l.type === 'attributes') traduitAttr(l.target, l.attributeName)
          else for (var j = 0; j < l.addedNodes.length; j++) parcourt(l.addedNodes[j])
        }
      })
      guet.observe(doc, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat('translate') })
    }
    function relit() {
      if (!branchee && courant.code === SOURCE) return
      accroche()
      parcourt(doc.documentElement)
      doc.documentElement.lang = courant.code
      // Ce qui se mesure (police ajustée à sa boîte) se remesure avec les nouveaux mots.
      try { win.dispatchEvent(new win.Event('resize')) } catch (e) { /* page qui se ferme */ }
    }
    var page = { doc: doc, relit: relit, laisse: laisse }
    pages.push(page)
    relit()
    return page
  }

  var api = {
    LANGUES: LANGUES, CODES: CODES, SOURCE: SOURCE, CLE: CLE, ATTRS: ATTRS,
    traducteur: traducteur, norme: norme, devine: devine, connue: connue, t: t,
    code: function () { return courant.code },
    locale: function () { return courant.locale },
    dictionnaire: function (code) { return dictionnaires[code || courant.code] || {} },
    choisir: choisir, charger: charger, brancher: brancher, pose: pose,
    surChange: function (fn) { ecoutes.add(fn); return function () { ecoutes.delete(fn) } },
    manques: function () { return courant.manques() },
  }
  root.ArcadianLangue = Object.freeze(api)
  if (typeof module === 'object' && module && module.exports) module.exports = root.ArcadianLangue
})(typeof globalThis !== 'undefined' ? globalThis : this)
