/* Labo SQL animé, partie 3 : l'écran.
   Dans une page : <div data-labo-anime data-exo="c2"></div>
   ou            : <div data-labo-anime data-base="cinema" data-code="SELECT titre FROM film;"></div>
   ou            : <div data-labo-anime="menu"></div> (tous les exercices et l'essai libre)
   Rien n'est envoyé sur Internet : la base vit dans le navigateur. */
(function () {
"use strict";
var ICI = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*$/, ""), SC = window.LaboScenes, h = SC.h, promesse = null, compte = 0;
var CALME = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
function lire(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function garder(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function script(u) { return new Promise(function (ok, ko) { var s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = ko; document.head.appendChild(s); }); }
function sql() { return promesse || (promesse = (window.initSqlJs ? Promise.resolve() : script(ICI + "../sql-wasm-inline.js")).then(function () { return window.initSqlJs(); })); }
function el(n, c, t) { var e = document.createElement(n); if (c) e.className = c; if (t !== undefined) e.textContent = t; return e; }
function pl(n, s, p) { return n + " " + (n > 1 ? p || s + "s" : s); }

/* Ce que la scène d'erreur doit montrer, lu dans la base */
function completer(e, B) {
  if (!B) return e; function T(n) { return n && B.table(n); } function noms(t) { return t ? t.cols.map(function (c) { return c.nom; }) : []; } function lignes(t) { return t ? B.lignes(t).map(function (l) { return l.v; }) : []; }
  var t = T(e.insert ? e.insert.T : e.photoT && e.photoT.nom); if (t) e.colsT = noms(t);
  if (e.orph) { t = T(e.orph.ref); e.colsP = noms(t); e.lignesP = lignes(t); }
  if (e.retient) { t = T(e.retient.enfant); e.colsE = noms(t); var i = e.colsE.indexOf(e.retient.cols[0]), L = lignes(t); e.lignesE = L.filter(function (v) { return String(v[i]) === String(e.retient.val); }); if (!e.lignesE.length) e.lignesE = L; }
  if (e.tableAbsente) e.tables = B.noms();
  return e;
}
/* Morceau de code autour d'une zone, avec la zone marquée */
function marquer(src, a, b, za, zb) { if (za === undefined || za === null || zb <= a || za >= b) return h(src.slice(a, b)); za = Math.max(a, za); zb = Math.min(b, zb); return h(src.slice(a, za)) + "<mark>" + h(src.slice(za, zb)) + "</mark>" + h(src.slice(zb, b)); }
function autour(src, a, b) { var d = src.lastIndexOf("\n", Math.max(0, a - 1)), f = src.indexOf("\n", b); d = d < 0 ? 0 : (src.lastIndexOf("\n", Math.max(0, d - 1)) + 1); if (f < 0) f = src.length; var g = src.indexOf("\n", f + 1); f = g < 0 ? src.length : g; if (b <= a) b = Math.min(src.length, a + 1); return marquer(src, d, f, a, b).replace(/<mark>(\s*)<\/mark>/, "<mark>ici</mark>$1"); }

/* ---------- vérifier un exercice : on regarde le résultat, jamais le texte ---------- */
function verifier(x, R, M) {
  var V = x.v, e = R.erreur, B = M.cur, k, i;
  if (V.code) {
    if (!e) return { ok: false, t: "MySQL a tout accepté.", d: "Ici, le but est de provoquer l'erreur " + V.code + "." };
    if (e.code !== V.code) return { ok: false, t: "C'est une erreur, mais pas celle demandée.", d: "Tu as provoqué l'erreur " + e.code + ". On cherche l'erreur " + V.code + "." };
    return { ok: true };
  }
  if (e) return { ok: false, t: "L'animation s'est arrêtée sur une erreur.", d: "Lis l'explication, corrige, puis relance." };
  if (V.base) { if (!M.bases[V.base]) return { ok: false, t: "La base " + V.base + " n'existe pas encore." }; if (!B || B.nom.toLowerCase() !== V.base) return { ok: false, t: "La base existe, mais elle n'est pas ouverte.", d: "Une instruction ouvre une base avant de travailler dedans." }; }
  if (V.tables) for (i = 0; i < V.tables.length; i++) { k = structure(V.tables[i], B); if (k) return { ok: false, t: k }; }
  if (V.refuse) for (i = 0; i < V.refuse.length; i++) { k = M.executer(V.refuse[i][0], { muet: true }); if (!k.erreur) return { ok: false, t: V.refuse[i][1] }; }
  if (V.accepte) for (i = 0; i < V.accepte.length; i++) { k = M.executer(V.accepte[i][0], { muet: true }); if (k.erreur) return { ok: false, t: V.accepte[i][1] }; }
  if (V.etat) for (i = 0; i < V.etat.length; i++) { k = M.executer(V.etat[i].q, { muet: true }); if (k.erreur || LaboMoteur.empreinte(k.dernier.values, false) !== V.etat[i].e) return { ok: false, t: V.etat[i].m }; }
  if (V.res) {
    var d = R.dernier; if (!d) return { ok: false, t: "Aucun résultat à lire.", d: "Termine par une requête SELECT." };
    if (d.columns.length !== V.nc) return { ok: false, t: "Ta réponse a " + pl(d.columns.length, "colonne") + ", il en faut " + V.nc + ".", d: "Relis la liste des colonnes demandées." };
    if (d.values.length !== V.nl) return { ok: false, t: "Ta réponse a " + pl(d.values.length, "ligne") + ", il en faut " + V.nl + ".", d: d.values.length > V.nl ? "Il y a des lignes en trop : regarde à quelle étape de l'animation elles restent." : "Il manque des lignes : regarde à quelle étape de l'animation elles disparaissent." };
    if (LaboMoteur.empreinte(d.values, !!V.ordre) !== V.res) return LaboMoteur.empreinte(d.values, false) === V.sans ? { ok: false, t: "Les bonnes lignes sont là, mais pas dans le bon ordre." } : { ok: false, t: "Le nombre de lignes est juste, mais pas toutes les valeurs.", d: "Vérifie les colonnes, leur ordre et ta condition." };
  }
  return { ok: true };
}
function structure(A, B) {
  var T = B && B.table(A.nom), i, c, f; if (!T) return "La table " + A.nom + " n'existe pas encore.";
  for (i = 0; i < A.cols.length; i++) { var a = A.cols[i]; c = LaboMoteur.colDe(T, a[0]); if (!c) return "Il manque la colonne " + a[0] + " dans " + A.nom + "."; if (a[1] && a[1].split("|").indexOf(c.fam) < 0) return "La colonne " + a[0] + " n'a pas le bon type."; if (a[2] === "nn" && !c.nn && T.pk.indexOf(c.nom) < 0) return "La colonne " + a[0] + " doit être obligatoire."; if (a[2] === "auto" && !c.auto) return "MySQL doit numéroter " + a[0] + " tout seul."; }
  if (A.pk && T.pk.map(function (x) { return x.toLowerCase(); }).sort().join() !== A.pk.slice().sort().join()) return T.pk.length ? "La clé primaire de " + A.nom + " n'est pas la bonne." : "La table " + A.nom + " n'a pas de clé primaire.";
  for (i = 0; i < (A.fks || []).length; i++) { f = A.fks[i]; if (!T.fks.some(function (g) { return g.cols.join().toLowerCase() === f[0] && g.ref.toLowerCase() === f[1]; })) return "Il manque le trait entre " + A.nom + "." + f[0] + " et " + f[1] + "."; }
  return null;
}

/* ---------- un labo ---------- */
function Labo(z, o) {
  var id = "la" + (++compte), S = [], pos = 0, joue = false, minuteur = null, R = null, moteur = null, x = o.exo || null, vit = lire("labo-anime-vitesse") || 1;
  z.classList.add("la"); z.innerHTML = "";
  var tete = el("div", "la-exo"), cadre = el("div", "la-cadre" + (o.large ? " deux" : "")), ed = el("div", "la-ed"), sc = el("div", "la-scene"), verdict = el("div", "la-verdict"); verdict.hidden = true; verdict.setAttribute("role", "status");
  z.append(tete, cadre, verdict); cadre.append(ed, sc);
  var lab = el("label", "", "Ton code SQL"), ta = el("textarea"); lab.htmlFor = ta.id = id + "t"; ta.spellcheck = false; ta.setAttribute("autocapitalize", "off"); ta.setAttribute("autocomplete", "off");
  var barre = el("div", "la-barre"), go = el("button", "pr", "Lancer et animer"), raz = el("button", "", "Recommencer"), voir = el("button", "", "Voir les tables"), aide = el("p", "la-aide", "Raccourci : Ctrl + Entrée. À chaque lancement, la base repart de zéro.");
  [go, raz, voir].forEach(function (b) { b.type = "button"; }); barre.append(go, raz, voir); ed.append(lab, ta, barre, aide);

  function cle() { return "labo-anime-" + (x ? x.id : o.cle || "libre-" + o.base); }
  function depart() { return x ? x.dep || "" : o.code || ""; }
  function poser(oo) {
    o = Object.assign(o, oo); x = o.exo || null; stop(); S = []; verdict.hidden = true; ta.classList.remove("err");
    tete.innerHTML = x ? "<h3>" + h(x.t) + '</h3><div class="q">' + x.q + "</div>" + (x.ind ? '<details class="la-indice"><summary>Un indice</summary><p>' + x.ind + "</p></details>" : "") : "";
    var g = lire(cle()); ta.value = g !== null && o.memoire !== false ? g : depart(); voir.hidden = !(x ? x.base : o.base); accueil();
  }
  function accueil() { sc.className = "la-scene"; sc.innerHTML = '<p class="la-depart">Lance ton code : l\'animation apparaît ici, une étape après l\'autre.</p>'; }
  function moteurPret() { return sql().then(function (q) { if (!moteur) { moteur = new LaboMoteur.Moteur(q, window.LABO_BASES || {}); } return moteur; }); }
  function panne() { promesse = null; sc.innerHTML = '<p class="la-depart">Le labo ne s\'est pas chargé. Vérifie ta connexion, puis relance.</p>'; }
  function lancer() {
    stop(); verdict.hidden = true; go.disabled = true; go.textContent = "Chargement…"; garder(cle(), ta.value);
    return moteurPret().then(function (M) {
      M.charger(x ? x.base : o.base || null); R = M.executer(ta.value); S = []; var notes = R.notes.slice();
      R.etapes.forEach(function (et) {
        notes = notes.concat(et.notes || []);
        et.scenes.forEach(function (s) { var r = SC.rendre(s), z = s.zone; r.a = et.a; r.b = et.b; r.za = z && z.a; r.zb = z && z.b; S.push(r); });
      });
      if (R.erreur) { var e = completer(R.erreur, M.cur), r = SC.erreur(e); var et = R.etapes[R.etapes.length - 1]; r.a = et ? et.a : 0; r.b = et ? Math.max(et.b, e.b || 0) : ta.value.length; r.za = e.a; r.zb = e.b; if (!r.html) r.html = '<pre class="la-gros">' + autour(R.src, e.a || 0, e.b || 0) + "</pre>"; S.push(r); }
      var V = x ? verifier(x, R, M) : null; S.notes = notes.filter(function (n, i) { return notes.indexOf(n) === i; }); S.verdict = V;
      if (V && V.ok) { var f = lire("labo-anime-faits") || {}; f[x.id] = 1; garder("labo-anime-faits", f); }
      if (!S.length) { S.push({ titre: "Rien à animer", texte: "Écris au moins une instruction SQL, puis relance.", html: "", t: 0, a: 0, b: 0 }); S.verdict = null; }
      construire(); montrer(0); joue = !CALME; bouton(); suite();
      if (innerWidth < 900 || !o.large) sc.scrollIntoView({ behavior: CALME ? "auto" : "smooth", block: "nearest" });
    }).catch(function (e) { if (window.console) console.error(e); panne(); }).then(function () { go.disabled = false; go.textContent = "Lancer et animer"; });
  }
  var B = {};
  function construire() {
    sc.innerHTML = '<pre class="la-bande"></pre><div class="la-jauge"><i></i></div><div class="la-corps"><div class="la-tete"><b></b><span></span></div><p class="la-leg" aria-live="polite"></p><div class="la-sup"></div><div class="la-vue" tabindex="0" role="group" aria-label="Animation"></div></div><div class="la-ctl"></div>';
    ["bande", "jauge", "tete", "leg", "sup", "vue", "ctl"].forEach(function (k) { B[k] = sc.querySelector(".la-" + k); });
    [["prec", "Précédent"], ["pause", "Pause"], ["suiv", "Suivant"], ["fin", "Aller à la fin"]].forEach(function (d) { var b = el("button", "", d[1]); b.type = "button"; B[d[0]] = b; B.ctl.append(b); });
    var l = el("label"), s = el("select"); [[1.8, "lente"], [1, "normale"], [0.5, "rapide"]].forEach(function (v) { var p = el("option", "", v[1]); p.value = v[0]; s.append(p); }); s.value = vit; l.append("Vitesse", s); B.pos = el("span", "pos"); B.ctl.append(l, B.pos);
    s.onchange = function () { vit = +s.value; garder("labo-anime-vitesse", vit); z.style.setProperty("--v", vit); montrer(pos); if (joue) suite(); };
    B.prec.onclick = function () { stop(); montrer(pos - 1); }; B.suiv.onclick = function () { stop(); montrer(pos + 1); }; B.fin.onclick = function () { stop(); montrer(S.length - 1); };
    B.pause.onclick = function () { if (joue) { stop(); B.vue.classList.add("la-pause"); } else { joue = true; bouton(); montrer(pos >= S.length - 1 ? 0 : pos); suite(); } };
    if (S.notes && S.notes.length) { var u = el("ul", "la-notes"); S.notes.forEach(function (n) { var li = el("li", "", typeof n === "string" ? n : n.texte || n.t || ""); if (li.textContent) u.append(li); }); if (u.children.length) sc.append(u); }
    z.style.setProperty("--v", vit);
  }
  function montrer(n) {
    pos = Math.max(0, Math.min(S.length - 1, n)); var s = S[pos], m; sc.className = "la-scene" + (s.erreur ? " ko" : "");
    B.bande.innerHTML = marquer(ta.value === R.src ? ta.value : R.src, s.a, s.b, s.za, s.zb); m = B.bande.querySelector("mark"); B.bande.scrollTop = m ? Math.max(0, m.offsetTop - 50) : 0;
    B.tete.firstChild.textContent = s.titre; B.tete.lastChild.textContent = s.erreur && s.code ? "erreur MySQL " + s.code : "";
    B.leg.textContent = s.texte; B.sup.innerHTML = s.erreur ? (s.conseil ? '<p class="la-cons"><strong>À essayer :</strong> ' + h(s.conseil) + "</p>" : "") + '<div class="la-barre"><button type="button" class="aller">Voir dans mon code</button></div>' + (s.my ? '<details class="la-my"><summary>Ce que dit MySQL</summary><code>' + (s.code ? "ERROR " + s.code + " : " : "") + h(s.my) + "</code></details>" : "") : "";
    if (s.erreur) { B.sup.querySelector(".aller").onclick = function () { aller(s.za, s.zb); }; ta.classList.add("err"); }
    B.vue.innerHTML = s.html; B.vue.classList.remove("la-pause"); if (s.apres) s.apres(B.vue);
    B.jauge.firstChild.style.transform = "scaleX(" + (pos + 1) / S.length + ")"; B.pos.textContent = "Étape " + (pos + 1) + " sur " + S.length; B.prec.disabled = !pos; B.suiv.disabled = B.fin.disabled = pos >= S.length - 1;
    if (pos === S.length - 1) { fini(); bouton(); }
  }
  function suite() { clearTimeout(minuteur); if (!joue) return; if (pos >= S.length - 1) { stop(); return; } var s = S[pos]; minuteur = setTimeout(function () { montrer(pos + 1); suite(); }, (s.t * vit + Math.max(1.2, s.texte.length * 0.032) * (0.4 + 0.6 * vit)) * 1000); }
  function stop() { joue = false; clearTimeout(minuteur); if (B.pause) bouton(); }
  function bouton() { if (!B.pause) return; B.pause.textContent = joue ? "Pause" : pos >= S.length - 1 ? "Revoir" : "Continuer"; }
  function fini() {
    var V = S.verdict; if (!V) return; verdict.hidden = false; verdict.className = "la-verdict" + (V.ok ? " ok" : "");
    verdict.innerHTML = V.ok ? "<b>✓ Réussi</b>" + (x.ok || "") : "<b>" + h(V.t) + "</b>" + h(V.d || "");
    if (V.ok && o.reussi) o.reussi(x, verdict);
  }
  function aller(a, b) { if (ta.value !== R.src) { ta.focus(); return; } ta.focus(); ta.setSelectionRange(a, b > a ? b : a + 1); var li = ta.value.slice(0, a).split("\n").length; ta.scrollTop = Math.max(0, li * 24 - 90); ta.scrollIntoView({ behavior: CALME ? "auto" : "smooth", block: "center" }); }
  go.onclick = lancer; ta.onkeydown = function (e) { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (!go.disabled) lancer(); } };
  ta.oninput = function () { ta.classList.remove("err"); garder(cle(), ta.value); };
  raz.onclick = function () { stop(); ta.value = depart(); garder(cle(), ta.value); ta.classList.remove("err"); verdict.hidden = true; accueil(); };
  voir.onclick = function () {
    stop(); verdict.hidden = true;
    moteurPret().then(function (M) {
      M.charger(x ? x.base : o.base); sc.className = "la-scene"; sc.innerHTML = '<div class="la-corps"><div class="la-tete"><b>Les tables de la base ' + h(M.cur.nom) + '</b></div><div class="la-vue"></div></div>'; var P = M.cur.noms().map(function (n) { return M.cur.table(n); });
      sc.querySelector(".la-vue").innerHTML = '<div class="la-pile">' + P.map(function (t) { var L = M.cur.lignes(t); return SC.tableau({ titre: t.nom, sous: pl(L.length, "ligne"), cols: t.cols.map(function (c) { return c.nom; }), pk: t.pk, L: L.slice(0, 5).map(function (l) { return { v: l.v }; }), reste: L.length - 5, pied: t.fks.length ? '<div class="la-reste">' + t.fks.map(function (f) { return h(f.cols.join(", ") + " renvoie à " + f.ref + "." + f.refCols.join(", ")); }).join("<br>") + "</div>" : "" }); }).join("") + "</div>";
    }).catch(panne);
  };
  poser({}); this.poser = poser; this.lancer = lancer; this.zone = z;
}

/* ---------- page entière : menu des exercices et essai libre ---------- */
function Menu(z) {
  var X = window.LABO_EXOS, m = el("nav", "la la-menu"), d = el("div"); m.setAttribute("aria-label", "Exercices"); z.append(m, d);
  var L = new Labo(d, { large: true, exo: X.exos[0], reussi: function (x, v) { peindre(); var n = X.exos[X.exos.indexOf(x) + 1]; if (n) { var b = el("button", "", "Exercice suivant"), w = el("div", "la-barre"); b.type = "button"; b.onclick = function () { choisir(n.id); }; w.append(b); v.append(w); } } }), cour = X.exos[0].id;
  function peindre() {
    var f = lire("labo-anime-faits") || {}, n = X.exos.filter(function (x) { return f[x.id]; }).length, s = "<p><strong>" + n + " sur " + X.exos.length + "</strong> exercices réussis. Tes réussites restent sur ton ordinateur.</p>";
    X.groupes.forEach(function (g) { s += "<h3>" + h(g[1]) + "</h3><ul>" + X.exos.filter(function (x) { return x.g === g[0]; }).map(function (x) { return '<li><button type="button" data-id="' + x.id + '"' + (f[x.id] ? ' class="fait"' : "") + (x.id === cour ? ' aria-current="true"' : "") + ">" + h(x.t) + "</button></li>"; }).join("") + "</ul>"; });
    s += "<h3>Essai libre</h3><ul>" + X.libres.map(function (b) { return '<li><button type="button" data-id="libre-' + b.cle + '"' + (cour === "libre-" + b.cle ? ' aria-current="true"' : "") + ">" + h(b.t) + "</button></li>"; }).join("") + "</ul>"; m.innerHTML = s;
  }
  function choisir(id, muet) {
    var x = X.exos.filter(function (q) { return q.id === id; })[0], b = X.libres.filter(function (q) { return "libre-" + q.cle === id; })[0]; if (!x && !b) return; cour = id; peindre();
    L.poser(x ? { exo: x } : { exo: null, base: b.base, code: b.code, cle: id }); if (muet) return; try { history.replaceState(null, "", "#" + id); } catch (e) {} L.zone.scrollIntoView({ behavior: CALME ? "auto" : "smooth", block: "start" });
  }
  m.addEventListener("click", function (e) { var b = e.target.closest("button[data-id]"); if (b) choisir(b.getAttribute("data-id")); });
  peindre(); if (location.hash.length > 1) choisir(decodeURIComponent(location.hash.slice(1)));
  window.addEventListener("hashchange", function () { choisir(decodeURIComponent(location.hash.slice(1))); });
}
function monter(z) {
  if (z.laboPret) return; z.laboPret = true; if (z.getAttribute("data-labo-anime") === "menu") { Menu(z); return; }
  var x = z.getAttribute("data-exo"); if (x) { x = window.LABO_EXOS.exos.filter(function (q) { return q.id === x; })[0]; if (!x) return; }
  new Labo(z, { exo: x || null, base: z.getAttribute("data-base"), code: z.getAttribute("data-code") || "", memoire: !!x, cle: "page-" + location.pathname.split("/").pop() + "-" + compte });
}
function tout() { [].forEach.call(document.querySelectorAll("[data-labo-anime]"), monter); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tout); else tout();
window.LaboAnime = { monter: monter };
})();
