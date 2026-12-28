/* Labo SQL animé, partie 1 : le moteur.
   Lit le code de l'élève (écrit pour MySQL), l'exécute avec SQLite dans le navigateur (sql.js, licence MIT)
   et rend une liste de scènes à animer. Rien n'est envoyé sur Internet.
   Les espaces, les retours à la ligne et les majuscules des mots SQL ne comptent jamais. */
(function (root) {
"use strict";

/* ---------- petits outils ---------- */
function sansAccent(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
function dist(a, b) {
  a = sansAccent(a); b = sansAccent(b);
  var d = [], i, j;
  for (i = 0; i <= a.length; i++) d[i] = [i];
  for (j = 0; j <= b.length; j++) d[0][j] = j;
  for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
function proche(mot, liste) {
  var best = null, bd = 99;
  liste.forEach(function (l) { var x = dist(mot, l); if (x < bd) { bd = x; best = l; } });
  var max = mot.length <= 3 ? 1 : mot.length <= 6 ? 2 : 3;
  return best && bd <= max && bd < mot.length ? best : null;
}
function low(s) { return String(s).toLowerCase(); }
function idq(s) { return '"' + String(s).replace(/"/g, '""') + '"'; }
function strq(s) { return "'" + String(s).replace(/'/g, "''") + "'"; }
function ens(s) { var o = {}; s.split(" ").forEach(function (x) { o[x] = 1; }); return o; }
function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function plat(L) { return [].concat.apply([], L); }

/* Une erreur expliquée : code et message de MySQL, titre, explication, conseil, endroit du code */
function Err(o) { this.sql = true; for (var k in o) this[k] = o[k]; }
function ko(o) { throw new Err(o); }
var SYN = "You have an error in your SQL syntax";
function syn(titre, texte, conseil, t) {
  ko({ code: 1064, my: SYN, titre: titre, texte: texte, conseil: conseil || "", a: t ? t.a : null, b: t ? t.b : null, syntaxe: true });
}
function hors(titre, texte, conseil) { ko({ hors: true, titre: titre, texte: texte, conseil: conseil || "Essaie-la dans HeidiSQL ou MySQL Workbench." }); }

/* ---------- découpage en mots ---------- */
function lex(src) {
  var T = [], notes = [], i = 0, n = src.length, c, j, v;
  function add(t, a, b, val) { T.push({ t: t, v: val, u: t === "w" ? val.toUpperCase() : val, a: a, b: b }); }
  function arret(a, b, titre, texte, conseil) { return { toks: T, notes: notes, err: { code: 1064, my: SYN, syntaxe: true, a: a, b: b, titre: titre, texte: texte, conseil: conseil } }; }
  while (i < n) {
    c = src[i];
    if (/[\s\u200B\uFEFF]/.test(c)) { i++; continue; }
    if (c === "#" || (c === "-" && src[i + 1] === "-")) {
      if (c === "-" && src[i + 2] && !/\s/.test(src[i + 2])) {
        if (/[\d(]/.test(src[i + 2])) { add("o", i, i + 1, "-"); i++; continue; }
        notes.push("Dans MySQL, un commentaire demande un espace après les deux tirets : « -- texte ».");
      }
      while (i < n && src[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && src[i + 1] === "*") { j = src.indexOf("*/", i + 2); i = j < 0 ? n : j + 2; continue; }
    if (c === "'" || c === '"' || c === "`") {
      j = i + 1; v = "";
      for (;;) {
        if (j >= n) {
          var prev = T[T.length - 1], pp = T[T.length - 2], apos = c === "'" && prev && prev.t === "w" && pp && pp.t === "s" && pp.b === prev.a;
          return arret(apos ? pp.a : i, apos ? prev.b : Math.min(n, i + 30), c === "`" ? "Une apostrophe inversée n'est pas refermée" : "Un texte n'est pas refermé",
            apos ? "L'apostrophe à l'intérieur du texte a fermé le texte trop tôt." : "Le texte commence ici, mais on ne trouve pas le signe qui le ferme.",
            "Il faut un signe au début et un à la fin. Une apostrophe à l'intérieur d'un texte s'écrit deux fois : 'L''hiver'.");
        }
        if (src[j] === "\\" && c !== "`") { v += ({ n: "\n", t: "\t" })[src[j + 1]] || src[j + 1] || ""; j += 2; continue; }
        if (src[j] === c) { if (src[j + 1] === c) { v += c; j += 2; continue; } break; }
        v += src[j++];
      }
      var der = T[T.length - 1];
      if (c !== "`" && der && der.t === "s" && der.b < i) { notes.push("Deux textes se suivent sans virgule : MySQL les colle et lit '" + der.v + v + "'. Voulais-tu une virgule ?"); der.v = der.u = der.v + v; der.b = j + 1; i = j + 1; continue; }
      add(c === "`" ? "q" : "s", i, j + 1, v); i = j + 1; continue;
    }
    if (/[‘’“”«»´]/.test(c)) return arret(i, i + 1, "Un guillemet de traitement de texte", "Le signe " + c + " vient de Word ou d'un téléphone. MySQL ne le reconnaît pas.", "Remplace-le par l'apostrophe droite du clavier : 'texte'.");
    if (/\d/.test(c) || (c === "." && /\d/.test(src[i + 1] || "") && !(T.length && /[wq]/.test(T[T.length - 1].t) && T[T.length - 1].b === i))) {
      v = /^(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?/.exec(src.slice(i))[0];
      if (/[A-Za-z_\u00C0-\u024F]/.test(src[i + v.length] || "") && v.indexOf(".") < 0) { v = /^[\w\u00C0-\u024F]+/.exec(src.slice(i))[0]; add("w", i, i + v.length, v); }
      else add("n", i, i + v.length, v);
      i += v.length; continue;
    }
    if (/[A-Za-z_@$\u00C0-\u024F]/.test(c)) { v = /^[\w@$\u00C0-\u024F]+/.exec(src.slice(i))[0]; add("w", i, i + v.length, v); i += v.length; continue; }
    v = src.slice(i, i + 3) === "<=>" ? "<=>" : /^(<=|>=|<>|!=|\|\||&&|:=)/.test(src.slice(i, i + 2)) ? src.slice(i, i + 2) : c;
    add("o", i, i + v.length, v); i += v.length;
  }
  return { toks: T, notes: notes, err: null };
}

var DEBUTS = "SELECT INSERT UPDATE DELETE CREATE ALTER DROP USE SHOW DESCRIBE TRUNCATE START BEGIN COMMIT ROLLBACK WITH DESC SET EXPLAIN REPLACE GRANT REVOKE CALL DELIMITER SAVEPOINT RELEASE ANALYZE CHECK LOCK UNLOCK RENAME FLUSH".split(" ");
var HORS = ens("GRANT REVOKE CALL DELIMITER EXPLAIN ANALYZE SAVEPOINT RELEASE LOCK UNLOCK RENAME FLUSH CHECK REPLACE");
var CLES = "SELECT FROM WHERE GROUP ORDER HAVING LIMIT INNER LEFT RIGHT OUTER CROSS JOIN VALUES INTO DISTINCT BETWEEN UNION LIKE TABLE DATABASE PRIMARY FOREIGN REFERENCES UNIQUE CHECK CONSTRAINT DEFAULT AUTO_INCREMENT EXISTS".split(" ");
var RESERVE = ens("ADD ALL ALTER AND AS ASC BETWEEN BY CASE CHECK COLUMN CONDITION CONSTRAINT CREATE CROSS DATABASE DEFAULT DELETE DESC DISTINCT DIV DROP ELSE EXCEPT EXISTS FALSE FOR FOREIGN FROM FUNCTION GENERATED GRANT GROUP GROUPS HAVING IF IN INDEX INNER INSERT INTERVAL INTO IS JOIN KEY KEYS LAG LEAD LEFT LIKE LIMIT LINES MATCH NATURAL NOT NULL ON OR ORDER OUTER OVER PRIMARY RANGE RANK READ REFERENCES RIGHT ROW ROWS SELECT SET SYSTEM TABLE THEN TO TRIGGER TRUE UNION UNIQUE UPDATE USAGE USE USING VALUES WHEN WHERE WINDOW WITH WRITE XOR INT CHAR VARCHAR DECIMAL");
var AGG = ens("COUNT SUM AVG MIN MAX GROUP_CONCAT");

function op(t, v) { return !!t && t.t === "o" && t.v === v; }
function profondeurs(T) { var d = 0; T.forEach(function (t) { if (op(t, "(")) t.d = d++; else if (op(t, ")")) t.d = --d; else t.d = d; }); return d; }
function reprofond(T) { var K = T.map(function (t) { var o = {}; for (var k in t) o[k] = t[k]; return o; }); profondeurs(K); return K; }

/* Sépare les instructions sur les points-virgules. Les points-virgules en trop sont ignorés. */
function decouper(toks) {
  var L = [], cur = [];
  toks.forEach(function (t) { if (op(t, ";")) { if (cur.length) L.push({ toks: cur, b: t.b }); cur = []; } else cur.push(t); });
  if (cur.length) L.push({ toks: cur, b: cur[cur.length - 1].b });
  L.forEach(function (s) { s.a = s.toks[0].a; });
  return L;
}
/* Une nouvelle instruction commence sur une nouvelle ligne, sans point-virgule avant */
function pointVirguleOublie(src, T) {
  profondeurs(T); var u0 = T[0].u;
  for (var i = 1; i < T.length; i++) {
    var t = T[i], p = T[i - 1], n = T[i + 1], ok = true;
    if (t.t !== "w" || src.slice(p.b, t.a).indexOf("\n") < 0 || (p.t === "o" && p.v !== ")" && p.v !== "*")) continue;
    if (/^(CREATE|INSERT|USE|ALTER|DROP|START|COMMIT|SHOW)$/.test(t.u)) ok = (u0 === "ALTER" && /^(DROP|ALTER)$/.test(t.u)) || /^(AS|ON)$/.test(p.u) || !(n && /[wq]/.test(n.t));
    else if (t.u === "SELECT") {
      var av = T.slice(0, i), dejaSel = av.some(function (x) { return x.u === "SELECT" && x.t === "w" && x.d === t.d; }), vals = av.some(function (x) { return x.u === "VALUES"; });
      ok = t.d > 0 || /^(UNION|ALL|DISTINCT|EXCEPT|INTERSECT|AS)$/.test(p.u) || (/^(INSERT|WITH|EXPLAIN)$/.test(u0) && !dejaSel && !vals);
    } else if (t.u === "UPDATE" || t.u === "DELETE") ok = /^(ON|KEY|FOR)$/.test(p.u) || t.d > 0;
    if (!ok) return { avant: p, t: t };
  }
  return null;
}

/* ---------- traduction MySQL vers SQLite ---------- */
function rendre(T, i, j) {
  var out = "";
  function arg(k) { var d = 0; for (; k < j; k++) { var x = T[k]; if (op(x, "(")) d++; else if (op(x, ")")) { if (!d) return k; d--; } else if (op(x, ",") && !d) return k; } return k; }
  for (var k = i; k < j; k++) {
    var t = T[k], par = k + 1 < j && op(T[k + 1], "("), s = t.v, p = T[k - 1];
    if (t.t === "s") s = strq(t.v);
    else if (t.t === "q") s = idq(t.v);
    else if (t.t === "o") s = t.v === "/" ? "*1.0/" : t.v === "&&" ? " AND " : t.v === "<=>" ? " IS " : t.v === "!" ? " NOT " : t.v;
    else if (t.t === "w") {
      if (t.u === "DIV") s = "/";
      else if (t.u === "MOD" && !par) s = "%";
      else if (par && /^(LEFT|RIGHT|UPPER|LOWER|UCASE|LCASE|LENGTH|DATE_FORMAT|TRUNCATE)$/.test(t.u)) s = "my_" + t.u;
      else if (par && t.u === "IF") s = "iif";
      else if (par && t.u === "CHAR_LENGTH") s = "length";
      else if (par && t.u === "CONCAT") {
        var a = k + 2, parts = [], e;
        for (;;) { e = arg(a); parts.push("(" + rendre(T, a, e) + ")"); if (!op(T[e], ",") || e >= j) break; a = e + 1; }
        out += " (" + parts.join("||") + ") "; k = e; continue;
      } else if (par && t.u === "GROUP_CONCAT") {
        var f = k + 2, z = f - 1, dd = 0, sep = -1, ord = -1;
        do z = arg(z + 1); while (op(T[z], ",") && z < j);
        for (var q = f; q < z; q++) { if (op(T[q], "(")) dd++; else if (op(T[q], ")")) dd--; else if (!dd && T[q].u === "SEPARATOR") sep = q; else if (!dd && T[q].u === "ORDER") ord = q; }
        if (sep >= 0 || ord >= 0) {
          out += " group_concat(" + rendre(T, f, ord >= 0 ? ord : sep) + (sep >= 0 ? "," + strq(T[sep + 1] ? T[sep + 1].v : ",") : "") + (ord >= 0 ? rendre(T, ord, sep >= 0 ? sep : z) : "") + ") "; k = z; continue;
        }
      } else if (t.u === "INTERVAL") {
        if (p && /^[+-]$/.test(p.v)) hors("INTERVAL hors d'une fonction", "Le labo ne lit pas « + INTERVAL ». Ce n'est pas une erreur de ta part.", "Écris DATE_ADD(date, INTERVAL 21 DAY), qui donne le même résultat.");
        var fe = arg(k + 1);
        if (T[fe - 1] && T[fe - 1].t === "w") { out += " " + rendre(T, k + 1, fe - 1) + ", '" + T[fe - 1].u + "' "; k = fe - 1; continue; }
      } else if (t.u === "SIGNED" || t.u === "UNSIGNED") s = "INTEGER";
      else if (t.u === "BINARY") s = "";
    }
    out += (p && p.b === t.a ? "" : " ") + s;
  }
  return out;
}

/* ---------- lecture de CREATE TABLE ---------- */
var FAM = { INT: "int", INTEGER: "int", TINYINT: "int", SMALLINT: "int", MEDIUMINT: "int", BIGINT: "int", BOOLEAN: "int", BOOL: "int",
  DECIMAL: "dec", NUMERIC: "dec", DEC: "dec", FLOAT: "flo", DOUBLE: "flo", REAL: "flo",
  CHAR: "txt", VARCHAR: "txt", TEXT: "txt", TINYTEXT: "txt", MEDIUMTEXT: "txt", LONGTEXT: "txt", JSON: "txt", BLOB: "txt", LONGBLOB: "txt", ENUM: "enum", SET: "txt",
  DATE: "date", DATETIME: "dt", TIMESTAMP: "dt", TIME: "time", YEAR: "year" };
var ORACLE = { VARCHAR2: "VARCHAR", NVARCHAR2: "VARCHAR", NUMBER: "INT ou DECIMAL", CLOB: "TEXT", STRING: "VARCHAR", SERIAL: "INT AUTO_INCREMENT", MONEY: "DECIMAL" };
var BORNES = { TINYINT: [-128, 127], SMALLINT: [-32768, 32767], MEDIUMINT: [-8388608, 8388607], INT: [-2147483648, 2147483647], BIGINT: [-9e18, 9e18] };

function Lecteur(T, i) { this.T = T; this.i = i || 0; }
Lecteur.prototype = {
  p: function (k) { var f = this.T[this.T.length - 1].b; return this.T[this.i + (k || 0)] || { t: "fin", v: "", u: "", a: f, b: f }; },
  est: function (u) { var x = this.p(); return (x.t === "w" || x.t === "o") && x.u === u; },
  mange: function (u) { var m = u.split(" "); for (var k = 0; k < m.length; k++) { var x = this.p(k); if (!((x.t === "w" || x.t === "o") && x.u === m[k])) return false; } this.i += m.length; return true; },
  ici: function () { var x = this.p(); return x.t === "fin" ? this.p(-1) : x; }, /* endroit à montrer */
  nom: function (quoi) {
    var x = this.p();
    if (x.t === "q") { this.i++; return x.v; }
    if (x.t === "w") {
      if (RESERVE[x.u]) syn("Un mot réservé à la place d'un nom", "« " + x.v + " » est un mot de SQL. On attend ici un " + quoi + ".", "Vérifie s'il manque un mot avant. Pour un nom, choisis-en un autre, ou entoure-le d'apostrophes inversées : `" + x.v + "`.", x);
      this.i++; return x.v;
    }
    if (x.t === "s") syn("Un nom entre apostrophes", "Les apostrophes servent aux textes, pas aux noms.", "Écris " + x.v + " sans apostrophes.", x);
    syn("Il manque un nom", "On attend ici un " + quoi + ".", "Ajoute le nom à cet endroit.", this.ici());
  },
  liste: function (quoi) {
    if (!this.mange("(")) syn("Il manque une parenthèse", "Le nom de la colonne s'écrit entre parenthèses après " + quoi + ".", "Exemple : " + quoi + " (colonne).", this.p(-1));
    var L = [];
    for (;;) {
      L.push(this.nom("nom de colonne")); if (this.est("(")) this.bloc(); this.mange("ASC") || this.mange("DESC");
      if (this.mange(",")) continue; if (this.mange(")")) return L;
      if (/[wq]/.test(this.p().t)) syn("Il manque une virgule", "Deux noms de colonnes se suivent.", "Ajoute une virgule après " + L[L.length - 1] + ".", this.p(-1));
      syn("La liste de colonnes n'est pas fermée", "On attend une virgule ou une parenthèse fermante.", "Ajoute « ) » après " + L[L.length - 1] + ".", this.p(-1));
    }
  },
  bloc: function () { /* parenthèse complète : renvoie [début, fin] sans les parenthèses */
    if (!this.mange("(")) syn("Il manque une parenthèse", "On attend une parenthèse ouvrante ici.", "Exemple : CHECK (prix > 0).", this.p(-1));
    var d = 1, a = this.i; for (; this.i < this.T.length; this.i++) { var x = this.p(); if (op(x, "(")) d++; else if (op(x, ")") && !--d) { this.i++; return [a, this.i - 1]; } }
    syn("Une parenthèse n'est pas refermée", "La parenthèse ouverte ici n'a pas de parenthèse fermante.", "Compte les parenthèses : il en faut autant de « ( » que de « ) ».", this.T[a - 1]);
  }
};
function lireType(L, col) {
  var x = L.p();
  if (x.t !== "w") {
    if (op(x, "-")) syn("Un tiret dans un nom", "MySQL lit « " + col.nom + " moins autre chose ».", "Utilise le tiret bas : " + col.nom + "_" + (L.p(1).v || "nom") + ".", x);
    syn("La colonne " + col.nom + " n'a pas de type", "Chaque colonne a un nom, puis un type.", "Exemple : " + col.nom + " VARCHAR(50).", L.p(-1));
  }
  if (!has(FAM, x.u)) {
    if (has(ORACLE, x.u)) syn("Le type " + x.u + " n'existe pas dans MySQL", "Ce type vient d'un autre logiciel de base de données.", "Dans MySQL, écris " + ORACLE[x.u] + ".", x);
    if (/^(NOT|NULL|PRIMARY|UNIQUE|DEFAULT|AUTO_INCREMENT|CHECK)$/.test(x.u)) syn("La colonne " + col.nom + " n'a pas de type", "On attend un type avant " + x.u + ".", "Exemple : " + col.nom + " INT " + x.u + ".", x);
    if (L.p(1).t === "w" && has(FAM, L.p(1).u)) syn("Un nom de colonne en deux mots", "« " + col.nom + " " + x.v + " » contient un espace. MySQL croit que « " + x.v + " » est le type.", "Écris un seul mot : " + col.nom + "_" + x.v + ".", x);
    var s = proche(x.v, Object.keys(FAM));
    syn("Type inconnu : " + x.v, "MySQL ne connaît pas ce type de colonne.", s ? "Voulais-tu écrire " + s + " ?" : "Les plus utiles : INT, VARCHAR(50), DATE, DECIMAL(6,2), BOOLEAN.", x);
  }
  L.i++; if (x.u === "DOUBLE") L.mange("PRECISION");
  col.type = { INTEGER: "INT", BOOL: "BOOLEAN", NUMERIC: "DECIMAL", DEC: "DECIMAL" }[x.u] || x.u; col.fam = FAM[x.u];
  if (L.est("(")) {
    var par = L.p(), r = L.bloc(), args = L.T.slice(r[0], r[1]).filter(function (t) { return !op(t, ","); });
    if (col.type === "ENUM" || col.type === "SET") { col.enum = args.map(function (t) { return t.v; }); var f = args.filter(function (t) { return t.t !== "s"; })[0]; if (f) syn("Les valeurs de ENUM sont des textes", "Chaque valeur s'écrit entre apostrophes.", "Exemple : ENUM('oui', 'non').", f); }
    else { if (!args.length || args.some(function (t) { return t.t !== "n"; })) syn("La taille du type est mal écrite", "On attend un nombre entre les parenthèses.", "Exemple : VARCHAR(50) ou DECIMAL(6,2).", par); col.len = +args[0].v; if (args[1]) col.dec = +args[1].v; }
  } else if (col.type === "VARCHAR") syn("VARCHAR sans longueur", "MySQL veut connaître la longueur maximale du texte.", "Écris par exemple VARCHAR(50).", x);
  else if (col.type === "ENUM") syn("ENUM sans valeurs", "ENUM a besoin de la liste des valeurs permises.", "Exemple : ENUM('oui', 'non').", x);
  if (col.type === "CHAR" && !col.len) col.len = 1;
  if (col.type === "DECIMAL") { col.len = col.len || 10; col.dec = col.dec || 0; }
  if (col.fam === "int") delete col.len;
}
function lireRef(L, fk) {
  fk.refTok = L.p(); fk.ref = L.nom("nom de table");
  if (!L.est("(")) ko({ code: 1239, my: "Incorrect foreign key definition for 'foreign key without name': Key reference and table reference don't match", titre: "La colonne visée n'est pas indiquée", texte: "Le lien connaît la table " + fk.ref + ", mais pas la colonne.", conseil: "Écris REFERENCES " + fk.ref + "(colonne).", a: fk.refTok.a, b: fk.refTok.b, vueFk: fk });
  fk.refCols = L.liste("REFERENCES " + fk.ref);
  while (L.est("ON")) {
    var w = L.p(1), k = w.u === "DELETE" ? "del" : w.u === "UPDATE" ? "upd" : null;
    if (!k) syn("ON DELETE ou ON UPDATE", "Après la clé étrangère, ON est suivi de DELETE ou de UPDATE.", "Exemple : ON DELETE CASCADE.", w);
    L.i += 2;
    fk[k] = L.mange("CASCADE") ? "CASCADE" : L.mange("RESTRICT") ? "RESTRICT" : L.mange("SET NULL") ? "SET NULL" : L.mange("NO ACTION") ? "NO ACTION" : null;
    if (!fk[k]) syn("Réaction inconnue", "Après " + w.u + ", on attend CASCADE, RESTRICT ou SET NULL.", "Exemple : ON DELETE CASCADE.", L.ici());
  }
}
function lireColonne(L, T) {
  var x = L.p(), col = { nom: L.nom("nom de colonne"), a: x.a, b: x.b }; T.enCours = col;
  lireType(L, col);
  for (;;) {
    x = L.p(); col.b = L.p(-1).b;
    if (x.t === "fin" || op(x, ",") || op(x, ")") || /^(FIRST|AFTER)$/.test(x.u)) break;
    if (L.mange("NOT NULL")) col.nn = true;
    else if (L.mange("NULL") || L.mange("ZEROFILL")) { /* rien à retenir */ }
    else if (L.mange("UNSIGNED")) col.uns = true;
    else if (L.mange("AUTO_INCREMENT")) col.auto = true;
    else if (L.mange("PRIMARY KEY")) {
      if (T.pk.length) ko({ code: 1068, my: "Multiple primary key defined", titre: "Deux clés primaires", texte: "Une table n'a qu'une seule clé primaire.", conseil: "Si la clé contient deux colonnes, écris une seule ligne : PRIMARY KEY (" + T.pk[0] + ", " + col.nom + ").", a: x.a, b: L.p(-1).b });
      T.pk = [col.nom];
    }
    else if (L.mange("UNIQUE")) { L.mange("KEY"); T.uniq.push({ cols: [col.nom] }); }
    else if (L.mange("CONSTRAINT")) { if (!L.est("CHECK")) L.nom("nom de contrainte"); }
    else if (L.mange("CHECK")) { var r = L.bloc(); T.checks.push({ expr: rendre(L.T, r[0], r[1]), col: col.nom }); }
    else if (L.mange("COMMENT") || L.mange("COLLATE") || L.mange("CHARSET") || L.mange("CHARACTER SET")) L.i++;
    else if (L.mange("ON UPDATE")) { L.i++; if (L.est("(")) L.bloc(); }
    else if (L.mange("DEFAULT")) {
      var d0 = L.i, y = L.p();
      if (op(y, "(")) L.bloc(); else { if (/^[-+]$/.test(y.v)) L.i++; L.i++; if (L.est("(")) L.bloc(); }
      if (y.t === "w" && !/^(NULL|TRUE|FALSE|CURRENT_TIMESTAMP|CURRENT_DATE|NOW)$/.test(y.u)) syn("La valeur par défaut est un texte sans apostrophes", "MySQL prend « " + y.v + " » pour un mot de SQL.", "Écris DEFAULT '" + y.v + "'.", y);
      if (y.t === "w" && y.u === "CURRENT_DATE") syn("CURRENT_DATE demande des parenthèses", "Un calcul utilisé comme valeur par défaut s'écrit entre parenthèses.", "Écris DEFAULT (CURRENT_DATE).", y);
      col.def = rendre(L.T, d0, L.i).trim(); if (/^(now|current_timestamp)/i.test(col.def)) col.def = "(datetime('now'))"; else if (/current_date|curdate/i.test(col.def)) col.def = "(date('now'))";
      col.defTxt = L.T.slice(d0, L.i).map(function (t) { return t.v; }).join("");
    }
    else if (L.mange("GENERATED ALWAYS AS") || L.mange("AS")) { var g = L.bloc(); col.gen = rendre(L.T, g[0], g[1]); L.mange("STORED") || L.mange("VIRTUAL"); }
    else if (L.mange("REFERENCES")) {
      var f = { cols: [col.nom] }; lireRef(L, f);
      T.notes.push("REFERENCES est écrit sur la ligne de la colonne " + col.nom + ". MySQL 8.0 le lit, mais ne crée pas le lien. Ajoute une ligne : FOREIGN KEY (" + col.nom + ") REFERENCES " + f.ref + "(" + f.refCols.join(", ") + ").");
    }
    else {
      if (x.u === "AUTOINCREMENT") syn("AUTO_INCREMENT s'écrit avec un tiret bas", "AUTOINCREMENT vient d'un autre logiciel.", "Écris AUTO_INCREMENT.", x);
      if (x.u === "PRIMARY") syn("PRIMARY tout seul", "Le mot KEY manque après PRIMARY.", "Écris PRIMARY KEY.", x);
      if (x.u === "NOT") syn("NOT tout seul", "Après NOT, on attend NULL.", "Écris NOT NULL.", x);
      var n = L.p(1);
      if ((n.t === "w" && has(FAM, n.u)) || /^(FOREIGN|INDEX|KEY)$/.test(x.u)) syn("Il manque une virgule", "Deux lignes se suivent sans virgule entre elles.", "Ajoute une virgule à la fin de la colonne " + col.nom + ".", L.p(-1));
      var s = x.t === "w" ? proche(x.v, "NOT NULL PRIMARY UNIQUE DEFAULT AUTO_INCREMENT CHECK REFERENCES UNSIGNED COMMENT".split(" ")) : null;
      syn((x.t === "w" ? "Mot inconnu : " : "Signe inattendu : ") + x.v, "MySQL ne comprend pas ce mot dans la colonne " + col.nom + ".", s ? "Voulais-tu écrire " + s + " ?" : "Vérifie l'orthographe, ou ajoute une virgule avant.", x);
    }
  }
  T.enCours = null; return col;
}
function lireContrainte(L, T) { /* renvoie true si la ligne est une contrainte de table */
  var d = L.p(), nom = null, seul = L.mange("CONSTRAINT");
  if (seul && !/^(PRIMARY|FOREIGN|UNIQUE|CHECK)$/.test(L.p().u)) nom = L.nom("nom de contrainte");
  if (L.mange("PRIMARY KEY")) {
    var c = L.liste("PRIMARY KEY");
    if (T.pk.length) ko({ code: 1068, my: "Multiple primary key defined", titre: "Deux clés primaires", texte: "La clé primaire est déjà définie plus haut.", conseil: "Garde une seule des deux écritures.", a: d.a, b: L.p(-1).b });
    T.pk = c; T.pkZone = { a: d.a, b: L.p(-1).b };
  } else if (L.mange("FOREIGN KEY")) {
    if (!L.est("(")) L.nom("nom de clé");
    var f = { nom: nom, a: d.a }; f.cols = L.liste("FOREIGN KEY");
    if (!L.mange("REFERENCES")) syn("Il manque REFERENCES", "La clé étrangère doit dire quelle table elle vise.", "Écris FOREIGN KEY (" + f.cols[0] + ") REFERENCES table(colonne).", L.ici());
    lireRef(L, f); f.b = L.p(-1).b; T.fks.push(f);
  } else if (L.mange("UNIQUE")) { L.mange("KEY") || L.mange("INDEX"); if (!L.est("(")) nom = L.nom("nom d'index"); T.uniq.push({ nom: nom, cols: L.liste("UNIQUE") }); }
  else if (L.mange("CHECK")) { var r = L.bloc(); T.checks.push({ nom: nom, expr: rendre(L.T, r[0], r[1]) }); }
  else if ((L.est("KEY") || L.est("INDEX")) && (op(L.p(1), "(") || op(L.p(2), "("))) { L.i++; if (!L.est("(")) nom = L.nom("nom d'index"); T.idx.push({ nom: nom, cols: L.liste("INDEX") }); }
  else if (seul) syn("Contrainte incomplète", "Après CONSTRAINT et son nom, on attend PRIMARY KEY, FOREIGN KEY, UNIQUE ou CHECK.", "", L.ici());
  else return false;
  return true;
}
function tableVide(nom) { return { nom: nom, cols: [], pk: [], uniq: [], fks: [], checks: [], idx: [], notes: [] }; }
function lireCreateTable(L) {
  var ine = L.mange("IF NOT EXISTS"), nt = L.p(), T = tableVide(L.nom("nom de table"));
  T.ine = ine; T.a = nt.a; T.b = nt.b;
  if (L.mange(".")) T.nom = L.nom("nom de table");
  try {
    if (L.est("AS") || L.est("LIKE") || L.est("SELECT")) hors("CREATE TABLE ... " + L.p().u + " s'essaie dans MySQL", "Le labo n'anime pas cette forme.");
    if (!L.mange("(")) {
      if (/[wq]/.test(L.p().t) && op(L.p(1), "(")) syn("Un nom de table en deux mots", "« " + T.nom + " " + L.p().v + " » contient un espace.", "Écris un seul mot : " + T.nom + "_" + L.p().v + ".", L.p());
      syn("Il manque une parenthèse", "Après le nom de la table, on ouvre une parenthèse pour écrire les colonnes.", "Écris CREATE TABLE " + T.nom + " ( ... ).", L.ici());
    }
    for (;;) {
      var x = L.p();
      if (op(x, ")")) { if (T.cols.length) syn("Une virgule en trop", "Il y a une virgule après la dernière ligne, juste avant la parenthèse fermante.", "Supprime cette virgule.", L.p(-1)); syn("La table est vide", "Une table a au moins une colonne.", "Ajoute une colonne entre les parenthèses.", x); }
      if (x.t === "fin") syn("La parenthèse finale manque", "La table n'est pas refermée.", "Ajoute « ) » à la fin.", L.p(-1));
      if (op(x, ",")) syn("Deux virgules de suite", "Il manque une colonne entre les deux virgules.", "Supprime une virgule.", x);
      if (!lireContrainte(L, T)) {
        var c = lireColonne(L, T);
        if (colDe(T, c.nom)) ko({ code: 1060, my: "Duplicate column name '" + c.nom + "'", titre: "La colonne " + c.nom + " est écrite deux fois", texte: "Chaque colonne a un nom différent dans la table.", conseil: "Supprime ou renomme l'une des deux.", a: c.a, b: c.b });
        T.cols.push(c);
      }
      if (L.mange(",")) continue;
      if (L.mange(")")) break;
      if (L.p().t === "fin") syn("La parenthèse finale manque", "La table n'est pas refermée.", "Ajoute « ) » à la fin.", L.p(-1));
      syn("Il manque une virgule", "Deux lignes se suivent sans virgule entre elles.", "Ajoute une virgule juste après « " + L.p(-1).v + " ».", L.p(-1));
    }
    while (L.p().t !== "fin") {
      var o = L.p(), av = L.p(-1);
      if (op(o, ")")) syn("Une parenthèse en trop", "La table est déjà refermée.", "Supprime cette parenthèse.", o);
      if (!/^(ENGINE|DEFAULT|CHARSET|CHARACTER|SET|COLLATE|COMMENT|AUTO_INCREMENT|ROW_FORMAT|=|,)$/.test(o.u) && !/^(=|ENGINE|CHARSET|SET|COLLATE|COMMENT|AUTO_INCREMENT)$/.test(av.u)) syn("Du texte après la table", "MySQL ne comprend pas « " + o.v + " » ici.", "Vérifie qu'un point-virgule sépare tes deux instructions.", o);
      L.i++;
    }
    verifierTable(T);
  } catch (e) { if (e.sql) e.partiel = T; throw e; }
  return T;
}
function colDe(T, n) { return T.cols.filter(function (c) { return low(c.nom) === low(n); })[0]; }
function nomsCols(T) { return T.cols.map(function (c) { return c.nom; }); }
function verifierTable(T) {
  function connu(n, ou, z) {
    var c = colDe(T, n); if (c) return c; var s = proche(n, nomsCols(T));
    ko({ code: 1072, my: "Key column '" + n + "' doesn't exist in table", titre: ou + " vise une colonne absente", texte: "La colonne " + n + " n'existe pas dans la table " + T.nom + ".", conseil: s ? "Voulais-tu écrire " + s + " ?" : "Crée d'abord la colonne " + n + " avec son type.", a: z ? z.a : T.a, b: z ? z.b : T.b, colAbsente: n });
  }
  T.pk = T.pk.map(function (n) { var c = connu(n, "La clé primaire", T.pkZone); c.nn = true; return c.nom; });
  T.uniq.forEach(function (u) { u.cols = u.cols.map(function (n) { return connu(n, "UNIQUE").nom; }); });
  T.idx.forEach(function (u) { u.cols = u.cols.map(function (n) { return connu(n, "L'index").nom; }); });
  T.fks.forEach(function (f) { f.cols = f.cols.map(function (n) { return connu(n, "La clé étrangère", f.a === undefined ? null : f).nom; }); });
  var au = T.cols.filter(function (c) { return c.auto; });
  au.forEach(function (c) { c.nn = true; if (c.fam !== "int") ko({ code: 1063, my: "Incorrect column specifier for column '" + c.nom + "'", titre: "AUTO_INCREMENT compte des nombres", texte: "La colonne " + c.nom + " est de type " + c.type + ".", conseil: "Choisis le type INT.", a: c.a, b: c.b, colErr: c.nom }); });
  if (au.length > 1 || (au[0] && T.pk[0] !== au[0].nom && !T.uniq.concat(T.idx).some(function (u) { return u.cols[0] === au[0].nom; })))
    ko({ code: 1075, my: "Incorrect table definition; there can be only one auto column and it must be defined as a key", titre: "AUTO_INCREMENT sans clé", texte: au.length > 1 ? "Une table n'a qu'une seule colonne AUTO_INCREMENT." : "La colonne " + au[0].nom + " se remplit toute seule, mais elle n'est pas une clé.", conseil: au.length > 1 ? "Garde AUTO_INCREMENT sur une seule colonne." : "Écris " + au[0].nom + " INT AUTO_INCREMENT PRIMARY KEY.", a: au[0].a, b: au[0].b, colErr: au[0].nom });
  T.checks.forEach(function (k, i) { if (!k.nom) k.nom = T.nom + "_chk_" + (i + 1); });
}

/* Table vers SQLite */
function ddl(T) {
  var auto = T.cols.filter(function (c) { return c.auto; })[0], pkAuto = auto && T.pk.length === 1 && T.pk[0] === auto.nom;
  var L = T.cols.map(function (c) {
    if (pkAuto && c === auto) return idq(c.nom) + " INTEGER PRIMARY KEY AUTOINCREMENT";
    var ty = { int: "INT", dec: "NUMERIC", flo: "REAL", txt: "TEXT COLLATE NOCASE", enum: "TEXT COLLATE NOCASE", date: "TEXT", dt: "TEXT", time: "TEXT", year: "INT" }[c.fam];
    return idq(c.nom) + " " + ty + (c.nn ? " NOT NULL" : "") + (c.def !== undefined && !/^null$/i.test(c.def) ? " DEFAULT " + c.def : "") + (c.gen ? " GENERATED ALWAYS AS (" + c.gen + ") VIRTUAL" : "");
  });
  if (T.pk.length && !pkAuto) L.push("PRIMARY KEY (" + T.pk.map(idq).join(",") + ")");
  T.uniq.forEach(function (u) { L.push("UNIQUE (" + u.cols.map(idq).join(",") + ")"); });
  T.checks.forEach(function (k) { L.push("CONSTRAINT " + idq(k.nom) + " CHECK (" + k.expr + ")"); });
  T.fks.forEach(function (f) { var ac = function (x) { return x === "CASCADE" || x === "SET NULL" ? x : "NO ACTION"; }; L.push("FOREIGN KEY (" + f.cols.map(idq).join(",") + ") REFERENCES " + idq(f.ref) + "(" + f.refCols.map(idq).join(",") + ") ON DELETE " + ac(f.del) + " ON UPDATE " + ac(f.upd) + " DEFERRABLE INITIALLY DEFERRED"); });
  return "CREATE TABLE " + idq(T.nom) + " (" + L.join(", ") + ")";
}

/* ---------- valeurs ---------- */
function lireDate(v) {
  var m = /^\s*(\d{4}|\d{2})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:[T ]+(\d{1,2}):(\d{1,2})(?::(\d{1,2})(?:\.\d+)?)?)?\s*$/.exec(v) || /^(\d{4})(\d{2})(\d{2})$/.exec(v);
  if (!m) return null;
  var a = +m[1]; if (m[1].length === 2) a += a < 70 ? 2000 : 1900;
  var mo = +m[2], j = +m[3], h = +(m[4] || 0), mi = +(m[5] || 0), s = +(m[6] || 0);
  if (mo < 1 || mo > 12 || j < 1 || j > new Date(Date.UTC(a, mo, 0)).getUTCDate() || h > 23 || mi > 59 || s > 59) return null;
  function z(n, l) { return ("000" + n).slice(-(l || 2)); }
  return { d: z(a, 4) + "-" + z(mo) + "-" + z(j), t: z(h) + ":" + z(mi) + ":" + z(s) };
}
function nomType(c) { return c.type + (c.type === "DECIMAL" ? "(" + c.len + "," + c.dec + ")" : c.len && c.fam === "txt" ? "(" + c.len + ")" : ""); }
/* Renvoie la valeur telle que MySQL la range, ou lève une erreur expliquée */
function ranger(c, v, z, ligne) {
  if (v === null || v === undefined) return null;
  var r = " for column '" + c.nom + "' at row " + ligne, n;
  function non(code, my, titre, texte, conseil) { ko({ code: code, my: my, titre: titre, texte: texte, conseil: conseil, a: z && z.a, b: z && z.b, colErr: c.nom, valErr: v }); }
  function nombre(quoi) {
    if (typeof v === "number") return v;
    if (/^\s*[-+]?(\d+(\.\d*)?|\.\d+)\s*$/.test(v)) return +v;
    var virg = /^\d+,\d+$/.test(v);
    if ((/^\s*\d/.test(v) && quoi === "integer") || quoi === "double") non(1265, "Data truncated" + r, "Un nombre mal écrit", "'" + v + "' n'est pas un nombre pour MySQL.", virg ? "Un nombre décimal s'écrit avec un point : " + v.replace(",", ".") + "." : "Garde seulement les chiffres, sans unité.");
    if (virg) non(1366, "Incorrect " + quoi + " value: '" + v + "'" + r, "Un nombre mal écrit", "'" + v + "' n'est pas un nombre pour MySQL.", "Un nombre décimal s'écrit avec un point : " + v.replace(",", ".") + ".");
    non(1366, "Incorrect " + quoi + " value: '" + v + "'" + r, "Un texte dans une colonne de nombres", "La colonne " + c.nom + " est de type " + c.type + ". La valeur '" + v + "' n'est pas un nombre.", "Vérifie l'ordre des valeurs : il doit suivre l'ordre des colonnes.");
  }
  if (c.fam === "int" || c.fam === "year") {
    n = Math.round(nombre("integer")); var bo = c.fam === "year" ? [1901, 2155] : (BORNES[c.type === "BOOLEAN" ? "TINYINT" : c.type] || BORNES.INT);
    if (c.uns) bo = [0, bo[1] * 2 + 1];
    if (n < bo[0] || n > bo[1]) non(1264, "Out of range value" + r, "Le nombre est trop grand ou trop petit", "La colonne " + c.nom + " (" + c.type + ") accepte de " + bo[0] + " à " + bo[1] + ".", "Corrige la valeur, ou choisis un type plus grand.");
    return n;
  }
  if (c.fam === "dec") {
    var p = Math.pow(10, c.dec); n = Math.round(nombre("decimal") * p) / p;
    if (Math.abs(n) >= Math.pow(10, c.len - c.dec)) non(1264, "Out of range value" + r, "Le nombre est trop grand", "DECIMAL(" + c.len + "," + c.dec + ") garde " + (c.len - c.dec) + " chiffres avant la virgule.", "Corrige la valeur, ou agrandis la colonne.");
    return n;
  }
  if (c.fam === "flo") return nombre("double");
  if (c.fam === "date" || c.fam === "dt") {
    var d = lireDate(String(v));
    if (!d) non(1292, "Incorrect " + (c.fam === "date" ? "date" : "datetime") + " value: '" + v + "'" + r, "La date n'est pas reconnue", typeof v === "number" ? "Sans apostrophes, MySQL fait une soustraction et trouve " + v + "." : /^\d{4}-\d{1,2}-\d{1,2}/.test(v) ? "Le jour ou l'heure '" + v + "' n'existe pas dans le calendrier." : "'" + v + "' n'est pas une date au format de MySQL.", "Une date s'écrit entre apostrophes, année d'abord : '2027-03-17'.");
    return c.fam === "date" ? d.d : d.d + " " + d.t;
  }
  if (c.fam === "time") { var h = /^(\d{1,3}):(\d{1,2})(?::(\d{1,2}))?$/.exec(String(v)); if (!h) non(1292, "Incorrect time value: '" + v + "'" + r, "L'heure n'est pas reconnue", "'" + v + "' n'est pas une heure.", "Écris '18:30:00'."); return ("0" + h[1]).slice(-Math.max(2, h[1].length)) + ":" + ("0" + h[2]).slice(-2) + ":" + ("0" + (h[3] || 0)).slice(-2); }
  v = String(v);
  if (c.fam === "enum") { var e = c.enum.filter(function (x) { return low(x) === low(v); })[0]; if (e === undefined) non(1265, "Data truncated" + r, "Une valeur hors de la liste", "La colonne " + c.nom + " accepte seulement : " + c.enum.join(", ") + ".", "Choisis une valeur de cette liste."); return e; }
  var lg = Array.from(v).length; if (c.len && lg > c.len && c.type !== "SET") non(1406, "Data too long" + r, "Le texte est trop long", "'" + v + "' a " + lg + " caractères. La colonne " + c.nom + " en accepte " + c.len + ".", "Raccourcis le texte, ou agrandis la colonne.");
  return v;
}

/* ---------- le moteur : bases et structure ---------- */
function fonctions(db) {
  function jour(d) { return Date.parse(String(d).slice(0, 10) + "T00:00:00Z") / 864e5; }
  function nul(f) { return function (a) { return a === null ? null : f(a); }; }
  function part(i, l) { return nul(function (d) { return +String(d).slice(i, i + l); }); }
  function bouge(d, n, u) {
    if (d === null) return null; var x = lireDate(String(d)); if (!x) return null;
    var t = new Date(x.d + "T" + x.t + "Z"), heure = String(d).length > 10 || /HOUR|MINUTE|SECOND/.test(u);
    if (/^(YEAR|MONTH|QUARTER)$/.test(u)) { var k = u === "YEAR" ? 12 * n : u === "QUARTER" ? 3 * n : n, jr = t.getUTCDate(); t.setUTCDate(1); t.setUTCMonth(t.getUTCMonth() + k); t.setUTCDate(Math.min(jr, new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate())); }
    else t = new Date(+t + n * ({ DAY: 864e5, WEEK: 6048e5, HOUR: 36e5, MINUTE: 6e4, SECOND: 1e3 }[u] || 0));
    return t.toISOString().slice(0, heure ? 19 : 10).replace("T", " ");
  }
  var MOIS = "January February March April May June July August September October November December".split(" "), JOURS = "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ");
  var F = { DATEDIFF: function (a, b) { return a === null || b === null ? null : jour(a) - jour(b); }, YEAR: part(0, 4), MONTH: part(5, 2), DAY: part(8, 2), DAYOFMONTH: part(8, 2), HOUR: part(11, 2), MINUTE: part(14, 2),
    my_LEFT: function (s, n) { return s === null ? null : String(s).slice(0, n); }, my_RIGHT: function (s, n) { return s === null ? null : n <= 0 ? "" : String(s).slice(-n); },
    my_LENGTH: nul(function (s) { return new TextEncoder().encode(String(s)).length; }),
    my_TRUNCATE: function (x, n) { if (x === null) return null; var p = Math.pow(10, n); return Math.trunc(+(x * p).toFixed(6)) / p; },
    DAYNAME: nul(function (d) { return JOURS[new Date(jour(d) * 864e5).getUTCDay()]; }), MONTHNAME: nul(function (d) { return MOIS[+String(d).slice(5, 7) - 1]; }),
    my_DATE_FORMAT: function (d, f) {
      if (d === null) return null; var x = lireDate(String(d)); if (!x) return null; var p = x.d.split("-"), h = x.t.split(":"), W = JOURS[new Date(jour(x.d) * 864e5).getUTCDay()], M = MOIS[p[1] - 1];
      var m = { Y: p[0], y: p[0].slice(2), m: p[1], c: +p[1], d: p[2], e: +p[2], H: h[0], k: +h[0], i: h[1], s: h[2], S: h[2], T: x.t, M: M, b: M.slice(0, 3), W: W, a: W.slice(0, 3), "%": "%" };
      return String(f).replace(/%(.)/g, function (_, c) { return has(m, c) ? m[c] : c; });
    },
    DATE_ADD: function (d, n, u) { return bouge(d, +n, u); }, DATE_SUB: function (d, n, u) { return bouge(d, -n, u); },
    NOW: function () { return new Date().toISOString().slice(0, 19).replace("T", " "); }, CURDATE: function () { return new Date().toISOString().slice(0, 10); } };
  F.my_UPPER = F.my_UCASE = nul(function (s) { return String(s).toUpperCase(); }); F.my_LOWER = F.my_LCASE = nul(function (s) { return String(s).toLowerCase(); });
  for (var k in F) db.create_function(k, F[k]);
}
function Base(SQL, nom) {
  this.nom = nom; this.db = new SQL.Database(); this.t = {}; this.ordre = []; this.vues = {}; this.tx = false;
  fonctions(this.db); this.db.run("PRAGMA foreign_keys=ON; PRAGMA legacy_alter_table=ON");
}
Base.prototype = {
  table: function (n) { return this.t[low(n)]; },
  noms: function () { var s = this; return s.ordre.map(function (k) { return s.t[k].nom; }); },
  exec: function (q) { var r = this.db.exec(q); return r[r.length - 1] || { columns: [], values: [] }; },
  lignes: function (T) { return this.exec("SELECT rowid AS _r, " + T.cols.map(function (c) { return idq(c.nom); }).join(",") + " FROM " + idq(T.nom) + " ORDER BY _r").values.map(function (l) { return { id: l[0], v: l.slice(1) }; }); },
  photo: function () { var s = this, o = {}; s.ordre.forEach(function (k) { o[k] = s.lignes(s.t[k]); }); return o; },
  ajoute: function (T) { var k = low(T.nom); if (!this.t[k]) this.ordre.push(k); this.t[k] = T; },
  retire: function (T) { var k = low(T.nom); delete this.t[k]; this.ordre = this.ordre.filter(function (x) { return x !== k; }); },
  valider: function () { if (this.tx) { this.db.run("COMMIT"); this.tx = false; } }, /* MySQL valide tout seul avant CREATE, ALTER, DROP */
  orphelins: function () { var s = this; return this.exec("PRAGMA foreign_key_check").values.map(function (r) { var T = s.table(r[0]); return { T: T, id: r[1], fk: s.fk(T, r[3]) }; }); },
  fk: function (T, id) { var r = this.exec("PRAGMA foreign_key_list(" + idq(T.nom) + ")").values.filter(function (x) { return x[0] === id; }).map(function (x) { return low(x[3]); }).join(); return T.fks.filter(function (f) { return f.cols.map(low).join() === r; })[0] || T.fks[0]; },
  /* Remplace une table en gardant ses lignes (ALTER TABLE) */
  rebatir: function (A, N, lignes) {
    var s = this; s.valider(); s.db.run("PRAGMA foreign_keys=OFF"); s.db.run("BEGIN");
    try {
      s.db.run("DROP TABLE " + idq(A.nom)); s.db.run(ddl(N));
      var cs = N.cols.filter(function (c) { return !c.gen; }), q = "INSERT INTO " + idq(N.nom) + "(rowid," + cs.map(function (c) { return idq(c.nom); }).join(",") + ") VALUES (?" + cs.map(function () { return ",?"; }).join("") + ")";
      var pkA = cs.filter(function (c) { return c.auto && N.pk.length === 1 && N.pk[0] === c.nom; })[0];
      lignes.forEach(function (l) { s.db.run(q, [pkA ? l.o[low(pkA.nom)] : l.id].concat(cs.map(function (c) { return l.o[low(c.nom)]; }))); });
      var o = s.exec("PRAGMA foreign_key_check(" + idq(N.nom) + ")").values;
      if (o.length) { var e = new Error("orphelins"); e.orph = o; throw e; }
      s.db.run("COMMIT");
    } catch (e) { s.db.run("ROLLBACK"); s.db.run("PRAGMA foreign_keys=ON"); throw e; }
    s.db.run("PRAGMA foreign_keys=ON");
  }
};

function Moteur(SQL, scripts) { this.SQL = SQL; this.scripts = scripts || {}; this.bases = {}; this.cur = null; }
var M = Moteur.prototype;
M.vider = function () { for (var k in this.bases) this.bases[k].db.close(); this.bases = {}; this.cur = null; };
M.charger = function (cle) {
  this.vider(); if (!cle) return null;
  var r = this.executer(this.scripts[cle] !== undefined ? this.scripts[cle] : cle, { muet: true });
  if (r.erreur) throw new Error("Base " + cle.slice(0, 30) + " : " + r.erreur.titre + " / " + r.erreur.texte + " / " + (r.erreur.interne || r.erreur.my));
  return this.cur;
};
M.executer = function (src, opt) {
  opt = opt || {}; var L = lex(src), R = { etapes: [], erreur: null, dernier: null, notes: L.notes.slice(), src: src }, I = decouper(L.toks);
  this.muet = !!opt.muet;
  for (var k = 0; k < I.length; k++) {
    var s = I[k], et = { a: s.a, b: s.b, scenes: [], notes: [] }; R.etapes.push(et);
    if (L.err && k === I.length - 1) { et.b = Math.max(et.b, L.err.b); et.erreur = R.erreur = new Err(L.err); break; }
    try {
      var pv = pointVirguleOublie(src, s.toks);
      if (pv) syn("Il manque un point-virgule", "Une nouvelle instruction commence à « " + pv.t.v + " », mais la précédente n'est pas terminée.", "Ajoute « ; » après « " + pv.avant.v + " ».", pv.avant);
      this.instruction(s.toks, et);
      if (et.res) R.dernier = et.res;
    } catch (e) {
      if (!e.sql) e = this.traduireErreur(e, s.toks);
      if (e.hors) { et.hors = true; et.scenes.push({ k: "hors", titre: e.titre, texte: e.texte, conseil: e.conseil }); continue; }
      et.erreur = R.erreur = e; break;
    }
  }
  if (L.err && !I.length) R.etapes.push({ a: 0, b: src.length, scenes: [], notes: [], erreur: R.erreur = new Err(L.err) });
  return R;
};
M.base = function (z) {
  if (!this.cur) ko({ code: 1046, my: "No database selected", titre: "Aucune base n'est ouverte", texte: "MySQL ne sait pas dans quelle base travailler.", conseil: "Commence par CREATE DATABASE nom; puis USE nom;", a: z && z.a, b: z && z.b });
  return this.cur;
};
M.trouver = function (t, B) {
  var T = B.table(t.v); if (T) return T;
  var s = proche(t.v, B.noms().concat(Object.keys(B.vues)));
  ko({ code: 1146, my: "Table '" + B.nom + "." + t.v + "' doesn't exist", titre: "La table " + t.v + " n'existe pas", texte: B.ordre.length ? "La base " + B.nom + " contient : " + B.noms().join(", ") + "." : "La base " + B.nom + " est encore vide.", conseil: s ? "Voulais-tu écrire " + s + " ?" : "Vérifie le nom, ou crée d'abord la table.", a: t.a, b: t.b, tableAbsente: t.v });
};
M.nomsBases = function () { var s = this; return Object.keys(s.bases).map(function (k) { return s.bases[k].nom; }); };
function finDe(L) { var x = L.p(); if (x.t !== "fin" && !/^(CHARACTER|CHARSET|COLLATE|DEFAULT)$/.test(x.u)) syn("Du texte en trop", "MySQL ne comprend pas « " + x.v + " » ici.", "Supprime ce mot, ou termine l'instruction avant par un point-virgule.", x); }
function rien(et, texte) { et.scenes.push({ k: "rien", texte: texte }); }

M.instruction = function (T, et) {
  var self = this, L = new Lecteur(T), u = T[0].u, B, x, s; profondeurs(T); et.type = u; et.toks = T;
  if (T[0].t !== "w" || DEBUTS.indexOf(u) < 0) {
    if (op(T[0], "(") && T[1] && T[1].u === "SELECT") return self.select(T, et);
    s = T[0].t === "w" ? proche(T[0].v, DEBUTS.slice(0, 15)) : null;
    syn("Le premier mot n'est pas reconnu", "Une instruction commence par un verbe de SQL. « " + T[0].v + " » n'en est pas un.", s ? "Voulais-tu écrire " + s + " ?" : "Commence par exemple par SELECT, INSERT INTO ou CREATE TABLE.", T[0]);
  }
  if (u === "SELECT" || u === "WITH") return self.select(T, et);
  L.i = 1;
  if (HORS[u]) hors(u + " s'essaie dans MySQL", "Le labo ne gère pas cette instruction : ce n'est pas une erreur de ta part.");
  if (u === "SET") return rien(et, "Réglage lu. Il ne change rien dans le labo.");
  if (u === "CREATE") {
    if (L.mange("DATABASE") || L.mange("SCHEMA")) {
      var ine = L.mange("IF NOT EXISTS"), z = L.p(), n = L.nom("nom de base"); finDe(L);
      if (self.bases[low(n)]) { if (ine) return rien(et, "La base " + n + " existe déjà : rien ne change."); ko({ code: 1007, my: "Can't create database '" + n + "'; database exists", titre: "La base " + n + " existe déjà", texte: "Deux bases ne peuvent pas avoir le même nom.", conseil: "Ajoute avant : DROP DATABASE IF EXISTS " + n + ";", a: z.a, b: z.b }); }
      self.bases[low(n)] = new Base(self.SQL, n); et.scenes.push({ k: "base", nom: n, bases: self.nomsBases(), ouverte: self.cur && self.cur.nom }); return;
    }
    L.mange("TEMPORARY");
    if (L.mange("TABLE")) return self.creerTable(L, et);
    var orr = L.mange("OR REPLACE");
    if (L.mange("VIEW")) return self.creerVue(L, et, orr);
    var un = L.mange("UNIQUE"); if (L.mange("INDEX")) return self.creerIndex(L, et, un);
    x = L.p();
    if (/^(USER|ROLE|TRIGGER|PROCEDURE|FUNCTION|EVENT|DEFINER)$/.test(x.u)) hors("CREATE " + x.u + " s'essaie dans MySQL", "Le labo ne gère pas cette instruction : ce n'est pas une erreur de ta part.");
    s = x.t === "w" ? proche(x.v, ["TABLE", "DATABASE", "VIEW", "INDEX"]) : null;
    syn("Créer quoi ?", "Après CREATE, on dit ce qu'on crée : DATABASE, TABLE, VIEW ou INDEX.", s ? "Voulais-tu écrire CREATE " + s + " ?" : "Écris par exemple CREATE TABLE film ( ... ).", L.ici());
  }
  if (u === "USE") {
    x = L.p(); var nb = L.nom("nom de base"); finDe(L); var b = self.bases[low(nb)];
    if (!b) { s = proche(nb, self.nomsBases()); ko({ code: 1049, my: "Unknown database '" + nb + "'", titre: "La base " + nb + " n'existe pas", texte: "On ne peut pas ouvrir une base qui n'est pas créée.", conseil: s ? "Voulais-tu écrire " + s + " ?" : "Ajoute avant : CREATE DATABASE " + nb + ";", a: x.a, b: x.b }); }
    self.cur = b; et.scenes.push({ k: "ouvrir", nom: b.nom, bases: self.nomsBases(), tables: b.noms() }); return;
  }
  if (u === "DROP") return self.supprimer(L, et);
  if (u === "SHOW" || u === "DESC" || u === "DESCRIBE") return self.montrer(L, et, u);
  B = self.base(T[0]);
  if (u === "START" || u === "BEGIN") { if (u === "START" && !L.mange("TRANSACTION")) syn("START tout seul", "On attend TRANSACTION.", "Écris START TRANSACTION;", T[0]); B.valider(); B.db.run("BEGIN"); B.tx = true; et.scenes.push({ k: "tx", mot: "START TRANSACTION", texte: "À partir d'ici, les changements restent provisoires." }); return; }
  if (u === "COMMIT" || u === "ROLLBACK") {
    var av = self.muet ? null : B.photo(), ouv = B.tx; if (ouv) B.db.run(u); B.tx = false;
    et.scenes.push({ k: "tx", mot: u, texte: !ouv ? "Aucune transaction n'était ouverte : rien ne change." : u === "COMMIT" ? "Les changements sont enregistrés." : "Les changements provisoires sont annulés. Les tables reviennent comme avant." });
    if (ouv && u === "ROLLBACK" && !self.muet) self.scenesDiff(B, av, et); return;
  }
  if (u === "INSERT") return self.inserer(L, et, B);
  if (u === "UPDATE") return self.modifier(L, et, B);
  if (u === "DELETE") return self.effacer(L, et, B);
  if (u === "ALTER") return self.alterer(L, et, B);
  L.mange("TABLE"); x = L.p(); L.nom("nom de table"); var Tt = self.trouver(x, B); /* TRUNCATE */
  B.ordre.forEach(function (k) { B.t[k].fks.forEach(function (f) { if (low(f.ref) === low(Tt.nom) && B.t[k] !== Tt) ko({ code: 1701, my: "Cannot truncate a table referenced in a foreign key constraint", titre: "La table " + Tt.nom + " est visée par un lien", texte: "La table " + B.t[k].nom + " a une clé étrangère vers elle.", conseil: "Utilise DELETE FROM " + Tt.nom + ";", a: x.a, b: x.b }); }); });
  var v1 = B.photo(); B.valider(); B.db.run("DELETE FROM " + idq(Tt.nom)); self.scenesDiff(B, v1, et);
};

/* ---------- structure ---------- */
function copieTable(T) { return JSON.parse(JSON.stringify(T)); }
M.plan = function (B) { return B.ordre.map(function (k) { return copieTable(B.t[k]); }); };
function memeType(a, b) {
  if (a.fam === "txt" && b.fam === "txt") return true; if (a.fam !== b.fam) return false;
  if (a.fam === "int") { var t = function (c) { return c.type === "BOOLEAN" ? "TINYINT" : c.type; }; return t(a) === t(b) && !a.uns === !b.uns; }
  return a.type === b.type;
}
M.verifierFk = function (B, T, f) {
  var P = low(f.ref) === low(T.nom) ? T : B.table(f.ref), z = f.refTok || f; f.nom = f.nom || T.nom + "_ibfk_" + (T.fks.indexOf(f) + 1);
  function non(code, my, titre, texte, conseil) { ko({ code: code, my: my, titre: titre, texte: texte, conseil: conseil, a: z.a, b: z.b, vueFk: f }); }
  if (f.cols.length !== f.refCols.length) non(1239, "Incorrect foreign key definition for '" + f.nom + "': Key reference and table reference don't match", "Le lien n'a pas le même nombre de colonnes", "Il faut autant de colonnes des deux côtés du lien.", "Compte les colonnes entre les parenthèses.");
  if (!P) { var s = proche(f.ref, B.noms()); non(1824, "Failed to open the referenced table '" + f.ref + "'", "Le trait ne s'accroche pas : la table " + f.ref + " n'existe pas encore", "Une clé étrangère vise une table déjà créée.", s ? "Voulais-tu écrire " + s + " ?" : "Crée la table " + f.ref + " avant la table " + T.nom + "."); }
  f.ref = P.nom;
  f.refCols = f.refCols.map(function (n, k) {
    var c = colDe(P, n), m = colDe(T, f.cols[k]), s2;
    if (!c) { s2 = proche(n, nomsCols(P)); non(3734, "Failed to add the foreign key constraint. Missing column '" + n + "' for constraint '" + f.nom + "' in the referenced table '" + P.nom + "'", "La table " + P.nom + " n'a pas de colonne " + n, "Le trait arrive sur la bonne table, mais la colonne visée n'existe pas.", s2 ? "Voulais-tu écrire " + s2 + " ?" : "Vise la clé primaire de " + P.nom + " : " + (P.pk[0] || "?") + "."); }
    if (!memeType(m, c)) non(3780, "Referencing column '" + m.nom + "' and referenced column '" + c.nom + "' in foreign key constraint '" + f.nom + "' are incompatible.", "Les deux colonnes n'ont pas le même type", T.nom + "." + m.nom + " est " + nomType(m) + ". " + P.nom + "." + c.nom + " est " + nomType(c) + ".", "Donne à " + m.nom + " le type " + nomType(c) + (c.uns ? " UNSIGNED" : "") + ".");
    return c.nom;
  });
  var cible = [P.pk].concat(P.uniq.concat(P.idx).map(function (q) { return q.cols; })).some(function (k) { return k.length && f.refCols.every(function (c, j) { return k[j] === c; }); });
  if (!cible) non(1822, "Failed to add the foreign key constraint. Missing index for constraint '" + f.nom + "' in the referenced table '" + P.nom + "'", "La colonne visée n'est pas une clé", P.nom + "." + f.refCols.join(", ") + " n'est ni clé primaire, ni unique. MySQL ne sait pas quelle ligne choisir.", P.pk.length ? "Vise la clé primaire : " + P.pk.join(", ") + "." : "Ajoute d'abord PRIMARY KEY à la table " + P.nom + ".");
  if (f.del === "SET NULL" || f.upd === "SET NULL") f.cols.forEach(function (n) { if (colDe(T, n).nn) non(1830, "Column '" + n + "' cannot be NOT NULL: needed in a foreign key constraint '" + f.nom + "' SET NULL", "SET NULL sur une colonne obligatoire", "SET NULL doit pouvoir vider la colonne " + n + ", mais elle est NOT NULL.", "Enlève NOT NULL, ou choisis ON DELETE RESTRICT."); });
};
M.creerTable = function (L, et) {
  var self = this, avant = self.cur && !self.muet ? self.plan(self.cur) : [], T;
  try {
    T = lireCreateTable(L); var B = self.base(T);
    if (B.table(T.nom) || B.vues[low(T.nom)]) { if (T.ine) return rien(et, "La table " + T.nom + " existe déjà : rien ne change."); ko({ code: 1050, my: "Table '" + T.nom + "' already exists", titre: "La table " + T.nom + " existe déjà", texte: "Deux tables d'une base ne peuvent pas avoir le même nom.", conseil: "Change le nom, ou ajoute avant : DROP TABLE IF EXISTS " + T.nom + ";", a: T.a, b: T.b, partiel: null, existe: T.nom }); }
    T.fks.forEach(function (f) { self.verifierFk(B, T, f); });
    B.valider(); B.db.run(ddl(T)); B.ajoute(T);
  } catch (e) {
    if (!e.sql) { var m = /no such column: "?([^"]*)"?/.exec(e.message); if (!m) throw e; var enCol = T.checks.some(function (k) { return k.col && new RegExp("(^|[^\\w])" + m[1] + "([^\\w]|$)", "i").test(k.expr); }); e = new Err({ code: enCol ? 3813 : 3820, my: enCol ? "Column check constraint references other column." : "Check constraint refers to non-existing column '" + m[1] + "'", titre: "CHECK utilise une colonne absente", texte: "La colonne " + m[1] + " n'existe pas dans la table " + T.nom + ".", conseil: "Un texte s'écrit entre apostrophes. Sinon, vérifie le nom de la colonne.", a: T.a, b: T.b }); }
    if (!("partiel" in e)) e.partiel = T; e.plan = avant; throw e;
  }
  et.notes = et.notes.concat(T.notes);
  if (!T.pk.length) et.notes.push("La table " + T.nom + " n'a pas de clé primaire. MySQL l'accepte, mais rien n'empêche d'avoir deux fois la même ligne.");
  if (self.muet) return;
  var pl = self.plan(B); et.scenes.push({ k: "table", nom: T.nom, plan: pl });
  T.fks.forEach(function (f, i) { et.scenes.push({ k: "lien", nom: T.nom, i: i, plan: pl, zone: { a: f.a, b: f.b } }); });
};
M.creerVue = function (L, et, orr) {
  var B = this.base(), x = L.p(), n = L.nom("nom de vue"), cols = L.est("(") ? L.liste("CREATE VIEW " + n) : null;
  if (!L.mange("AS")) syn("Il manque AS", "Une vue donne un nom à une requête : on écrit AS entre les deux.", "Écris CREATE VIEW " + n + " AS SELECT ...", L.ici());
  if (B.table(n) || (B.vues[low(n)] && !orr)) ko({ code: 1050, my: "Table '" + n + "' already exists", titre: n + " existe déjà", texte: "Une vue et une table ne peuvent pas porter le même nom.", conseil: "Écris CREATE OR REPLACE VIEW pour remplacer une vue.", a: x.a, b: x.b, existe: n });
  this.select(L.T.slice(L.i), et); B.valider();
  if (B.vues[low(n)]) B.db.run("DROP VIEW " + idq(n));
  B.db.run("CREATE VIEW " + idq(n) + (cols ? "(" + cols.map(idq).join(",") + ")" : "") + " AS " + rendre(L.T, L.i, L.T.length)); B.vues[low(n)] = n;
  et.scenes = et.scenes.filter(function (s) { return s.k !== "resultat"; }); et.scenes.push({ k: "vue", nom: n, res: { columns: cols || et.res.columns, values: et.res.values } }); et.res = null;
};
M.creerIndex = function (L, et, un) {
  var B = this.base(), n = L.nom("nom d'index"); if (!L.mange("ON")) syn("Il manque ON", "L'index se pose sur une table.", "Écris CREATE INDEX " + n + " ON table(colonne);", L.p(-1));
  var x = L.p(); L.nom("nom de table"); var T = this.trouver(x, B);
  var cols = L.liste("ON " + T.nom).map(function (c) { var k = colDe(T, c); if (!k) ko({ code: 1072, my: "Key column '" + c + "' doesn't exist in table", titre: "La colonne " + c + " n'existe pas", texte: "La table " + T.nom + " contient : " + nomsCols(T).join(", ") + ".", conseil: "Vérifie le nom.", a: x.a, b: x.b }); return k.nom; });
  if (T.idx.concat(T.uniq).some(function (i) { return i.nom && low(i.nom) === low(n); })) ko({ code: 1061, my: "Duplicate key name '" + n + "'", titre: "L'index " + n + " existe déjà", texte: "Chaque index a un nom différent dans la table.", conseil: "Change le nom.", a: x.a, b: x.b });
  B.valider();
  if (un) { try { B.db.run("CREATE UNIQUE INDEX " + idq(T.nom + "." + n) + " ON " + idq(T.nom) + "(" + cols.map(idq).join(",") + ")"); } catch (e) { ko({ code: 1062, my: "Duplicate entry for key '" + T.nom + "." + n + "'", titre: "Des valeurs existent déjà en double", texte: "Un index unique refuse deux fois la même valeur.", conseil: "Corrige d'abord les doublons.", a: x.a, b: x.b }); } T.uniq.push({ nom: n, cols: cols }); } else T.idx.push({ nom: n, cols: cols });
  et.scenes.push({ k: "index", nom: n, table: T.nom, cols: cols, plan: this.plan(B) });
};
M.supprimer = function (L, et) {
  var self = this, x, n, ie;
  if (L.mange("DATABASE") || L.mange("SCHEMA")) {
    ie = L.mange("IF EXISTS"); x = L.p(); n = L.nom("nom de base"); finDe(L); var b = self.bases[low(n)];
    if (!b) { if (ie) return rien(et, "La base " + n + " n'existait pas : rien à effacer."); ko({ code: 1008, my: "Can't drop database '" + n + "'; database doesn't exist", titre: "La base " + n + " n'existe pas", texte: "On ne peut pas effacer une base absente.", conseil: "Écris DROP DATABASE IF EXISTS " + n + ";", a: x.a, b: x.b }); }
    if (self.cur === b) self.cur = null; delete self.bases[low(n)]; b.db.close(); et.scenes.push({ k: "finbase", nom: n, bases: self.nomsBases() }); return;
  }
  var B = self.base(L.p(-1));
  if (L.mange("VIEW")) {
    ie = L.mange("IF EXISTS"); x = L.p(); n = L.nom("nom de vue");
    if (!B.vues[low(n)]) { if (ie) return rien(et, "La vue " + n + " n'existait pas."); ko({ code: 1051, my: "Unknown table '" + B.nom + "." + n + "'", titre: "La vue " + n + " n'existe pas", texte: "On ne peut pas effacer une vue absente.", conseil: "Vérifie le nom.", a: x.a, b: x.b }); }
    B.db.run("DROP VIEW " + idq(n)); delete B.vues[low(n)]; return rien(et, "La vue " + n + " est effacée. Les tables ne changent pas.");
  }
  if (L.mange("TABLE")) {
    var Q = []; ie = L.mange("IF EXISTS");
    do { x = L.p(); Q.push({ x: x, n: L.nom("nom de table") }); } while (L.mange(",")); finDe(L);
    var av = self.muet ? null : self.plan(B), part = Q.map(function (q) { return low(q.n); });
    Q.forEach(function (q) { if (!B.table(q.n) && !ie) ko({ code: 1051, my: "Unknown table '" + B.nom + "." + q.n + "'", titre: "La table " + q.n + " n'existe pas", texte: "On ne peut pas effacer une table absente.", conseil: proche(q.n, B.noms()) ? "Voulais-tu écrire " + proche(q.n, B.noms()) + " ?" : "Écris DROP TABLE IF EXISTS " + q.n + ";", a: q.x.a, b: q.x.b }); });
    B.ordre.forEach(function (k) { if (part.indexOf(k) < 0) B.t[k].fks.forEach(function (f) { var i = part.indexOf(low(f.ref)); if (i >= 0) ko({ code: 3730, my: "Cannot drop table '" + f.ref + "' referenced by a foreign key constraint '" + f.nom + "' on table '" + B.t[k].nom + "'.", titre: "La table " + f.ref + " est retenue par un lien", texte: "La table " + B.t[k].nom + " a une clé étrangère vers elle.", conseil: "Efface d'abord " + B.t[k].nom + ", puis " + f.ref + ".", a: Q[i].x.a, b: Q[i].x.b, plan: av, retenue: { par: B.t[k].nom, nom: f.ref } }); }); });
    B.valider(); B.db.run("PRAGMA foreign_keys=OFF");
    Q.forEach(function (q) { var T = B.table(q.n); if (!T) return rien(et, "La table " + q.n + " n'existait pas : rien à effacer."); B.db.run("DROP TABLE " + idq(T.nom)); B.retire(T); et.scenes.push({ k: "fintable", nom: T.nom, plan: av }); });
    B.db.run("PRAGMA foreign_keys=ON"); return;
  }
  x = L.p(); if (/^(USER|ROLE|TRIGGER|PROCEDURE|FUNCTION|EVENT|INDEX)$/.test(x.u)) hors("DROP " + x.u + " s'essaie dans MySQL", "Le labo ne gère pas cette instruction : ce n'est pas une erreur de ta part.");
  syn("Effacer quoi ?", "Après DROP, on attend TABLE, DATABASE ou VIEW.", "Pour effacer des lignes, utilise DELETE FROM.", L.ici());
};
M.montrer = function (L, et, u) {
  var self = this, B, res;
  if (u === "SHOW" && (L.mange("DATABASES") || L.mange("SCHEMAS"))) res = { columns: ["Database"], values: self.nomsBases().map(function (n) { return [n]; }) };
  else if (u === "SHOW" && L.mange("TABLES")) { B = self.base(L.p(-1)); res = { columns: ["Tables_in_" + B.nom], values: B.noms().sort().map(function (n) { return [n]; }) }; }
  else if (u !== "SHOW" || L.mange("COLUMNS FROM")) {
    B = self.base(L.p()); var x = L.p(); L.nom("nom de table"); var T = self.trouver(x, B);
    res = { columns: ["Field", "Type", "Null", "Key", "Default", "Extra"], values: T.cols.map(function (c) { var pr = function (L) { return L.some(function (f) { return f.cols[0] === c.nom; }); }; return [c.nom, low(nomType(c)), c.nn ? "NO" : "YES", T.pk.indexOf(c.nom) >= 0 ? "PRI" : pr(T.uniq) ? "UNI" : pr(T.fks) || pr(T.idx) ? "MUL" : "", c.defTxt || null, c.auto ? "auto_increment" : ""]; }) };
  } else hors("SHOW " + L.p().u + " s'essaie dans MySQL", "Le labo connaît SHOW TABLES, SHOW DATABASES et DESCRIBE.");
  et.res = res; et.scenes.push({ k: "resultat", res: res });
};
M.alterer = function (L, et, B) {
  if (!L.mange("TABLE")) syn("Modifier quoi ?", "On attend TABLE après ALTER.", "Écris ALTER TABLE film ADD ...", L.ici());
  var self = this, x = L.p(); L.nom("nom de table");
  var A = self.trouver(x, B), N = copieTable(A), pl = self.plan(B), neuves = [], fkN = [];
  var lignes = B.lignes(A).map(function (l) { var o = {}; A.cols.forEach(function (c, i) { o[low(c.nom)] = l.v[i]; }); return { id: l.id, o: o }; });
  N.notes = [];
  function absente(n, z, code, my) { var s = proche(n, nomsCols(N)); ko({ code: code || 1054, my: my || "Unknown column '" + n + "' in '" + N.nom + "'", titre: "La colonne " + n + " n'existe pas", texte: "La table " + N.nom + " contient : " + nomsCols(N).join(", ") + ".", conseil: s ? "Voulais-tu écrire " + s + " ?" : "Vérifie le nom.", a: z.a, b: z.b }); }
  function col() { var z = L.p(), n = L.nom("nom de colonne"); return colDe(N, n) || absente(n, z); }
  function renomme(a, b) { var f = function (l) { return l.map(function (n) { return n === a ? b : n; }); }; N.pk = f(N.pk); N.uniq.concat(N.idx, N.fks).forEach(function (q) { q.cols = f(q.cols); }); }
  function place() { return L.mange("FIRST") ? 0 : L.mange("AFTER") ? N.cols.indexOf(col()) + 1 : -1; }
  function remplit(c) { /* ce que MySQL met dans les lignes déjà là */
    if (c.def !== undefined) return B.exec("SELECT " + c.def).values[0][0]; if (!c.nn) return null; if (c.fam === "txt") return ""; if (c.fam === "enum") return c.enum[0];
    if ((c.fam === "date" || c.fam === "dt") && lignes.length) ko({ code: 1292, my: "Incorrect " + (c.fam === "date" ? "date" : "datetime") + " value: '0000-00-00' for column '" + c.nom + "' at row 1", titre: "Que mettre dans les lignes déjà là ?", texte: "La colonne " + c.nom + " est obligatoire, mais les lignes existantes n'ont pas de date.", conseil: "Enlève NOT NULL, ou ajoute une valeur avec DEFAULT.", a: c.a, b: c.b });
    return 0;
  }
  do {
    var z = L.p(), nf = N.fks.length, s;
    if (L.mange("ADD")) {
      if (!L.est("COLUMN") && lireContrainte(L, N)) { if (N.fks.length > nf) fkN.push(N.fks[nf]); continue; }
      L.mange("COLUMN"); var par = L.mange("("), c = lireColonne(L, N), p = place(); if (par) L.mange(")");
      if (colDe(N, c.nom)) ko({ code: 1060, my: "Duplicate column name '" + c.nom + "'", titre: "La colonne " + c.nom + " existe déjà", texte: "Chaque colonne a un nom différent dans la table.", conseil: "Change le nom.", a: c.a, b: c.b });
      N.cols.splice(p < 0 ? N.cols.length : p, 0, c); var v = c.auto ? null : remplit(c); lignes.forEach(function (l, i) { l.o[low(c.nom)] = c.auto ? i + 1 : v; }); neuves.push(c.nom);
    } else if (L.mange("DROP")) {
      if (L.mange("PRIMARY KEY")) { N.pk = []; continue; }
      var estFk = L.mange("FOREIGN KEY");
      if (estFk || L.mange("INDEX") || L.mange("KEY") || L.mange("CONSTRAINT") || L.mange("CHECK")) {
        var zf = L.p(), ni = L.nom("nom"), vu = false; ["uniq", "idx", "checks", "fks"].forEach(function (k) { if (estFk && k !== "fks") return; N[k] = N[k].filter(function (q) { var g = low(q.nom || (q.cols || [""])[0]) !== low(ni); vu = vu || !g; return g; }); });
        if (!vu) ko({ code: 1091, my: "Can't DROP '" + ni + "'; check that column/key exists", titre: ni + " n'existe pas", texte: "Les liens de " + N.nom + " : " + (N.fks.map(function (f) { return f.nom; }).join(", ") || "aucun") + ".", conseil: "Reprends le nom exact.", a: zf.a, b: zf.b }); continue;
      }
      L.mange("COLUMN"); var zc = L.p(), cd = L.nom("nom de colonne"), k2 = colDe(N, cd) || absente(cd, zc, 1091, "Can't DROP '" + cd + "'; check that column/key exists");
      N.fks.forEach(function (f) { if (f.cols.indexOf(k2.nom) >= 0) ko({ code: 1828, my: "Cannot drop column '" + k2.nom + "': needed in a foreign key constraint '" + f.nom + "'", titre: "La colonne " + k2.nom + " porte un lien", texte: "Elle est une clé étrangère vers " + f.ref + ".", conseil: "Supprime d'abord le lien : ALTER TABLE " + N.nom + " DROP FOREIGN KEY " + f.nom + ";", a: zc.a, b: zc.b }); });
      N.cols = N.cols.filter(function (y) { return y !== k2; }); N.pk = N.pk.filter(function (y) { return y !== k2.nom; }); ["uniq", "idx"].forEach(function (k) { N[k] = N[k].filter(function (q) { return q.cols.indexOf(k2.nom) < 0; }); });
    } else if (L.est("MODIFY") || L.est("CHANGE")) {
      var ch = L.est("CHANGE"); L.i++; L.mange("COLUMN"); var anc = col(); if (!ch) L.i--;
      var tmp = tableVide(N.nom), nv = lireColonne(L, tmp); if (tmp.pk.length) { if (N.pk.length) ko({ code: 1068, my: "Multiple primary key defined", titre: "Deux clés primaires", texte: "La table a déjà une clé primaire.", conseil: "Enlève PRIMARY KEY de cette ligne.", a: nv.a, b: nv.b }); N.pk = [nv.nom]; } N.uniq = N.uniq.concat(tmp.uniq); N.checks = N.checks.concat(tmp.checks);
      N.cols[N.cols.indexOf(anc)] = nv; if (anc.nom !== nv.nom) renomme(anc.nom, nv.nom); if (N.pk.indexOf(nv.nom) >= 0) nv.nn = true;
      var pp = place(); if (pp >= 0) { N.cols.splice(N.cols.indexOf(nv), 1); N.cols.splice(Math.min(pp, N.cols.length), 0, nv); } neuves.push(nv.nom);
      lignes.forEach(function (l, i) { var v2 = l.o[low(anc.nom)]; if (v2 === null && nv.nn) ko({ code: 1138, my: "Invalid use of NULL value", titre: "Des cases sont vides", texte: "La colonne " + nv.nom + " devient obligatoire, mais une ligne n'a pas de valeur.", conseil: "Remplis d'abord les cases vides avec UPDATE.", a: nv.a, b: nv.b }); try { l.o[low(nv.nom)] = ranger(nv, v2, nv, i + 1); } catch (e) { if (e.code === 1406) { e.code = 1265; e.my = "Data truncated for column '" + nv.nom + "' at row " + (i + 1); } throw e; } });
    } else if (L.mange("RENAME COLUMN")) { var cr = col(), an = cr.nom; if (!L.mange("TO")) syn("Il manque TO", "On écrit RENAME COLUMN ancien TO nouveau.", "Ajoute TO.", L.ici()); var nn = L.nom("nom de colonne"); lignes.forEach(function (l) { l.o[low(nn)] = l.o[low(an)]; }); cr.nom = nn; renomme(an, nn); neuves.push(nn); }
    else if (L.mange("RENAME")) { L.mange("TO"); N.nom = L.nom("nom de table"); }
    else if (L.mange("ENGINE")) { L.mange("="); L.i++; }
    else { s = z.t === "w" ? proche(z.v, ["ADD", "DROP", "MODIFY", "CHANGE", "RENAME"]) : null; syn("Quelle modification ?", "Après le nom de la table, on attend ADD, DROP, MODIFY, CHANGE ou RENAME.", s ? "Voulais-tu écrire " + s + " ?" : "Exemple : ALTER TABLE " + A.nom + " ADD note INT;", L.ici()); }
  } while (L.mange(","));
  finDe(L);
  try { verifierTable(N); fkN.forEach(function (f) { self.verifierFk(B, N, f); }); } catch (e) { if (e.sql) { e.partiel = N; e.plan = pl; } throw e; }
  try { B.rebatir(A, N, lignes); }
  catch (e) {
    if (e.orph) { var o = e.orph[0], f1 = fkN[0] || N.fks[0], li = lignes.filter(function (l) { return l.id === o[1]; })[0]; ko({ code: 1452, my: "Cannot add or update a child row: a foreign key constraint fails", titre: "Le lien refuse une ligne déjà présente", texte: "Dans " + N.nom + ", la valeur " + (li ? li.o[low(f1.cols[0])] : "?") + " n'existe pas dans " + f1.ref + ".", conseil: "Corrige d'abord cette ligne, puis ajoute le lien.", a: f1.a, b: f1.b, plan: pl, partiel: N, vueFk: f1 }); }
    if (/UNIQUE/.test(e.message)) ko({ code: 1062, my: "Duplicate entry for key '" + N.nom + "'", titre: "Des valeurs en double empêchent la clé", texte: "Deux lignes ont la même valeur.", conseil: "Corrige les doublons avant d'ajouter la clé.", a: x.a, b: x.b, plan: pl });
    throw self.contrainte(e, B, N, null, null, x);
  }
  if (low(A.nom) !== low(N.nom)) B.ordre.forEach(function (k) { B.t[k].fks.forEach(function (f) { if (low(f.ref) === low(A.nom)) f.ref = N.nom; }); });
  var pos = B.ordre.indexOf(low(A.nom)); B.retire(A); B.ajoute(N); B.ordre.pop(); B.ordre.splice(pos, 0, low(N.nom)); et.notes = et.notes.concat(N.notes); if (self.muet) return;
  var np = self.plan(B); et.scenes.push({ k: "alter", nom: N.nom, neuves: neuves, plan: np });
  fkN.forEach(function (f) { et.scenes.push({ k: "lien", nom: N.nom, i: N.fks.indexOf(f), plan: np, zone: { a: f.a, b: f.b } }); });
};

/* ---------- écrire dans les tables ---------- */
M.protege = function (B, f) { /* tout ou rien */
  B.db.run("SAVEPOINT u"); try { f(); B.db.run("RELEASE u"); } catch (e) { B.db.run("ROLLBACK TO u"); B.db.run("RELEASE u"); throw e; }
};
M.inserer = function (L, et, B) {
  var self = this, ign = L.mange("IGNORE");
  if (!L.mange("INTO") && !(L.p().t === "w" && B.table(L.p().v))) { var y = L.p(); syn("Il manque INTO", "On insère dans une table : INSERT INTO table.", "Écris INSERT INTO " + (y.t === "w" && !RESERVE[y.u] && !proche(y.v, ["INTO"]) ? y.v : "table") + " ...", L.ici()); }
  var x = L.p(); L.nom("nom de table"); var T = self.trouver(x, B), cols, zc = L.p();
  if (L.est("(") && L.p(1).u !== "SELECT") {
    var i0 = L.i; cols = L.liste("INSERT INTO " + T.nom).map(function (c) {
      var q = colDe(T, c); if (q) return q; var s = proche(c, nomsCols(T)), zt = L.T.slice(i0, L.i).filter(function (t) { return low(t.v) === low(c); })[0] || zc;
      ko({ code: 1054, my: "Unknown column '" + c + "' in 'field list'", titre: "La colonne " + c + " n'existe pas", texte: "La table " + T.nom + " contient : " + nomsCols(T).join(", ") + ".", conseil: s ? "Voulais-tu écrire " + s + " ?" : "Vérifie le nom.", a: zt.a, b: zt.b, colsSrc: [{ alias: T.nom, nom: T.nom, cols: nomsCols(T) }] });
    });
    cols.forEach(function (c, k) { if (cols.indexOf(c) !== k) ko({ code: 1110, my: "Column '" + c.nom + "' specified twice", titre: "La colonne " + c.nom + " est citée deux fois", texte: "Chaque colonne reçoit une seule valeur.", conseil: "Garde-la une seule fois.", a: zc.a, b: L.p(-1).b }); });
  } else cols = T.cols.filter(function (c) { return !c.gen; });
  var rangs = [], x2 = L.p(), nc = cols.map(function (c) { return c.nom; });
  if (L.mange("VALUES") || L.mange("VALUE")) {
    for (;;) {
      var ro = L.p();
      if (!L.est("(")) { if (ro.t === "fin" && op(L.p(-1), ",")) syn("Une virgule en trop", "La dernière ligne de valeurs est suivie d'une virgule.", "Supprime cette virgule.", L.p(-1)); syn("Il manque une parenthèse", "Chaque ligne à insérer s'écrit entre parenthèses.", "Exemple : VALUES (1, 'Texte');", L.ici()); }
      var r = L.bloc(), vals = [], d = 0, a = r[0];
      for (var k = r[0]; k <= r[1]; k++) {
        var t = L.T[k];
        if (k === r[1] || (op(t, ",") && !d)) { if (k === a) syn("Une valeur manque", "Il y a une virgule sans valeur à côté.", "Écris NULL si la valeur est inconnue.", t); vals.push({ i: a, j: k, a: L.T[a].a, b: L.T[k - 1].b }); a = k + 1; }
        else if (op(t, "(")) d++; else if (op(t, ")")) d--;
      }
      rangs.push({ vals: vals, a: ro.a, b: L.p(-1).b });
      vals.forEach(function (v) { for (var q = v.i + 1; q < v.j; q++) { var A0 = L.T[q - 1], B0 = L.T[q]; if (/[sn]/.test(A0.t) && /[snw]/.test(B0.t) && !RESERVE[B0.u]) { if (A0.t === "s" && A0.b === B0.a) syn("Une apostrophe a fermé le texte trop tôt", "MySQL lit '" + A0.v + "', puis « " + B0.v + " » qu'il ne comprend pas.", "Une apostrophe à l'intérieur d'un texte s'écrit deux fois : 'L''hiver'.", { a: A0.a, b: B0.b }); syn("Il manque une virgule", "Deux valeurs se suivent sans virgule.", "Ajoute une virgule après " + (A0.t === "s" ? "'" + A0.v + "'" : A0.v) + ".", A0); } } });
      if (L.mange(",")) continue; var fi = L.p(); if (fi.t === "fin") break;
      if (op(fi, "(")) syn("Il manque une virgule", "Deux lignes de valeurs se suivent sans virgule.", "Ajoute une virgule entre les deux parenthèses.", L.p(-1));
      if (fi.u === "ON" || fi.u === "AS") hors("ON DUPLICATE KEY s'essaie dans MySQL", "Le labo ne gère pas cette option : ce n'est pas une erreur de ta part.");
      syn("Du texte en trop", "MySQL ne comprend pas « " + fi.v + " » ici.", "Termine l'instruction par un point-virgule.", fi);
    }
    rangs.forEach(function (r, i) {
      if (r.vals.length === cols.length) return;
      var dv = r.vals.length > cols.length && r.vals.some(function (v, q) { var w = r.vals[q + 1]; return w && w.a === v.b + 1 && v.j - v.i === 1 && L.T[v.i].t === "n" && L.T[w.i].t === "n"; }), libres = T.cols.filter(function (c) { return !c.auto; });
      ko({ code: 1136, my: "Column count doesn't match value count at row " + (i + 1), titre: "Le nombre de valeurs ne correspond pas", texte: "Il y a " + cols.length + " colonne(s) et " + r.vals.length + " valeur(s). Colonnes attendues : " + nc.join(", ") + ".", conseil: dv ? "Un nombre décimal s'écrit avec un point : 12.50." : cols.length === T.cols.length && libres.length === r.vals.length ? "Cite les colonnes que tu remplis : INSERT INTO " + T.nom + " (" + libres.map(function (c) { return c.nom; }).join(", ") + ") VALUES ..." : "Compte les valeurs, dans l'ordre des colonnes.", a: r.a, b: r.b, insert: { T: T.nom, cols: nc, bruts: r.vals.map(function (v) { return L.T.slice(v.i, v.j).map(function (t) { return t.v; }).join(" "); }) } });
    });
  } else if (L.est("SELECT") || L.est("WITH") || L.est("(")) {
    self.select(L.T.slice(L.i), et); var res = et.res; et.res = null; et.scenes = et.scenes.filter(function (s) { return s.k !== "resultat"; });
    if (res.columns.length !== cols.length) ko({ code: 1136, my: "Column count doesn't match value count at row 1", titre: "Le nombre de colonnes ne correspond pas", texte: "La requête donne " + res.columns.length + " colonne(s), la table en attend " + cols.length + ".", conseil: "Choisis les mêmes colonnes des deux côtés.", a: x2.a, b: x2.b });
    rangs = res.values.map(function (v) { return { brut: v, vals: v.map(function () { return { a: x2.a, b: x2.b }; }), a: x2.a, b: x2.b }; });
  } else if (L.est("SET")) hors("INSERT ... SET s'essaie dans MySQL", "Le labo lit la forme INSERT INTO table (colonnes) VALUES (valeurs).", "Utilise VALUES : c'est la forme du cours.");
  else { var pv = x2.t === "w" ? proche(x2.v, ["VALUES"]) : null; syn(pv ? "VALUES est mal écrit" : "Il manque VALUES", "Avant les valeurs, on écrit le mot VALUES.", "Écris INSERT INTO " + T.nom + " (...) VALUES (...);", L.ici()); }

  T.cols.forEach(function (c) { if (cols.indexOf(c) < 0 && c.nn && !c.auto && c.def === undefined && !c.gen) ko({ code: 1364, my: "Field '" + c.nom + "' doesn't have a default value", titre: "La colonne " + c.nom + " est obligatoire", texte: "Elle est NOT NULL et tu ne donnes aucune valeur pour elle.", conseil: "Ajoute " + c.nom + " dans la liste des colonnes, avec sa valeur.", a: zc.a, b: rangs[0] ? rangs[0].b : zc.b, colErr: c.nom, insert: { T: T.nom, cols: nc.concat([c.nom]), bruts: rangs[0] ? rangs[0].vals.map(function (v) { return v.i === undefined ? "" : L.T.slice(v.i, v.j).map(function (t) { return t.v; }).join(" "); }).concat(["?"]) : [] } }); });
  var avant = self.muet ? null : B.photo(), ids = [], nbIgn = 0, q0 = cols.length ? "INSERT INTO " + idq(T.nom) + " (" + nc.map(idq).join(",") + ") VALUES (" + cols.map(function () { return "?"; }).join(",") + ")" : "INSERT INTO " + idq(T.nom) + " DEFAULT VALUES";
  function calcul(r) { /* valeurs écrites par l'élève, calculées avant d'entrer dans la table */
    var ex = r.vals.map(function (q, z) { return q.j - q.i === 1 && L.T[q.i].u === "DEFAULT" ? (cols[z].def !== undefined ? cols[z].def : "NULL") : rendre(L.T, q.i, q.j); });
    try { return B.exec("SELECT " + ex.join(",")).values[0]; }
    catch (e) {
      var m = /no such column: "?([^"]*?)"?( -|$)/.exec(e.message); if (!m) throw e;
      var fz = r.vals.filter(function (q) { return L.T.slice(q.i, q.j).some(function (t) { return t.t === "w" && low(t.v) === low(m[1].split(".")[0]); }); })[0] || r, ci = r.vals.indexOf(fz);
      ko({ code: 1054, my: "Unknown column '" + m[1] + "' in 'field list'", titre: "Un texte sans apostrophes", texte: "Sans apostrophes, MySQL prend « " + m[1] + " » pour un nom de colonne.", conseil: "Entoure le texte d'apostrophes : '" + m[1] + "'.", a: fz.a, b: fz.b, colErr: cols[ci] && cols[ci].nom, brutsDe: r });
    }
  }
  self.protege(B, function () {
    rangs.forEach(function (r, i) {
      var ligne = null;
      try {
        ligne = r.brut || (cols.length ? calcul(r) : []);
        ligne = ligne.map(function (val, z) {
          var c = cols[z]; if (c.auto && !val) return null;
          if (val === null && c.nn) ko({ code: 1048, my: "Column '" + c.nom + "' cannot be null", titre: "La colonne " + c.nom + " refuse NULL", texte: "Elle est obligatoire : NOT NULL.", conseil: "Donne une vraie valeur.", a: r.vals[z].a, b: r.vals[z].b, colErr: c.nom });
          return ranger(c, val, r.vals[z], i + 1);
        });
        B.db.run(q0, ligne); ids.push(B.exec("SELECT last_insert_rowid()").values[0][0]);
        if (T.fks.length) self.orphelin(B, T, ids, r);
      } catch (e) {
        e = self.contrainte(e, B, T, cols, ligne, r);
        if (e.sql) { e.insert = { T: T.nom, cols: nc, bruts: ligne || r.vals.map(function (v) { return L.T.slice(v.i, v.j).map(function (t) { return t.v; }).join(" "); }), rang: i }; e.photoT = avant && { nom: T.nom, l: avant[low(T.nom)] }; }
        if (ign && e.code === 1062) { nbIgn++; return; }
        throw e;
      }
    });
  });
  if (nbIgn) et.notes.push("IGNORE : " + nbIgn + " ligne(s) refusée(s) sans message d'erreur.");
  if (!self.muet) self.scenesDiff(B, avant, et);
};
/* Clé étrangère non respectée : quelle ligne, quel parent ? */
M.orphelin = function (B, T, ids, z) {
  var o = B.orphelins(); if (!o.length) return; if (ids) o.sort(function (a, b) { return (b.T === T) - (a.T === T); }); o = o[0];
  var l = B.lignes(o.T).filter(function (r) { return r.id === o.id; })[0], val = o.fk.cols.map(function (c) { return l.v[nomsCols(o.T).indexOf(c)]; }).join(", ");
  var info = { enfant: o.T.nom, id: o.id, ligne: l.v, cols: o.fk.cols, ref: o.fk.ref, refCols: o.fk.refCols, val: val }, cause = "a foreign key constraint fails (`" + B.nom + "`.`" + o.T.nom + "`, CONSTRAINT `" + o.fk.nom + "`)";
  if (o.T === T && ids && ids.indexOf(o.id) >= 0) ko({ code: 1452, my: "Cannot add or update a child row: " + cause, titre: "Le lien ne trouve personne", texte: "Aucune ligne de " + o.fk.ref + " n'a " + o.fk.refCols.join(", ") + " = " + val + ".", conseil: "Ajoute d'abord cette ligne dans " + o.fk.ref + ", ou corrige le numéro.", a: z.a, b: z.b, orph: info, colErr: o.fk.cols[0] });
  ko({ code: 1451, my: "Cannot delete or update a parent row: " + cause, titre: "La ligne est retenue par une autre table", texte: "Dans " + o.T.nom + ", au moins une ligne utilise encore " + o.fk.ref + "." + o.fk.refCols[0] + " = " + val + ".", conseil: "Supprime ou corrige d'abord les lignes de " + o.T.nom + ".", a: z.a, b: z.b, retient: info });
};
/* Contraintes refusées par SQLite, expliquées */
M.contrainte = function (e, B, T, cols, v, z) {
  if (e.sql) return e; var m, s = String(e.message || e);
  if ((m = /UNIQUE constraint failed: (.*)/.exec(s))) {
    var cs = m[1].split(", ").map(function (c) { return c.split(".").slice(1).join("."); }), val = cs.map(function (c) { var i = cols ? cols.map(function (k) { return low(k.nom); }).indexOf(low(c)) : -1; return i < 0 || !v ? null : v[i]; }), conn = val.every(function (q) { return q !== null; }), pk = cs.map(low).join() === T.pk.map(low).join();
    return new Err({ code: 1062, my: "Duplicate entry" + (conn ? " '" + val.join("-") + "'" : "") + " for key '" + T.nom + "." + (pk ? "PRIMARY" : cs[0]) + "'", titre: pk ? "Cette clé primaire est déjà prise" : "Cette valeur existe déjà", texte: conn ? "Dans " + T.nom + ", " + cs.join(" + ") + " = " + val.join(" + ") + " existe déjà, et doit rester unique." : "Dans " + T.nom + ", la colonne " + cs.join(" + ") + " doit rester unique.", conseil: pk && T.cols.some(function (c) { return c.auto; }) ? "Ne donne pas de numéro : AUTO_INCREMENT s'en charge." : "Choisis une autre valeur.", a: z.a, b: z.b, colErr: cs[0], doublon: conn ? { cols: cs, val: val } : null });
  }
  if ((m = /CHECK constraint failed: (.*)/.exec(s))) {
    var ck = T.checks.filter(function (k) { return low(k.nom) === low(m[1]); })[0], c0 = ck && T.cols.filter(function (c) { return new RegExp("(^|[^\\w])" + c.nom + "([^\\w]|$)", "i").test(ck.expr); })[0];
    return new Err({ code: 3819, my: "Check constraint '" + m[1] + "' is violated.", titre: "Une règle CHECK refuse la valeur", texte: "La règle de la table dit : " + (ck ? ck.expr.replace(/\*1\.0\//g, "/").replace(/"/g, "").replace(/\s+/g, " ").trim() : m[1]) + ".", conseil: "Corrige la valeur pour respecter la règle.", a: z.a, b: z.b, colErr: c0 && c0.nom });
  }
  if ((m = /NOT NULL constraint failed: [^.]*\.(.*)/.exec(s))) return new Err({ code: 1048, my: "Column '" + m[1] + "' cannot be null", titre: "La colonne " + m[1] + " refuse NULL", texte: "Elle est obligatoire : NOT NULL.", conseil: "Donne une vraie valeur.", a: z.a, b: z.b, colErr: m[1] });
  return e;
};
M.lignesVisees = function (B, T, from, K, fin, w, et, quoi, al) {
  var ids;
  if (w >= 0 && w + 1 >= K.length) syn("WHERE est vide", "Après WHERE, on attend une condition.", "Exemple : WHERE " + (T.pk[0] || T.cols[0].nom) + " = 1.", K[w]);
  if (w >= 0) this.pieges(K, w + 1, K.length, et);
  try { ids = B.exec("SELECT rowid FROM " + from + " " + rendre(K, fin, K.length)).values.map(function (r) { return r[0]; }); }
  catch (e) { throw this.traduireErreur(e, K, { clause: "where clause", zone: w >= 0 ? { a: K[w].a, b: K[K.length - 1].b } : null, srcs: [{ T: T, nom: T.nom, alias: al || T.nom, cols: nomsCols(T) }] }); }
  if (w >= 0 && !this.muet) et.scenes.push({ k: "viser", nom: T.nom, cols: nomsCols(T), pk: T.pk, lignes: B.lignes(T), ids: ids, quoi: quoi, zone: { a: K[w].a, b: K[K.length - 1].b } });
  return ids;
};
M.modifier = function (L, et, B) {
  var self = this, x = L.p(); L.nom("nom de table"); var T = self.trouver(x, B), al = null;
  L.mange("AS"); if (L.p().t === "w" && !/^(SET|JOIN|INNER|LEFT)$/.test(L.p().u) && L.p(1).u === "SET") al = L.nom("alias");
  if (/^(JOIN|INNER|LEFT|,)$/.test(L.p().u)) hors("UPDATE avec jointure s'essaie dans MySQL", "Le labo modifie une seule table à la fois.", "Tu peux souvent remplacer la jointure par WHERE ... IN (SELECT ...).");
  if (!L.mange("SET")) syn("Il manque SET", "UPDATE dit quelle table changer, SET dit quelle colonne.", "Écris UPDATE " + T.nom + " SET colonne = valeur WHERE ...;", L.ici());
  var i0 = L.i, w = -1, fin = L.T.length, sets = [], a = i0, k;
  for (k = i0; k < L.T.length; k++) if (L.T[k].d === 0 && L.T[k].t === "w" && /^(WHERE|ORDER|LIMIT)$/.test(L.T[k].u)) { if (L.T[k].u === "WHERE") w = k; fin = k; break; }
  for (k = i0; k <= fin; k++) if (k === fin || (op(L.T[k], ",") && L.T[k].d === 0)) {
    var p = L.T.slice(a, k); if (op(p[1], ".")) p = p.slice(2);
    if (!p.length) syn("Il manque une modification", "On attend : colonne = valeur.", "Exemple : SET prix = 12.", L.T[Math.min(k, L.T.length - 1)]);
    if (!op(p[1], "=") || !p[2]) syn("SET est incomplet", "On attend : colonne = valeur.", "Exemple : SET prix = 12.", p[0]);
    if (p.some(function (t) { return t.u === "AND" && t.d === 0; })) et.notes.push("Dans SET, sépare deux modifications par une virgule. Avec AND, MySQL calcule un vrai ou faux.");
    var c = colDe(T, p[0].v), s = proche(p[0].v, nomsCols(T));
    if (!c) ko({ code: 1054, my: "Unknown column '" + p[0].v + "' in 'field list'", titre: "La colonne " + p[0].v + " n'existe pas", texte: "La table " + T.nom + " contient : " + nomsCols(T).join(", ") + ".", conseil: s ? "Voulais-tu écrire " + s + " ?" : "Vérifie le nom.", a: p[0].a, b: p[0].b, colsSrc: [{ alias: T.nom, nom: T.nom, cols: nomsCols(T) }] });
    sets.push({ c: c, a: p[2].a, b: p[p.length - 1].b }); a = k + 1;
  }
  var from = idq(T.nom) + (al ? " AS " + idq(al) : ""), avant = B.photo(), z = { a: L.T[i0].a, b: sets[sets.length - 1].b };
  try { B.db.prepare("UPDATE " + from + " SET " + rendre(L.T, i0, fin)).free(); } catch (e) { throw self.traduireErreur(e, L.T, { clause: "field list", zone: z, srcs: [{ T: T, nom: T.nom, alias: al || T.nom, cols: nomsCols(T) }] }); }
  var ids = self.lignesVisees(B, T, from, L.T, fin, w, et, "UPDATE", al);
  if (w < 0) et.notes.push("Il n'y a pas de WHERE : toutes les lignes de " + T.nom + " sont modifiées.");
  try {
    self.protege(B, function () {
      try { B.db.run("UPDATE " + from + " SET " + rendre(L.T, i0, fin) + " WHERE rowid IN (" + ids.join(",") + ")"); } catch (e) { throw self.contrainte(e, B, T, null, null, z); }
      B.lignes(T).forEach(function (l) {
        if (ids.indexOf(l.id) < 0) return;
        sets.forEach(function (s) {
          var v = l.v[T.cols.indexOf(s.c)], n = ranger(s.c, v, s, ids.indexOf(l.id) + 1);
          if (n !== v) B.db.run("UPDATE " + idq(T.nom) + " SET " + idq(s.c.nom) + "=? WHERE rowid=?", [n, l.id]);
        });
      });
      self.orphelin(B, T, ids, z);
    });
  } catch (e) { if (e.sql) { e.visees = ids; e.photoT = { nom: T.nom, l: avant[low(T.nom)] }; } throw e; }
  if (!self.muet) self.scenesDiff(B, avant, et);
};
M.effacer = function (L, et, B) {
  var self = this, y = L.p();
  if (!L.mange("FROM")) {
    if (op(y, "*")) syn("DELETE n'a pas besoin d'étoile", "DELETE efface des lignes entières : on ne choisit pas de colonnes.", "Écris DELETE FROM table WHERE ...;", y);
    if (L.p(1).u === "FROM") hors("DELETE sur plusieurs tables s'essaie dans MySQL", "Le labo efface dans une seule table à la fois.");
    syn("Il manque FROM", "On efface depuis une table : DELETE FROM table.", "Ajoute FROM après DELETE.", L.ici());
  }
  var x = L.p(); L.nom("nom de table"); var T = self.trouver(x, B), al = null; L.mange("AS");
  if (/[wq]/.test(L.p().t) && !/^(WHERE|ORDER|LIMIT)$/.test(L.p().u)) { if (proche(L.p().v, ["WHERE"])) syn("Mot mal écrit : " + L.p().v, "On attend WHERE ici.", "Voulais-tu écrire WHERE ?", L.p()); al = L.nom("alias"); }
  var fin = L.i, w = L.est("WHERE") ? L.i : -1; if (L.p().t !== "fin" && !/^(WHERE|ORDER|LIMIT)$/.test(L.p().u)) syn("Du texte en trop", "MySQL ne comprend pas « " + L.p().v + " » ici.", "On attend WHERE, puis une condition.", L.p());
  var avant = B.photo(), ids = self.lignesVisees(B, T, idq(T.nom) + (al ? " AS " + idq(al) : ""), L.T, fin, w, et, "DELETE", al);
  if (w < 0) et.notes.push("Il n'y a pas de WHERE : toutes les lignes de " + T.nom + " sont effacées.");
  try { self.protege(B, function () { B.db.run("DELETE FROM " + idq(T.nom) + " WHERE rowid IN (" + ids.join(",") + ")"); self.orphelin(B, T, null, { a: x.a, b: L.T[L.T.length - 1].b }); }); }
  catch (e) { if (e.sql) { e.visees = ids; e.photoT = { nom: T.nom, l: avant[low(T.nom)] }; } throw e; }
  if (!self.muet) self.scenesDiff(B, avant, et);
};
/* Compare les tables avant et après : lignes ajoutées, changées, effacées (cascades comprises) */
M.scenesDiff = function (B, av, et) {
  var ap = B.photo(), vu = false, S = [];
  B.ordre.forEach(function (k) {
    var A = {}, P = {}, plus = [], moins = [], chg = {}, T = B.t[k]; (av[k] || []).forEach(function (l) { A[l.id] = l; });
    ap[k].forEach(function (l) { P[l.id] = l; if (!A[l.id]) return plus.push(l.id); var c = []; l.v.forEach(function (v, i) { if (v !== A[l.id].v[i]) c.push(i); }); if (c.length) chg[l.id] = c; });
    (av[k] || []).forEach(function (l) { if (!P[l.id]) moins.push(l.id); });
    if (!plus.length && !moins.length && !Object.keys(chg).length) return; vu = true;
    S.push({ k: "donnees", nom: T.nom, cols: nomsCols(T), pk: T.pk, fk: plat(T.fks.map(function (f) { return f.cols; })), avant: av[k] || [], apres: ap[k], plus: plus, moins: moins, chg: chg });
  });
  if (!vu) rien(et, "Aucune ligne ne change."); et.scenes = et.scenes.concat(S);
};

/* ---------- SELECT ---------- */
var ORDRE = ["SELECT", "FROM", "WHERE", "GROUP", "HAVING", "ORDER", "LIMIT"];
function nomC(u) { return u === "GROUP" || u === "ORDER" ? u + " BY" : u; }
function clauses(T) {
  var C = { SELECT: [0, T.length] }, dern = "SELECT";
  for (var i = 1; i < T.length; i++) {
    var t = T[i]; if (t.t !== "w" || t.d !== 0) continue;
    if (/^(FROM|WHERE|HAVING|LIMIT)$/.test(t.u) || (/^(GROUP|ORDER)$/.test(t.u) && T[i + 1] && T[i + 1].u === "BY")) {
      if (C[t.u]) syn(nomC(t.u) + " est écrit deux fois", "Une requête n'a qu'un seul " + nomC(t.u) + ".", t.u === "WHERE" ? "Relie les conditions avec AND ou OR." : "Regroupe les deux en un seul.", t);
      if (ORDRE.indexOf(t.u) < ORDRE.indexOf(dern)) syn(nomC(t.u) + " est mal placé", nomC(t.u) + " s'écrit avant " + nomC(dern) + ".", "L'ordre d'écriture est : SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.", t);
      C[dern][1] = i; C[t.u] = [i, T.length]; dern = t.u;
    }
  }
  return C;
}
function couper(T, a, b) { var L = [], s = a; for (var i = a; i <= b; i++) if (i === b || (op(T[i], ",") && T[i].d === 0)) { L.push([s, i]); s = i + 1; } return L; }
var FINREF = ens("WHERE GROUP HAVING ORDER LIMIT ON USING JOIN INNER LEFT RIGHT CROSS NATURAL FULL OUTER SET UNION AS");
var APRESFROM = ["WHERE", "JOIN", "GROUP", "ORDER", "INNER", "LEFT", "LIMIT", "HAVING"];

M.tmp = function (B, corps) {
  var n = "_d" + (++this.nd); this.aJeter.push(n); B.db.run("CREATE TEMP TABLE " + idq(n) + " AS " + corps);
  return { tmp: n, cols: B.exec("PRAGMA table_info(" + idq(n) + ")").values.map(function (c) { return c[1]; }) };
};
/* Lit FROM et les jointures, sans les exécuter */
M.lireFrom = function (T, a, b, B, ctes) {
  var self = this, L = new Lecteur(T, a), S = [];
  function source(kind, zone) {
    var x = L.p(), s = { kind: kind, i: L.i, zone: zone };
    if (L.i >= b) syn("Il manque une table", "On attend un nom de table ici.", "Ajoute le nom de la table.", L.p(-1));
    if (op(x, "(")) {
      var r = L.bloc(); if (!T[r[0]] || !/^(SELECT|WITH)$/.test(T[r[0]].u)) hors("Des parenthèses dans FROM", "Le labo ne lit pas cette forme.", "Écris les jointures l'une après l'autre, sans parenthèses.");
      L.mange("AS"); if (L.i >= b || !/[wq]/.test(L.p().t) || FINREF[L.p().u]) ko({ code: 1248, my: "Every derived table must have its own alias", titre: "La sous-requête n'a pas de nom", texte: "Une requête placée dans FROM devient une table provisoire. Elle a besoin d'un nom.", conseil: "Ajoute un nom après la parenthèse : ( SELECT ... ) AS t.", a: x.a, b: L.p(-1).b });
      s.alias = L.nom("alias"); s.sub = r;
    } else {
      s.nom = L.nom("nom de table"); if (L.i < b && L.mange(".")) { x = L.p(); s.nom = L.nom("nom de table"); }
      s.tok = x; s.alias = s.nom;
      if (L.i < b && L.mange("AS")) s.alias = L.nom("alias"); else if (L.i < b && /[wq]/.test(L.p().t) && !(L.p().t === "w" && FINREF[L.p().u])) { s.aliasTok = L.p(); s.alias = L.nom("alias"); }
    }
    s.fin = L.i;
    if (S.some(function (o) { return low(o.alias) === low(s.alias); })) ko({ code: 1066, my: "Not unique table/alias: '" + s.alias + "'", titre: "La même table apparaît deux fois sous le même nom", texte: "MySQL ne peut pas les distinguer.", conseil: "Donne deux surnoms différents : FROM " + (s.nom || "t") + " a JOIN " + (s.nom || "t") + " b.", a: x.a, b: x.b });
    S.push(s); return s;
  }
  source("from", T[a - 1]);
  while (L.i < b) {
    var t = L.p(), k = null; if (L.mange(",")) { source("virgule", t); continue; }
    var nat = L.mange("NATURAL");
    if (L.est("FULL")) syn("FULL JOIN n'existe pas dans MySQL", "MySQL connaît JOIN, LEFT JOIN et RIGHT JOIN.", "Réunis un LEFT JOIN et un RIGHT JOIN avec UNION.", t);
    if (L.mange("INNER")) k = "inner"; else if (L.mange("CROSS")) k = "cross"; else if (L.mange("LEFT")) { k = "left"; L.mange("OUTER"); } else if (L.mange("RIGHT")) { k = "right"; L.mange("OUTER"); }
    if (!L.mange("JOIN")) {
      var der = S[S.length - 1], pa = der.aliasTok, pr2 = pa && proche(pa.v, APRESFROM.concat(["NATURAL"])), pr = t.t === "w" ? proche(t.v, APRESFROM) : null;
      if (pa && pa.u === "FULL") syn("FULL JOIN n'existe pas dans MySQL", "MySQL connaît JOIN, LEFT JOIN et RIGHT JOIN.", "Réunis un LEFT JOIN et un RIGHT JOIN avec UNION.", pa);
      if (t.u === "ON") syn("ON sans jointure", "ON accompagne JOIN. Ici, il n'y a pas de JOIN avant.", "Écris FROM a JOIN b ON a.id = b.id.", t);
      if (k) syn("Il manque JOIN", "Après " + t.v.toUpperCase() + ", on attend le mot JOIN.", "Écris " + t.v.toUpperCase() + " JOIN.", t);
      if (pr2) syn("Mot mal écrit : " + pa.v, "MySQL a pris « " + pa.v + " » pour un surnom de table.", "Voulais-tu écrire " + nomC(pr2) + " ?", pa);
      syn("Mot inattendu : " + t.v, "Après la table, on attend JOIN, WHERE, GROUP BY, ORDER BY ou la fin.", pr ? "Voulais-tu écrire " + nomC(pr) + " ?" : t.t !== "w" ? "Il manque peut-être WHERE." : "Vérifie l'orthographe de ce mot et du mot d'avant.", t);
    }
    var s = source(k || "inner", { a: t.a, b: t.b }); s.nat = nat;
    if (L.i < b && L.est("ON")) {
      var d0 = L.p().d; L.i++; s.on = [L.i, L.i];
      while (L.i < b) { var y = L.p(); if (y.d === d0 && (op(y, ",") || (y.t === "w" && /^(JOIN|INNER|LEFT|RIGHT|CROSS|NATURAL|FULL)$/.test(y.u) && !op(L.p(1), "(")))) break; L.i++; }
      s.on[1] = L.i; if (s.on[1] === s.on[0]) syn("ON est vide", "Après ON, on dit quelles colonnes se correspondent.", "Exemple : ON a.id = b.id.", T[s.on[0] - 1]);
    } else if (L.i < b && L.mange("USING")) s.using = L.liste("USING");
    s.fin = L.i; s.zone.b = T[s.fin - 1].b;
    if (s.aliasTok && !s.on && proche(s.aliasTok.v, ["ON"]) && s.aliasTok.v.length <= 3 && L.i < b && /[wq]/.test(L.p().t)) syn("Mot mal écrit : " + s.aliasTok.v, "MySQL a pris « " + s.aliasTok.v + " » pour un surnom de table.", "Voulais-tu écrire ON ?", s.aliasTok);
    if ((k === "left" || k === "right") && !s.on && !s.using && !nat) syn("Il manque ON", k.toUpperCase() + " JOIN a besoin d'une condition pour relier les lignes.", "Ajoute ON, puis les deux colonnes à comparer.", T[s.fin - 1]);
  }
  S.preparer = function () { /* tables, vues et sous-requêtes */
    S.forEach(function (s) {
      var r = null, corps;
      if (s.sub) {
        var m0 = self.muet; self.muet = true; try { self.select1(reprofond(T.slice(s.sub[0], s.sub[1])), { scenes: [], notes: [] }, ctes); } finally { self.muet = m0; }
        corps = rendre(T, s.sub[0], s.sub[1]); r = self.tmp(B, avecCtes(corps, ctes));
      } else if (has(ctes, low(s.nom))) r = ctes[low(s.nom)];
      else if (B.vues[low(s.nom)]) r = self.tmp(B, "SELECT * FROM " + idq(s.nom));
      else { s.T = self.trouver(s.tok, B); s.cols = nomsCols(s.T); }
      if (r) { s.tmp = r.tmp; s.cols = r.cols; }
      s.src = s.tmp ? "temp." + idq(s.tmp) : idq(s.T.nom); s.sql = s.src + " AS " + idq(s.alias);
    });
  };
  return S;
};
function avecCtes(q, ctes) { var k = Object.keys(ctes); return k.length ? "WITH " + k.map(function (c) { return idq(ctes[c].nom) + " AS (SELECT * FROM temp." + idq(ctes[c].tmp) + ")"; }).join(", ") + " " + q : q; }

/* Quelles colonnes sont citées entre a et b ? Renvoie [{s: numéro de table, c: colonne, t: mot}] */
function refs(T, a, b, S, sansAgg) {
  var R = [];
  for (var i = a; i < b; i++) {
    var t = T[i], n = T[i + 1]; if (!/[wq]/.test(t.t)) continue;
    if (t.u === "SELECT" && t.t === "w") { var d = t.d; while (i < b && T[i].d >= d) i++; continue; }
    if (sansAgg && AGG[t.u] && op(n, "(")) { var da = n.d; i += 2; while (i < b && !(op(T[i], ")") && T[i].d === da)) i++; continue; }
    if (op(n, "(") && t.t === "w") continue;
    if (op(n, ".") && T[i + 2]) { S.forEach(function (s, q) { if (low(s.alias) === low(t.v)) s.cols.forEach(function (c) { if (low(c) === low(T[i + 2].v) || op(T[i + 2], "*")) R.push({ s: q, c: c, t: t }); }); }); i += 2; continue; }
    S.forEach(function (s, q) { s.cols.forEach(function (c) { if (low(c) === low(t.v)) R.push({ s: q, c: c, t: t }); }); });
  }
  return R;
}
M.pieges = function (T, a, b, et) {
  var sousSel = false;
  for (var i = a; i < b; i++) {
    var t = T[i], n = T[i + 1]; if (t.u === "SELECT" && t.t === "w") sousSel = true; if (sousSel && t.d === 0) sousSel = false;
    if (t.t === "o" && /^(=|!=|<>)$/.test(t.v) && n && n.t === "w" && n.u === "NULL") et.notes.push("« " + t.v + " NULL » ne trouve jamais aucune ligne. Écris " + (t.v === "=" ? "IS NULL" : "IS NOT NULL") + ".");
    if (t.t === "w" && t.u === "LIKE" && n && n.t === "s" && !/[%_]/.test(n.v)) et.notes.push("LIKE sans % cherche exactement '" + n.v + "'. Ajoute % là où d'autres lettres peuvent venir.");
    if (t.t === "w" && t.u === "IN" && n && !op(n, "(")) syn("IN sans parenthèses", "Après IN, la liste des valeurs s'écrit entre parenthèses.", "Exemple : IN ('Genève', 'Nyon').", n);
    if (t.t === "w" && AGG[t.u] && op(n, "(") && !sousSel) ko({ code: 1111, my: "Invalid use of group function", titre: t.u + " dans WHERE", texte: "WHERE trie les lignes une par une, avant les groupes. À ce moment, " + t.u + " n'est pas encore calculé.", conseil: "Mets cette condition dans HAVING, après GROUP BY.", a: t.a, b: n.b, zone: { a: T[a - 1].a, b: T[b - 1].b } });
  }
};
M.lancer = function (B, q, T, ctx) {
  try { var st = B.db.prepare(q), cols = st.getColumnNames(), v = []; while (st.step()) v.push(st.get()); st.free(); return { columns: cols, values: v }; }
  catch (e) { throw this.traduireErreur(e, T, ctx); }
};
M.select = function (T, et) {
  var B; this.aJeter = []; this.nd = 0;
  try { this.select1(reprofond(T), et, {}); }
  finally { B = this.cur; if (B) this.aJeter.forEach(function (n) { try { B.db.run("DROP TABLE IF EXISTS temp." + idq(n)); } catch (e) { /* déjà partie */ } }); }
};
M.select1 = function (T, et, ctes) {
  var self = this, i, reste = profondeurs(T), muet = self.muet;
  if (reste > 0) { var pile = []; T.forEach(function (t) { if (op(t, "(")) pile.push(t); else if (op(t, ")")) pile.pop(); }); syn("Une parenthèse n'est pas refermée", "La parenthèse ouverte ici n'a pas de parenthèse fermante.", "Ajoute « ) » au bon endroit.", pile[pile.length - 1]); }
  var trop = T.filter(function (t) { return op(t, ")") && t.d < 0; })[0]; if (trop) syn("Une parenthèse en trop", "Il y a plus de « ) » que de « ( ».", "Supprime une parenthèse fermante.", trop);
  T.forEach(function (t, q) {
    if (op(t, "=") && op(T[q + 1], "=")) throw self.diagnostic("syntax error", T);
    if (t.t === "w" && AGG[t.u] && op(T[q + 1], "(") && T[q + 1].a > t.b) et.notes.push("Ici, l'espace ne gêne pas. Dans MySQL, colle la parenthèse au nom de la fonction : " + t.u + "(...).");
  });
  var pipe = T.filter(function (t) { return op(t, "||"); })[0]; if (pipe) ko({ code: null, my: "", titre: "Pour MySQL, || veut dire OU", texte: "Dans MySQL, || ne colle pas deux textes. MySQL ne signale rien, mais calcule autre chose.", conseil: "Écris CONCAT(a, ' ', b).", a: pipe.a, b: pipe.b });
  var B = self.cur, P = T, S = [], C, r;
  if (!B) { if (T.some(function (t) { return t.u === "FROM"; })) self.base(T[0]); B = self.vide = self.vide || new Base(self.SQL, "sans base"); }
  /* WITH : chaque requête nommée devient une table provisoire */
  if (T[0].u === "WITH") {
    var L = new Lecteur(T, 1); if (L.mange("RECURSIVE")) { et.res = self.lancer(B, rendre(T, 0, T.length), T); et.scenes.push({ k: "resultat", res: et.res }); return; }
    ctes = Object.assign({}, ctes);
    do {
      var zn = L.p(), nom = L.nom("nom de requête"), lc = L.est("(") ? L.liste(nom) : null; if (!L.mange("AS")) syn("Il manque AS", "WITH donne un nom à une requête : WITH nom AS ( SELECT ... ).", "Ajoute AS après " + nom + ".", L.ici());
      r = L.bloc(); var sT = reprofond(T.slice(r[0], r[1])), es = { scenes: [], notes: [] }; self.muet = true; try { self.select1(sT, es, ctes); } finally { self.muet = muet; }
      var tp = self.tmp(B, avecCtes(rendre(sT, 0, sT.length), ctes)); if (lc) { lc.forEach(function (c, q) { B.db.run("ALTER TABLE temp." + idq(tp.tmp) + " RENAME COLUMN " + idq(tp.cols[q]) + " TO " + idq(c)); }); tp.cols = lc; }
      ctes[low(nom)] = { nom: nom, tmp: tp.tmp, cols: tp.cols };
      et.scenes.push({ k: "sous", res: { columns: tp.cols, values: es.res.values }, texte: "WITH prépare d'abord une table provisoire nommée " + nom + ".", nom: nom, zone: { a: zn.a, b: T[r[1]].b } });
    } while (L.mange(","));
    P = L.i < T.length ? reprofond(T.slice(L.i)) : [];
    if (!P.length || P[0].u !== "SELECT") syn("Il manque la requête finale", "Après WITH, on écrit la requête qui utilise la table provisoire.", "Ajoute SELECT ... FROM ...", T[T.length - 1]);
  }
  function enf(q) { return avecCtes(q, ctes); }
  function tout(a, b) { return enf(rendre(P, a || 0, b === undefined ? P.length : b)); }
  /* UNION et compagnie */
  var un = []; P.forEach(function (t, k) { if (t.d === 0 && t.t === "w" && /^(UNION|EXCEPT|INTERSECT)$/.test(t.u)) un.push(k); });
  if (un.length || op(P[0], "(")) {
    var parts = [], d0 = 0;
    if (!op(P[0], "(")) un.concat([P.length]).forEach(function (k) {
      var q = P.slice(d0, k); if (q[0] && /^(ALL|DISTINCT)$/.test(q[0].u)) q = q.slice(1); d0 = k + 1;
      if (!q.length) syn("Il manque une requête après " + P[un[0]].u, "UNION réunit deux requêtes.", "Ajoute SELECT ... après UNION.", P[Math.min(k, P.length - 1)]);
      if (k === P.length) { var o = q.map(function (t) { return t.d === 0 && t.t === "w" && /^(ORDER|LIMIT)$/.test(t.u); }).indexOf(true); if (o > 0) q = q.slice(0, o); }
      var ep = { scenes: [], notes: [] }; self.muet = true; try { self.select1(reprofond(q), ep, ctes); } finally { self.muet = muet; } parts.push({ res: ep.res, zone: { a: q[0].a, b: q[q.length - 1].b } });
    });
    if (parts.some(function (p) { return p.res.columns.length !== parts[0].res.columns.length; })) ko({ code: 1222, my: "The used SELECT statements have a different number of columns", titre: "Les deux requêtes n'ont pas le même nombre de colonnes", texte: "UNION empile les résultats. Ici : " + parts.map(function (p) { return p.res.columns.length; }).join(" et ") + " colonnes.", conseil: "Mets le même nombre de colonnes après chaque SELECT.", a: P[0].a, b: P[P.length - 1].b });
    et.res = self.lancer(B, tout(), P); if (parts.length) et.scenes.push({ k: "union", parts: parts, mot: P[un[0]].u + (P[un[0] + 1].u === "ALL" ? " ALL" : ""), res: et.res });
    et.scenes.push({ k: "resultat", res: et.res }); return;
  }
  C = clauses(P);
  /* l'écriture d'abord, comme MySQL */
  if (C.FROM) { if (C.FROM[1] === C.FROM[0] + 1) syn("FROM est vide", "Après FROM, on attend une table.", "Ajoute le nom de la table.", P[C.FROM[0]]); S = self.lireFrom(P, C.FROM[0] + 1, C.FROM[1], B, ctes); }
  var ap = null; try { B.db.prepare(tout()).free(); } catch (e) { ap = e; }
  if (ap && /syntax error|incomplete input|unrecognized token/.test(ap.message)) throw self.traduireErreur(ap, P);
  var sel0 = 1, dist0 = P[1] && P[1].t === "w" && P[1].u === "DISTINCT"; if (dist0 || (P[1] && P[1].t === "w" && P[1].u === "ALL")) sel0 = 2;
  if (!C.FROM) {
    var fr = P.filter(function (t) { return t.t === "w" && t.d === 0 && dist(t.v, "FROM") <= 1; })[0]; if (ap && fr) syn("Mot mal écrit : " + fr.v, "MySQL ne trouve pas le mot FROM.", "Voulais-tu écrire FROM ?", fr);
    et.res = self.lancer(B, tout(), P, { srcs: [], clause: "field list" }); et.scenes.push({ k: "resultat", res: et.res }); return;
  }
  S.preparer();
  if (sel0 >= C.FROM[0]) syn("SELECT est vide", "Entre SELECT et FROM, on choisit les colonnes à afficher.", "Écris * pour tout voir, ou les noms des colonnes.", P[0]);
  S.forEach(function (s) { s.lignes = B.exec("SELECT rowid AS _r,* FROM " + s.src + " ORDER BY _r").values.map(function (l) { return { id: l[0], v: l.slice(1) }; }); });
  var ctx = { srcs: S, clause: "field list" };
  /* colonnes utiles à montrer */
  var util = {}, etoile = P.slice(0, C.FROM[0]).some(function (t, q) { return op(t, "*") && t.d === 0 && (q === sel0 || op(P[q - 1], ",") || op(P[q - 1], ".")); });
  refs(P, 1, P.length, S).forEach(function (x) { util[x.s + "|" + x.c] = 1; });
  var data = { srcs: S.map(function (s) { return { nom: s.nom || "sous-requête", alias: s.alias, cols: s.cols, lignes: s.lignes, pk: s.T ? s.T.pk : [], fk: s.T ? plat(s.T.fks.map(function (f) { return f.cols; })) : [] }; }),
    vues: S.map(function (s, n) { var l = []; s.cols.forEach(function (c, k) { if ((etoile && S.length < 3) || util[n + "|" + c]) l.push(k); }); return l.length ? l : [0]; }) };
  function rid(n) { return S.slice(0, n).map(function (s) { return idq(s.alias) + ".rowid"; }).join(","); }
  function etage(q, clause, zone) { try { return B.exec(enf(q)).values; } catch (e) { ctx.clause = clause; ctx.zone = zone; e = self.traduireErreur(e, P, ctx); e.data = data; e.zone = zone; e.tup = tup; throw e; } }
  function trie(v) { return v.sort(function (a, b) { for (var k = 0; k < S.length; k++) { if (a[k] === b[k] || a[k] === undefined) continue; if (a[k] === null) return 1; if (b[k] === null) return -1; return a[k] - b[k]; } return 0; }); }
  function zC(k) { return { a: P[C[k][0]].a, b: P[C[k][1] - 1].b }; }
  function cles(R) { return R.map(function (x) { return x.s + "|" + x.c; }); }
  /* sous-requêtes : celles qui sont indépendantes répondent d'abord */
  var sous = []; for (i = 1; i < P.length; i++) if (P[i].t === "w" && P[i].u === "SELECT" && op(P[i - 1], "(") && (i < C.FROM[0] || i >= C.FROM[1]) && !sous.some(function (q) { return i < q.j; })) { var j = i; while (j < P.length && !(op(P[j], ")") && P[j].d === P[i - 1].d)) j++; sous.push({ i: i, j: j }); }
  function montreSous(a, b) {
    sous.forEach(function (q) {
      if (q.i < a || q.i >= b) return; var rs, av = P[q.i - 2], z = { a: P[q.i].a, b: P[q.j - 1].b }, K = reprofond(P.slice(q.i, q.j)), es = { scenes: [], notes: [] };
      try { rs = B.exec(tout(q.i, q.j)); } catch (e) { rs = null; }
      if (!rs) { et.notes.push("La sous-requête utilise une colonne de la requête principale : elle est recalculée pour chaque ligne."); return; }
      if (K[0].u === "SELECT") { self.muet = true; try { self.select1(K, es, ctes); } finally { self.muet = muet; } }
      if (av && av.t === "o" && /^(=|<|>|<=|>=|<>|!=)$/.test(av.v)) {
        if (rs.columns.length > 1) ko({ code: 1241, my: "Operand should contain 1 column(s)", titre: "La sous-requête donne trop de colonnes", texte: "Pour comparer, il faut une seule colonne.", conseil: "Garde une seule colonne après SELECT.", a: z.a, b: z.b, sousRes: rs });
        if (rs.values.length > 1) ko({ code: 1242, my: "Subquery returns more than 1 row", titre: "La sous-requête donne plusieurs lignes", texte: "« " + av.v + " » compare à une seule valeur. Ici, la sous-requête en donne " + rs.values.length + ".", conseil: av.v === "=" ? "Remplace = par IN." : "Utilise MIN ou MAX pour garder une seule valeur.", a: z.a, b: z.b, sousRes: rs });
      }
      if (!(av && av.u === "EXISTS")) et.scenes.push({ k: "sous", res: rs, texte: "La requête entre parenthèses répond d'abord.", zone: z });
    });
  }
  /* FROM, puis chaque jointure */
  var fromSql = "", tup = null;
  S.forEach(function (s, n) {
    var z = n ? { a: s.zone.a, b: P[s.fin - 1].b } : { a: P[C.FROM[0]].a, b: P[s.fin - 1].b };
    fromSql += (n === 0 ? "" : s.kind === "virgule" ? ", " : (s.nat ? " NATURAL" : "") + { inner: " JOIN ", cross: " CROSS JOIN ", left: " LEFT JOIN ", right: " RIGHT JOIN " }[s.kind]) + s.sql + (s.on ? " ON " + rendre(P, s.on[0], s.on[1]) : s.using ? " USING (" + s.using.map(idq).join(",") + ")" : "");
    ctx.srcs = S.slice(0, n + 1); if (s.on) self.pieges(P, s.on[0], s.on[1], et);
    var nv = trie(etage("SELECT " + rid(n + 1) + " FROM " + fromSql, s.using ? "from clause" : "on clause", z)), seul = !s.on && !s.using && !s.nat;
    if (!n) et.scenes.push({ k: "from", data: data, zone: z, tup: nv });
    else {
      et.scenes.push({ k: "join", data: data, i: n, kind: s.kind === "virgule" ? "cross" : s.kind, seul: seul, avant: tup, tup: nv, zone: z, colsOn: s.on ? cles(refs(P, s.on[0], s.on[1], S.slice(0, n + 1))) : plat((s.using || []).map(function (c) { return S.slice(0, n + 1).map(function (q, m) { return m + "|" + c; }); })) });
      if (seul && (s.kind === "inner" || (s.kind === "virgule" && !C.WHERE))) et.notes.push("Sans ON, chaque ligne se colle à toutes les autres : " + tup.length + " × " + s.lignes.length + " = " + nv.length + " lignes.");
    }
    tup = nv;
  });
  var corpsQ = " FROM " + fromSql;
  if (C.WHERE) {
    if (C.WHERE[1] === C.WHERE[0] + 1) syn("WHERE est vide", "Après WHERE, on attend une condition.", "Exemple : WHERE annee > 2020.", P[C.WHERE[0]]);
    self.pieges(P, C.WHERE[0] + 1, C.WHERE[1], et); montreSous(C.WHERE[0], C.WHERE[1]);
    var w = rendre(P, C.WHERE[0], C.WHERE[1]), tw = trie(etage("SELECT " + rid(S.length) + corpsQ + w, "where clause", zC("WHERE"))), rw = refs(P, C.WHERE[0], C.WHERE[1], S);
    et.scenes.push({ k: "where", data: data, avant: tup, apres: tw, zone: zC("WHERE"), cols: cles(rw) });
    S.forEach(function (s, n) { if (s.kind === "left" && rw.some(function (x) { return x.s === n; }) && !P.slice(C.WHERE[0], C.WHERE[1]).some(function (t) { return /^(NULL|IFNULL|COALESCE|OR|SELECT)$/.test(t.u); })) et.notes.push("Le filtre WHERE porte sur " + s.alias + ", la table du LEFT JOIN. Il élimine les lignes sans correspondance, comme un simple JOIN. Pour les garder, déplace la condition dans ON."); });
    corpsQ += w; tup = tw;
  }
  /* colonnes demandées */
  var items = couper(P, sel0, C.SELECT[1]).map(function (r) {
    var o = { a: r[0], b: r[1] }, y = P[r[1] - 1], p = P[r[1] - 2], n = r[1] - r[0];
    if (n >= 3 && p.t === "w" && p.u === "AS" && p.d === 0) { o.al = y.v; o.b -= 2; }
    else if (n >= 2 && /[wqs]/.test(y.t) && y.d === 0 && !(y.t === "w" && /^(END|NULL|TRUE|FALSE)$/.test(y.u)) && ((/[wqsn]/.test(p.t) && !(p.t === "w" && /^(NOT|AND|OR|DIV|MOD|LIKE|IN|IS|BETWEEN|THEN|ELSE|WHEN|CASE|DISTINCT)$/.test(p.u))) || op(p, ")"))) { o.al = y.v; o.b -= 1; o.colle = true; }
    return o;
  });
  items.forEach(function (o) { if (o.colle && o.b - o.a <= 3 && !AGG[P[o.a].u] && S.some(function (s) { return s.cols.map(low).indexOf(low(o.al)) >= 0; })) et.notes.push("« " + P[o.b - 1].v + " " + o.al + " » : sans virgule, MySQL affiche " + P[o.b - 1].v + " sous le nom " + o.al + ". Voulais-tu une virgule entre les deux ?"); });
  function calcule(a, b) { for (var q = a; q < b; q++) { if (P[q].t !== "w" || !op(P[q + 1], "(")) continue; if (AGG[P[q].u]) { var e = q + 1; while (e < b && !(op(P[e], ")") && P[e].d === P[q + 1].d)) e++; if (!(P[e + 1] && P[e + 1].u === "OVER") && !sous.some(function (x) { return q > x.i && q < x.j; })) return true; } } return false; }
  var agg = items.some(function (o) { return calcule(o.a, o.b); }) || (C.HAVING && calcule(C.HAVING[0], C.HAVING[1])) || (C.ORDER && calcule(C.ORDER[0], C.ORDER[1]));
  ctx.srcs = S; montreSous(0, C.FROM[0]); if (C.HAVING) montreSous(C.HAVING[0], C.HAVING[1]);
  function bas(l) { return JSON.stringify(l.map(function (x) { return typeof x === "string" ? x.toLowerCase() : x; })); }
  if (C.GROUP || agg) {
    var gx = [], gt = [], zg = C.GROUP ? zC("GROUP") : { a: P[0].a, b: P[C.FROM[0] - 1].b };
    if (C.GROUP) {
      if (C.GROUP[1] === C.GROUP[0] + 2) syn("GROUP BY est vide", "Après GROUP BY, on dit par quelle colonne regrouper.", "Exemple : GROUP BY id_film.", P[C.GROUP[0]]);
      if (P[C.GROUP[1] - 1].u === "ROLLUP") hors("WITH ROLLUP s'essaie dans MySQL", "Le labo ne gère pas cette option : ce n'est pas une erreur de ta part.");
      couper(P, C.GROUP[0] + 2, C.GROUP[1]).forEach(function (r) {
        var t = P[r[0]], seul = r[1] - r[0] === 1, it = null;
        if (seul && t.t === "n") it = items[+t.v - 1]; else if (seul && !S.some(function (s) { return s.cols.map(low).indexOf(low(t.v)) >= 0; })) it = items.filter(function (o) { return o.al && low(o.al) === low(t.v); })[0];
        gx.push(it ? [it.a, it.b] : r); gt.push(it && it.al ? it.al : P.slice(r[0], r[1]).map(function (q) { return q.v; }).join(" ").replace(/ ?([.()]) ?/g, "$1"));
      });
    }
    var gq = gx.map(function (r) { return "(" + rendre(P, r[0], r[1]) + ")"; }), rg = trie(etage("SELECT " + rid(S.length) + (gq.length ? "," + gq.join(",") : "") + corpsQ, "group statement", zg)), idx = {}, G = [];
    rg.forEach(function (l) { var cle = l.slice(S.length), k = bas(cle); if (!has(idx, k)) { idx[k] = G.length; G.push({ cle: cle, tup: [] }); } G[idx[k]].tup.push(l.slice(0, S.length)); });
    if (!C.GROUP && !G.length) G.push({ cle: [], tup: [] });
    et.scenes.push({ k: "group", data: data, groupes: G, noms: gt, zone: zg, tout: !C.GROUP });
    try { self.regleGroupe(P, items, gx, S, C); } catch (e) { e.zone = zg; throw e; }
    if (C.GROUP && tup.some(function (t) { return t.indexOf(null) >= 0; }) && P.some(function (t, q) { return t.u === "COUNT" && op(P[q + 1], "(") && op(P[q + 2], "*"); })) et.notes.push("COUNT(*) compte aussi la ligne vide créée par LEFT JOIN : il affiche 1 au lieu de 0. Compte plutôt une colonne de la table de droite.");
    if (C.HAVING) {
      if (C.HAVING[1] === C.HAVING[0] + 1) syn("HAVING est vide", "Après HAVING, on attend une condition.", "Exemple : HAVING COUNT(*) > 2.", P[C.HAVING[0]]);
      var als = items.filter(function (o) { return o.al; }).map(function (o) { return rendre(P, o.a, o.b) + " AS " + idq(o.al); });
      var hv = etage("SELECT " + (gq.length ? gq.join(",") : "1") + (als.length ? "," + als.join(",") : "") + corpsQ + (C.GROUP ? " GROUP BY " + gq.join(",") : "") + rendre(P, C.HAVING[0], C.HAVING[1]), "having clause", zC("HAVING")).map(function (l) { return bas(l.slice(0, gq.length)); });
      G.forEach(function (g) { g.ok = hv.indexOf(bas(g.cle)) >= 0; });
      et.scenes.push({ k: "having", data: data, groupes: G, noms: gt, zone: zC("HAVING"), tout: !C.GROUP });
    }
  } else if (C.HAVING) et.notes.push("HAVING sans GROUP BY agit comme WHERE. Pour filtrer des lignes, préfère WHERE.");
  /* résultat */
  ctx.clause = "field list"; ctx.zone = { a: P[0].a, b: P[C.FROM[0] - 1].b };
  var sansOrdre = C.ORDER ? C.ORDER[0] : C.LIMIT ? C.LIMIT[0] : P.length, brut;
  try { brut = self.lancer(B, tout(0, sansOrdre), P, ctx); } catch (e) { e.data = data; e.zone = ctx.zone; e.tup = tup; throw e; }
  if (C.ORDER) { ctx.clause = "order clause"; ctx.zone = zC("ORDER"); }
  var fin; try { fin = self.lancer(B, tout(), P, ctx); } catch (e) { e.data = data; e.zone = ctx.zone; e.tup = tup; throw e; }
  et.res = fin; if (self.muet) return;
  var rows = brut.values;
  if (dist0) {
    var gros = B.exec(enf("SELECT " + rendre(P, 2, sansOrdre))).values, vus = {}, gard = gros.map(function (l) { var k = bas(l); if (has(vus, k)) return false; vus[k] = 1; return true; });
    et.scenes.push({ k: "select", cols: fin.columns, rows: gros, zone: { a: P[0].a, b: P[C.FROM[0] - 1].b } }); et.scenes.push({ k: "distinct", cols: fin.columns, rows: gros, garde: gard, zone: { a: P[1].a, b: P[1].b } }); rows = gros.filter(function (l, q) { return gard[q]; });
  } else et.scenes.push({ k: "select", cols: fin.columns, rows: rows, zone: { a: P[0].a, b: P[C.FROM[0] - 1].b } });
  if (C.ORDER) {
    var tri = C.LIMIT ? B.exec(tout(0, C.LIMIT[0])).values : fin.values, pris = {};
    var de = tri.map(function (l) { var k = bas(l); for (var q = 0; q < rows.length; q++) if (!pris[q] && bas(rows[q]) === k) { pris[q] = 1; return q; } return -1; });
    et.scenes.push({ k: "order", cols: fin.columns, rows: tri, de: de, zone: zC("ORDER") }); rows = tri;
  }
  if (C.LIMIT) et.scenes.push({ k: "limit", cols: fin.columns, rows: rows, final: fin.values, zone: zC("LIMIT") });
  et.scenes.push({ k: "resultat", res: fin });
};
/* Règle ONLY_FULL_GROUP_BY de MySQL : une colonne affichée doit avoir une seule valeur par groupe */
M.regleGroupe = function (P, items, gx, S, C) {
  var clos = {}, nomDb = this.cur.nom; function cle(x) { return x.s + "|" + low(x.c); } function txt(a, b) { return P.slice(a, b).map(function (t) { return low(t.v); }).join(" "); }
  var gT = gx.map(function (r) { return txt(r[0], r[1]); });
  gx.forEach(function (r) { if (r[1] - r[0] === 1 || (r[1] - r[0] === 3 && op(P[r[0] + 1], "."))) refs(P, r[0], r[1], S).forEach(function (x) { clos[cle(x)] = 1; }); });
  var zones = [], paires = []; S.forEach(function (s, n) { if (s.on) zones.push([s.on[0], s.on[1], n, s.kind]); if (s.using) s.using.forEach(function (c) { S.slice(0, n).forEach(function (o, m) { if (o.cols.map(low).indexOf(low(c)) >= 0) paires.push([m + "|" + low(c), n + "|" + low(c)]); }); }); }); if (C.WHERE) zones.push([C.WHERE[0] + 1, C.WHERE[1]]);
  zones.forEach(function (r) {
    if (P.slice(r[0], r[1]).some(function (t) { return t.t === "w" && t.u === "OR"; })) return;
    for (var i = r[0]; i < r[1]; i++) if (op(P[i], "=") && P[i].d === 0) {
      var g = refs(P, op(P[i - 2], ".") ? i - 3 : i - 1, i, S), dt = P[i + 1], d = dt ? refs(P, i + 1, op(P[i + 2], ".") ? i + 4 : i + 2, S) : [];
      if (g.length === 1 && d.length === 1) { var g1 = cle(g[0]), d1 = cle(d[0]), sg = g[0].s === r[2], sd = d[0].s === r[2]; /* LEFT JOIN : la gauche fixe la droite, pas l'inverse */
        if (r[3] === "left" || r[3] === "right") { if (sg !== sd) paires.push((r[3] === "left") === sd ? [g1, d1, 1] : [d1, g1, 1]); } else paires.push([g1, d1]); } else if (g.length === 1 && dt && /[sn]/.test(dt.t)) clos[cle(g[0])] = 1;
    }
  });
  for (var bouge = true; bouge;) {
    bouge = false; paires.forEach(function (p) { if (clos[p[0]] && !clos[p[1]] || !p[2] && clos[p[1]] && !clos[p[0]]) { clos[p[0]] = clos[p[1]] = 1; bouge = true; } });
    S.forEach(function (s, n) {
      if (!s.T) return;
      [s.T.pk].concat(s.T.uniq.filter(function (u) { return u.cols.every(function (c) { return colDe(s.T, c).nn; }); }).map(function (u) { return u.cols; })).forEach(function (k) {
        if (k.length && k.every(function (c) { return clos[n + "|" + low(c)]; })) s.cols.forEach(function (c) { var q = n + "|" + low(c); if (!clos[q]) { clos[q] = 1; bouge = true; } });
      });
    });
  }
  items.forEach(function (o, i) {
    var K = P.slice(o.a, o.b); if (gT.indexOf(txt(o.a, o.b)) >= 0 || K.some(function (t) { return t.t === "w" && /^(SELECT|OVER|ANY_VALUE)$/.test(t.u); })) return;
    var rr = K.length === 1 && op(K[0], "*") ? plat(S.map(function (s, n) { return s.cols.map(function (c) { return { s: n, c: c }; }); })) : refs(P, o.a, o.b, S, true), ma = rr.filter(function (x) { return !clos[cle(x)]; })[0];
    if (!ma || (ma.t && !op(K[1], ".") && rr.some(function (x) { return x !== ma && x.t === ma.t; }))) return; /* ambiguë : l'erreur 1052 suivra */
    var nm = S[ma.s].alias + "." + ma.c, plein = nomDb + "." + nm, z = { a: P[o.a].a, b: P[o.b - 1].b };
    ko(C.GROUP ? { code: 1055, my: "Expression #" + (i + 1) + " of SELECT list is not in GROUP BY clause and contains nonaggregated column '" + plein + "' which is not functionally dependent on columns in GROUP BY clause; this is incompatible with sql_mode=only_full_group_by", titre: "Quelle valeur afficher pour " + ma.c + " ?", texte: "Un groupe réunit plusieurs lignes, donc peut-être plusieurs valeurs de " + nm + ". MySQL ne choisit pas à ta place.", conseil: "Ajoute " + nm + " dans GROUP BY, ou utilise COUNT, SUM, MIN ou MAX.", a: z.a, b: z.b }
      : { code: 1140, my: "In aggregated query without GROUP BY, expression #" + (i + 1) + " of SELECT list contains nonaggregated column '" + plein + "'; this is incompatible with sql_mode=only_full_group_by", titre: "Un total à côté d'un détail", texte: "Le calcul réunit toutes les lignes en une seule. La colonne " + nm + " a encore plusieurs valeurs.", conseil: "Ajoute GROUP BY " + nm + " pour avoir un résultat par valeur.", a: z.a, b: z.b });
  });
};

/* ---------- messages de SQLite vers explication et code MySQL ---------- */
var ORAFN = { NVL: "Écris IFNULL.", TO_CHAR: "Écris DATE_FORMAT.", TO_DATE: "Écris la date entre apostrophes : '2027-03-17'.", TRUNC: "Écris TRUNCATE ou DATE.", DECODE: "Écris CASE." };
M.traduireErreur = function (e, T, ctx) {
  if (e.sql) return e; var s = String(e.message || e), m, B = this.cur, S, cl; ctx = ctx || {}; cl = ctx.clause || "field list"; S = ctx.srcs || [];
  var vueS = S.map(function (x) { return { alias: x.alias, nom: x.nom, cols: x.cols }; });
  function tok(n) { var L = T.filter(function (t) { return /[wq]/.test(t.t) && low(t.v) === low(n); }), d = ctx.zone ? L.filter(function (t) { return t.a >= ctx.zone.a && t.b <= ctx.zone.b; }) : []; return d[0] || L[0] || T[0]; }
  function err(code, my, titre, texte, conseil, z, plus) { var o = { code: code, my: my, titre: titre, texte: texte, conseil: conseil, a: z.a, b: z.b }; for (var k in plus || {}) o[k] = plus[k]; return new Err(o); }
  if ((m = /no such column: "?([^"]+?)"?( - |$)/.exec(s))) {
    var nom = m[1], pts = nom.split("."), col = pts[pts.length - 1], al = pts.length > 1 ? pts[pts.length - 2] : null, t = tok(col), a = t.a, i, texte, conseil;
    if (al) for (i = 0; i < T.length - 2; i++) if (low(T[i].v) === low(al) && op(T[i + 1], ".") && low(T[i + 2].v) === low(col) && (!ctx.zone || (T[i].a >= ctx.zone.a && T[i].b <= ctx.zone.b))) { t = T[i + 2]; a = T[i].a; break; }
    var src = al && S.filter(function (x) { return low(x.alias) === low(al); })[0], reel = al && !src && S.filter(function (x) { return low(x.nom || "") === low(al); })[0], ou = src ? [src] : S;
    if (al && !src) {
      texte = reel ? "Tu as donné le surnom « " + reel.alias + " » à la table " + reel.nom + ". Dans cette requête, seul le surnom marche." : "« " + al + " » n'est pas " + (cl === "on clause" ? "encore " : "") + "une table de FROM.";
      conseil = reel ? "Écris " + reel.alias + "." + col + "." : B && B.table(al) ? "Ajoute d'abord la table " + al + " avec JOIN." : "Les tables connues ici : " + S.map(function (x) { return x.alias; }).join(", ") + ".";
    } else {
      var toutes = plat(ou.map(function (x) { return x.cols; })), pr = proche(col, toutes), dans = B && B.ordre.filter(function (k) { return colDe(B.t[k], col) && !S.some(function (x) { return x.T === B.t[k]; }); })[0], av = T[T.indexOf(t) - 1], autre = src && S.filter(function (x) { return x.cols.map(low).indexOf(low(col)) >= 0; })[0];
      texte = ou.length === 1 ? "La table " + (ou[0].nom || ou[0].alias) + " contient : " + ou[0].cols.join(", ") + "." : ou.length ? "Aucune des tables de la requête n'a de colonne " + col + "." : "Il n'y a pas de FROM : MySQL ne sait pas où chercher " + col + ".";
      conseil = autre ? "Cette colonne est dans " + autre.alias + " : écris " + autre.alias + "." + col + "." : pr ? "Voulais-tu écrire " + pr + " ?" : dans ? "Cette colonne est dans la table " + B.t[dans].nom + ". Ajoute cette table avec JOIN." : !al && av && av.t === "o" && av.v !== "." && (cl !== "field list" || (T[0].u === "UPDATE" && av.v === "=")) ? "Si c'est un texte, entoure-le d'apostrophes : '" + col + "'." : cl === "where clause" && T.some(function (x, q) { return low(x.v) === low(col) && x !== t && q < T.indexOf(t); }) ? "Un surnom créé dans SELECT n'existe pas encore dans WHERE." : "Vérifie l'orthographe.";
    }
    return err(1054, "Unknown column '" + nom + "' in '" + cl + "'", "Colonne inconnue : " + nom, texte, conseil, { a: a, b: t.b }, { colsSrc: vueS });
  }
  if ((m = /ambiguous column name: (.*)/.exec(s))) {
    var c2 = m[1].split(".").pop(), S2 = S.filter(function (x) { return x.cols.map(low).indexOf(low(c2)) >= 0; });
    return err(1052, "Column '" + m[1] + "' in " + cl + " is ambiguous", "Quelle colonne " + c2 + " ?", "Elle existe dans plusieurs tables : " + S2.map(function (x) { return x.alias; }).join(", ") + ". MySQL ne sait pas laquelle prendre.", "Écris la table devant : " + (S2[0] ? S2[0].alias : "table") + "." + c2 + ".", tok(c2), { colsSrc: vueS, doubleCol: c2 });
  }
  if ((m = /cannot join using column (\S+)/.exec(s))) return err(1054, "Unknown column '" + m[1] + "' in 'from clause'", "USING demande le même nom des deux côtés", "La colonne " + m[1] + " n'existe pas dans les deux tables.", "Utilise ON, avec le nom exact de chaque colonne.", tok(m[1]), { colsSrc: vueS });
  if ((m = /no such table: (.*)/.exec(s))) { var n2 = m[1].split(".").pop(), t2 = tok(n2); try { this.trouver({ v: n2, a: t2.a, b: t2.b }, B); } catch (x) { return x; } }
  if ((m = /no such function: (.*)/.exec(s))) {
    var fn = m[1].replace(/^my_/, ""), tf = tok(fn), my = "FUNCTION " + (B ? B.nom + "." : "") + fn + " does not exist", pf = proche(fn, "COUNT SUM AVG MIN MAX ROUND CONCAT UPPER LOWER YEAR MONTH DATEDIFF IFNULL COALESCE LENGTH DATE_FORMAT SUBSTRING".split(" "));
    if (has(ORAFN, fn.toUpperCase())) return err(1305, my, fn + " est une fonction d'Oracle", "MySQL ne la connaît pas.", ORAFN[fn.toUpperCase()], tf);
    var etoile = T.some(function (t, i) { return t === tf && op(T[i + 1], "(") && op(T[i + 2], "*"); });
    if (pf) return err(etoile ? 1064 : 1305, etoile ? SYN : my, "Fonction inconnue : " + fn, "MySQL ne connaît pas cette fonction.", "Voulais-tu écrire " + pf + " ?", tf);
    return new Err({ hors: true, titre: "La fonction " + fn + " n'est pas dans le labo", texte: "Elle existe peut-être dans MySQL.", conseil: "Essaie cette requête dans HeidiSQL ou MySQL Workbench." });
  }
  if (/misuse of (aliased )?(aggregate|window)/.test(s)) { var ta = T.filter(function (t, i) { return AGG[t.u] && op(T[i + 1], "("); })[0] || T[0]; return err(1111, "Invalid use of group function", "Un calcul de groupe au mauvais endroit", "COUNT, SUM, AVG, MIN et MAX se calculent après la formation des groupes.", "Utilise-les dans SELECT, HAVING ou ORDER BY, sans les mettre l'un dans l'autre.", ta); }
  if (/sub-select returns/.test(s)) return err(1241, "Operand should contain 1 column(s)", "La sous-requête donne trop de colonnes", "Pour comparer, il faut une seule colonne.", "Garde une seule colonne après le SELECT de la sous-requête.", { a: T[0].a, b: T[T.length - 1].b });
  if (/BY term out of range/.test(s)) return err(1054, "Unknown column in 'order clause'", "Ce numéro de colonne n'existe pas", "Un nombre après ORDER BY désigne la position d'une colonne affichée.", "Écris plutôt le nom de la colonne.", ctx.zone || T[0]);
  if ((m = /wrong number of arguments to function (\w+)/.exec(s))) { var fw = m[1].replace(/^my_/, ""); return err(1582, "Incorrect parameter count in the call to native function '" + fw + "'", "Le nombre de valeurs entre parenthèses est faux", "La fonction " + fw + " n'attend pas ce nombre de valeurs.", "Vérifie les virgules et les parenthèses.", tok(fw)); }
  return this.diagnostic(s, T);
};
/* Erreur d'écriture : chercher la cause la plus probable */
M.diagnostic = function (s, T) {
  var B = this.cur, noms = {}, i, t, n, p, m;
  if (B) B.ordre.forEach(function (k) { noms[k] = 1; B.t[k].cols.forEach(function (c) { noms[low(c.nom)] = 1; }); });
  function E(titre, texte, conseil, z) { return new Err({ code: 1064, my: SYN, syntaxe: true, titre: titre, texte: texte, conseil: conseil, a: z.a, b: z.b, interne: s }); }
  if (!/syntax error|incomplete input|unrecognized token/.test(s)) return new Err({ hors: true, interne: s, titre: "Le labo ne sait pas exécuter cette requête", texte: "Ce n'est peut-être pas une erreur : le labo ne connaît pas tout MySQL.", conseil: "Essaie-la dans HeidiSQL ou MySQL Workbench." });
  for (i = 0; i < T.length; i++) {
    t = T[i]; n = T[i + 1];
    if (op(t, ",") && (!n || op(n, ")") || (n.t === "w" && /^(FROM|WHERE|GROUP|ORDER|HAVING|LIMIT)$/.test(n.u)))) return E("Une virgule en trop", "Il y a une virgule juste avant " + (n ? n.v : "la fin") + ".", "Supprime cette virgule.", t);
    if (op(t, ",") && op(n, ",")) return E("Deux virgules de suite", "Il manque quelque chose entre les deux.", "Supprime une virgule.", n);
    if (t.t === "o" && n && n.t === "o" && /^(=|<|>|!)$/.test(t.v) && /^(=|<|>|!)$/.test(n.v)) return E("Opérateur mal écrit", "« " + t.v + (t.b === n.a ? "" : " ") + n.v + " » n'est pas un opérateur.", t.v === "=" && n.v === "=" ? "En SQL, l'égalité s'écrit avec un seul signe =." : t.v === "=" ? "Écris " + n.v + "= : le signe égal vient en deuxième." : "Colle les deux signes : " + t.v + n.v + ".", { a: t.a, b: n.b });
    if (t.t === "w" && /^(GROUP|ORDER)$/.test(t.u) && n && n.u !== "BY") return E("Il manque BY", "On écrit toujours " + t.u + " BY.", "Ajoute BY après " + t.u + ".", t);
  }
  for (i = 1; i < T.length; i++) {
    t = T[i]; if (t.t !== "w" || noms[low(t.v)] || CLES.indexOf(t.u) >= 0 || RESERVE[t.u] || op(T[i - 1], ".") || op(T[i + 1], ".") || op(T[i + 1], "(") || t.v.length < 3) continue;
    var k = CLES.filter(function (c) { return dist(c, t.v) <= (c.length > 4 && t.v.length > 3 ? 2 : 1); })[0]; if (k) return E("Mot mal écrit : " + t.v, "MySQL ne reconnaît pas ce mot.", "Voulais-tu écrire " + nomC(k) + " ?", t);
  }
  for (i = 0; i < T.length; i++) {
    t = T[i]; n = T[i + 1];
    if (t.t === "w" && /^(WHERE|AND|OR|HAVING|ON|BY|SELECT|FROM|IN|LIKE|BETWEEN)$/.test(t.u) && (!n || op(n, ")") || (n.t === "w" && /^(AND|OR|WHERE|GROUP|ORDER|HAVING|LIMIT|FROM)$/.test(n.u)))) return E(t.u + " n'a pas de suite", "Il manque quelque chose après " + t.u + ".", t.u === "SELECT" ? "Écris les colonnes à afficher, ou *." : "Complète, ou supprime ce mot.", t);
    if (t.t === "o" && /^(=|<|>|<=|>=|<>|!=)$/.test(t.v) && (!n || op(n, ")") || (n.t === "w" && /^(AND|OR|GROUP|ORDER|HAVING|LIMIT)$/.test(n.u)))) return E("Il manque une valeur", "Après « " + t.v + " », on attend une valeur ou une colonne.", "Exemple : annee " + t.v + " 2020.", t);
    if (n && t.t === "w" && t.u === "IN" && !op(n, "(")) return E("IN sans parenthèses", "Après IN, la liste des valeurs s'écrit entre parenthèses.", "Exemple : IN ('Genève', 'Nyon').", n);
    if (t.t === "w" && t.u === "BETWEEN" && !T.slice(i, i + 12).some(function (q) { return q.u === "AND"; })) return E("BETWEEN attend deux bornes", "On écrit BETWEEN petite valeur AND grande valeur.", "Exemple : BETWEEN 2018 AND 2022.", t);
  }
  var LIEN = ens("AND OR ASC DESC AS THEN ELSE END WHEN OFFSET IS NOT IN DIV MOD ESCAPE ON NATURAL SEPARATOR XOR LIKE BETWEEN COLLATE FROM WHERE GROUP ORDER HAVING LIMIT UNION JOIN INNER LEFT RIGHT CROSS USING");
  for (i = 0; i < T.length - 1; i++) { t = T[i]; n = T[i + 1]; if (/[sn]/.test(t.t) && /[snqw]/.test(n.t) && !(n.t === "w" && LIEN[n.u])) { if (t.t === "s" && t.b === n.a) return E("Une apostrophe a fermé le texte trop tôt", "MySQL lit '" + t.v + "', puis « " + n.v + " » qu'il ne comprend pas.", "Une apostrophe à l'intérieur d'un texte s'écrit deux fois : 'L''hiver'.", { a: t.a, b: n.b }); return E("Deux éléments se suivent sans lien", "Entre « " + t.v + " » et « " + n.v + " », MySQL attend une virgule, AND ou OR.", "Ajoute ce qui manque.", { a: t.a, b: n.b }); } }
  m = /near "([\s\S]*?)": syntax error/.exec(s);
  if (m && m[1]) { var z = T.filter(function (x) { return low(x.v) === low(m[1]) || m[1].replace(/^['"]|['"]$/g, "") === x.v; })[0]; if (z) { p = T[T.indexOf(z) - 1]; return E("MySQL s'arrête à « " + z.v + " »", "L'erreur est à ce mot, ou juste avant" + (p ? ", à « " + p.v + " »" : "") + ".", "Regarde s'il manque une virgule, une parenthèse ou un mot.", z); } }
  if (/incomplete input/.test(s)) return E("L'instruction s'arrête trop tôt", "MySQL attend une suite après « " + T[T.length - 1].v + " ».", "Complète la fin de l'instruction.", T[T.length - 1]);
  return E("L'instruction n'est pas comprise", "Le labo ne trouve pas la cause exacte.", "Relis l'instruction mot par mot, ou essaie-la dans MySQL.", { a: T[0].a, b: T[T.length - 1].b });
};

/* Empreinte d'un résultat : la même que celle du Labo SQL */
function norm(v) { if (v === null || v === undefined) return "\u2205"; if (typeof v === "number") return String(Math.round(v * 100) / 100); return String(v).trim(); }
function empreinte(rows, ordre) {
  var l = rows.map(function (r) { return r.map(norm).join("\u241F"); }); if (!ordre) l.sort();
  var s = l.join("\u241E"), a = 0xdeadbeef, b = 0x41c6ce57;
  for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
root.LaboMoteur = { Moteur: Moteur, empreinte: empreinte, nomType: nomType, colDe: colDe, lex: lex };
if (typeof module !== "undefined" && module.exports) module.exports = root.LaboMoteur;
})(typeof window !== "undefined" ? window : globalThis);
