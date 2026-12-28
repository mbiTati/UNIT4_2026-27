/* Exercice suivi : une copie des réponses par exercice, contrôle du script, téléchargement */
(function (g) {
  "use strict";
  function nettoyer(s) {
    return s.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|\s)(--|#)(?=\s|$).*$/gm, "$1").replace(/'(?:[^'\\]|''|\\.)*'/g, "''");
  }
  function morceaux(corps) { // coupe aux virgules hors parenthèses
    var r = [], n = 0, d = 0, i;
    for (i = 0; i < corps.length; i++) {
      if (corps[i] === "(") n++; else if (corps[i] === ")") n--;
      else if (corps[i] === "," && n === 0) { r.push(corps.slice(d, i)); d = i + 1; }
    }
    r.push(corps.slice(d)); return r.map(function (x) { return x.trim(); });
  }
  function nom(x) { return x.replace(/`/g, "").split(".").pop().toLowerCase(); }
  function cols(x) { return x.split(",").map(function (c) { return nom(c.trim()); }); }
  function type(t) {
    var u = /\bunsigned\b/i.test(t) ? " UNSIGNED" : "";
    t = (t.match(/^[a-z]+(\s*\([^)]*\))?/i) || [""])[0].toUpperCase().replace(/\s/g, "").replace(/^INTEGER/, "INT").replace(/^(TINYINT|SMALLINT|MEDIUMINT|INT|BIGINT)\(\d+\)/, "$1").replace(/^BOOL(EAN)?$/, "TINYINT");
    return t + u;
  }
  function memeType(a, b) { var t = /^(VAR)?CHAR\(/; return a === b || (t.test(a) && t.test(b)); }
  function controler(sql) {
    var s = nettoyer(sql), res = [], tables = {}, ordre = [];
    function dit(ok, t) { res.push({ ok: ok, t: t }); }
    var cd = s.search(/\bCREATE\s+(DATABASE|SCHEMA)\b/i), use = s.search(/\bUSE\s+`?\w+/i), ct = s.search(/\bCREATE\s+TABLE\b/i);
    dit(cd >= 0, cd >= 0 ? "La base est créée avec CREATE DATABASE." : "Il manque CREATE DATABASE au début.");
    if (cd >= 0) {
      var nb = (s.slice(cd).match(/^CREATE\s+(?:DATABASE|SCHEMA)\s+(?:IF\s+NOT\s+EXISTS\s+)?`?(\w+)/i) || [])[1], nu = (s.match(/\bUSE\s+`?(\w+)/i) || [])[1];
      var bon = use > cd && (ct < 0 || use < ct) && nb && nu && nb.toLowerCase() === nu.toLowerCase();
      dit(!!bon, bon ? "USE choisit la bonne base avant les tables." : "Il manque USE, avec le nom de ta base, avant la première table.");
      var dd = s.search(/\bDROP\s+(DATABASE|SCHEMA)\s+IF\s+EXISTS\b/i);
      dit(dd >= 0 && dd < cd, dd >= 0 && dd < cd ? "Le script peut être relancé depuis le début." : "Ajoute DROP DATABASE IF EXISTS avant CREATE DATABASE : le script pourra être relancé.");
    }
    var o = (s.match(/\(/g) || []).length, f = (s.match(/\)/g) || []).length;
    dit(o === f, o === f ? "Chaque parenthèse ouverte est fermée." : "Parenthèses : " + o + " ouvertes, " + f + " fermées.");
    var re = /\bCREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(`?[\w.]+`?)\s*\(/ig, m;
    while ((m = re.exec(s))) {
      var i = re.lastIndex, n = 1;
      while (i < s.length && n > 0) { if (s[i] === "(") n++; else if (s[i] === ")") n--; i++; }
      var t = nom(m[1]), corps = s.slice(re.lastIndex, i - 1), fin = s.slice(i), T = { cols: {}, pk: [], fk: [], vide: false };
      if (!/^[^;(]*;/.test(fin) || /^[^;]*\bCREATE\b/i.test(fin.slice(0, (fin.indexOf(";") + 1) || undefined))) dit(false, "Table " + t + " : il manque le point-virgule à la fin.");
      morceaux(corps).forEach(function (l) {
        if (!l) { T.vide = true; return; }
        var x;
        if ((x = l.match(/^(?:CONSTRAINT\s+`?\w*`?\s+)?PRIMARY\s+KEY\s*\(([^)]*)\)/i))) { T.pk = cols(x[1]); return; }
        if ((x = l.match(/^(?:CONSTRAINT\s+`?\w*`?\s+)?FOREIGN\s+KEY\s*(?:`?\w+`?\s*)?\(([^)]*)\)\s*REFERENCES\s+(`?[\w.]+`?)\s*\(([^)]*)\)/i))) { T.fk.push([cols(x[1]), nom(x[2]), cols(x[3])]); return; }
        if (/^(CONSTRAINT|CHECK|UNIQUE|INDEX|KEY|FOREIGN|FULLTEXT)\b/i.test(l)) { if (/FOREIGN\s+KEY/i.test(l)) dit(false, "Table " + t + " : la clé étrangère est incomplète. Écris FOREIGN KEY (colonne) REFERENCES table(colonne)."); return; }
        if ((x = l.match(/^`?(\w+)`?\s+([\s\S]+)$/))) { T.cols[x[1].toLowerCase()] = type(x[2]); if (/\bPRIMARY\s+KEY\b/i.test(x[2])) T.pk = [x[1].toLowerCase()]; }
        else dit(false, "Table " + t + " : la ligne « " + l.slice(0, 40) + " » n'a pas de type.");
      });
      if (T.vide) dit(false, "Table " + t + " : il y a une virgule en trop.");
      if (tables[t]) dit(false, "La table " + t + " est créée deux fois.");
      if (!T.pk.length) dit(false, "Table " + t + " : il manque la clé primaire.");
      T.pk.forEach(function (c) { if (!T.cols[c]) dit(false, "Table " + t + " : la clé primaire cite " + c + ", mais cette colonne n'existe pas."); });
      tables[t] = T; ordre.push(t);
    }
    if (!ordre.length) { dit(false, "Aucune table trouvée."); return res; }
    var pbFk = 0, nbFk = 0;
    ordre.forEach(function (t, k) {
      tables[t].fk.forEach(function (x) {
        nbFk++;
        var j = ordre.indexOf(x[1]);
        if (j < 0) { pbFk++; dit(false, "Table " + t + " : elle désigne " + x[1] + ", qui n'existe pas dans ton script."); return; }
        if (j > k) { pbFk++; dit(false, "Crée " + x[1] + " avant " + t + " : l'enfant attend son parent."); }
        x[0].forEach(function (c, q) {
          var a = tables[t].cols[c], b = tables[x[1]].cols[x[2][q]];
          if (!a) { pbFk++; dit(false, "Table " + t + " : la clé étrangère cite " + c + ", mais cette colonne n'existe pas."); }
          else if (!b) { pbFk++; dit(false, "Table " + t + " : la colonne " + x[2][q] + " n'existe pas dans " + x[1] + "."); }
          else if (!memeType(a, b)) { pbFk++; dit(false, t + "." + c + " est en " + a + ", mais " + x[1] + "." + x[2][q] + " est en " + b + ". Il faut le même type."); }
        });
      });
    });
    dit(nbFk > 0, nbFk ? nbFk + " clé" + (nbFk > 1 ? "s étrangères trouvées" : " étrangère trouvée") + (pbFk ? ", avec " + pbFk + " problème" + (pbFk > 1 ? "s" : "") + "." : ", toutes correctes.") : "Aucune clé étrangère : tes tables ne sont pas reliées.");
    if (!pbFk && nbFk) dit(true, ordre.length + " tables, dans un ordre possible : " + ordre.join(", ") + ".");
    return res;
  }
  if (typeof module !== "undefined") { module.exports = controler; return; }
  var cas = document.getElementById("cas"), lien = document.getElementById("enonce"), champs = [].slice.call(document.querySelectorAll("textarea[data-q]"));
  var lire = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var cle = function (c) { return "u4:suivi:" + cas.value + ":" + c.getAttribute("data-q"); };
  var charge = false;
  function montrer() {
    charge = true;
    champs.forEach(function (c) { c.value = lire(cle(c)) || ""; c.dispatchEvent(new Event("input")); });
    charge = false;
    lien.href = cas.options[cas.selectedIndex].getAttribute("data-lien");
    [].forEach.call(document.querySelectorAll(".nomcas"), function (x) { x.textContent = cas.value; });
    document.getElementById("bilan").innerHTML = "";
  }
  if (cas.selectedIndex < 0) cas.selectedIndex = 0;
  champs.forEach(function (c) { c.addEventListener("input", function () { if (!charge) ecrire(cle(c), c.value); }); });
  cas.addEventListener("change", montrer); montrer();
  document.getElementById("verif").addEventListener("click", function () {
    var b = document.getElementById("bilan"), s = document.getElementById("s7").value, r = s.trim() ? controler(s) : [{ ok: false, t: "Écris d'abord ton script dans le cadre." }], n = r.filter(function (x) { return !x.ok; }).length;
    b.innerHTML = ""; var p = document.createElement("p"), u = document.createElement("ul");
    p.innerHTML = "<strong></strong>"; p.firstChild.textContent = n ? n + " point" + (n > 1 ? "s" : "") + " à corriger" : "Rien à signaler. Exécute maintenant le script dans HeidiSQL : c'est MySQL qui décide.";
    r.sort(function (a, c) { return a.ok - c.ok; }).forEach(function (x) { var l = document.createElement("li"); l.className = x.ok ? "ok" : "ko"; l.textContent = (x.ok ? "Bon : " : "À corriger : ") + x.t; u.appendChild(l); });
    b.appendChild(p); b.appendChild(u);
  });
  document.getElementById("telecharger").addEventListener("click", function () {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["SET NAMES utf8mb4;\n" + document.getElementById("s7").value + "\n"], { type: "application/sql" }));
    a.download = cas.value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") + ".sql";
    a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
})(this);
