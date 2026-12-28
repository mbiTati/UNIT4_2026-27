/* Jeu 10 : le transformateur. Lire le MCD du label, puis le transformer en MLD. */
(function () {
  var h = Jeu.h;
  function dessin() {
    var s = "", E = { GENRE: [90, 56, "id_genre", "nom_genre"], ARTISTE: [450, 56, "id_artiste", "nom_scene"], CONCERT: [830, 56, "id_concert", "date, cachet"], BOUTIQUE: [90, 350, "id_boutique", "nom, ville"], ALBUM: [450, 350, "id_album", "titre, prix"], SALLE: [830, 350, "id_salle", "nom, capacite"] },
      A = [["CLASSER", 270, 56], ["JOUER", 640, 56], ["SIGNER", 450, 203], ["ACCUEILLIR", 830, 203], ["STOCKER", 270, 350, "quantite"]],
      F = [[90, 56, 450, 56], [450, 56, 830, 56], [450, 56, 450, 350], [830, 56, 830, 350], [90, 350, 450, 350]],
      C = [["0,n", 180, 46], ["1,1", 360, 46], ["0,n", 545, 46], ["1,1", 738, 46], ["0,n", 472, 120], ["1,1", 472, 298], ["1,1", 852, 120], ["0,n", 852, 298], ["0,n", 180, 340], ["0,n", 360, 340]];
    F.forEach(function (f) { s += '<path d="M' + f[0] + " " + f[1] + "L" + f[2] + " " + f[3] + '" stroke="#8B97A3" stroke-width="2"/>'; });
    for (var k in E) { var e = E[k]; s += '<rect x="' + (e[0] - 68) + '" y="' + (e[1] - 38) + '" width="136" height="76" fill="#fff" stroke="#16294D" stroke-width="2"/><rect x="' + (e[0] - 68) + '" y="' + (e[1] - 38) + '" width="136" height="25" fill="#16294D"/><text x="' + e[0] + '" y="' + (e[1] - 20) + '" text-anchor="middle" style="fill:#fff">' + k + '</text><text x="' + e[0] + '" y="' + (e[1] + 6) + '" text-anchor="middle" text-decoration="underline">' + e[2] + '</text><text x="' + e[0] + '" y="' + (e[1] + 27) + '" text-anchor="middle">' + e[3] + "</text>"; }
    A.forEach(function (a) { s += '<ellipse cx="' + a[1] + '" cy="' + a[2] + '" rx="60" ry="27" fill="#FDF1DD" stroke="#B26A00" stroke-width="2"/><text x="' + a[1] + '" y="' + (a[2] + (a[3] ? -2 : 5)) + '" text-anchor="middle">' + a[0] + "</text>" + (a[3] ? '<text x="' + a[1] + '" y="' + (a[2] + 15) + '" text-anchor="middle">' + a[3] + "</text>" : ""); });
    C.forEach(function (c) { s += '<text x="' + c[1] + '" y="' + c[2] + '" text-anchor="' + (c[1] === 472 || c[1] === 852 ? "start" : "middle") + '" style="font-weight:700;fill:#8A5200">' + c[0] + "</text>"; });
    return h("div.demo.plan", Jeu.svg('<svg viewBox="0 0 920 400" role="img" aria-label="MCD du label : ARTISTE 1,1 CLASSER 0,n GENRE ; ARTISTE 0,n JOUER 1,1 CONCERT ; ARTISTE 0,n SIGNER 1,1 ALBUM ; CONCERT 1,1 ACCUEILLIR 0,n SALLE ; ALBUM 0,n STOCKER 0,n BOUTIQUE">' + s + "</svg>"));
  }
  function vf(t, v, x) { return { t: t, c: ["Vrai", "Faux"], b: v ? 0 : 1, x: x, i: "Pars de l'entité nommée en premier et lis les deux signes écrits juste à côté d'elle." }; }
  var LIRE = [
    vf("Un artiste peut n'avoir encore signé aucun album.", 1, "À côté d'ARTISTE, vers SIGNER, on lit 0,n : zéro est permis."),
    vf("Un album peut être signé par deux artistes.", 0, "À côté d'ALBUM, on lit 1,1 : un seul artiste, ni plus ni moins."),
    vf("Un concert a toujours une salle.", 1, "À côté de CONCERT, vers ACCUEILLIR, le minimum est 1."),
    vf("Une salle peut accueillir plusieurs concerts.", 1, "À côté de SALLE, le maximum est n."),
    vf("Un genre sans aucun artiste est interdit.", 0, "À côté de GENRE, le minimum est 0 : le jazz peut attendre son premier artiste."),
    vf("Un même album peut être en stock dans plusieurs boutiques.", 1, "À côté d'ALBUM, vers STOCKER, le maximum est n."),
    vf("La quantité en stock est une propriété de la boutique.", 0, "Elle est écrite dans STOCKER : il faut l'album et la boutique pour la connaître.")];
  /* machine : g, d, cardinalités, choix juste (0 : clé de d dans g ; 1 : clé de g dans d ; 2 : table) */
  var MAC = [
    ["ARTISTE", "CLASSER", "GENRE", "1,1", "0,n", 0, "ARTISTE (id_artiste, nom_scene, id_genre#)", "Un artiste a un seul genre : il y a une seule clé à écrire, donc elle tient dans une case."],
    ["ARTISTE", "SIGNER", "ALBUM", "0,n", "1,1", 1, "ALBUM (id_album, titre, prix, id_artiste#)", "La clé étrangère va toujours du côté du 1,1, que l'entité soit à gauche ou à droite."],
    ["ALBUM", "STOCKER", "BOUTIQUE", "0,n", "0,n", 2, "STOCKER (id_album#, id_boutique#, quantite)", "Deux maximums à n : l'association devient une table, et elle garde la quantité."],
    ["CONCERT", "ACCUEILLIR", "SALLE", "1,1", "0,n", 0, "CONCERT (id_concert, date_concert, cachet, id_salle#)", "Le concert connaît sa salle. L'inverse demanderait une liste de concerts dans une case."],
    ["CONCERT", "COUVRIR", "CONTRAT", "0,1", "1,1", 1, "CONTRAT (id_contrat, date_signature, id_concert#), avec id_concert unique", "Le 1,1 l'emporte sur le 0,1 : un contrat a toujours un concert. UNIQUE empêche deux contrats pour le même concert."],
    ["ALBUM", "PARTICIPER", "MUSICIEN", "1,n", "0,n", 2, "PARTICIPER (id_album#, id_musicien#)", "Le minimum 1 ne change rien : seuls les maximums décident. Deux n donnent une table."]];
  function cle(e) { return "id_" + e.toLowerCase(); }
  function machine(k) {
    return function (z) {
      var m = MAC[k], fini = false, essais = 0, sortie = h("div.sortie"), C = ["La clé " + cle(m[2]) + " va dans " + m[0], "La clé " + cle(m[0]) + " va dans " + m[2], "Une nouvelle table " + m[1]];
      z.append(h("h2", "Association " + (k + 1) + " sur " + MAC.length), h("p", "Regarde seulement le maximum de chaque côté, puis choisis ce que fait la machine."),
        h("div.mcd", h("div.ent", h("b", m[0]), h("div.card.plein", m[3])), h("div.fil"), h("div.asso", h("b", m[1])), h("div.fil"), h("div.ent", h("b", m[2]), h("div.card.plein", m[4]))),
        h("div.choix.ligne", C.map(function (c, i) { return h("button.ghost", { type: "button", clic: function () {
          if (fini) return;
          if (i !== m[5]) { essais++; this.disabled = true; Jeu.points(-1); Jeu.dire(i === 2 ? "Une nouvelle table n'est utile que si les deux maximums sont n." : m[5] === 2 ? "Il faudrait une liste de plusieurs numéros dans une seule case : la 1FN l'interdit." : "Essaie d'écrire la clé dans cette table : combien de valeurs faudrait-il dans la case ?", "ko"); return; }
          fini = true; this.classList.remove("ghost"); Jeu.points(essais ? 1 : 2); sortie.appendChild(h("pre.code.vient", m[6])); Jeu.dire(m[7], "ok");
          if (k + 1 < MAC.length) Jeu.suite("Association suivante", function () { Jeu.page(machine(k + 1)); }); else Jeu.suite("Écrire le MLD complet");
        } }, c); })), sortie);
    };
  }
  /* ---------- le MLD complet ---------- */
  var MLD = [["GENRE (id_genre, nom_genre", []], ["SALLE (id_salle, nom_salle, ville, capacite", []], ["BOUTIQUE (id_boutique, nom_boutique, ville", []], ["ARTISTE (id_artiste, nom_scene, email, telephone, actif", ["id_genre#"]], ["ALBUM (id_album, titre, date_sortie, prix", ["id_artiste#"]], ["CONCERT (id_concert, date_concert, cachet, spectateurs", ["id_artiste#", "id_salle#"]], ["STOCKER (quantite", ["id_album#", "id_boutique#"]]];
  function mld(z) {
    var reste = MLD.map(function (m) { return m[1].slice(); }), n = 6, bas = h("div");
    z.append(h("h2", "Le MLD d'Onde Bleue"), h("p", "Sept tables, six clés étrangères à placer. Aide-toi du MCD."), dessin(), h("div.mots.colles", Jeu.melange(["id_genre#", "id_artiste#", "id_artiste#", "id_salle#", "id_album#", "id_boutique#"]).map(function (c) { return h("button.mono", { type: "button", "data-piece": c }, c); })),
      h("div.mldl", MLD.map(function (m, i) { return h("div.mldt", { "data-cible": i, "aria-label": m[0].split(" ")[0] }, h("code", m[0], h("span.fk"), ")")); })), bas);
    Jeu.glisser(z, function (p, c) {
      var i = +c.dataset.cible, k = reste[i].indexOf(p.dataset.piece), nom = MLD[i][0].split(" ")[0];
      if (k < 0) { Jeu.points(-1); Jeu.secoue(c); Jeu.dire(nom + " n'a pas besoin de cette clé. Cherche dans le MCD quelle entité a un 1,1 vers la table désignée, ou quelle association est n,n.", "ko"); return; }
      reste[i].splice(k, 1); c.querySelector(".fk").append(", ", h("b.oui", p.dataset.piece)); p.remove(); Jeu.points(1); n--; Jeu.dire("Oui, " + nom + " désigne maintenant " + p.dataset.piece.slice(3, -1).toUpperCase() + ".", "ok");
      if (!n) { Jeu.dire("Les six clés étrangères sont en place. Une dernière question.", "ok"); var ok = false, C = ["quantite", "id_album", "id_album et id_boutique ensemble"];
        bas.append(h("h3", { style: "margin-top:20px" }, "Quelle est la clé primaire de STOCKER ?"), h("div.choix.ligne", C.map(function (t, j) { return h("button.ghost", { type: "button", clic: function () { if (ok) return; if (j !== 2) { this.disabled = true; Jeu.points(-1); Jeu.dire(j ? "Avec id_album seul, un album ne pourrait être que dans une boutique." : "Deux lignes peuvent avoir la même quantité.", "ko"); return; } ok = true; this.classList.remove("ghost"); Jeu.points(2); Jeu.dire("La paire est unique : une seule ligne par album et par boutique. Garde ce MLD, il devient une vraie base dans les jeux de LO2.", "ok"); Jeu.suite("Voir mon score"); } }, t); })));
      }
    });
  }
  Jeu.init({ id: "transfo", minutes: 15, max: 34, fin: "MCD transformé", manches: ["Lire le MCD", "La machine", "Le MLD complet"], jouer: [Manches.questions("Vrai ou faux", LIRE, "Allumer la machine", dessin), machine(0), mld] });
})();
