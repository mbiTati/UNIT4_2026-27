/* Jeu 1 : ranger le placard. Du tas de matériel à la base de données. */
(function () {
  var h = Jeu.h;
  var D = {
    clavier: '<rect x="4" y="18" width="56" height="26" rx="3" fill="#33496F"/><g fill="#C9D6E8"><path d="M9 23h6v5H9zM18 23h6v5h-6zM27 23h6v5h-6zM36 23h6v5h-6zM45 23h10v5H45zM9 31h8v4H9zM20 31h6v4h-6zM29 31h6v4h-6zM38 31h6v4h-6zM47 31h8v4h-8zM18 38h28v3H18z"/></g>',
    souris: '<path d="M32 20C32 10 44 12 44 4" fill="none" stroke="#566270" stroke-width="2.5"/><rect x="19" y="19" width="26" height="40" rx="13" fill="#33496F"/><path d="M19 34h26M32 19v15" stroke="#C9D6E8" stroke-width="2"/>',
    ecran: '<rect x="4" y="8" width="56" height="36" rx="3" fill="#33496F"/><rect x="8" y="12" width="48" height="28" fill="#A9D8E6"/><path d="M28 44h8v8h-8z" fill="#566270"/><path d="M18 52h28v5H18z" fill="#33496F"/>',
    uc: '<rect x="16" y="4" width="32" height="56" rx="3" fill="#33496F"/><path d="M21 10h22v5H21zM21 18h22v5H21z" fill="#C9D6E8"/><circle cx="32" cy="47" r="5" fill="#5EEAD4"/>',
    switch_: '<rect x="3" y="22" width="58" height="22" rx="3" fill="#0F766E"/><g fill="#0B2E2B"><path d="M8 30h7v8H8zM18 30h7v8h-7zM28 30h7v8h-7zM38 30h7v8h-7z"/></g><circle cx="51" cy="30" r="2" fill="#FCD38A"/><circle cx="56" cy="30" r="2" fill="#5EEAD4"/>',
    modem: '<path d="M14 30V8M50 30V8" stroke="#566270" stroke-width="3.5"/><rect x="6" y="30" width="52" height="20" rx="4" fill="#0F766E"/><circle cx="15" cy="40" r="2.5" fill="#5EEAD4"/><circle cx="24" cy="40" r="2.5" fill="#FCD38A"/><path d="M34 40h18" stroke="#0B2E2B" stroke-width="3"/>',
    cable: '<path d="M14 14c40-8 44 14 18 17S6 52 48 50" fill="none" stroke="#B26A00" stroke-width="5"/><rect x="4" y="8" width="13" height="12" rx="2" fill="#33496F"/><rect x="47" y="44" width="13" height="12" rx="2" fill="#33496F"/>'
  };
  function dessin(k, t) { return Jeu.svg('<svg viewBox="0 0 64 64" width="' + (t || 58) + '" height="' + (t || 58) + '" aria-hidden="true">' + D[k] + "</svg>"); }

  /* ---------- 1. Trier ---------- */
  var OBJ = [["clavier", "Clavier gris", "Claviers"], ["clavier", "Clavier noir", "Claviers"], ["souris", "Souris sans fil", "Souris"], ["souris", "Souris USB", "Souris"], ["souris", "Souris noire", "Souris"], ["ecran", "Écran 24 pouces", "Écrans"], ["ecran", "Écran 27 pouces", "Écrans"], ["uc", "Tour de bureau", "Unités centrales"], ["uc", "Mini-tour", "Unités centrales"], ["switch_", "Switch 8 ports", "Réseau"], ["modem", "Modem", "Réseau"], ["cable", "Câble HDMI", "Câbles"], ["cable", "Câble VGA", "Câbles"], ["cable", "Câble DisplayPort", "Câbles"]];
  function trier(z) {
    var cats = ["Claviers", "Souris", "Écrans", "Unités centrales", "Réseau", "Câbles"], reste = OBJ.length;
    var tas = h("div.tas", Jeu.melange(OBJ).map(function (o, i) { var b = h("button.objet", { type: "button", "data-piece": o[2], style: "--r:" + (Math.random() * 24 - 12).toFixed(0) + "deg" }, dessin(o[0]), h("span", o[1])); return b; }));
    var pl = h("div.placard", cats.map(function (c) { return h("div.etagere", { "data-cible": c, "aria-label": "Étagère " + c }, h("div.range"), h("div.etiq", c)); }));
    z.append(h("h2", "Quel chantier dans la salle d'équipement !"), h("p", "Range chaque objet sur la bonne étagère, pour que n'importe qui le retrouve."), h("div.duo", tas, pl));
    Jeu.glisser(z, function (p, c) {
      if (p.dataset.piece !== c.dataset.cible) { Jeu.points(-1); Jeu.secoue(c); Jeu.dire(p.textContent + " sur l'étagère « " + c.dataset.cible + " » ? Celui qui le cherche ne le trouvera pas.", "ko"); return; }
      p.disabled = true; p.removeAttribute("data-piece"); c.querySelector(".range").appendChild(p); Jeu.secoue(p, "oui"); Jeu.points(1); reste--;
      if (reste) Jeu.dire(p.textContent + " est rangé. Encore " + reste + ".", "ok");
      else { Jeu.dire("Tout est rangé par type. Une étagère ne contient qu'une sorte d'objet : dans une base de données, c'est une table.", "ok"); Jeu.suite("Coller les étiquettes"); }
    });
  }

  /* ---------- 2. Étiqueter ---------- */
  var SOU = [["Logi", "Noire", "2025", "3", "Salle 12"], ["Logi", "Noire", "2025", "5", "Salle 14"], ["Trust", "Grise", "2024", "1", "Salle 12"], ["Logi", "Noire", "2025", "2", "Salle 12"], ["Trust", "Noire", "2025", "4", "Salle 14"]];
  function etiqueter(z) {
    var cols = ["marque", "couleur", "annee_achat", "numero", "salle"], fait = false;
    var rang = h("div.rangee", SOU.map(function (s, i) { return h("div.sou", dessin("souris", 70), h("span.colle", "?")); }));
    var tr = h("tr", cols.map(function (c, i) { return h("th", h("button.col", { type: "button", clic: function () { choix(i, this); } }, c)); }));
    var t = h("table.t", tr, SOU.map(function (s) { return h("tr", s.map(function (v) { return h("td", v); })); }));
    z.append(h("h2", "« Rapporte-moi la souris de Lina ! »"), h("p", "Cinq souris sont sur l'étagère, et plusieurs sont pareilles. Clique sur la colonne qui permet de désigner une seule souris, sans jamais se tromper."), rang, h("div.tw", t));
    function choix(i, b) {
      if (fait) return;
      if (i !== 3) {
        var v = SOU.map(function (s) { return s[i]; }), d = v.filter(function (x, k) { return v.indexOf(x) !== k; })[0], n = v.filter(function (x) { return x === d; }).length;
        [].forEach.call(t.rows, function (r, k) { if (k) { r.cells[i].classList.toggle("double", v[k - 1] === d); Jeu.secoue(r.cells[i]); } });
        Jeu.points(-1); Jeu.dire(n + " souris ont la valeur « " + d + " ». Impossible de savoir laquelle prendre.", "ko"); return;
      }
      fait = true; [].forEach.call(t.rows, function (r) { [].forEach.call(r.cells, function (c) { c.classList.remove("double"); }); r.cells[3].classList.add("cle"); });
      [].forEach.call(rang.children, function (s, k) { var c = s.querySelector(".colle"); setTimeout(function () { c.textContent = "n° " + SOU[k][3]; c.classList.add("oui", "mis"); }, 150 * k); });
      Jeu.points(3); Jeu.dire("Chaque numéro est différent : c'est la clé primaire. Lina a la souris n° 5. Clique dessus.", "ok");
      setTimeout(function () { [].forEach.call(rang.children, function (s, k) { var b = h("button.sou", { type: "button", clic: function () { if (SOU[k][3] === "5") { Jeu.secoue(b, "oui"); Jeu.points(2); Jeu.dire("Trouvée du premier coup d'œil. Sans numéro, il aurait fallu essayer les trois souris noires Logi.", "ok"); [].forEach.call(rang.children, function (x) { x.disabled = true; }); Jeu.suite("Relier les câbles"); } else { Jeu.secoue(b); Jeu.points(-1); Jeu.dire("Celle-ci porte le n° " + SOU[k][3] + ". Lis bien l'étiquette.", "ko"); } } }); while (s.firstChild) b.appendChild(s.firstChild); s.replaceWith(b); }); }, 900);
    }
  }

  /* ---------- 3. Relier ---------- */
  var CAB = [[1, "HDMI", 2], [2, "VGA", 1], [3, "DisplayPort", 2], [4, "HDMI", 3], [5, "HDMI", null]];
  function relier(z) {
    var ind = ["Le câble 1 se branche sur l'écran 2.", "Le câble 2 se branche sur l'écran 1.", "L'écran 2 a aussi un deuxième câble : le numéro 3.", "Le câble 4 va avec le dernier écran.", "Le câble 5 est neuf : il n'appartient encore à aucun écran."];
    var reste = 5, NS = "http://www.w3.org/2000/svg", fils = document.createElementNS(NS, "svg"); fils.setAttribute("class", "fils"); fils.setAttribute("aria-hidden", "true");
    var gauche = h("div.pile", CAB.map(function (c) { return h("button.objet.large", { type: "button", "data-piece": String(c[2]), "data-n": c[0] }, dessin("cable", 40), h("span", "Câble " + c[0] + " · " + c[1])); }));
    var droite = h("div.pile", [1, 2, 3].map(function (n) { return h("div.poste", { "data-cible": String(n), "aria-label": "Écran " + n }, dessin("ecran", 62), h("span", "Écran " + n)); }), h("div.poste.vide", { "data-cible": "null", "aria-label": "Réserve, sans écran" }, h("span", "Réserve : aucun écran")));
    var cel = {}, t = h("table.t", h("tr", ["numero_cable", "type", "numero_ecran"].map(function (c) { return h("th", c); })), CAB.map(function (c) { cel[c[0]] = h("td", "…"); return h("tr", h("td", String(c[0])), h("td", c[1]), cel[c[0]]); }));
    var pont = h("div.pont", fils, gauche, droite);
    z.append(h("h2", "À quel écran appartient ce câble ?"), h("p", "Lis les indices, puis glisse chaque câble sur son écran."), h("div.duo.trois", h("ul.ind", ind.map(function (i) { return h("li", i); })), pont, h("div", h("h3", "La table CABLE se remplit"), h("div.tw", t))));
    var liens = [];
    function trace() { var r = pont.getBoundingClientRect(); fils.setAttribute("viewBox", "0 0 " + r.width + " " + r.height); fils.textContent = ""; liens.forEach(function (l) { var a = l[0].getBoundingClientRect(), b = l[1].getBoundingClientRect(), p = document.createElementNS(NS, "path"), x1 = a.right - r.left, y1 = a.top + a.height / 2 - r.top, x2 = b.left - r.left, y2 = b.top + b.height / 2 - r.top; p.setAttribute("d", "M" + x1 + " " + y1 + "C" + (x1 + 40) + " " + y1 + " " + (x2 - 40) + " " + y2 + " " + x2 + " " + y2); fils.appendChild(p); }); }
    addEventListener("resize", trace);
    Jeu.glisser(z, function (p, c) {
      if (p.dataset.piece !== c.dataset.cible) { Jeu.points(-1); Jeu.secoue(c); Jeu.dire("Relis l'indice du câble " + p.dataset.n + ".", "ko"); return; }
      p.disabled = true; p.classList.add("branche"); var td = cel[p.dataset.n], nul = c.dataset.cible === "null"; td.textContent = nul ? "NULL" : c.dataset.cible; td.className = nul ? "nul oui" : "etr oui"; if (!nul) liens.push([p, c]); trace(); Jeu.points(1); reste--;
      if (reste) Jeu.dire(nul ? "Pas d'écran : la case reste vide. En SQL, cela s'écrit NULL." : "Branché. Regarde la table : le câble garde le numéro de son écran.", "ok");
      else { Jeu.dire("Le numéro d'écran écrit dans la table CABLE est une clé étrangère. L'écran 2 a deux câbles, mais chaque câble n'a qu'un écran : c'est un lien « un vers plusieurs ».", "ok"); Jeu.suite("Passer au numérique"); }
    });
  }

  /* ---------- 4. Numérique ---------- */
  function numerique(z) {
    var mots = ["Base de données", "Table", "Ligne", "Colonne", "Clé primaire", "Clé étrangère"], reste = 6;
    var L = [["Base de données", "Tout le placard, avec ses étagères et ses étiquettes"], ["Table", "Une étagère : seulement des écrans"], ["Ligne", "Un seul objet : le câble 3"], ["Colonne", "Une même information notée pour tous les objets : le type"], ["Clé primaire", "Le numéro collé sur l'objet, jamais utilisé deux fois"], ["Clé étrangère", "Le numéro d'écran écrit sur le câble"]];
    z.append(h("h2", "Le placard devient numérique"), h("p", "Tu viens de créer une base de données, mais physique. Donne à chaque élément son nom en informatique."),
      h("div.mots", Jeu.melange(mots).map(function (m) { return h("button", { type: "button", "data-piece": m }, m); })),
      h("div.corresp", Jeu.melange(L).map(function (l) { return h("div.corr", { "data-cible": l[0], "aria-label": l[1] }, h("span", l[1]), h("span.trou", "?")); })));
    Jeu.glisser(z, function (p, c) {
      if (c.classList.contains("plein")) return;
      if (p.dataset.piece !== c.dataset.cible) { Jeu.points(-1); Jeu.secoue(c); Jeu.dire("« " + p.textContent + " » ne convient pas ici. Repense à ce que tu as fait dans le placard.", "ko"); return; }
      c.classList.add("plein"); c.querySelector(".trou").textContent = p.textContent; Jeu.secoue(c, "oui"); p.remove(); Jeu.points(2); reste--;
      if (reste) Jeu.dire("Exact.", "ok"); else { Jeu.dire("Tu as les six mots de base. Tout le cours s'appuie dessus.", "ok"); Jeu.suite("Choisir sa base"); }
    });
  }

  /* ---------- 5. Tables ou autre chose ? ---------- */
  var choisir = Manches.tapis({ titre: "Toutes les données aiment-elles les tables ?", intro: "Ton placard est relationnel : des tables reliées par des clés. D'autres bases rangent autrement. Trouve le meilleur rangement pour chaque client.", suite: "Voir mon score", aide: "Même forme et zéro erreur permise ? Fiches toutes différentes ? Une seule clé à retrouver très vite ? Ou surtout des liens ?",
    bacs: [["r", "Relationnelle", "Tables reliées, tout doit être exact"], ["d", "Document", "Des fiches de formes différentes"], ["k", "Clé/valeur", "Une clé, une réponse, très vite"], ["g", "Graphe", "Les liens comptent plus que les fiches"]],
    items: [["Les factures et les paiements d'un magasin", "r", "De l'argent : il faut des transactions et des données exactes."], ["Les inscriptions et les notes d'une école", "r", "Élèves, cours et notes ont une forme fixe et sont reliés."], ["Un catalogue où un livre, un vélo et un parfum ont des caractéristiques très différentes", "d", "Chaque fiche a ses propres champs : un document JSON convient bien."], ["Des articles de blog avec textes, images et vidéos dans n'importe quel ordre", "d", "La forme change d'un article à l'autre."], ["La session d'un visiteur, gardée 30 minutes", "k", "On demande une clé, on reçoit une valeur."], ["Un résultat calculé, gardé en mémoire pour ne pas le refaire", "k", "C'est un cache : rapide, et on peut le perdre sans drame."], ["Les amis des amis de tes amis", "g", "On suit des liens de proche en proche."], ["Des comptes bancaires qui se renvoient de l'argent en cercle", "g", "La fraude se voit dans la forme des liens."]] });
  Jeu.init({ id: "placard", manches: ["Trier", "Étiqueter", "Relier", "Nommer", "Choisir"], jouer: [trier, etiqueter, relier, numerique, choisir], max: 44, fin: "Le placard est rangé", debut: "Glisse un objet, ou touche-le puis touche l'endroit où le poser." });
})();
