/* Labo SQL : base SQLite exécutée dans le navigateur (sql.js, licence MIT).
   Rien n'est envoyé sur Internet. Les défis comparent une empreinte du résultat. */
(function (root) {
  function norm(v) {
    if (v === null || v === undefined) return "\u2205";
    if (typeof v === "number") return String(Math.round(v * 100) / 100);
    return String(v).trim();
  }
  function empreinte(rows, ordre) {
    var l = rows.map(function (r) { return r.map(norm).join("\u241F"); });
    if (!ordre) l.sort();
    var s = l.join("\u241E"), a = 0xdeadbeef, b = 0x41c6ce57;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }
  function ouvrir(SQL, script) {
    var db = new SQL.Database(), j = function (d) { return Date.parse(String(d).slice(0, 10) + "T00:00:00Z") / 864e5; };
    /* fonctions MySQL absentes de SQLite */
    db.create_function("DATEDIFF", function (a, b) { return a === null || b === null ? null : j(a) - j(b); });
    db.create_function("YEAR", function (d) { return d === null ? null : +String(d).slice(0, 4); });
    db.create_function("MONTH", function (d) { return d === null ? null : +String(d).slice(5, 7); });
    db.run(script);
    return db;
  }
  root.Labo = { empreinte: empreinte, ouvrir: ouvrir };
  if (typeof document === "undefined") return;

  var $ = function (i) { return document.getElementById(i); }, SQL, db, courant = -1;
  var T = root.DEFIS, zone = $("sqlTxt"), out = $("sqlOut"), msg = $("sqlMsg"), faits = {};
  try { faits = JSON.parse(localStorage.getItem("u4:labo") || "{}"); } catch (e) {}

  function table(r) {
    var w = document.createElement("div"); w.className = "tw";
    var t = document.createElement("table"), h = t.insertRow();
    r.columns.forEach(function (c) { var x = document.createElement("th"); x.textContent = c; h.appendChild(x); });
    r.values.forEach(function (l) { var tr = t.insertRow(); l.forEach(function (v) { var d = tr.insertCell(); d.textContent = v === null ? "NULL" : v; if (v === null) d.className = "nul"; }); });
    w.appendChild(t); return w;
  }
  function erreur(m) {
    m = String(m.message || m);
    var a = "";
    if (/FOREIGN KEY/.test(m)) a = "La clé étrangère a protégé la base : le lien n'existe pas, ou la ligne est encore utilisée.";
    else if (/UNIQUE/.test(m)) a = "Cette valeur existe déjà et doit être unique.";
    else if (/CHECK/.test(m)) a = "Une règle CHECK a refusé la valeur.";
    else if (/NOT NULL/.test(m)) a = "Une colonne obligatoire est vide.";
    else if (/no such column/.test(m)) a = "Colonne inconnue : vérifie l'orthographe et l'alias.";
    else if (/no such table/.test(m)) a = "Table inconnue : regarde le schéma.";
    else if (/ambiguous/.test(m)) a = "La colonne existe dans plusieurs tables : ajoute l'alias devant.";
    else if (/syntax/.test(m)) a = "Erreur d'écriture : regarde juste avant le mot indiqué.";
    return "Erreur : " + m + (a ? ". " + a : "");
  }
  function dire(t, k) { msg.textContent = t; msg.className = k || ""; }
  function fks() { db.run("PRAGMA foreign_keys=ON"); }
  function reset() { if (db) db.close(); db = ouvrir(SQL, root.BASE); }
  function lancer() {
    var q = zone.value.trim(); out.textContent = "";
    if (!q) { dire("Écris une requête.", "ko"); return; }
    var defi = T[courant], res;
    if (defi) reset();
    fks();
    try { res = db.exec(q); } catch (e) { dire(erreur(e), "ko"); return; }
    res.forEach(function (r) { out.appendChild(table(r)); });
    var der = res[res.length - 1], nb = der ? der.values.length : 0;
    if (!defi) { dire(der ? nb + " ligne(s)." : "Requête exécutée. " + db.getRowsModified() + " ligne(s) modifiée(s).", "ok"); return; }
    var vu = defi.v ? (db.exec(defi.v)[0] || { columns: [], values: [] }) : (der || { columns: [], values: [] });
    if (defi.v && !res.length) { var p = document.createElement("p"); p.textContent = "Table après ta requête :"; out.appendChild(p); out.appendChild(table(vu)); }
    if (empreinte(vu.values, defi.o) === defi.e) {
      faits[courant] = 1; try { localStorage.setItem("u4:labo", JSON.stringify(faits)); } catch (e) {}
      dire("Défi réussi.", "ok"); liste();
    } else if (defi.v) dire("La requête s'exécute, mais la table n'est pas dans l'état attendu.", "ko");
    else if (vu.columns.length !== defi.k) dire("Il faut " + defi.k + " colonne(s), tu en affiches " + vu.columns.length + ".", "ko");
    else if (vu.values.length !== defi.l) dire("Il faut " + defi.l + " ligne(s), tu en obtiens " + vu.values.length + ".", "ko");
    else dire("Bon nombre de lignes et de colonnes, mais le contenu ou l'ordre diffère de la demande.", "ko");
  }
  function choisir(i) {
    courant = i; out.textContent = ""; dire("");
    var d = T[i];
    $("defiTitre").textContent = d ? "Défi " + (i + 1) + " · " + d.c : "Mode libre";
    $("defiTxt").textContent = d ? d.t : "Écris les requêtes que tu veux. Tes modifications restent jusqu'à la remise à zéro ou au prochain défi.";
    $("defiAide").hidden = !d; $("aideTxt").textContent = d ? d.h : ""; $("defiAide").open = false;
    liste();
  }
  function liste() {
    var b = $("defis"); b.textContent = "";
    var n = 0, g = "";
    T.forEach(function (d, i) {
      if (d.n !== g) { g = d.n; var h = document.createElement("div"); h.className = "grp"; h.textContent = g; b.appendChild(h); }
      var x = document.createElement("button"); x.type = "button"; x.textContent = i + 1;
      x.setAttribute("aria-label", "Défi " + (i + 1) + (faits[i] ? ", réussi" : "")); x.setAttribute("aria-pressed", i === courant);
      if (faits[i]) { x.classList.add("fait"); n++; }
      x.addEventListener("click", function () { choisir(i); zone.focus(); }); b.appendChild(x);
    });
    $("score").textContent = n + " défi(s) réussi(s) sur " + T.length;
  }
  $("btnRun").addEventListener("click", lancer);
  $("btnLibre").addEventListener("click", function () { choisir(-1); });
  $("btnReset").addEventListener("click", function () { reset(); out.textContent = ""; dire("La base est revenue à son état de départ.", "ok"); });
  zone.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); lancer(); } });
  initSqlJs().then(function (S) { SQL = S; reset(); $("btnRun").disabled = false; choisir(0); },
    function () { dire("Le labo n'a pas pu démarrer. Recharge la page ou essaie un autre navigateur.", "ko"); });
})(typeof window === "undefined" ? globalThis : window);
