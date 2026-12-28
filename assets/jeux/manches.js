/* Manches réutilisées par les jeux : tapis de tri, cartes à placer, questions, étapes à ordonner, erreurs à trouver, requêtes à écrire. */
var Manches = (function () {
  var h = Jeu.h;
  /* sélectionne la seule pièce du tapis, pour qu'un toucher sur un bac suffise */
  function prend(p) { p.click(); if (!p.classList.contains("pris")) setTimeout(function () { if (p.isConnected && !p.classList.contains("pris")) p.click(); }, 90); }
  /* Tapis : les phrases arrivent une par une. o = {titre, intro, bacs: [[clé, nom, aide]], items: [[texte, clé, explication]], suite, mono} */
  function tapis(o) {
    return function (z) {
      var l = Jeu.melange(o.items), i = 0, faute = false, listes = {}, place = h("div.tapis"), cpt = h("p.petit");
      z.append(h("h2", o.titre), h("p", o.intro), cpt, place, h("div.tiroirs.bacs", { style: "--n:" + o.bacs.length }, o.bacs.map(function (b) { listes[b[0]] = h("ul"); return h("div.tiroir", { "data-cible": b[0], "aria-label": b[1] }, h("b", b[1]), b[2] ? h("p.petit", b[2]) : null, listes[b[0]]); })));
      function arrive() {
        place.textContent = ""; faute = false; cpt.textContent = "Reste à trier : " + (l.length - i);
        var p = h("button.vient" + (o.mono ? ".mono" : ""), { type: "button", "data-piece": l[i][1] }, l[i][0]); place.appendChild(p); prend(p);
      }
      Jeu.glisser(z, function (p, c) {
        var d = l[i];
        if (c.dataset.cible !== d[1]) { faute = true; Jeu.points(-1); Jeu.secoue(c); Jeu.dire(o.aide || "Pas dans ce bac. Relis la question écrite sur chaque bac, puis essaie encore.", "ko"); prend(p); return; }
        listes[d[1]].appendChild(h("li.oui" + (o.mono ? ".mono" : ""), d[0])); if (!faute) Jeu.points(1); i++; Jeu.dire((faute ? "Voilà. " : "Oui. ") + d[2], "ok");
        if (i < l.length) arrive(); else { place.textContent = ""; cpt.textContent = "Tout est trié."; Jeu.suite(o.suite); }
      });
      Jeu.dire("Touche le bon bac, ou glisse la phrase dedans."); arrive();
    };
  }
  /* Cartes à placer : o = {titre, intro, lignes: [[contenu, clé, explication]], cartes: [clés], unique, erreur(clé, i)} */
  function placer(o) {
    return function (z) {
      var n = o.lignes.length, faits = {};
      var l = h("div.corresp" + (n > 6 ? ".double2" : ""), o.lignes.map(function (x, i) { return h("div.corr", { "data-cible": i, "aria-label": typeof x[0] === "string" ? x[0] : "Ligne " + (i + 1) }, h("span", x[0]), h("span.trou", "?")); }));
      z.append(h("h2", o.titre), h("p", o.intro), h("div.mots.colles", o.cartes.map(function (c) { return h("button.mono", { type: "button", "data-piece": c }, c); })), l);
      Jeu.glisser(z, function (p, c) {
        var i = +c.dataset.cible, d = o.lignes[i], k = p.dataset.piece; if (faits[i]) return;
        if (k !== d[1]) { Jeu.points(-1); Jeu.secoue(c); Jeu.dire(o.erreur(k, i), "ko"); return; }
        faits[i] = 1; c.classList.add("plein"); c.lastChild.textContent = k; Jeu.secoue(c, "oui"); Jeu.points(1); Jeu.dire(d[2], "ok"); if (o.unique) p.remove(); n--;
        if (!n) { Jeu.dire(d[2] + " Tout est en place.", "ok"); if (o.apres) o.apres(z); Jeu.suite(o.suite); }
      });
    };
  }
  /* Questions à la suite : l = [{t, v (éléments à montrer), c: [choix], b: indice du bon, x: explication, n: {indice: aide}}] */
  function questions(titre, l, suite, haut) {
    function q(k) {
      return function (z) {
        var d = l[k], fini = false, essais = 0;
        z.append(h("h2", titre + (l.length > 1 ? ", " + (k + 1) + " sur " + l.length : "")));
        if (haut) z.append(haut()); if (d.v) z.append(d.v()); z.append(h("p.rg", d.t));
        z.append(h("div.choix" + (d.c.join("").length < 60 ? ".ligne" : ""), d.c.map(function (c, i) {
          return h("button.ghost", { type: "button", clic: function () {
            if (fini) return;
            if (i !== d.b) { essais++; this.disabled = true; Jeu.points(-1); Jeu.dire(d.n && d.n[i] || "Pas cette réponse. " + (d.i || "Relis la situation, puis essaie encore."), "ko"); return; }
            fini = true; this.classList.remove("ghost"); Jeu.points(essais ? 1 : 2); Jeu.dire(d.x, "ok"); if (d.apres) d.apres(z);
            if (k + 1 < l.length) Jeu.suite("Suivant", function () { Jeu.page(q(k + 1)); }); else Jeu.suite(suite);
          } }, c);
        })));
      };
    }
    return q(0);
  }
  /* Lignes de code dont une seule est fautive : l = [{t, l: [lignes], b, x, i}] */
  function pieges(titre, l, suite) {
    function q(k) {
      return function (z) {
        var d = l[k], fini = false;
        z.append(h("h2", titre + ", " + (k + 1) + " sur " + l.length), h("p.rg", d.t), h("div.lignes", d.l.map(function (x, i) {
          return h("button.ligne", { type: "button", clic: function () {
            if (fini) return; if (i !== d.b) { Jeu.points(-1); Jeu.secoue(this); Jeu.dire("Cette ligne est correcte. " + d.i, "ko"); return; }
            fini = true; this.classList.add("mal"); if (d.r) this.after(h("div.ligne.juste.vient", d.r)); Jeu.points(2); Jeu.dire(d.x, "ok");
            if (k + 1 < l.length) Jeu.suite("Script suivant", function () { Jeu.page(q(k + 1)); }); else Jeu.suite(suite);
          } }, x);
        })));
        Jeu.dire("Touche la ligne qui pose problème.");
      };
    }
    return q(0);
  }
  /* Étapes à remettre dans l'ordre : etapes = [[texte, explication, indices à poser avant (par défaut, toutes les étapes précédentes)]] */
  function ordre(o) {
    return function (z) {
      var faits = {}, n = o.etapes.length, suite = h("ol.pose" + (o.classe ? "." + o.classe : "")), tas = h("div.reserve", Jeu.melange(o.etapes.map(function (e, i) { return i; })).map(function (i) {
        return h("button.ghost" + (o.mono ? ".mono" : ""), { type: "button", "data-i": i, clic: function () {
          var e = o.etapes[i], manque = (e[2] || o.etapes.slice(0, i).map(function (x, k) { return k; })).filter(function (k) { return !faits[k]; });
          if (manque.length) { Jeu.points(-1); Jeu.secoue(this); Jeu.dire(typeof o.aide === "function" ? o.aide(i, manque) : o.aide || "Trop tôt. Il manque quelque chose avant cette étape.", "ko"); return; }
          faits[i] = 1; n--; this.remove(); suite.appendChild(h("li.vient" + (o.mono ? ".mono" : ""), e[0])); Jeu.points(1); Jeu.dire(e[1], "ok"); if (!n) { if (o.apres) o.apres(z); Jeu.suite(o.suite); }
        } }, o.etapes[i][0]);
      }));
      z.append(h("h2", o.titre), h("p", o.intro), h("div.duo", tas, suite)); Jeu.dire("Touche ce qui vient en premier.");
    };
  }
  /* Plusieurs erreurs à trouver : l = [[texte, explication ou null si c'est correct, version corrigée]] */
  function fautes(o) {
    return function (z) {
      var n = o.l.filter(function (x) { return x[1]; }).length, total = n;
      z.append(h("h2", o.titre), h("p", o.intro), h("div.lignes" + (o.texte ? ".texte" : ""), o.l.map(function (x) {
        return h("button.ligne", { type: "button", clic: function () {
          if (this.classList.contains("mal")) return;
          if (!x[1]) { Jeu.points(-1); Jeu.secoue(this); Jeu.dire(o.aide || "Ici, rien à changer. Cherche ailleurs.", "ko"); return; }
          this.classList.add("mal"); if (x[2]) this.after(h("div.ligne.juste.vient", x[2])); n--; Jeu.points(2); Jeu.dire(x[1] + (n ? " Encore " + n + "." : " Tout est trouvé."), "ok"); if (!n) Jeu.suite(o.suite);
        } }, x[0]);
      })));
      Jeu.dire("Il y a " + total + " problèmes à trouver. Une fausse alerte coûte 1 point.");
    };
  }
  /* ---------- requêtes exécutées pour de vrai (sql.js) sur la base Onde Bleue ---------- */
  var SQL;
  function base() { var db = new SQL.Database(); db.create_function("YEAR", function (d) { return d === null ? null : +String(d).slice(0, 4); }); db.create_function("MONTH", function (d) { return d === null ? null : +String(d).slice(5, 7); }); db.run(ONDE); return db; }
  function lance(q, puis) { var db = base(); try { var r = db.exec(q); if (puis) r = db.exec(puis); return r[r.length - 1] || { columns: [], values: [] }; } catch (e) { return { err: String(e.message || e) }; } finally { db.close(); } }
  function clair(m) { return /syntax|incomplete/.test(m) ? "La base ne comprend pas la phrase. Vérifie l'ordre des mots, les virgules et les parenthèses." : /misuse of aggregate/.test(m) ? "WHERE filtre les lignes avant le calcul : la somme n'existe pas encore à ce moment-là. MySQL répond « Invalid use of group function »." : /no such column/.test(m) ? "Cette colonne n'est pas connue : " + m.split(": ").pop() + "." : /no such table/.test(m) ? "Cette table ou cette vue n'existe pas : " + m.split(": ").pop() + "." : /ambiguous/.test(m) ? "Cette colonne existe dans deux tables : écris l'alias devant." : m; }
  function schema() { return h("details.schema", h("summary", "Voir les tables"), h("pre.code", "genre (id_genre, nom_genre)\nartiste (id_artiste, nom_scene, email, telephone, actif, id_genre#)\nalbum (id_album, titre, date_sortie, prix, id_artiste#)\nboutique (id_boutique, nom_boutique, ville)\nstocker (id_album#, id_boutique#, quantite)\nsalle (id_salle, nom_salle, ville, capacite)\nconcert (id_concert, date_concert, cachet, spectateurs, id_artiste#, id_salle#)")); }
  /* l = [{t, q (texte de départ), e (empreinte), c (colonnes), n (lignes), o (ordre), h (indice), x, vue}] */
  function ecrire(titre, l, suite) {
    function q(k) {
      return function (z) {
        var d = l[k], rates = 0, fini = false, ta = h("textarea.sql", { id: "sqlTxt", spellcheck: "false", rows: "7" }), out = h("div.out"); ta.value = d.q || "";
        function rate(t) { rates++; Jeu.secoue(ta); Jeu.dire(t + (rates > 1 ? " Piste : " + d.h : ""), "ko"); }
        var bt = h("button", { type: "button", clic: function () {
          if (fini) return; var s = ta.value.trim(), r; out.textContent = ""; if (!s) { Jeu.dire("Écris d'abord ta requête.", "ko"); return; }
          if (d.vue && !new RegExp("create\\s+(or\\s+replace\\s+)?view\\s+`?" + d.vue + "\\b", "i").test(s)) { rate("La requête doit créer une vue nommée " + d.vue + "."); return; }
          r = lance(d.vue ? s.replace(/create\s+or\s+replace\s+view/i, "CREATE VIEW") : s, d.vue && "SELECT * FROM " + d.vue);
          if (r.err) { rate(clair(r.err)); return; } if (r.columns.length) out.append(h("p.petit", d.vue ? "SELECT * FROM " + d.vue + " affiche :" : "La base répond :"), Jeu.table(r.columns, r.values));
          if (Jeu.resultat(r.values, d.o) === d.e) { fini = true; bt.disabled = true; Jeu.points(Math.max(1, 3 - rates)); Jeu.dire(d.x, "ok"); if (k + 1 < l.length) Jeu.suite("Suivant", function () { Jeu.page(q(k + 1)); }); else Jeu.suite(suite); }
          else rate(r.columns.length !== d.c ? "Il faut " + d.c + " colonne(s), tu en affiches " + r.columns.length + "." : r.values.length !== d.n ? "Il faut " + d.n + " ligne(s), tu en obtiens " + r.values.length + "." : "Le nombre de lignes est bon, mais pas leur contenu.");
        } }, "Exécuter");
        z.append(h("h2", titre + ", " + (k + 1) + " sur " + l.length), h("p.rg", d.t), schema(), h("label", { for: "sqlTxt" }, "Ta requête"), ta, h("div.actions", bt), out);
        ta.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); bt.click(); } });
        Jeu.dire(d.q ? "Exécute d'abord la requête telle quelle pour voir ce qui cloche, si tu veux : un essai raté coûte 1 point." : "Regarde les tables avant d'écrire.");
      };
    }
    return q(0);
  }
  function avecBase(fn) { initSqlJs().then(function (S) { SQL = S; fn(); }, function () { document.getElementById("scene").textContent = "La base n'a pas pu démarrer. Recharge la page ou essaie un autre navigateur."; }); }
  return { tapis: tapis, placer: placer, questions: questions, pieges: pieges, ordre: ordre, fautes: fautes, ecrire: ecrire, avecBase: avecBase };
})();
