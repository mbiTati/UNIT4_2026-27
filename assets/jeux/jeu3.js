/* Jeu 3 : escape game de la normalisation. Les codes sont vérifiés par empreinte. */
(function () {
  var h = Jeu.h, CODES = ["nkxp22wxvwow","1bd3syp1n8bfxb","nl8bp0u9435z","vhctnsxauob0"];
  var BRUT = [["101", "05.04.2027", "C1", "Rochat", "Genève", "P1 Câble 12.00 ×2 ; P4 Switch 45.00 ×1"], ["102", "06.04.2027", "C2", "Meier", "Lausanne", "P1 Câble 12.00 ×5"], ["103", "06.04.2027", "C1", "Rochat", "Genève", "P2 Souris 18.00 ×3 ; P3 Clavier 25.00 ×3 ; P4 Switch 45.00 ×1"], ["104", "08.04.2027", "C3", "Favre", "Nyon", "P2 Souris 18.00 ×1"]];
  var C1 = ["no_commande", "date", "no_client", "nom_client", "ville", "produits"], C2 = ["no_commande", "date", "no_client", "nom_client", "ville", "no_produit", "nom_produit", "prix", "quantite"];
  function eclate() { var l = []; BRUT.forEach(function (r) { r[5].split(" ; ").forEach(function (p) { var m = p.split(" "); l.push(r.slice(0, 5).concat([m[0], m[1], m[2], m[3].slice(1)])); }); }); return l; }

  function cadenas(z, n, questions, apres) {
    var roues = questions.map(function (q, i) {
      var v = 0, a = h("output.chiffre", "0"); function t(d) { v = (v + d + 10) % 10; a.textContent = v; roues[i].v = v; }
      return { v: 0, e: h("div.roue", h("p", q), h("div.mol", h("button.ghost", { type: "button", "aria-label": "Chiffre " + (i + 1) + ", diminuer", clic: function () { t(-1); } }, "−"), a, h("button.ghost", { type: "button", "aria-label": "Chiffre " + (i + 1) + ", augmenter", clic: function () { t(1); } }, "+"))) };
    });
    var anse = Jeu.svg('<svg viewBox="0 0 80 96" width="80" height="96" aria-hidden="true"><path class="anse" d="M22 46V28a18 18 0 0136 0v18" fill="none" stroke="#566270" stroke-width="8"/><rect x="10" y="44" width="60" height="46" rx="6" fill="#B26A00"/><circle cx="40" cy="64" r="6" fill="#3D2500"/><path d="M37 66h6l2 12H35z" fill="#3D2500"/></svg>');
    var rates = 0, bloc = h("div.cadenas.vient", anse, h("div.roues", roues.map(function (r) { return r.e; })), h("button", { type: "button", clic: function () {
      if (Jeu.empreinte(n + "-" + roues.map(function (r) { return r.v; }).join("")) !== CODES[n - 1]) { rates++; Jeu.points(-1); Jeu.penalite(30); Jeu.secoue(bloc); Jeu.dire("Le cadenas résiste. 30 secondes de moins." + (rates > 1 ? " Recompte avec ton équipe, un chiffre chacun, en regardant la table affichée." : ""), "ko"); return; }
      this.disabled = true; [].forEach.call(bloc.querySelectorAll(".mol button"), function (b) { b.disabled = true; }); bloc.classList.add("ouvert"); Jeu.points(5); apres();
    } }, "Essayer le code"));
    z.appendChild(bloc); bloc.scrollIntoView({ block: "nearest" });
  }

  function l1(z) {
    var reste = 2, faux = {};
    var t = h("table.t", h("tr", C1.map(function (c) { return h("th", c); })), BRUT.map(function (r) { return h("tr", r.map(function (v, i) { var multi = v.indexOf(";") > -1; return h("td", h("button.cell", { type: "button", clic: function () {
      if (this.dataset.vu) return;
      if (!multi) { Jeu.points(-1); Jeu.secoue(this); Jeu.dire("« " + v + " » : " + (i === 5 ? "il n'y a qu'un produit dans cette case." : "une seule valeur, rien à redire."), "ko"); return; }
      this.dataset.vu = 1; this.classList.add("mal"); Jeu.points(2); reste--;
      if (reste) Jeu.dire("Oui : plusieurs produits dans une seule case. Impossible de les compter ou de les trier. Il en reste.", "ok"); else ouvre();
    } }, v)); })); }));
    var zone = h("div.tw", t);
    z.append(h("h2", "Porte 1 : la salle des archives"), h("p", "La porte du local serveur est fermée. Sur le bureau, une feuille de commandes mal tenue. Clique sur les cases qui contiennent plusieurs valeurs à la fois."), zone);
    function ouvre() {
      var l = eclate(), n = Jeu.table(C2, l); n.classList.add("eclate"); [].forEach.call(n.querySelectorAll("tr"), function (r, i) { r.style.animationDelay = i * 0.12 + "s"; r.classList.add("vient"); });
      zone.replaceWith(n); Jeu.dire("La feuille est éclatée : une case, une valeur. C'est la première forme normale (1FN). La table donne le code de la porte.", "ok");
      cadenas(z, 1, ["Combien de cases fallait-il corriger ?", "Combien de lignes a la nouvelle table, sans les titres ?", "Combien de colonnes ?"], function () { Jeu.dire("Première porte ouverte. Mais regarde : « Rochat, Genève » est écrit cinq fois.", "ok"); Jeu.suite("Entrer dans la salle 2"); });
    }
  }
  var DEP = { date: "c", no_client: "c", nom_client: "c", ville: "c", nom_produit: "p", prix: "p", quantite: "q" };
  function l2(z) {
    var n = 7, b = { c: h("ul"), p: h("ul"), q: h("ul") };
    z.append(h("h2", "Porte 2 : les trois tiroirs"), h("p", "La clé de la table est maintenant le couple no_commande et no_produit. Range chaque colonne dans le tiroir de ce qu'il faut connaître pour la trouver. Le prix est celui du catalogue, le même pour toutes les commandes."), Jeu.table(C2, eclate()),
      h("div.mots", Jeu.melange(Object.keys(DEP)).map(function (d) { return h("button.mono", { type: "button", "data-piece": d }, d); })),
      h("div.tiroirs", [["c", "no_commande suffit"], ["p", "no_produit suffit"], ["q", "Il faut les deux"]].map(function (t) { return h("div.tiroir", { "data-cible": t[0], "aria-label": t[1] }, h("b", t[1]), b[t[0]]); })));
    Jeu.glisser(z, function (p, c) {
      var d = p.dataset.piece;
      if (DEP[d] !== c.dataset.cible) { Jeu.points(-1); Jeu.secoue(c); Jeu.dire("Cherche dans la table deux lignes qui le prouvent : est-ce que " + d + " change quand on change seulement de " + (DEP[d] === "p" ? "commande" : "produit") + " ?", "ko"); return; }
      b[DEP[d]].appendChild(h("li.oui", d)); p.remove(); Jeu.points(1); n--; Jeu.dire(d + " est dans le bon tiroir.", "ok");
      if (!n) { Jeu.dire("Chaque tiroir devient une table : c'est la deuxième forme normale (2FN). Le code est dans les tiroirs.", "ok"); cadenas(z, 2, ["Colonnes dans « no_commande suffit » ?", "Colonnes dans « no_produit suffit » ?", "Colonnes dans « il faut les deux » ?"], function () { Jeu.dire("Deuxième porte ouverte. Le tiroir des commandes cache encore un intrus.", "ok"); Jeu.suite("Entrer dans la salle 3"); }); }
    });
  }
  function l3(z) {
    var cols = ["no_commande", "date", "no_client", "nom_client", "ville"], reste = 2, t = Jeu.table(cols, BRUT.map(function (r) { return r.slice(0, 5); })), z2 = h("div.deux");
    [].forEach.call(t.querySelectorAll("th"), function (th, i) { var c = cols[i]; th.textContent = ""; th.appendChild(h("button.col", { type: "button", clic: function () {
      if (this.disabled) return;
      if (i < 3) { Jeu.points(-1); Jeu.secoue(this); Jeu.dire(["C'est la clé de la table, elle reste.", "La date dépend directement de la commande.", "On garde le numéro du client : c'est lui qui dit qui a commandé."][i], "ko"); return; }
      this.disabled = true; [].forEach.call(t.querySelectorAll("tr"), function (r) { r.cells[i].classList.add("part"); }); Jeu.points(2); reste--;
      if (reste) { Jeu.dire(c + " dépend du client, pas de la commande. Il reste une colonne à faire sortir.", "ok"); return; }
      setTimeout(function () { t.remove(); z2.append(h("div.vient", h("h3", "COMMANDE"), Jeu.table(cols.slice(0, 3), BRUT.map(function (r) { return r.slice(0, 3); }))), h("div.vient", h("h3", "CLIENT"), Jeu.table(["no_client", "nom_client", "ville"], [["C1", "Rochat", "Genève"], ["C2", "Meier", "Lausanne"], ["C3", "Favre", "Nyon"]]))); }, 600);
      Jeu.dire("Le client a sa propre table : c'est la troisième forme normale (3FN). Avec PRODUIT et LIGNE_COMMANDE, la feuille est rangée.", "ok");
      setTimeout(function () { cadenas(z, 3, ["Combien de tables en tout, maintenant ?", "Combien de colonnes reste-t-il dans COMMANDE ?", "Combien de fois « Rochat » est-il encore écrit ?"], function () { Jeu.dire("Troisième porte ouverte. Si Rochat déménage, une seule case est à changer.", "ok"); Jeu.suite("Atteindre la dernière porte"); }); }, 900);
    } }, c)); });
    z.append(h("h2", "Porte 3 : l'intrus"), h("p", "Dans le tiroir des commandes, deux colonnes décrivent le client et non la commande. On les connaît grâce à no_client. Clique sur ces colonnes pour les faire sortir."), t, z2);
  }
  var FIN = { CLIENT: { no_client: "p", nom_client: "", ville: "" }, COMMANDE: { no_commande: "p", date: "", no_client: "e" }, PRODUIT: { no_produit: "p", nom_produit: "", prix: "" }, LIGNE_COMMANDE: { no_commande: "pe", no_produit: "pe", quantite: "" } };
  function l4(z) {
    var ET = ["", "p", "e", "pe"], NOM = { "": "", p: "clé primaire", e: "clé étrangère", pe: "primaire et étrangère" }, bts = [], essais = 0;
    z.append(h("h2", "Porte 4 : le trousseau de clés"), h("p", "Clique sur une colonne pour lui donner une clé. Chaque clic change son rôle : clé primaire, clé étrangère, les deux, ou rien. Quand les quatre tables sont prêtes, tourne la poignée."),
      h("div.quatre", Object.keys(FIN).map(function (t) { return h("div.tab", h("b", t), Object.keys(FIN[t]).map(function (c) { var e = 0, r = h("i"), b = h("button.ligne", { type: "button", clic: function () { e = (e + 1) % 4; b.dataset.e = ET[e]; r.textContent = NOM[ET[e]]; b.classList.remove("mal"); } }, h("span", c), r); b.dataset.e = ""; bts.push([b, FIN[t][c], c, t]); return b; })); })),
      h("div.actions", h("button", { type: "button", clic: function () {
        var f = bts.filter(function (x) { return x[0].dataset.e !== x[1]; });
        if (f.length) { essais++; Jeu.points(-1); Jeu.penalite(30); Jeu.secoue(z.querySelector(".quatre")); if (essais > 1) f.forEach(function (x) { x[0].classList.add("mal"); }); Jeu.dire(f.length + " colonne(s) n'ont pas le bon rôle." + (essais > 1 ? " Elles sont marquées en rouge." : " Une clé primaire identifie la ligne ; une clé étrangère montre une autre table."), "ko"); return; }
        this.disabled = true; bts.forEach(function (x) { x[0].disabled = true; }); Jeu.points(4); Jeu.dire("Les quatre tables sont reliées. Il ne manque que le dernier code.", "ok");
        cadenas(z, 4, ["Lignes dans CLIENT ?", "Lignes dans PRODUIT ?", "Lignes dans LIGNE_COMMANDE ?"], function () {
          var p = Jeu.svg('<svg viewBox="0 0 300 200" class="porte" aria-hidden="true"><rect width="300" height="200" fill="#16294D"/><rect x="95" y="14" width="110" height="186" fill="#5EEAD4"/><g fill="#0F766E"><rect x="112" y="40" width="76" height="22" rx="3"/><rect x="112" y="70" width="76" height="22" rx="3"/><rect x="112" y="100" width="76" height="22" rx="3"/><rect x="112" y="130" width="76" height="22" rx="3"/></g><rect class="vantail" x="95" y="14" width="110" height="186" fill="#B26A00"/></svg>');
          z.appendChild(p); Jeu.dire("La porte du local serveur s'ouvre. Mission réussie.", "ok"); Jeu.fete(); Jeu.suite("Voir mon score"); p.scrollIntoView({ block: "nearest" });
        });
      } }, "Tourner la poignée")));
  }
  Jeu.init({ id: "escape", manches: ["1FN", "2FN", "3FN", "Les clés"], jouer: [l1, l2, l3, l4], max: 39, fin: "Vous êtes sortis", debut: "Le chronomètre donne 20 minutes. Lancez-le quand l'équipe est prête." });
})();
