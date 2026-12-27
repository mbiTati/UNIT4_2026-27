/* Jeu 4 : le duel SQL. Les requêtes s'exécutent vraiment (sql.js) sur la base bibliothèque du cours. */
(function () {
  var h = Jeu.h, SQL, D = {"puzzle":[{"t":"Affiche le titre des romans, du plus ancien au plus récent.","o":1,"x":"On choisit, on filtre, puis on trie.","e":"qxsk2r582swr","m":["FROM livre","GROUP BY genre","ORDER BY annee_pub","ORDER BY annee_pub DESC","SELECT titre","WHERE genre = 'Roman'"]},{"t":"Combien y a-t-il de livres dans chaque genre ? Affiche le genre et le nombre.","x":"GROUP BY fait un paquet par genre, COUNT compte chaque paquet.","e":"1fpqvdi14visrx","m":["FROM livre","GROUP BY genre","GROUP BY titre","SELECT genre, COUNT(*)","WHERE COUNT(*) > 0"]},{"t":"Quels genres ont au moins deux livres ? Affiche le genre et le nombre.","x":"WHERE filtre les lignes, HAVING filtre les paquets.","e":"1o4ot4510myg4f","m":["FROM livre","GROUP BY genre","HAVING COUNT(*) >= 2","HAVING genre >= 2","SELECT genre, COUNT(*)","WHERE COUNT(*) >= 2"]},{"t":"Qui n'a pas encore rendu son livre ? Affiche le nom et la date d'emprunt.","x":"NULL veut dire « inconnu » : on le teste avec IS NULL, jamais avec =.","e":"bodrqh1c8fe34","m":["FROM emprunt p","JOIN emprunteur e","ON e.id_emprunteur = p.id_emprunteur","ON e.nom = p.isbn","SELECT e.nom, p.date_emprunt","WHERE p.date_retour = NULL","WHERE p.date_retour IS NULL"]},{"t":"Quels emprunteurs n'ont jamais emprunté ? Affiche leur nom.","x":"LEFT JOIN garde tout le monde ; ceux qui n'ont rien ont un NULL à droite.","e":"h735dm1ncg57c","m":["FROM emprunteur e","JOIN emprunt p","LEFT JOIN emprunt p","ON e.id_emprunteur = p.id_emprunteur","SELECT e.nom","WHERE p.id_emprunt = 0","WHERE p.id_emprunt IS NULL"]}],"themes":["Filtrer","Compter","Relier"],"duel":[[{"t":"Affiche le titre des livres parus avant 1950.","h":"WHERE compare une colonne à une valeur.","e":"1gr728y1o1nxzt","c":1,"l":3},{"t":"Affiche le titre des livres dont le titre commence par « La » suivi d'un espace.","h":"LIKE, avec % pour « n'importe quelle suite ».","e":"ebbvdo1884ga4","c":1,"l":3},{"t":"Affiche le numéro (id_emprunt) des prêts rendus après plus de 14 jours.","h":"DATEDIFF(fin, début) donne un nombre de jours.","e":"1d4nkkc7hbgtg","c":1,"l":3}],[{"t":"Combien de prêts ne sont pas encore rendus ? Affiche un seul nombre.","h":"COUNT(*) avec un filtre IS NULL.","e":"1fx5ptcx6jbf","c":1,"l":1},{"t":"Affiche chaque nationalité d'auteur et le nombre d'auteurs.","h":"Un GROUP BY sur la nationalité.","e":"vi10cycgjh2p","c":2,"l":2},{"t":"Affiche l'ISBN des livres empruntés au moins 2 fois et leur nombre de prêts.","h":"GROUP BY, puis HAVING pour filtrer les paquets.","e":"neve1qitf50g","c":2,"l":3}],[{"t":"Affiche le titre et la date d'emprunt de chaque prêt.","h":"JOIN entre emprunt et livre, sur isbn.","e":"1e3ugtfkz1kgp","c":2,"l":12},{"t":"Affiche, sans doublon, le nom des emprunteurs qui ont emprunté « Derborence ».","h":"Deux jointures : emprunteur, emprunt, livre.","e":"euqmmfil9i10","c":1,"l":3},{"t":"Affiche le titre des livres écrits par plusieurs auteurs.","h":"Joindre livre et ecrire, grouper par livre, puis HAVING.","e":"1epimy6u9clqe","c":1,"l":1}]]};
  function ouvrir() { var db = new SQL.Database(), j = function (d) { return Date.parse(String(d).slice(0, 10) + "T00:00:00Z") / 864e5; }; db.create_function("DATEDIFF", function (a, b) { return a === null || b === null ? null : j(a) - j(b); }); db.create_function("YEAR", function (d) { return d === null ? null : +String(d).slice(0, 4); }); db.create_function("MONTH", function (d) { return d === null ? null : +String(d).slice(5, 7); }); db.run(BASE); return db; }
  function lance(q) { var db = ouvrir(); try { var r = db.exec(q); return r[r.length - 1] || { columns: [], values: [] }; } catch (e) { return { err: String(e.message || e) }; } finally { db.close(); } }
  function clair(m) { return /syntax|incomplete/.test(m) ? "La base ne comprend pas la phrase : l'ordre des morceaux n'est pas bon, ou il en manque un." : /aggregate/.test(m) ? "WHERE filtre les lignes avant le calcul : COUNT n'existe pas encore à ce moment-là." : /no such column/.test(m) ? "Une colonne ou un alias n'est pas connu : " + m.split(": ").pop() + "." : /no such table/.test(m) ? "Cette table n'existe pas : " + m.split(": ").pop() + "." : /ambiguous/.test(m) ? "Cette colonne existe dans deux tables : écris l'alias devant." : m; }
  function schema() { return h("details.schema", h("summary", "Voir les tables"), h("pre.code", "auteur (id_auteur, nom, prenom, nationalite)\nlivre (isbn, titre, annee_pub, genre)\necrire (id_auteur#, isbn#)\nemprunteur (id_emprunteur, nom, prenom, email, actif)\nemprunt (id_emprunt, isbn#, id_emprunteur#, date_emprunt, date_retour)")); }

  /* ---------- 1. Requête en morceaux ---------- */
  function puzzle(k) {
    return function (z) {
      var d = D.puzzle[k], rates = 0, tas = h("div.mots", { "data-cible": "tas", "aria-label": "Morceaux disponibles" }), ligne = h("div.requete", { "data-cible": "ligne", "aria-label": "Ta requête" }), out = h("div.out");
      Jeu.melange(d.m).forEach(function (m) { tas.appendChild(h("button.mono", { type: "button", "data-piece": m }, m)); });
      var bt = h("button", { type: "button", clic: function () {
        var q = [].map.call(ligne.querySelectorAll("[data-piece]"), function (p) { return p.dataset.piece; }).join(" "); if (!q) { Jeu.dire("La requête est vide.", "ko"); return; }
        var r = lance(q); out.textContent = "";
        if (r.err) { rate(clair(r.err)); return; }
        out.appendChild(Jeu.table(r.columns, r.values));
        if (Jeu.resultat(r.values, d.o) === d.e) { Jeu.points(Math.max(1, 3 - rates)); bt.disabled = true; [].forEach.call(z.querySelectorAll("[data-piece]"), function (p) { p.disabled = true; }); Jeu.dire("La base répond exactement à la demande. " + d.x, "ok"); if (k + 1 < D.puzzle.length) Jeu.suite("Requête suivante", function () { Jeu.page(puzzle(k + 1)); }); else Jeu.suite("Voir une jointure se construire"); }
        else rate(r.values.length ? "La requête marche, mais ce résultat ne répond pas à la demande. Compare avec la phrase." : "La requête marche, mais elle ne trouve aucune ligne.");
      } }, "Exécuter");
      function rate(t) { rates++; Jeu.secoue(ligne); Jeu.dire(t, "ko"); }
      z.append(h("h2", "Requête " + (k + 1) + " sur " + D.puzzle.length), h("p.rg", d.t), schema(), ligne, tas, h("div.actions", bt), out);
      Jeu.dire("Glisse les morceaux dans le cadre, dans le bon ordre. Attention, il y a des morceaux en trop.");
      Jeu.glisser(z, function (p, c, pt) {
        if (c === tas) { tas.appendChild(p); return; }
        var av = null; /* insertion à l'endroit du lâcher */
        [].some.call(ligne.querySelectorAll("[data-piece]"), function (x) { var r = x.getBoundingClientRect(); if (x !== p && pt && pt.y < r.bottom && (pt.y < r.top || pt.x < r.left + r.width / 2)) { av = x; return true; } });
        ligne.insertBefore(p, av);
      });
    };
  }

  /* ---------- 2. Jointure vivante ---------- */
  var EMP = [[1, "Rochat"], [2, "Meier"], [3, "Favre"], [6, "Keller"]], PRE = [["Derborence", 1], ["L'Usage du monde", 2], ["Heidi", 3], ["Anthologie romande", 1]];
  function jointure(z) {
    var n = PRE.length, NS = "http://www.w3.org/2000/svg", fils = document.createElementNS(NS, "svg"), liens = []; fils.setAttribute("class", "fils"); fils.setAttribute("aria-hidden", "true");
    var g = h("div.pile", h("h3", "emprunt"), PRE.map(function (p, i) { return h("button.lig", { type: "button", "data-piece": p[1], "data-i": i }, h("span", p[0]), h("b", String(p[1]))); })), d = h("div.pile", h("h3", "emprunteur"), EMP.map(function (e) { return h("div.lig", { "data-cible": e[0], "aria-label": "Emprunteur " + e[0] + " " + e[1] }, h("b", String(e[0])), h("span", e[1])); }));
    var res = Jeu.table(["titre", "id_emprunteur", "nom"], []), pont = h("div.pont.large", fils, g, d), q = h("div.quest");
    z.append(h("h2", "Une jointure se construit ligne par ligne"), h("p", "Fais le travail de la base : relie chaque prêt à la ligne d'emprunteur qui a le même numéro."), h("pre.code", "SELECT titre, e.id_emprunteur, nom\nFROM emprunt p JOIN emprunteur e ON e.id_emprunteur = p.id_emprunteur"), h("p.petit", "Extrait simplifié : le titre est déjà écrit dans le prêt."), h("div.duo", pont, h("div", h("h3", "Le résultat"), res)), q);
    function trace() { var r = pont.getBoundingClientRect(); fils.setAttribute("viewBox", "0 0 " + r.width + " " + r.height); fils.textContent = ""; liens.forEach(function (l) { var a = l[0].getBoundingClientRect(), b = l[1].getBoundingClientRect(), p = document.createElementNS(NS, "path"), x1 = a.right - r.left, y1 = a.top + a.height / 2 - r.top, x2 = b.left - r.left, y2 = b.top + b.height / 2 - r.top; p.setAttribute("d", "M" + x1 + " " + y1 + "C" + (x1 + 30) + " " + y1 + " " + (x2 - 30) + " " + y2 + " " + x2 + " " + y2); fils.appendChild(p); }); }
    addEventListener("resize", trace);
    Jeu.glisser(z, function (p, c) {
      if (p.dataset.piece !== c.dataset.cible) { Jeu.points(-1); Jeu.secoue(c); Jeu.dire("La condition ON n'est pas vraie : " + p.dataset.piece + " n'est pas égal à " + c.dataset.cible + ".", "ko"); return; }
      p.disabled = true; liens.push([p, c]); trace(); Jeu.points(1); n--; var pr = PRE[p.dataset.i]; res.querySelector("table").appendChild(h("tr.vient", h("td", pr[0]), h("td", String(pr[1])), h("td", c.querySelector("span").textContent)));
      if (n) { Jeu.dire("Les deux numéros sont égaux : une ligne s'ajoute au résultat.", "ok"); return; }
      Jeu.dire("Jointure terminée. Rochat apparaît deux fois, car deux prêts portent son numéro. Et Keller ?", "ok");
      demande("Combien de lignes avec ce JOIN ?", [3, 4, 5, 8], 4, "Quatre prêts ont trouvé leur emprunteur. Keller n'a aucun prêt : elle n'apparaît pas.", function () {
        demande("Et avec FROM emprunteur e LEFT JOIN emprunt p ?", [4, 5, 6, 16], 5, "Cinq : les quatre lignes, plus Keller, gardée même sans prêt.", function () {
          var t = res.querySelector("table"); t.appendChild(h("tr.vient.plus", h("td.nul", "NULL"), h("td", "6"), h("td", "Keller"))); Jeu.suite("Ouvrir le duel");
        });
      });
    });
    function demande(t, choix, bon, ex, apres) {
      q.textContent = ""; var ok = false; q.append(h("h3", t), h("div.choix.ligne", choix.map(function (c) { return h("button.ghost", { type: "button", clic: function () { if (ok) return; if (c !== bon) { Jeu.points(-1); this.disabled = true; Jeu.dire("Compte les lignes du résultat, puis demande-toi ce que devient Keller.", "ko"); return; } ok = true; Jeu.points(2); this.classList.remove("ghost"); Jeu.dire(ex, "ok"); setTimeout(apres, 1400); } }, String(c)); }))); q.scrollIntoView({ block: "nearest" });
    }
  }

  /* ---------- 3. Duel ---------- */
  var NOMS = ["Équipe Turquoise", "Équipe Marine", "Équipe Or", "Équipe Violette"], eq = [], tour = 0, faites = {};
  function duel(z) {
    z.append(h("h2", "Le duel"), h("p", "Chaque équipe choisit une case, écrit la requête et l'exécute avant la fin du temps. Raté ? L'équipe suivante peut voler les points. Combien d'équipes ?"), h("div.choix.ligne", [1, 2, 3, 4].map(function (n) { return h("button.ghost", { type: "button", clic: function () { eq = NOMS.slice(0, n).map(function (x) { return { n: x, p: 0 }; }); Jeu.page(grille); } }, n === 1 ? "Je joue seul" : n + " équipes"); })));
  }
  function tableau() { return h("div.equipes", eq.map(function (e, i) { return h("div.eq" + (i === tour ? ".actif" : ""), h("span", eq.length === 1 ? "Ton score au duel" : e.n), h("b", String(e.p))); })); }
  function grille(z) {
    var reste = 0;
    z.append(h("h2", eq.length === 1 ? "Choisis une case" : eq[tour].n + ", à vous de choisir"), tableau(), h("div.grille", D.themes.map(function (t, i) { return h("div.colo", h("b", t), D.duel[i].map(function (d, j) { var c = i + "-" + j, f = faites[c]; if (!f) reste++; return h("button.case", { type: "button", disabled: !!f, clic: function () { Jeu.page(epreuve(i, j)); } }, f ? (f === true ? "perdu" : f) : (j + 1) + " pt" + (j ? "s" : "")); })); })));
    function clot() { var m = Math.max.apply(null, eq.map(function (e) { return e.p; })), g = eq.filter(function (e) { return e.p === m; }); if (eq.length > 1) Jeu.dire(g.length > 1 ? "Égalité entre " + g.map(function (e) { return e.n; }).join(" et ") + " !" : g[0].n + " gagne le duel !", "ok"); }
    if (!reste) { Jeu.dire("Toutes les cases sont jouées.", "ok"); clot(); Jeu.suite("Voir le score de la classe"); }
    else { Jeu.dire("Une case à 3 points demande plus de réflexion qu'une case à 1 point."); document.getElementById("suite").appendChild(h("button.ghost", { type: "button", clic: function () { Jeu.aller(3); } }, "Arrêter le duel ici")); }
  }
  function epreuve(i, j) {
    return function (z) {
      var d = D.duel[i][j], premier = tour, essais = 0, max = eq.length === 1 ? 3 : eq.length, temps = 120, fini = false, sec = h("span.compte"), ta = h("textarea.sql", { id: "sqlDuel", spellcheck: "false", rows: "5", placeholder: "SELECT …" }), out = h("div.out"), tete = h("div");
      function haut() { tete.textContent = ""; tete.appendChild(tableau()); }
      function tic() { if (!z.isConnected) { clearInterval(t); return; } temps--; sec.textContent = temps + " s"; if (temps <= 0) rate("Temps écoulé."); }
      var t = setInterval(tic, 1000); sec.textContent = temps + " s";
      function fin(nom) { fini = true; clearInterval(t); faites[i + "-" + j] = nom; bt.disabled = true; tour = (premier + 1) % eq.length; Jeu.suite("Retour au tableau", function () { Jeu.page(grille); }); }
      function rate(m) { essais++; Jeu.secoue(ta); if (essais >= max) { Jeu.dire(m + " La case est perdue. Piste pour la prochaine fois : " + d.h, "ko"); fin(true); return; } if (eq.length > 1) { tour = (tour + 1) % eq.length; temps = 60; sec.textContent = "60 s"; haut(); Jeu.dire(m + " " + eq[tour].n + " peut voler les points : 60 secondes.", "ko"); } else { temps = Math.max(temps, 60); Jeu.dire(m + " Il te reste " + (max - essais) + " essai(s).", "ko"); } }
      var bt = h("button", { type: "button", clic: function () {
        if (fini) return; var q = ta.value.trim(); if (!q) { Jeu.dire("Écris d'abord une requête.", "ko"); return; }
        var r = lance(q); out.textContent = ""; if (r.err) { rate(clair(r.err)); return; } if (r.columns.length) out.appendChild(Jeu.table(r.columns, r.values));
        if (Jeu.resultat(r.values) === d.e) { eq[tour].p += j + 1; Jeu.points(j + 1); haut(); Jeu.fete(); Jeu.dire((eq.length > 1 ? eq[tour].n + " marque " : "Tu marques ") + (j + 1) + " point" + (j ? "s" : "") + ".", "ok"); fin(eq.length > 1 ? eq[tour].n.replace("Équipe ", "") : "gagné"); }
        else rate(r.columns.length !== d.c ? "Il faut " + d.c + " colonne(s), tu en affiches " + r.columns.length + "." : r.values.length !== d.l ? "Le nombre de lignes ne correspond pas." : "Le nombre de lignes est bon, mais pas leur contenu.");
      } }, "Exécuter");
      haut(); z.append(h("h2", D.themes[i] + ", " + (j + 1) + " point" + (j ? "s" : "")), tete, h("div.enonce", h("p.rg", d.t), sec), schema(), h("label", { for: "sqlDuel" }, "Votre requête"), ta, h("div.actions", bt), out); Jeu.dire("Vous pouvez relire les tables avant d'écrire."); setTimeout(function () { ta.focus({ preventScroll: true }); }, 50);
      ta.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); bt.click(); } });
    };
  }
  initSqlJs().then(function (S) { SQL = S; Jeu.init({ id: "sql", minutes: 25, manches: ["Requêtes en morceaux", "Jointure vivante", "Duel"], jouer: [puzzle(0), jointure, duel], max: 41, fin: "Le duel est terminé" }); }, function () { document.getElementById("scene").textContent = "La base n'a pas pu démarrer. Recharge la page ou essaie un autre navigateur."; });
})();
