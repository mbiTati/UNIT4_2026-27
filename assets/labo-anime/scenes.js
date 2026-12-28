/* Labo SQL animé, partie 2 : les scènes. Chaque scène est une petite page HTML animée en CSS. */
(function (root) {
"use strict";
var MAX = 10;
function h(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function low(s) { return String(s).toLowerCase(); }
function val(v) { return v === null || v === undefined ? '<i class="nul">NULL</i>' : h(v); }
function pl(n, s, p) { return n + " " + (n > 1 ? p || s + "s" : s); }
function dl(s) { return "--d:" + (Math.round(s * 100) / 100) + "s"; }
var CLE = '<svg class="la-cle" viewBox="0 0 20 12" aria-hidden="true"><path d="M6 1a5 5 0 1 0 4.6 7H13v3h3V8h3V5h-8.4A5 5 0 0 0 6 1Zm0 3.2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Z"/></svg>';

/* ---------- tableaux de données ---------- */
/* L : [{v: [...], c: classe, d: délai, tag: texte, key, cc: {colonne: classe}, avant: {colonne: ancienne valeur}}] */
function tableau(o) {
  var s = '<div class="la-t ' + (o.classe || "") + '"' + (o.d !== undefined ? ' style="' + dl(o.d) + '"' : "") + '><div class="la-tn">' + h(o.titre) + (o.sous ? " <span>" + h(o.sous) + "</span>" : "") + "</div><table><thead><tr>" + (o.verdict ? "<th></th>" : "");
  o.cols.forEach(function (c, i) { s += "<th" + (o.lum && o.lum[i] ? ' class="lum"' : "") + (o.dcol ? ' style="' + dl(o.dcol * i) + '"' : "") + ">" + (o.pk && o.pk.indexOf(c) >= 0 ? CLE : "") + h(c) + "</th>"; });
  s += "</tr></thead><tbody>";
  o.L.forEach(function (l) {
    s += '<tr class="' + (l.c || "") + '"' + (l.key !== undefined ? ' data-k="' + h(l.key) + '"' : "") + ' style="' + dl(l.d || 0) + (l.y !== undefined ? ";--y:" + l.y + "px" : "") + '">' + (o.verdict ? '<td class="la-v">' + (l.ok ? "✓" : "✗") + "</td>" : "");
    l.v.forEach(function (v, i) { s += '<td class="' + (o.lum && o.lum[i] ? "lum " : "") + ((l.cc && l.cc[i]) || "") + '"' + (o.dcol ? ' style="' + dl(o.dcol * i) + '"' : "") + ">" + (l.avant && i in l.avant ? "<s>" + val(l.avant[i]) + "</s> <b>" + val(v) + "</b>" : val(v)) + "</td>"; });
    s += "</tr>";
  });
  if (!o.L.length) s += '<tr class="la-vide"><td colspan="' + (o.cols.length + (o.verdict ? 1 : 0)) + '">aucune ligne</td></tr>';
  s += "</tbody></table>" + (o.reste > 0 ? '<div class="la-reste">et ' + pl(o.reste, "autre ligne", "autres lignes") + "</div>" : "") + (o.pied || "") + "</div>";
  return s;
}
/* Garde au plus n lignes, d'abord celles qui comptent, dans l'ordre */
function choisir(L, n, important) {
  if (L.length <= n) return L.map(function (x, i) { return i; });
  var imp = [], aut = []; L.forEach(function (x, i) { (important && important(x, i) ? imp : aut).push(i); });
  var q = imp.slice(0, aut.length ? n - Math.min(2, aut.length) : n); return q.concat(aut.slice(0, n - q.length)).sort(function (a, b) { return a - b; });
}

/* ---------- schéma des tables ---------- */
function niveaux(plan) {
  var N = {}, par = {}; plan.forEach(function (t) { par[low(t.nom)] = t; });
  function niv(t, vu) { var k = low(t.nom); if (k in N) return N[k]; if (vu[k]) return 0; vu[k] = 1; var m = 0; t.fks.forEach(function (f) { var p = par[low(f.ref)]; if (p && p !== t) m = Math.max(m, niv(p, vu) + 1); }); return (N[k] = m); }
  plan.forEach(function (t) { niv(t, {}); }); return N;
}
function visibles(plan, noms) { /* quand il y a beaucoup de tables, on montre seulement les voisines */
  if (plan.length <= 5) return { oui: plan, non: [] };
  var g = {}; noms.forEach(function (n) { g[low(n)] = 1; });
  plan.forEach(function (t) { if (noms.some(function (n) { return low(n) === low(t.nom); })) t.fks.forEach(function (f) { g[low(f.ref)] = 1; }); });
  return { oui: plan.filter(function (t) { return g[low(t.nom)]; }), non: plan.filter(function (t) { return !g[low(t.nom)]; }) };
}
function blocTable(t, o) {
  o = o || {}; var fk = {}; (t.fks || []).forEach(function (f) { f.cols.forEach(function (c) { fk[low(c)] = 1; }); });
  var s = '<div class="la-b ' + (o.c || "") + '" data-t="' + h(low(t.nom)) + '" style="' + dl(o.d || 0) + '"><div class="la-bn">' + h(t.nom) + "</div><ul>";
  var L = t.cols.slice(); if (t.enCours && L.indexOf(t.enCours) < 0 && o.enCours) L.push(t.enCours);
  L.forEach(function (c, i) {
    var pk = t.pk.indexOf(c.nom) >= 0, faux = o.err && low(o.err) === low(c.nom) || (o.enCours && t.enCours === c);
    s += '<li data-c="' + h(low(c.nom)) + '" class="' + (pk ? "pk " : "") + (fk[low(c.nom)] ? "fk " : "") + (faux ? "ko " : "") + (o.neuves && o.neuves.indexOf(c.nom) >= 0 ? "neuve " : "") + '" style="' + dl((o.d || 0) + (o.pas ? 0.5 + i * o.pas : 0)) + '">' + (pk ? CLE : "") + "<span>" + h(c.nom) + "</span><em>" + (c.type ? h(root.LaboMoteur.nomType(c)) : "?") + "</em></li>";
  });
  if (o.absente) s += '<li class="ko" data-c="' + h(low(o.absente)) + '"><span>' + h(o.absente) + "</span><em>absente</em></li>";
  return s + "</ul></div>";
}
/* o.blocs : options par table ; o.fantome : table visée mais absente ; o.traits : [{de, col, vers, vcol, c, d}] */
function schema(plan, o) {
  var v = visibles(plan, o.noms), N = niveaux(v.oui), G = [], s = '<div class="la-plan">';
  v.oui.forEach(function (t) { var n = N[low(t.nom)]; if (o.fantome && low(t.nom) === low(o.noms[0])) n = Math.max(1, n); (G[n] = G[n] || []).push(blocTable(t, o.blocs && o.blocs[low(t.nom)])); });
  if (o.fantome) (G[0] = G[0] || []).push('<div class="la-b fantome" data-t="' + h(low(o.fantome)) + '" style="' + dl(1.1) + '"><div class="la-bn">' + h(o.fantome) + " ?</div><ul><li>cette table n'existe pas</li></ul></div>");
  G = G.filter(Boolean); G.forEach(function (c) { s += '<div class="la-col">' + c.join("") + "</div>"; });
  s += '<svg class="la-traits" aria-hidden="true"></svg></div>' + (v.non.length ? '<p class="la-autres">Autres tables de la base : ' + v.non.map(function (t) { return h(t.nom); }).join(", ") + "</p>" : "");
  var T = []; v.oui.forEach(function (t) { (t.fks || []).forEach(function (f) { if (o.cache && o.cache(t, f)) return; T.push({ de: t.nom, col: f.cols[0], vers: f.ref, vcol: f.refCols[0], c: "calme" }); }); });
  return { html: s, apres: function (el) { tracer(el.querySelector(".la-plan"), T.concat(o.traits || [])); } };
}
/* Réduit un dessin trop large pour l'écran, sans descendre sous 70 % */
function ajuster(z) { z.style.zoom = ""; var l = z.parentNode.clientWidth - 4, k = z.scrollWidth > l ? Math.max(0.7, l / z.scrollWidth) : 1; if (k < 1) z.style.zoom = k; return k; }
function tracer(z, T) {
  if (!z) return; z.classList.add("la-mesure"); var k0 = ajuster(z), svg = z.querySelector("svg.la-traits"), R = z.getBoundingClientRect(), s = "";
  function boite(t, c) { var b = [].filter.call(z.querySelectorAll(".la-b"), function (x) { return x.getAttribute("data-t") === low(t); })[0]; if (!b) return null; var li = c && [].filter.call(b.querySelectorAll("li"), function (x) { return x.getAttribute("data-c") === low(c); })[0], r = (li || b.querySelector(".la-bn")).getBoundingClientRect(), B = b.getBoundingClientRect(); return { g: (B.left - R.left) / k0, d: (B.right - R.left) / k0, y: (r.top - R.top + r.height / 2) / k0 }; }
  svg.setAttribute("width", z.scrollWidth); svg.setAttribute("height", z.scrollHeight);
  T.forEach(function (t) {
    var a = boite(t.de, t.col), b = boite(t.vers, t.vcol); if (!a || !b) return; var p, xa, xb;
    if (b.d <= a.g) { xa = a.g; xb = b.d; } else if (a.d <= b.g) { xa = a.d; xb = b.g; } else { xa = a.d; xb = b.d; }
    if (xa === a.d && xb === b.d) { var m = Math.max(xa, xb) + 26; p = "M" + xa + " " + a.y + " C" + m + " " + a.y + " " + m + " " + b.y + " " + xb + " " + b.y; }
    else { if (t.c === "rate") xb += (xa - xb) * 0.35; var k = (xb - xa) / 2; p = "M" + xa + " " + a.y + " C" + (xa + k) + " " + a.y + " " + (xb - k) + " " + b.y + " " + xb + " " + b.y; }
    s += '<path class="' + (t.c || "") + '" pathLength="1" d="' + p + '" style="' + dl(t.d || 0) + '"/>' + (t.c === "rate" ? '<text class="rate" x="' + xb + '" y="' + (b.y + 5) + '" style="' + dl((t.d || 0) + 0.8) + '">✗</text>' : '<circle class="' + (t.c || "") + '" cx="' + xb + '" cy="' + b.y + '" r="4" style="' + dl((t.d || 0) + 0.7) + '"/>');
  });
  z.classList.remove("la-mesure"); svg.innerHTML = s;
}
/* Traits entre deux tableaux de données */
function relier(z, P) {
  z.classList.add("la-mesure"); var k0 = ajuster(z), svg = z.querySelector("svg.la-traits"), R = z.getBoundingClientRect(), s = "", G = z.querySelectorAll("[data-cote=g] tr[data-k]"), D = z.querySelectorAll("[data-cote=d] tr[data-k]");
  function de(L, k) { return [].filter.call(L, function (x) { return x.getAttribute("data-k") === String(k); })[0]; }
  svg.setAttribute("width", z.scrollWidth); svg.setAttribute("height", z.scrollHeight);
  P.forEach(function (p) { var a = de(G, p.g), b = de(D, p.d); if (!a || !b) return; var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), x1 = (ra.right - R.left) / k0, y1 = (ra.top - R.top + ra.height / 2) / k0, x2 = (rb.left - R.left) / k0, y2 = (rb.top - R.top + rb.height / 2) / k0; s += '<path class="' + (p.c || "") + '" pathLength="1" d="M' + x1 + " " + y1 + " C" + (x1 + (x2 - x1) / 2) + " " + y1 + " " + (x1 + (x2 - x1) / 2) + " " + y2 + " " + x2 + " " + y2 + '" style="' + dl(p.t) + '"/>'; });
  z.classList.remove("la-mesure"); svg.innerHTML = s;
}

/* ---------- lignes jointes ---------- */
function colsJointes(D, n) { var L = []; for (var s = 0; s < n; s++) D.vues[s].forEach(function (c) { L.push({ s: s, c: c, k: s + "|" + D.srcs[s].cols[c], nom: n > 1 ? D.srcs[s].alias + "." + D.srcs[s].cols[c] : D.srcs[s].cols[c] }); }); return L; }
function index(D) { if (!D.par) D.par = D.srcs.map(function (s) { var o = {}; s.lignes.forEach(function (l) { o[l.id] = l.v; }); return o; }); return D.par; }
function valeurs(D, C, t) { var P = index(D); return C.map(function (c) { var l = t[c.s] === null ? null : P[c.s][t[c.s]]; return l ? l[c.c] : null; }); }
function nomSrc(s) { return s.nom + (s.alias !== s.nom ? " (" + s.alias + ")" : ""); }
function etiquette(D, t, noms) { /* un texte qui aide à reconnaître la ligne, pris hors des colonnes du groupe */
  var P = index(D), trouve = null;
  t.forEach(function (id, s) { if (id === null || trouve !== null) return; D.srcs[s].cols.forEach(function (c, i) { var v = P[s][id][i]; if (trouve === null && typeof v === "string" && !/^\d{4}-\d\d-\d\d/.test(v) && !noms.some(function (g) { return low(g).split(".").pop() === low(c); })) trouve = v; }); });
  return trouve !== null ? trouve : t.indexOf(null) >= 0 ? "NULL" : "ligne " + t[0];
}
function boites(s, verdict) {
  var G = s.groupes, n = Math.min(G.length, 9), pas = Math.min(0.5, 4 / n), o = '<div class="la-groupes">', rg = s.noms.map(function (x) { return x; });
  for (var i = 0; i < n; i++) {
    var g = G[i], d = i * pas;
    o += '<div class="la-g ' + (verdict ? (g.ok ? "ok" : "non") : "") + '" style="' + dl(d) + '"><div class="la-gn">' + (s.tout ? "Toutes les lignes" : g.cle.map(function (v, k) { return "<small>" + h(rg[k]) + "</small> " + val(v); }).join("<br>")) + "</div>";
    g.tup.slice(0, 5).forEach(function (t, k) { o += '<span class="la-puce" style="' + dl(d + 0.25 + k * 0.12) + '">' + h(etiquette(s.data, t, rg)) + "</span>"; });
    o += '<div class="la-gc">' + (verdict ? (g.ok ? "✓ gardé, " : "✗ écarté, ") : "") + pl(g.tup.length, "ligne") + "</div></div>";
  }
  return { html: o + "</div>" + (G.length > n ? '<div class="la-reste">et ' + (G.length - n) + " autres groupes</div>" : ""), t: n * pas + 1.2 };
}
function bacs(noms, actif, cls) { return '<div class="la-bases">' + noms.map(function (n) { return '<div class="la-base ' + (n === actif ? cls || "neuve" : "") + '"><svg viewBox="0 0 80 74" aria-hidden="true"><path d="M4 14v46c0 6 16 10 36 10s36-4 36-10V14"/><ellipse cx="40" cy="14" rx="36" ry="10"/><path d="M4 30c0 6 16 10 36 10s36-4 36-10M4 46c0 6 16 10 36 10s36-4 36-10"/></svg><b>' + h(n) + "</b></div>"; }).join("") + "</div>"; }

/* À gauche d'une jointure : les colonnes du ON, puis les textes, trois au plus */
function utiles3(L, s, D) {
  if (L.length <= 3) return L; function note(c) { if (s.colsOn.indexOf(c.k) >= 0) return 0; var l = D.srcs[c.s].lignes[0]; return l && typeof l.v[c.c] === "string" && !/^\d{4}-/.test(l.v[c.c]) ? 1 : 2; }
  var q = L.map(function (c, i) { return { c: c, i: i, n: note(c) }; }).sort(function (a, b) { return a.n - b.n || a.i - b.i; }).slice(0, 3); return q.sort(function (a, b) { return a.i - b.i; }).map(function (x) { return x.c; });
}
/* ---------- une fonction par sorte de scène : {titre, texte, html, t: durée en secondes, apres} ---------- */
var S = {
  base: function (s) { return { titre: "CREATE DATABASE", texte: "La base " + s.nom + " est créée. Elle est vide, et pas encore ouverte.", html: bacs(s.bases, s.nom), t: 1.2 }; },
  ouvrir: function (s) { return { titre: "USE", texte: "La base " + s.nom + " est ouverte. La suite se passe dedans.", html: bacs(s.bases, s.nom, "ouverte"), t: 1 }; },
  finbase: function (s) { return { titre: "DROP DATABASE", texte: "La base " + s.nom + " est effacée, avec toutes ses tables.", html: bacs(s.bases.concat([s.nom]), s.nom, "part"), t: 1.4 }; },
  rien: function (s) { return { titre: "Rien ne bouge", texte: s.texte, html: '<p class="la-mot calme">' + h(s.texte) + "</p>", t: 0.6 }; },
  tx: function (s) { return { titre: s.mot, texte: s.texte, html: '<p class="la-mot">' + h(s.mot) + "</p>", t: 0.8 }; },
  hors: function (s) { return { titre: s.titre, texte: s.texte + " " + s.conseil, html: '<p class="la-mot calme">À essayer dans MySQL</p>', t: 1, hors: true }; },
  table: function (s) {
    var T = s.plan.filter(function (t) { return t.nom === s.nom; })[0], b = {}, n = T.cols.length, pas = Math.min(0.45, 3.5 / n); b[low(s.nom)] = { c: "neuve", pas: pas };
    var r = schema(s.plan, { noms: [s.nom], blocs: b, cache: function (t) { return t.nom === s.nom; } });
    return { titre: "CREATE TABLE", texte: "Le bloc " + s.nom + " apparaît, avec " + pl(n, "colonne") + "." + (T.pk.length ? " La clé marque " + (T.pk.length > 1 ? "la clé primaire, faite de " + T.pk.length + " colonnes" : "la clé primaire : " + T.pk[0]) + "." : ""), html: r.html, apres: r.apres, t: 0.8 + n * pas };
  },
  lien: function (s) {
    var T = s.plan.filter(function (t) { return t.nom === s.nom; })[0], f = T.fks[s.i], r = schema(s.plan, { noms: [s.nom], cache: function (t, g) { return t.nom === s.nom && t.fks.indexOf(g) >= s.i; }, traits: [{ de: s.nom, col: f.cols[0], vers: f.ref, vcol: f.refCols[0], c: "neuf", d: 0.3 }] });
    return { titre: "FOREIGN KEY", texte: "Le trait relie " + s.nom + "." + f.cols.join(", ") + " à " + f.ref + "." + f.refCols.join(", ") + ". Une valeur absente de " + f.ref + " sera refusée." + (f.del === "CASCADE" ? " Effacer une ligne de " + f.ref + " effacera aussi ses lignes de " + s.nom + "." : ""), html: r.html, apres: r.apres, t: 1.6 };
  },
  alter: function (s) { var b = {}; b[low(s.nom)] = { neuves: s.neuves }; var r = schema(s.plan, { noms: [s.nom], blocs: b }); return { titre: "ALTER TABLE", texte: s.neuves.length ? "La table " + s.nom + " change : " + s.neuves.join(", ") + "." : "La structure de " + s.nom + " est modifiée.", html: r.html, apres: r.apres, t: 1.2 }; },
  fintable: function (s) { var b = {}; b[low(s.nom)] = { c: "part" }; var r = schema(s.plan, { noms: [s.nom], blocs: b, cache: function (t) { return t.nom === s.nom; } }); return { titre: "DROP TABLE", texte: "La table " + s.nom + " disparaît, avec toutes ses lignes.", html: r.html, apres: r.apres, t: 1.4 }; },
  index: function (s) { var b = {}; b[low(s.table)] = { neuves: s.cols }; var r = schema(s.plan, { noms: [s.table], blocs: b }); return { titre: "CREATE INDEX", texte: "L'index " + s.nom + " range " + s.table + "." + s.cols.join(", ") + " comme l'index d'un livre : MySQL retrouve plus vite les lignes. Le résultat des requêtes ne change pas.", html: r.html, apres: r.apres, t: 1.2 }; },
  vue: function (s) { return { titre: "CREATE VIEW", texte: "La vue " + s.nom + " garde la requête, pas les données. Elle s'utilise ensuite comme une table.", html: tableau({ titre: s.nom, sous: "vue", classe: "vue", cols: s.res.columns, L: s.res.values.slice(0, MAX).map(function (v) { return { v: v }; }), reste: s.res.values.length - MAX }), t: 1.2 }; },
  viser: function (s) {
    var n = s.ids.length, q = choisir(s.lignes, 12, function (l) { return s.ids.indexOf(l.id) >= 0; });
    return { titre: "WHERE", texte: n ? "Avant de " + (s.quoi === "DELETE" ? "effacer" : "modifier") + ", MySQL cherche les lignes visées : " + n + " sur " + s.lignes.length + "." : "Aucune ligne ne correspond. Rien ne sera " + (s.quoi === "DELETE" ? "effacé." : "modifié."), html: tableau({ titre: s.nom, cols: s.cols, pk: s.pk, verdict: true, L: q.map(function (i, k) { var ok = s.ids.indexOf(s.lignes[i].id) >= 0; return { v: s.lignes[i].v, ok: ok, c: ok ? "oui" : "non", d: 0.3 + k * 0.15 }; }), reste: s.lignes.length - q.length }), t: 0.6 + q.length * 0.15 };
  },
  donnees: function (s) {
    var L = s.apres.map(function (l) { return { id: l.id, v: l.v, c: s.plus.indexOf(l.id) >= 0 ? "tombe" : s.chg[l.id] ? "change" : "" }; });
    s.avant.forEach(function (l) { if (s.moins.indexOf(l.id) >= 0) L.push({ id: l.id, v: l.v, c: "part" }); }); L.sort(function (a, b) { return a.id - b.id; });
    var P = {}; s.avant.forEach(function (l) { P[l.id] = l.v; }); var q = choisir(L, 12, function (l) { return l.c; }), k = 0, nc = Object.keys(s.chg).length, tx = [];
    if (s.plus.length) tx.push(pl(s.plus.length, "ligne tombe", "lignes tombent") + " dans la table " + s.nom + "."); if (nc) tx.push(pl(nc, "ligne change", "lignes changent") + " dans la table " + s.nom + "."); if (s.moins.length) tx.push(pl(s.moins.length, "ligne disparaît", "lignes disparaissent") + " de la table " + s.nom + ".");
    return { titre: s.plus.length ? "INSERT" : nc ? "UPDATE" : "DELETE", texte: tx.join(" ") + (s.avant.length || s.plus.length ? " Elle en contient maintenant " + s.apres.length + "." : ""), html: tableau({ titre: s.nom, sous: pl(s.apres.length, "ligne"), cols: s.cols, pk: s.pk, L: q.map(function (i) { var l = L[i], o = { v: l.v, c: l.c, d: l.c ? 0.3 + 0.35 * k++ : 0 }; if (l.c === "change") { o.avant = {}; s.chg[l.id].forEach(function (c) { o.avant[c] = P[l.id][c]; }); } return o; }), reste: L.length - q.length }), t: 0.9 + k * 0.35 };
  },
  from: function (s) { var a = s.data.srcs[0]; return { titre: "FROM", texte: "MySQL commence par FROM, même si SELECT est écrit avant. Il ouvre " + a.nom + " : " + pl(a.lignes.length, "ligne") + ".", html: tableau({ titre: nomSrc(a), cols: a.cols, pk: a.pk, L: a.lignes.slice(0, MAX).map(function (l, i) { return { v: l.v, c: "entre", d: i * 0.06 }; }), reste: a.lignes.length - MAX }), t: 0.9 }; },
  join: function (s) {
    var D = s.data, B = D.srcs[s.i], n = s.i, CG = utiles3(colsJointes(D, n), s, D), cap = s.seul ? 6 : 8, garde = s.kind === "left", gardeD = s.kind === "right";
    var kg = function (t) { return t.slice(0, n).join(","); }, lies = {}, rl = {}; s.tup.forEach(function (t) { if (t[n] !== null && t.slice(0, n).some(function (x) { return x !== null; })) { lies[kg(t)] = 1; rl[t[n]] = 1; } });
    var qg = choisir(s.avant, cap, function (t, i) { return i < cap - 2 || !lies[kg(t)]; }), vg = {}; qg.forEach(function (i) { vg[kg(s.avant[i])] = 1; });
    var utiles = {}; s.tup.forEach(function (t) { if (vg[kg(t)] && t[n] !== null) utiles[t[n]] = 1; });
    var qd = choisir(B.lignes, cap, function (l) { return utiles[l.id]; }), vd = {}; qd.forEach(function (i) { vd[B.lignes[i].id] = 1; });
    var P = s.tup.filter(function (t) { return vg[kg(t)] && vd[t[n]]; }), pas = Math.min(0.55, 5 / Math.max(1, P.length)), tl = {}, fin = 0.5 + P.length * pas;
    P.forEach(function (t, i) { tl[t.join(",")] = 0.5 + i * pas; });
    var LG = qg.map(function (i) { var t = s.avant[i], ok = lies[kg(t)]; return { key: kg(t), v: valeurs(D, CG, t), c: ok ? "" : garde ? "seule" : "rejet", d: fin }; });
    var LD = qd.map(function (i) { var l = B.lignes[i], ok = rl[l.id]; return { key: l.id, v: D.vues[n].map(function (c) { return l.v[c]; }), c: ok ? "" : gardeD ? "seule" : "rejet", d: fin }; });
    var CR = colsJointes(D, n + 1), LR = []; s.tup.forEach(function (t) { var k = t.join(","); if (k in tl) LR.push({ v: valeurs(D, CR, t), c: "entre", d: tl[k] + 0.35 }); else if (t[n] === null && vg[kg(t)] || (gardeD && vd[t[n]] && t[0] === null)) LR.push({ v: valeurs(D, CR, t), c: "entre seule", d: fin + 0.3 }); });
    LR = LR.slice(0, 12); var seulG = s.avant.filter(function (t) { return !lies[kg(t)]; }).length, seulD = B.lignes.filter(function (l) { return !rl[l.id]; }).length;
    var tx = s.seul ? "Aucune condition ne relie les tables : chaque ligne se colle à toutes les autres. Résultat : " + pl(s.tup.length, "ligne") + "." : garde ? "Chaque ligne de gauche cherche ses partenaires dans " + B.nom + ". " + (seulG ? pl(seulG, "ligne reste seule : LEFT JOIN la garde", "lignes restent seules : LEFT JOIN les garde") + ", avec NULL à droite." : "Toutes en trouvent au moins un.") : gardeD ? "RIGHT JOIN garde toutes les lignes de " + B.nom + "." + (seulD ? " " + pl(seulD, "reste seule", "restent seules") + ", avec NULL à gauche." : "") : (s.tup.length ? "Les lignes qui correspondent se rejoignent. " : "Aucune ligne ne correspond. ") + (seulG + seulD ? pl(seulG + seulD, "ligne sans partenaire est écartée.", "lignes sans partenaire sont écartées.") : "Toutes ont un partenaire.");
    var lum = function (L) { return L.map(function (c) { return s.colsOn.indexOf(c.k) >= 0; }); }, html = '<div class="la-jo"><div data-cote="g">' + tableau({ titre: n > 1 ? "Lignes déjà réunies" : nomSrc(D.srcs[0]), cols: CG.map(function (c) { return c.nom; }), lum: lum(CG), L: LG, reste: s.avant.length - LG.length }) + '</div><div data-cote="d">' + tableau({ titre: nomSrc(B), cols: D.vues[n].map(function (c) { return B.cols[c]; }), lum: D.vues[n].map(function (c) { return s.colsOn.indexOf(n + "|" + B.cols[c]) >= 0; }), L: LD, reste: B.lignes.length - LD.length }) + '</div><svg class="la-traits" aria-hidden="true"></svg></div>' + tableau({ titre: "Résultat de la jointure", sous: pl(s.tup.length, "ligne"), classe: "res", cols: CR.map(function (c) { return c.nom; }), L: LR, reste: s.tup.length - LR.length });
    return { titre: { inner: "JOIN", left: "LEFT JOIN", right: "RIGHT JOIN", cross: "CROSS JOIN" }[s.kind], texte: tx, html: html, t: fin + 1.2, apres: function (el) { relier(el.querySelector(".la-jo"), P.map(function (t) { return { g: kg(t), d: t[n], t: tl[t.join(",")] }; })); } };
  },
  where: function (s) {
    var D = s.data, C = colsJointes(D, D.srcs.length), ok = {}; s.apres.forEach(function (t) { ok[t.join(",")] = 1; }); var q = choisir(s.avant, 12, function (t, i) { return ok[t.join(",")] && i > 11 || i < 8; }), pas = Math.min(0.3, 3.2 / Math.max(1, q.length));
    return { titre: "WHERE", texte: "WHERE teste les lignes une par une. Il en garde " + s.apres.length + " sur " + s.avant.length + "." + (s.apres.length ? "" : " La condition n'est vraie pour aucune ligne."), html: tableau({ titre: D.srcs.length > 1 ? "Lignes réunies" : nomSrc(D.srcs[0]), verdict: true, cols: C.map(function (c) { return c.nom; }), lum: C.map(function (c) { return s.cols.indexOf(c.k) >= 0; }), L: q.map(function (i, k) { var t = s.avant[i], y = !!ok[t.join(",")]; return { v: valeurs(D, C, t), ok: y, c: y ? "oui" : "non", d: 0.3 + k * pas }; }), reste: s.avant.length - q.length }), t: 0.8 + q.length * pas };
  },
  group: function (s) { var b = boites(s); return { titre: s.tout ? "Calcul sur tout" : "GROUP BY", texte: s.tout ? "Sans GROUP BY, toutes les lignes vont dans un seul groupe. Le résultat aura une seule ligne." : "Les lignes qui ont la même valeur vont dans la même boîte : " + pl(s.groupes.length, "boîte") + ", donc au plus " + pl(s.groupes.length, "ligne") + " dans le résultat.", html: b.html, t: b.t }; },
  having: function (s) { var b = boites(s, true), n = s.groupes.filter(function (g) { return g.ok; }).length; return { titre: "HAVING", texte: "HAVING teste les boîtes, une fois les calculs faits. Il en garde " + n + " sur " + s.groupes.length + ".", html: b.html, t: b.t }; },
  sous: function (s) { return { titre: s.nom ? "WITH" : "Sous-requête", texte: s.texte, html: s.res.values.length === 1 && s.res.columns.length === 1 ? '<p class="la-mot"><small>' + h(s.res.columns[0]) + "</small>" + val(s.res.values[0][0]) + "</p>" : tableau({ titre: s.nom || "Réponse de la sous-requête", sous: pl(s.res.values.length, "ligne"), classe: "vue", cols: s.res.columns, L: s.res.values.slice(0, MAX).map(function (v, i) { return { v: v, c: "entre", d: i * 0.08 }; }), reste: s.res.values.length - MAX }), t: 1.2 }; },
  select: function (s) { var pas = Math.min(0.5, 2.5 / s.cols.length); return { titre: "SELECT", texte: "SELECT choisit les colonnes à afficher : " + s.cols.join(", ") + ".", html: tableau({ titre: "Colonnes choisies", classe: "res", cols: s.cols, dcol: pas, L: s.rows.slice(0, MAX).map(function (v) { return { v: v }; }), reste: s.rows.length - MAX }), t: 0.8 + pas * s.cols.length }; },
  distinct: function (s) { var n = s.garde.filter(Boolean).length, q = choisir(s.rows, 12, function (r, i) { return !s.garde[i]; }); return { titre: "DISTINCT", texte: s.rows.length - n ? "Les doublons sont enlevés : " + s.rows.length + " lignes deviennent " + n + "." : "Il n'y avait aucun doublon.", html: tableau({ titre: "Résultat", classe: "res", cols: s.cols, L: q.map(function (i, k) { return { v: s.rows[i], c: s.garde[i] ? "" : "part", d: 0.4 + k * 0.12 }; }), reste: s.rows.length - q.length }), t: 2 }; },
  order: function (s) { var ch = s.de.some(function (d, i) { return d !== i; }); return { titre: "ORDER BY", texte: ch ? "Les lignes changent de place pour se ranger." : "Les lignes étaient déjà dans le bon ordre.", html: tableau({ titre: "Résultat trié", classe: "res", cols: s.cols, L: s.rows.slice(0, 12).map(function (v, i) { return { v: v, c: "bouge", y: Math.max(-8, Math.min(8, s.de[i] - i)) * 33, d: 0.4 + i * 0.05 }; }), reste: s.rows.length - 12 }), t: 2 }; },
  limit: function (s) { var n = s.final.length, dbt = 0, k1 = JSON.stringify(s.final[0]); for (var i = 0; i < s.rows.length; i++) if (JSON.stringify(s.rows[i]) === k1) { dbt = i; break; } return { titre: "LIMIT", texte: "LIMIT garde " + pl(n, "ligne") + " sur " + s.rows.length + ".", html: tableau({ titre: "Résultat", classe: "res", cols: s.cols, L: s.rows.slice(0, Math.max(12, Math.min(dbt + n, 16))).map(function (v, j) { return { v: v, c: j >= dbt && j < dbt + n ? "" : "part", d: 0.4 + j * 0.05 }; }), reste: Math.max(0, s.rows.length - 12) }), t: 1.8 }; },
  union: function (s) { return { titre: s.mot, texte: "Les résultats s'empilent : " + s.parts.map(function (p) { return p.res.values.length; }).join(" + ") + " lignes." + (s.mot === "UNION" ? " UNION enlève les doublons : il reste " + s.res.values.length + " lignes." : ""), html: '<div class="la-pile">' + s.parts.map(function (p, i) { return tableau({ titre: "Requête " + (i + 1), sous: pl(p.res.values.length, "ligne"), cols: p.res.columns, d: i * 0.6, classe: "glisse", L: p.res.values.slice(0, 6).map(function (v) { return { v: v }; }), reste: p.res.values.length - 6 }); }).join("") + "</div>", t: 0.8 + s.parts.length * 0.6 }; },
  resultat: function (s) { var n = s.res.values.length; return { titre: "Résultat", texte: n ? "Voici le résultat : " + pl(n, "ligne") + "." : "La requête est correcte, mais aucune ligne ne correspond.", html: tableau({ titre: "Résultat", sous: pl(n, "ligne"), classe: "res fini", cols: s.res.columns, L: s.res.values.slice(0, 60).map(function (v) { return { v: v }; }), reste: n - 60 }), t: 0.8 }; }
};

/* ---------- l'erreur, montrée à l'endroit où elle bloque ---------- */
function sceneErreur(e) {
  var o = { titre: e.titre, texte: e.texte, conseil: e.conseil, code: e.code, my: e.my, erreur: true, t: 1.8, html: "" }, r, b = {}, f = e.vueFk, P;
  function blocs(L, manque) { return '<div class="la-plan"><div class="la-col ligne">' + L.map(function (x) { return blocTable({ nom: x.alias + (x.nom && x.alias !== x.nom ? " (" + x.nom + ")" : ""), cols: x.cols.map(function (c) { return { nom: c, type: "" }; }), pk: [], fks: [] }, { err: e.doubleCol }); }).join("").replace(/<em>\?<\/em>/g, "") + "</div></div>" + (manque ? '<p class="la-cherche">' + h(manque) + "</p>" : ""); }
  function ligneRefusee(I, extra) { return { v: I.cols.map(function (c, i) { return I.bruts[i] === undefined ? null : I.bruts[i]; }).concat(I.bruts.slice(I.cols.length)), c: "refus", d: 0.4, cc: (function () { var q = {}; I.cols.forEach(function (c, i) { if (e.colErr && low(c) === low(e.colErr) || (e.doublon && e.doublon.cols.map(low).indexOf(low(c)) >= 0)) q[i] = "faux"; }); return q; })() }; }
  if (e.retenue) { r = schema(e.plan, { noms: [e.retenue.nom, e.retenue.par], blocs: (b[low(e.retenue.nom)] = { c: "secoue" }, b), cache: function (t, g) { return low(g.ref) === low(e.retenue.nom); }, traits: [].concat.apply([], e.plan.map(function (t) { return t.fks.filter(function (g) { return low(g.ref) === low(e.retenue.nom); }).map(function (g) { return { de: t.nom, col: g.cols[0], vers: g.ref, vcol: g.refCols[0], c: "tendu" }; }); })) }); }
  else if (e.existe && e.plan) { b[low(e.existe)] = { c: "secoue" }; r = schema(e.plan, { noms: [e.existe], blocs: b }); }
  else if (e.partiel && (e.partiel.cols.length || e.partiel.enCours)) {
    var T = e.partiel; P = (e.plan || []).filter(function (t) { return low(t.nom) !== low(T.nom); }); var nT = { nom: T.nom, cols: T.cols, pk: T.pk, fks: f ? T.fks.slice(0, Math.max(0, T.fks.indexOf(f))) : [], enCours: T.enCours };
    var cible = f && f.ref && P.concat([T]).filter(function (t) { return low(t.nom) === low(f.ref); })[0], pas = Math.min(0.35, 2 / Math.max(1, T.cols.length));
    b[low(T.nom)] = { c: "neuve casse", pas: pas, enCours: true, err: f ? f.cols && f.cols[0] : e.colErr, absente: e.colAbsente };
    if (cible && cible !== T && f.refCols && !root.LaboMoteur.colDe(cible, f.refCols[0])) b[low(cible.nom)] = { absente: f.refCols[0] };
    r = schema(P.concat([nT]), { noms: [T.nom].concat(cible ? [cible.nom] : []), blocs: b, fantome: f && !cible ? f.ref : null, traits: f && f.cols ? [{ de: T.nom, col: f.cols[0], vers: f.ref, vcol: f.refCols && f.refCols[0], c: "rate", d: 0.8 + T.cols.length * pas }] : [] }); o.t = 2 + T.cols.length * pas;
  } else if (e.insert) {
    var I = e.insert, L = (e.photoT ? e.photoT.l : []), dbl = e.doublon, q = [], CI = I.cols;
    if (e.photoT && e.colsT) { var pos = CI.map(function (c) { return e.colsT.map(low).indexOf(low(c)); }), ix = function (l) { return dbl && dbl.cols.every(function (c, k) { var z = e.colsT.map(low).indexOf(low(c)); return low(l.v[z]) === low(dbl.val[k]); }); }; var qi = choisir(L, 5, ix); q = qi.map(function (i) { return { v: pos.map(function (z) { return z < 0 ? null : L[i].v[z]; }), c: ix(L[i]) ? "pareil" : "" }; }); }
    var nb = Math.max(CI.length, I.bruts.length), cols = CI.slice(); while (cols.length < nb) cols.push("en trop ?"); q.forEach(function (l) { while (l.v.length < nb) l.v.push(""); }); var rf = ligneRefusee(I); while (rf.v.length < nb) rf.v.push(null);
    o.html = tableau({ titre: I.T, cols: cols, L: q.concat([rf]), reste: Math.max(0, L.length - 5) });
    if (e.orph) o.html = '<div class="la-pile cote">' + o.html + parent(e.orph) + "</div>";
  } else if (e.visees) {
    var qv = choisir(e.photoT.l, 6, function (l) { return e.visees.indexOf(l.id) >= 0; }); o.html = tableau({ titre: e.photoT.nom, cols: e.colsT || e.photoT.l[0].v.map(function (v, i) { return ""; }), L: qv.map(function (i) { var l = e.photoT.l[i]; return { v: l.v, c: e.visees.indexOf(l.id) >= 0 ? "secoue" : "" }; }), reste: e.photoT.l.length - qv.length });
    if (e.retient) o.html = '<div class="la-pile cote">' + o.html + tableau({ titre: e.retient.enfant, sous: "retient la ligne", cols: e.colsE, L: e.lignesE.slice(0, 6).map(function (v) { return { v: v, c: "tient" }; }), reste: e.lignesE.length - 6, lum: e.colsE.map(function (c) { return e.retient.cols.indexOf(c) >= 0; }) }) + "</div>";
    if (e.orph) o.html = '<div class="la-pile cote">' + o.html + parent(e.orph) + "</div>";
  } else if (e.sousRes) o.html = tableau({ titre: "Réponse de la sous-requête", sous: pl(e.sousRes.values.length, "ligne"), classe: "vue casse", cols: e.sousRes.columns, L: e.sousRes.values.slice(0, 8).map(function (v) { return { v: v, c: "secoue" }; }), reste: e.sousRes.values.length - 8 });
  else if (e.colsSrc && e.colsSrc.length) o.html = blocs(e.colsSrc, e.doubleCol ? null : (/'([^']*)'/.exec(e.my) || [])[1] + " ?");
  else if (e.tableAbsente && e.tables) o.html = '<div class="la-puces">' + e.tables.map(function (t) { return "<span>" + h(t) + "</span>"; }).join("") + '</div><p class="la-cherche">' + h(e.tableAbsente) + " ?</p>";
  function parent(R) { return tableau({ titre: R.ref, sous: "table visée", cols: e.colsP, lum: e.colsP.map(function (c) { return R.refCols.indexOf(c) >= 0; }), L: e.lignesP.slice(0, 7).map(function (v) { return { v: v }; }), reste: e.lignesP.length - 7, pied: '<div class="la-reste ko">' + h(R.refCols.join(", ") + " = " + R.val) + " : introuvable</div>" }); }
  if (r) { o.html = r.html; o.apres = r.apres; }
  return o;
}
root.LaboScenes = { rendre: function (s) { return S[s.k](s); }, erreur: sceneErreur, tableau: tableau, h: h };
})(window);
