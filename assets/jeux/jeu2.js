/* Jeu 2 : le MCD humain. Des élèves, une corde et des cardinalités. */
(function () {
  var h = Jeu.h;
  /* g/d : entités ; c : [cardinalité gauche, cardinalité droite] ; o : occurrences ; l : liens */
  var R = [
    { r: "Un élève est inscrit dans une classe, et une seule. Une classe accueille un ou plusieurs élèves.", g: "ELEVE", a: "INSCRIRE", d: "CLASSE", ug: "un élève", ud: "une classe", c: ["1,1", "1,n"], o: [["Lina", "Hugo", "Sofia"], ["BI1", "BI2"]], l: [[0, 0], [1, 0], [2, 1]] },
    { r: "Un médecin peut rédiger plusieurs ordonnances ; un nouveau médecin n'en a encore rédigé aucune. Une ordonnance est rédigée par un seul médecin.", g: "MEDECIN", a: "REDIGER", d: "ORDONNANCE", ug: "un médecin", ud: "une ordonnance", c: ["0,n", "1,1"], o: [["Dr Roy", "Dr Blanc", "Dr Neuf"], ["Ord. 1", "Ord. 2", "Ord. 3"]], l: [[0, 0], [0, 1], [1, 2]] },
    { r: "Un client peut louer plusieurs vélos au fil du temps, ou n'en avoir encore loué aucun. Un vélo peut être loué plusieurs fois, ou jamais.", g: "CLIENT", a: "LOUER", d: "VELO", ug: "un client", ud: "un vélo", c: ["0,n", "0,n"], o: [["Amina", "Jonas", "Paul"], ["Vélo A", "Vélo B", "Vélo C"]], l: [[0, 0], [0, 1], [1, 1]] },
    { r: "Chaque employé reçoit un badge, et un seul. Certains badges sont en réserve et n'appartiennent à personne ; un badge ne sert jamais à deux employés.", g: "EMPLOYE", a: "POSSEDER", d: "BADGE", ug: "un employé", ud: "un badge", c: ["1,1", "0,1"], o: [["Nora", "Théo"], ["Badge 1", "Badge 2", "Badge 3"]], l: [[0, 0], [1, 2]] },
    { r: "Une recette utilise au moins un ingrédient. Un ingrédient de la liste peut servir à plusieurs recettes, ou à aucune pour le moment.", g: "RECETTE", a: "UTILISER", d: "INGREDIENT", ug: "une recette", ud: "un ingrédient", c: ["1,n", "0,n"], o: [["Rösti", "Fondue"], ["Pomme de terre", "Fromage", "Safran"]], l: [[0, 0], [0, 1], [1, 1]] },
    { r: "Un film du catalogue est tourné par un ou plusieurs réalisateurs. Un réalisateur est ajouté au catalogue avec son premier film ; il peut en tourner d'autres.", g: "FILM", a: "TOURNER", d: "REALISATEUR", ug: "un film", ud: "un réalisateur", c: ["1,n", "1,n"], o: [["Film 1", "Film 2", "Film 3"], ["Mme Aebi", "M. Costa"]], l: [[0, 0], [1, 0], [1, 1], [2, 1]] }
  ];
  var CARDS = ["0,1", "1,1", "0,n", "1,n"];
  function perso(x, y, nom, coul, i) { return '<g class="pers" style="animation-delay:' + i * 0.12 + 's"><circle cx="' + x + '" cy="' + (y - 17) + '" r="9" fill="#E8B78E"/><path d="M' + (x - 9) + " " + (y - 20) + "a9 9 0 0118 0q-9 -5 -18 0z" + '" fill="#4A3527"/><path d="M' + (x - 14) + " " + (y + 16) + "v-10a14 14 0 0128 0v10z" + '" fill="' + coul + '"/></g>'; }
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function demo(q) {
    var H = 250, yg = q.o[0].map(function (_, i) { return H * (i + 1) / (q.o[0].length + 1) + 5; }), yd = q.o[1].map(function (_, i) { return H * (i + 1) / (q.o[1].length + 1) + 5; }), s = "";
    q.l.forEach(function (l, i) { var a = yg[l[0]], b = yd[l[1]]; s += '<path class="corde" pathLength="1" style="animation-delay:' + (0.4 + i * 0.35) + 's" d="M194 ' + a + "C300 " + (a + 34) + " 420 " + (b + 34) + " 526 " + b + '"/>'; });
    q.o[0].forEach(function (n, i) { s += perso(176, yg[i], n, "#0F766E", i) + '<text x="150" y="' + (yg[i] + 5) + '" text-anchor="end">' + esc(n) + "</text>"; });
    q.o[1].forEach(function (n, i) { s += perso(544, yd[i], n, "#16294D", i) + '<text x="570" y="' + (yd[i] + 5) + '">' + esc(n) + "</text>"; });
    return h("div.demo", Jeu.svg('<svg viewBox="0 0 720 ' + (H + 10) + '" role="img" aria-label="Exemple : chaque corde relie une occurrence de gauche à une occurrence de droite">' + s + "</svg>"));
  }
  function mcd(q, gauche, droite, centre) {
    return h("div.mcd", h("div.ent", h("b", q.g), gauche), h("div.fil"), h("div.asso", h("b", q.a), centre), h("div.fil"), h("div.ent.d", h("b", q.d), droite));
  }
  function tour(k) {
    return function (z) {
      var q = R[k], ok = [false, false], essais = 0;
      var cg = h("div.card", { "data-cible": "0", "aria-label": "Cardinalité côté " + q.g }, "?"), cd = h("div.card", { "data-cible": "1", "aria-label": "Cardinalité côté " + q.d }, "?");
      var bas = h("div.bas", h("div.mots", CARDS.map(function (c) { return h("button.carte", { type: "button", "data-piece": c }, c); })));
      z.append(h("h2", "Corde " + (k + 1) + " sur " + R.length), h("p.rg", q.r), mcd(q, cg, cd), bas);
      Jeu.glisser(z, function (p, c) {
        var i = +c.dataset.cible, v = p.dataset.piece, bon = q.c[i], u = i ? q.ud : q.ug, autre = i ? q.g : q.d; if (ok[i]) return;
        if (v !== bon) {
          essais++; Jeu.points(-1); Jeu.secoue(c);
          Jeu.dire(v[0] !== bon[0] ? "Regarde le premier chiffre. Prends " + u + " : est-ce que la corde peut n'aller vers aucun élément de " + autre + " ?" : "Regarde le deuxième signe. Prends " + u + " : est-ce que plusieurs cordes peuvent partir de lui vers " + autre + " ?", "ko"); return;
        }
        ok[i] = true; c.textContent = v; c.classList.add("plein"); Jeu.secoue(c, "oui"); Jeu.points(2);
        if (!(ok[0] && ok[1])) { Jeu.dire("Juste. Maintenant l'autre bout de la corde.", "ok"); return; }
        bas.textContent = ""; bas.appendChild(demo(q));
        Jeu.dire("Voici la règle jouée par la classe. Compte les cordes tenues par chaque personne, puis compare avec les cardinalités.", "ok");
        if (k + 1 < R.length) Jeu.suite("Corde suivante", function () { Jeu.page(tour(k + 1)); }); else Jeu.suite("Placer les informations");
      });
    };
  }
  /* ---------- manche 2 : où va la donnée ? ---------- */
  var DON = [["Nom du client", "g", "Le nom dépend seulement du client."], ["Couleur du vélo", "d", "La couleur dépend seulement du vélo."], ["Date de début de location", "c", "Il faut le client et le vélo pour la connaître : elle est écrite sur la corde."], ["Adresse e-mail", "g", "Elle appartient au client, même s'il ne loue rien."], ["Taille du cadre", "d", "Elle ne change pas selon la personne qui loue."], ["Durée prévue de la location", "c", "Elle dépend de la rencontre entre un client et un vélo."]];
  function donnees(z) {
    var q = R[2], n = DON.length, b = { g: h("ul"), c: h("ul"), d: h("ul") };
    var m = mcd(q, b.g, b.d, b.c); m.classList.add("grand"); var bl = m.querySelectorAll(".ent,.asso"); bl[0].dataset.cible = "g"; bl[1].dataset.cible = "c"; bl[2].dataset.cible = "d";
    z.append(h("h2", "Qui porte l'information ?"), h("p", "Chaque élève reçoit un papier. Il le donne à l'entité de gauche, à celle de droite, ou il l'accroche à la corde quand il faut les deux pour connaître la réponse."), m, h("div.mots", Jeu.melange(DON).map(function (d) { return h("button", { type: "button", "data-piece": DON.indexOf(d) }, d[0]); })));
    Jeu.glisser(z, function (p, c) {
      var d = DON[p.dataset.piece];
      if (d[1] !== c.dataset.cible) { Jeu.points(-1); Jeu.secoue(c); Jeu.dire("Demande-toi : de quoi ai-je besoin pour connaître « " + d[0].toLowerCase() + " » ? Le client, le vélo, ou les deux ?", "ko"); return; }
      b[d[1]].appendChild(h("li.oui", d[0])); p.remove(); Jeu.points(1); n--; Jeu.dire(d[2], "ok");
      if (!n) { Jeu.dire(d[2] + " Toutes les informations ont trouvé leur place.", "ok"); Jeu.suite("Passer aux tables"); }
    });
  }
  /* ---------- manche 3 : vers le MLD ---------- */
  var CH = [
    { q: 0, t: "Où écrit-on le lien entre ELEVE et CLASSE ?", r: ["Le numéro de la classe dans ELEVE", "Le numéro de l'élève dans CLASSE", "Dans une nouvelle table INSCRIRE"], b: 0, e: "Côté 1,1, il n'y a qu'une classe à retenir : une seule case suffit dans ELEVE. Dans CLASSE, il faudrait une case par élève." },
    { q: 1, t: "Où écrit-on le lien entre MEDECIN et ORDONNANCE ?", r: ["Le numéro de l'ordonnance dans MEDECIN", "Dans une nouvelle table REDIGER", "Le numéro du médecin dans ORDONNANCE"], b: 2, e: "Le côté 1,1 est ORDONNANCE. C'est elle qui reçoit la clé étrangère." },
    { q: 4, t: "Où écrit-on le lien entre RECETTE et INGREDIENT ?", r: ["Le numéro de l'ingrédient dans RECETTE", "Dans une nouvelle table UTILISER", "Le numéro de la recette dans INGREDIENT"], b: 1, e: "Il y a un « n » des deux côtés : une nouvelle table garde chaque couple recette et ingrédient." }
  ];
  function tables(k) {
    return function (z) {
      var c = CH[k], q = R[c.q], fini = false, l = h("div.choix", c.r.map(function (t, i) { return h("button.ghost", { type: "button", clic: function () {
        if (fini) return;
        if (i !== c.b) { Jeu.points(-1); Jeu.secoue(this); this.disabled = true; Jeu.dire("Compte les cordes : combien de numéros faudrait-il écrire dans une seule case ?", "ko"); return; }
        fini = true; this.classList.remove("ghost"); Jeu.secoue(this, "oui"); Jeu.points(2); Jeu.dire(c.e, "ok");
        if (k + 1 < CH.length) Jeu.suite("Question suivante", function () { Jeu.page(tables(k + 1)); }); else Jeu.suite("Voir mon score");
      } }, t); }));
      z.append(h("h2", c.t), mcd(q, h("div.card.plein", q.c[0]), h("div.card.plein", q.c[1])), demo(q), l);
    };
  }
  Jeu.init({ id: "mcd", manches: ["Tenir la corde", "Porter les données", "Passer aux tables"], jouer: [tour(0), donnees, tables(0)], max: 36, fin: "Le MCD tient debout", debut: "Pour chaque côté, pose-toi la question : au minimum ? au maximum ?" });
})();
