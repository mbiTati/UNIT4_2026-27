/* Jeu 34 : l'organigramme cassé. Symboles, étapes à replacer, flèches interdites dans un DFD. */
(function () {
  var h = Jeu.h;
  function forme(d) { return Jeu.svg('<svg class="forme" viewBox="0 0 120 60" role="img" aria-label="Symbole"><g fill="#fff" stroke="#16294D" stroke-width="3">' + d + "</g></svg>"); }
  /* organigramme : [forme, clé, texte déjà posé, côté] */
  var F = [["ovale", null, "Début"], ["para", 0], ["losange", 1], ["rect", 3, null, "non", 2], ["losange", 4], ["rect", 6, null, "non", 5], ["ovale", null, "Fin"]];
  var T = ["Lire le concert et le nombre de billets", "Reste-t-il assez de places ?", "Afficher « Complet »", "Demander le paiement", "Paiement accepté ?", "Afficher « Paiement refusé »", "Enregistrer le billet, envoyer l'e-mail"];
  var X = ["On commence par une entrée : le parallélogramme.", "Une question, deux sorties.", "Le chemin « non » a aussi son message.", "Une action : le rectangle.", "Deuxième question. Que se passe-t-il si la carte est refusée ?", "L'acheteur doit savoir pourquoi il n'a pas de billet.", "On enregistre seulement une fois le paiement accepté."];
  function organ(z) {
    var n = T.length, fl = h("div.flux"), bille = h("i.bille");
    function trou(f, k) { return k === null ? null : h("div.et." + f + ".vide", { "data-cible": k, "aria-label": "Étape " + (k + 1) }, h("span", "?")); }
    F.forEach(function (f) {
      var g = h("div.niveau", f[1] === null ? h("div.et." + f[0], h("span", f[2])) : trou(f[0], f[1])); fl.appendChild(g);
      if (f[0] === "losange") g.appendChild(h("div.cote", h("em", "non"), trou("para", f[1] + 1)));
      if (f[0] === "losange") g.appendChild(h("em.oui2", "oui"));
    });
    fl.appendChild(bille);
    z.append(h("h2", "Répare l'organigramme « Acheter un billet »"), h("p", "Les formes sont restées, les textes sont tombés. Remets chaque texte à sa place. La forme t'aide : question, action, entrée ou sortie."), h("div.mots.colles", Jeu.melange(T.map(function (t, i) { return i; })).map(function (i) { return h("button", { type: "button", "data-piece": i }, T[i]); })), fl);
    Jeu.glisser(z, function (p, c) {
      var i = +p.dataset.piece; if (!c.classList.contains("vide")) return;
      if (i !== +c.dataset.cible) { Jeu.points(-1); Jeu.secoue(c); Jeu.dire(c.classList.contains("losange") !== (T[i].slice(-1) === "?") ? "Regarde la forme : un losange contient une question, les autres n'en contiennent pas." : "La forme pourrait aller. Suis le chemin depuis le début : est-ce le bon moment ?", "ko"); return; }
      c.classList.remove("vide"); c.textContent = ""; c.appendChild(h("span", T[i])); p.remove(); Jeu.points(1); Jeu.dire(X[i], "ok"); n--;
      if (!n) { fl.classList.add("marche"); Jeu.dire("La bille descend jusqu'à la fin. Les deux chemins « non » affichent un message, puis rejoignent la fin.", "ok"); Jeu.suite("Passer au DFD"); }
    });
  }
  /* DFD : flèches [chemin, texte, x, y, explication si fautive] */
  var A = [["M118 62H206", "commande", 162, 50, null], ["M206 92H118", "billet", 162, 112, null], ["M316 77H424", "nouveau billet", 370, 65, null], ["M78 110V262H424", "nom et e-mail", 200, 252, "Une donnée ne va jamais directement d'une personne à un dépôt. Il faut un processus entre les deux."], ["M494 102V246", "copie du jour", 554, 178, "Deux dépôts ne se parlent pas tout seuls : il manque un processus."], ["M262 122V166", "enregistrer", 212, 148, "Sur une flèche, on écrit une donnée, pas un verbe. Ici : billet vendu."], ["M316 198H674V90", "chiffre des ventes", 400, 188, null], ["M620 62H546", "tous les billets", 590, 34, "La direction lit le dépôt directement. Elle doit passer par un processus, comme « Établir le rapport »."]];
  function dfd(z) {
    var n = A.filter(function (a) { return a[4]; }).length, l = h("ol.carnet");
    function b(x, y, w, t, s) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="48" fill="#fff" stroke="#16294D" stroke-width="2.5"/><text x="' + (x + w / 2) + '" y="' + (y + 29) + '" text-anchor="middle">' + t + "</text>"; }
    function d(x, y, t) { return '<path d="M' + (x + 124) + " " + y + "H" + x + "v46H" + (x + 124) + '" fill="#DDF3EF" stroke="#0F766E" stroke-width="2.5"/><text x="' + (x + 62) + '" y="' + (y + 28) + '" text-anchor="middle">' + t + "</text>"; }
    function p(x, y, t, u) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="55" ry="32" fill="#F6D9A8" stroke="#B26A00" stroke-width="2.5"/><text x="' + x + '" y="' + (y - 2) + '" text-anchor="middle">' + t + '</text><text x="' + x + '" y="' + (y + 16) + '" text-anchor="middle">' + u + "</text>"; }
    var s = Jeu.svg('<svg class="dfd" viewBox="0 0 740 310" role="group" aria-label="Diagramme de flux de la billetterie"><defs><marker id="fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0l10 5-10 5z" fill="#566270"/></marker></defs>' + b(12, 54, 106, "Acheteur") + p(261, 78, "1 Vendre", "un billet") + d(424, 54, "D1 Billets") + p(261, 198, "2 Compter", "les ventes") + d(424, 246, "D2 Acheteurs") + b(620, 38, 108, "Direction") + "</svg>");
    A.forEach(function (a, i) {
      var g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "flux2"); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("data-a", i); g.setAttribute("aria-label", "Flèche : " + a[1]);
      g.innerHTML = '<path d="' + a[0] + '" stroke="transparent" stroke-width="22" fill="none"/><path class="trait" d="' + a[0] + '" fill="none" marker-end="url(#fl)"/><text x="' + a[2] + '" y="' + a[3] + '" text-anchor="middle">' + a[1] + "</text>";
      function go() { if (g.classList.contains("mal")) return; if (!a[4]) { Jeu.points(-1); Jeu.dire("Cette flèche est correcte : une donnée, et un processus à l'un des deux bouts.", "ko"); return; } g.classList.add("mal"); n--; Jeu.points(2); l.appendChild(h("li.vient", h("b", a[1] + " : "), a[4])); Jeu.dire(n ? "Bien vu. Encore " + n + "." : "Les quatre flèches interdites sont trouvées. Un DFD montre des données en mouvement, et chaque mouvement passe par un processus.", "ok"); if (!n) Jeu.suite("Voir mon score"); }
      g.addEventListener("click", go); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); s.appendChild(g);
    });
    z.append(h("h2", "Quatre flèches interdites"), h("p", "Dans ce diagramme de flux de données, quatre flèches ne respectent pas les règles. Touche-les."), h("div.tw.fondblanc", s), l);
  }
  Jeu.init({ id: "organigramme", minutes: 15, max: 23, fin: "Tout circule", manches: ["Les symboles", "L'organigramme", "Le DFD"], jouer: [
    Manches.placer({ titre: "Que veut dire cette forme ?", intro: "Les quatre premières viennent de l'organigramme, les quatre autres du DFD. Chaque carte sert une fois.", unique: true, suite: "Réparer l'organigramme", cartes: ["Décision", "Processus", "Début ou fin", "Entité externe", "Action", "Dépôt de données", "Entrée ou sortie", "Flux de données"], erreur: function (k, i) { return ["Forme arrondie, tout en haut ou tout en bas.", "Forme penchée : quelque chose entre ou s'affiche.", "Forme la plus courante : on fait quelque chose.", "Une pointe, deux chemins qui en sortent.", "Le rectangle fermé du DFD : quelqu'un en dehors du système.", "Le rond du DFD transforme des données.", "Le rectangle ouvert du DFD ressemble à un tiroir.", "Elle montre un mouvement."][i]; }, lignes: [
      [forme('<rect x="8" y="12" width="104" height="36" rx="18"/>'), "Début ou fin", "Un seul début, une ou plusieurs fins."], [forme('<path d="M26 12h86L94 48H8z"/>'), "Entrée ou sortie", "Une saisie ou un affichage."], [forme('<rect x="12" y="12" width="96" height="36"/>'), "Action", "Un verbe : calculer, enregistrer."], [forme('<path d="M60 4l50 26-50 26L10 30z"/>'), "Décision", "Toujours une question, avec un oui et un non."],
      [forme('<rect x="12" y="12" width="96" height="36"/><text x="60" y="35" text-anchor="middle" stroke="none" style="fill:#16294D;font-size:13px">Acheteur</text>'), "Entité externe", "Une personne ou un système en dehors."], [forme('<ellipse cx="60" cy="30" rx="50" ry="25"/>'), "Processus", "Il porte un verbe et un numéro."], [forme('<path d="M108 12H12v36h96"/>'), "Dépôt de données", "D1, D2, D3 : souvent une table."], [forme('<path d="M10 30h90M88 18l14 12-14 12" fill="none"/>'), "Flux de données", "On y écrit une donnée, jamais un verbe."]] }), organ, dfd] });
})();
