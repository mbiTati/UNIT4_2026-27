/* Jeu 17 : le memory des schémas. La même règle, dessinée en Merise, en pattes de corbeau et en UML. */
(function () {
  var h = Jeu.h;
  var R = [["Un livre a un seul genre. Un genre a zéro ou plusieurs livres.", "LIVRE", "GENRE", "1,1", "0,n"], ["Une commande contient un ou plusieurs produits. Un produit est dans zéro ou plusieurs commandes.", "COMMANDE", "PRODUIT", "1,n", "0,n"], ["Un employé a un seul badge. Un badge sert à zéro ou un employé.", "EMPLOYE", "BADGE", "1,1", "0,1"], ["Un joueur est dans zéro ou une équipe. Une équipe a un ou plusieurs joueurs.", "JOUEUR", "EQUIPE", "0,1", "1,n"]];
  function boite(x, n) { return '<rect x="' + x + '" y="28" width="92" height="44" fill="#fff" stroke="#16294D" stroke-width="2"/><text x="' + (x + 46) + '" y="55" text-anchor="middle">' + n + "</text>"; }
  /* symbole en patte de corbeau pour une cardinalité, contre une boîte ; s = sens (+1 : boîte à gauche) */
  function patte(x, s, c) { var m = c[0], M = c[2], t = ""; t += M === "n" ? '<path d="M' + (x + 16 * s) + " 50L" + x + " 38M" + (x + 16 * s) + " 50L" + x + ' 62"/>' : '<path d="M' + (x + 9 * s) + ' 40v20"/>'; t += m === "0" ? '<circle cx="' + (x + 24 * s) + '" cy="50" r="6" fill="#fff"/>' : '<path d="M' + (x + 21 * s) + ' 40v20"/>'; return t; }
  function uml(c) { return { "0,1": "0..1", "1,1": "1", "0,n": "0..*", "1,n": "1..*" }[c]; }
  function schema(r, k) {
    var s = '<path d="M98 50H262" stroke="#566270" stroke-width="2"/>';
    /* Merise écrit la cardinalité à côté de l'entité qu'elle concerne ; les deux autres l'écrivent en face */
    if (k === "m") s += '<ellipse cx="180" cy="50" rx="30" ry="16" fill="#FDF1DD" stroke="#B26A00" stroke-width="2"/><text x="123" y="42" text-anchor="middle">' + r[3] + '</text><text x="237" y="42" text-anchor="middle">' + r[4] + "</text>";
    if (k === "p") s += '<g fill="none" stroke="#0F766E" stroke-width="2.5">' + patte(98, 1, r[4]) + patte(262, -1, r[3]) + "</g>";
    if (k === "u") s += '<text x="104" y="42">' + uml(r[4]) + '</text><text x="256" y="42" text-anchor="end">' + uml(r[3]) + "</text>";
    return Jeu.svg('<svg viewBox="0 0 360 100" role="img" aria-label="' + { m: "Merise", p: "Pattes de corbeau", u: "UML" }[k] + " : " + r[1] + " et " + r[2] + '">' + s + boite(6, r[1]) + boite(262, r[2]) + "</svg>");
  }
  /* ---------- 1. apprendre à lire ---------- */
  function L(i) { return function () { return h("div.demo.trio", ["m", "p", "u"].map(function (k) { return h("figure", h("figcaption", { m: "Merise", p: "Pattes de corbeau (ERD)", u: "UML" }[k]), schema(R[i], k)); })); }; }
  var LIRE = [
    { v: L(0), t: "Ces trois dessins racontent la même règle : " + R[0][0] + " Où Merise écrit-elle « un seul genre » ?", c: ["À côté de LIVRE", "À côté de GENRE"], b: 0, x: "Merise écrit la cardinalité du côté de l'entité concernée : LIVRE 1,1." },
    { v: L(0), t: "Et UML, où écrit-il ce même « 1 » ?", c: ["À côté de LIVRE", "À côté de GENRE"], b: 1, x: "UML et les pattes de corbeau l'écrivent en face. C'est le piège numéro un quand on passe d'une notation à l'autre." },
    { v: L(1), t: "Dans une patte de corbeau, que veut dire le petit rond ?", c: ["Zéro est permis", "Exactement un", "Plusieurs"], b: 0, x: "Le rond ressemble au chiffre 0. Le trait veut dire un, et la patte à trois doigts veut dire plusieurs." }];
  /* ---------- 2. memory : phrase + dessin ---------- */
  function memory(z) {
    var C = [], vu = [], trouve = 0, coups = 0, bloque = false, g = h("div.memory");
    R.forEach(function (r, i) { C.push([i, h("span", r[0])], [i, schema(r, i % 2 ? "u" : "p")]); });
    C = Jeu.melange(C); z.append(h("h2", "Retrouve les paires"), h("p", "Chaque phrase a son dessin, en pattes de corbeau ou en UML. Retourne deux cartes."), g);
    C.forEach(function (c, n) {
      var b = h("button.mem", { type: "button", "aria-label": "Carte " + (n + 1), "data-p": c[0], clic: function () {
        if (bloque || b.classList.contains("vue")) return; b.classList.add("vue"); b.removeAttribute("aria-label"); vu.push([c[0], b]); if (vu.length < 2) return; coups++;
        var a = vu; vu = [];
        if (a[0][0] === a[1][0]) { trouve++; a.forEach(function (x) { x[1].classList.add("gagne"); }); Jeu.points(2); Jeu.dire("Paire trouvée.", "ok"); if (trouve === R.length) { Jeu.dire("Toutes les paires sont trouvées en " + coups + " coups.", "ok"); if (coups <= 9) Jeu.points(2); Jeu.suite("Choisir les outils"); } return; }
        bloque = true; Jeu.dire("Ces deux cartes ne vont pas ensemble. Retiens leur place."); setTimeout(function () { a.forEach(function (x) { x[1].classList.remove("vue"); x[1].setAttribute("aria-label", "Carte"); }); bloque = false; }, 2200);
      } }, h("span.dos", "?"), h("span.face", c[1])); g.appendChild(b);
    });
    Jeu.dire("Moins de dix coups ? 2 points de plus.");
  }
  Jeu.init({ id: "memory", minutes: 15, max: 24, fin: "Tu parles trois langues", manches: ["Lire trois notations", "Le memory", "Quel outil ?"], jouer: [Manches.questions("Trois dessins, une règle", LIRE, "Jouer au memory"), memory,
    Manches.placer({ titre: "Le bon outil au bon moment", intro: "Une seule carte par ligne, et chaque carte sert une fois.", unique: true, suite: "Voir mon score", cartes: ["Tableur", "Looping", "draw.io", "Concepteur de phpMyAdmin", "HeidiSQL", "Diagramme de classes UML", "Maquette", "MLD"], erreur: function (k, i) { return ["Il faut une simple liste avec des colonnes.", "Il faut un logiciel qui connaît les règles de Merise.", "Il faut un outil de dessin libre, sans règle imposée.", "Il faut un outil qui lit une base et dessine ses tables avec leurs liens.", "La base existe déjà : on ne conçoit plus, on l'administre.", "Il faut un schéma avec des méthodes.", "Il faut montrer un écran sans le programmer.", "Il faut écrire des tables et des clés, sans types ni SGBD."][i]; }, lignes: [["Lister toutes les données avec leur type et leur règle", "Tableur", "Le dictionnaire des données est un simple tableau."], ["Dessiner un MCD Merise et le faire vérifier", "Looping", "Looping connaît les cardinalités et peut produire le MLD."], ["Dessiner librement un flowchart, un DFD ou un MCD", "draw.io", "Il est gratuit et marche dans le navigateur."], ["Voir le schéma d'une base MySQL qui existe déjà", "Concepteur de phpMyAdmin", "Il lit les clés étrangères et dessine les liens entre les tables."], ["Ouvrir une base qui existe et corriger une ligne", "HeidiSQL", "C'est un outil d'administration, pas de conception."], ["Montrer les objets d'un programme et leurs méthodes", "Diagramme de classes UML", "Merise décrit les données, UML décrit aussi les actions."], ["Montrer un futur écran au client", "Maquette", "On corrige un dessin bien plus vite qu'un programme."], ["Écrire les tables et les clés avant de choisir le SGBD", "MLD", "Le MLD ne dépend pas encore de MySQL."]] })] });
})();
