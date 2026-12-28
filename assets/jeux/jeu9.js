/* Jeu 9 : le détective des dépendances. Prouver, noter dans la matrice, puis nommer les DF. */
(function () {
  var h = Jeu.h, COL = ["id_concert", "id_artiste", "nom_scene", "id_salle", "nom_salle", "ville", "date"], L = [
    [1, 1, "Lou Marais", 1, "Le Ponton", "Vevey", "06.11.2026"], [2, 1, "Lou Marais", 2, "La Grange", "Nyon", "14.11.2026"], [3, 2, "Kairn", 3, "Studio 21", "Genève", "20.11.2026"],
    [4, 3, "Nova Sel", 4, "Théâtre du Quai", "Genève", "20.11.2026"], [5, 6, "Kairn", 2, "La Grange", "Nyon", "12.12.2026"], [6, 3, "Nova Sel", 5, "Le Ponton", "Morges", "16.01.2027"]];
  var AFF = [
    ["id_artiste", "nom_scene", "Chaque numéro mène toujours au même nom."], ["nom_scene", "id_artiste", "Deux artistes s'appellent Kairn : le nom ne désigne pas une seule personne."], ["id_salle", "ville", "Une salle ne change pas de ville : le numéro suffit."], ["ville", "id_salle", "Genève a plusieurs salles : la ville ne suffit pas."],
    ["nom_salle", "ville", "Il existe un Ponton à Vevey et un autre à Morges."], ["id_concert", "id_salle", "Un concert se joue dans une seule salle."], ["date", "id_concert", "Deux concerts ont lieu le 20.11.2026."], ["id_artiste", "id_salle", "Le même artiste joue dans plusieurs salles."]];
  function vraie(a, b) { var i = COL.indexOf(a), j = COL.indexOf(b); return !L.some(function (x) { return L.some(function (y) { return x[i] === y[i] && x[j] !== y[j]; }); }); }
  function alibi(k) {
    return function (z) {
      var a = AFF[k][0], b = AFF[k][1], i = COL.indexOf(a), j = COL.indexOf(b), ok = vraie(a, b), choisies = [], fini = false, faute = false;
      var t = Jeu.table(COL, L), tr = [].slice.call(t.querySelectorAll("tr")).slice(1);
      [].forEach.call(t.querySelectorAll("tr"), function (r) { r.children[i].classList.add("cle"); r.children[j].classList.add("but"); });
      tr.forEach(function (r, n) { r.tabIndex = 0; r.className = "preuve"; r.setAttribute("aria-label", "Ligne " + (n + 1)); r.addEventListener("click", function () { prend(n); }); r.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); prend(n); } }); });
      function gagne(m) { fini = true; if (!faute) Jeu.points(2); else Jeu.points(1); Jeu.dire(m + " " + AFF[k][2], "ok"); if (k + 1 < AFF.length) Jeu.suite("Affaire suivante", function () { Jeu.page(alibi(k + 1)); }); else Jeu.suite("Remplir la matrice"); }
      function rate(m) { faute = true; Jeu.points(-1); Jeu.dire(m, "ko"); }
      function prend(n) {
        if (fini) return; var p = choisies.indexOf(n); if (p >= 0) { choisies.splice(p, 1); tr[n].classList.remove("vu"); return; }
        choisies.push(n); tr[n].classList.add("vu"); if (choisies.length < 2) { Jeu.dire("Première ligne notée. Touche la deuxième."); return; }
        var x = L[choisies[0]], y = L[choisies[1]];
        if (x[i] === y[i] && x[j] !== y[j]) { gagne("Preuve acceptée : même " + a + ", mais deux " + b + " différents. La dépendance est fausse."); return; }
        rate(x[i] !== y[i] ? "Ces deux lignes n'ont pas le même " + a + " : elles ne prouvent rien." : "Ces deux lignes disent la même chose : pas de contradiction."); choisies.forEach(function (c) { tr[c].classList.remove("vu"); }); choisies = [];
      }
      z.append(h("h2", "Affaire " + (k + 1) + " sur " + AFF.length), h("p.rg", "Le suspect affirme : ", h("code", a + " → " + b), ". Si je connais " + a + ", je connais " + b + " à coup sûr."), t,
        h("div.actions", h("button", { type: "button", clic: function () { if (fini) return; if (ok) gagne("Aucune ligne ne le contredit."); else { Jeu.secoue(this); rate("Il y a pourtant une preuve. Cherche deux lignes avec le même " + a + "."); } } }, "Aucune ligne ne le contredit")));
      Jeu.dire("S'il ment, touche les deux lignes qui le prouvent.");
    };
  }
  /* ---------- la matrice, comme dans le cours : une colonne par source ---------- */
  var SRC = ["id_artiste", "id_album", "id_salle", "id_concert"], M = { nom_scene: 0, email: 0, titre: 1, prix: 1, capacite: 2, date_concert: 3, cachet: 3 }, FK = [["id_artiste", 1], ["id_artiste", 3], ["id_salle", 3]], LIG = ["nom_scene", "email", "titre", "prix", "capacite", "date_concert", "cachet", "id_artiste", "id_salle"];
  function attendu(d, s) { return M[d] === s || FK.some(function (f) { return f[0] === d && f[1] === s; }); }
  function matrice(z) {
    var essais = 0, cases = [], t = h("table.t.matrice", h("tr", h("th", "Donnée"), SRC.map(function (s) { return h("th", s); })), LIG.map(function (d) {
      return h("tr", h("th", d), SRC.map(function (s, i) { if (s === d) return h("td.nul", "—"); var b = h("button.cell", { type: "button", "aria-pressed": "false", "aria-label": s + " détermine " + d, clic: function () { var on = b.textContent !== "1"; b.textContent = on ? "1" : ""; b.setAttribute("aria-pressed", String(on)); b.classList.remove("mal"); } }); cases.push([d, i, b]); return h("td", b); }));
    }));
    var bt = h("button", { type: "button", clic: function () {
      var trop = 0, manque = 0, trans = false; cases.forEach(function (c) { var on = c[2].textContent === "1", v = attendu(c[0], c[1]); c[2].classList.toggle("mal", on && !v); if (on && !v) { trop++; if ((c[1] === 1 && M[c[0]] === 0) || (c[1] === 3 && (M[c[0]] === 0 || M[c[0]] === 2))) trans = true; } if (!on && v) manque++; });
      if (!trop && !manque) { Jeu.points(Math.max(4, 10 - 2 * essais)); bt.disabled = true; cases.forEach(function (c) { c[2].disabled = true; }); Jeu.dire("Matrice juste. Les quatre sources deviennent quatre entités. Les lignes id_artiste et id_salle relient deux sources : ce sont les futures associations.", "ok"); Jeu.suite("Nommer les dépendances"); return; }
      essais++; Jeu.secoue(t); Jeu.dire((trop ? trop + " case(s) en trop, en rouge. " : "") + (manque ? "Il manque " + manque + " case(s). " : "") + (trans ? "Une case rouge passe par une autre source : note seulement le lien direct." : ""), "ko");
    } }, "Vérifier la matrice");
    z.append(h("h2", "La matrice des dépendances"), h("p", "Mets 1 quand la source en haut détermine directement la donnée à gauche. Touche encore la case pour l'effacer."), h("ul.regles", h("li", "Un album est signé par un seul artiste."), h("li", "Un concert est joué par un seul artiste, dans une seule salle."), h("li", "Le cachet est négocié pour chaque concert.")), h("div.tw", t), h("div.actions", bt));
  }
  Jeu.init({ id: "detective", minutes: 15, max: 34, fin: "Affaire classée", manches: ["Les alibis", "La matrice", "Trois sortes de flèches"], jouer: [alibi(0), matrice,
    Manches.tapis({ titre: "Quelle sorte de dépendance ?", intro: "Seule la flèche directe, avec toute la source, est bonne à garder dans une table. Trie les flèches du label.", suite: "Voir mon score", mono: true, aide: "Regarde la source. Un seul morceau suffit-il ? Ou faut-il passer par un autre identifiant ?",
      bacs: [["d", "Directe et complète", "Toute la source, sans intermédiaire"], ["p", "Partielle", "Un morceau de la source suffit"], ["t", "Transitive", "On passe par une autre donnée"]],
      items: [["id_album → titre", "d", "Le numéro de l'album donne son titre, sans détour."], ["id_concert → cachet", "d", "Le cachet est négocié pour ce concert."], ["(id_album, id_boutique) → quantité en stock", "d", "Il faut l'album et la boutique : la source est complète."], ["(id_album, id_boutique) → titre de l'album", "p", "id_album suffit : la boutique ne sert à rien."], ["(id_album, id_boutique) → ville de la boutique", "p", "id_boutique suffit."], ["id_album → nom de scène", "t", "id_album → id_artiste → nom de scène."], ["id_concert → capacité de la salle", "t", "id_concert → id_salle → capacité."], ["id_artiste → nom du genre", "t", "id_artiste → id_genre → nom du genre."]] })] });
})();
