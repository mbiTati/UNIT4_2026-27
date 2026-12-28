/* Jeu 16 : dans les coulisses. Une commande en ligne, une fouille de données, une chaîne de blocs. */
(function () {
  var h = Jeu.h;
  /* ---------- 1. la commande : que demande le site à la base ? ---------- */
  var CLICS = [
    ["Sofia ouvre la page « Vinyles ».", "Vinyles à la une", "Lire la liste des produits en stock", ["Lire la liste des produits en stock", "Ajouter une commande", "Rien, l'image suffit"], "La page est vide sans la base : noms, prix et stock viennent de la table des produits."],
    ["Elle tape son e-mail et son mot de passe.", "Connexion", "Comparer avec le compte enregistré", ["Créer un nouveau produit", "Comparer avec le compte enregistré", "Baisser le stock"], "La base retrouve le compte. Elle garde seulement une empreinte du mot de passe."],
    ["Elle met « Rive gauche » dans son panier.", "Panier : 1 article", "Garder le panier lié à son compte", ["Garder le panier lié à son compte", "Enregistrer le paiement", "Effacer le produit du catalogue"], "Le panier est retrouvé demain, même sur son téléphone : il est donc enregistré côté serveur."],
    ["Elle clique sur « Payer 24.00 CHF ».", "Merci pour ta commande", "Écrire la commande et baisser le stock, ensemble ou pas du tout", ["Lire la liste des vinyles", "Écrire la commande et baisser le stock, ensemble ou pas du tout", "Écrire la commande, et le stock plus tard"], "Les deux écritures forment une transaction. Sinon, on vendrait un disque qui n'existe plus."],
    ["Le lendemain, elle suit son colis.", "Colis en route", "Relier la commande, la cliente et la livraison", ["Relier la commande, la cliente et la livraison", "Demander son nom au facteur", "Ajouter une deuxième commande"], "Trois tables reliées par des clés donnent une seule phrase à l'écran."]];
  function coulisses(k) {
    return function (z) {
      var c = CLICS[k], fini = false, faux = 0, fil = h("div.fildonnee", h("i"));
      z.append(h("h2", "Clic " + (k + 1) + " sur " + CLICS.length), h("div.scenes", h("div.appli", h("div.apptete", h("b", "Boutique Onde Bleue")), h("div.appcorps", h("h3", c[1]), h("p", c[0]))), fil, h("div.basecyl", h("b", "Base de données"), h("p", "?"))),
        h("p.rg", "Que se passe-t-il derrière l'écran ?"), h("div.choix", c[3].map(function (t) { return h("button.ghost", { type: "button", clic: function () {
          if (fini) return; if (t !== c[2]) { faux++; this.disabled = true; Jeu.points(-1); Jeu.dire("Pas ici. Pense à ce que Sofia doit voir juste après son clic.", "ko"); return; }
          fini = true; this.classList.remove("ghost"); fil.classList.add("va"); z.querySelector(".basecyl p").textContent = t; Jeu.points(faux ? 1 : 2); Jeu.dire(c[4], "ok");
          if (k + 1 < CLICS.length) Jeu.suite("Clic suivant", function () { Jeu.page(coulisses(k + 1)); }); else Jeu.suite("Fouiller les ventes");
        } }, t); })));
    };
  }
  /* ---------- 2. data mining : trouver l'habitude cachée ---------- */
  var T = [["Vinyle", "Pochette de protection", "Affiche"], ["Vinyle", "Pochette de protection"], ["T-shirt", "Affiche"], ["Vinyle", "Pochette de protection", "T-shirt"], ["CD", "T-shirt"], ["Vinyle", "Pochette de protection", "CD"], ["CD", "Affiche"], ["Vinyle", "Affiche"]];
  function fouille(z) {
    var pris = [], fini = false, art = ["Vinyle", "Pochette de protection", "Affiche", "T-shirt", "CD"], res = h("p.rg"), tickets = h("div.tickets", T.map(function (t, i) { return h("div.ticket", h("b", "Ticket " + (i + 1)), t.map(function (a) { return h("span", a); })); }));
    z.append(h("h2", "Quelle habitude se cache dans les tickets ?"), h("p", "Le data mining cherche des habitudes dans beaucoup de données. Choisis deux articles : on compte combien de tickets ont les deux."), tickets, h("div.choix.ligne", art.map(function (a) { return h("button.ghost", { type: "button", "aria-pressed": "false", clic: function () { choisit(a, this); } }, a); })), res);
    function choisit(a, b) {
      if (fini) return; if (pris.length === 2) { pris = []; [].forEach.call(z.querySelectorAll(".choix button"), function (x) { x.classList.add("ghost"); x.setAttribute("aria-pressed", "false"); }); }
      if (pris.indexOf(a) >= 0) return; pris.push(a); b.classList.remove("ghost"); b.setAttribute("aria-pressed", "true");
      var n = 0; T.forEach(function (t, i) { var ok = pris.every(function (p) { return t.indexOf(p) >= 0; }); tickets.children[i].classList.toggle("trouve", ok); if (ok) n++; });
      res.textContent = pris.length === 1 ? n + " tickets avec « " + a + " ». Ajoute un deuxième article." : n + " tickets avec « " + pris.join(" » et « ") + " ».";
      if (pris.length < 2) return;
      if (pris.indexOf("Vinyle") >= 0 && pris.indexOf("Pochette de protection") >= 0) { fini = true; Jeu.points(3); Jeu.dire("Trouvé : 4 acheteurs de vinyle sur 5 prennent aussi une pochette. Le site peut la proposer au bon moment.", "ok"); Jeu.suite("Attaquer la chaîne"); }
      else { Jeu.points(-1); Jeu.dire("Ce duo est rare. Cherche celui qui revient le plus souvent.", "ko"); }
    }
  }
  /* ---------- 3. chaîne de blocs : tricher se voit ---------- */
  function sceau(t) { return Jeu.empreinte(t).slice(0, 6); }
  function chaine(z) {
    var V = ["Lina paie 20 à Hugo", "Hugo paie 5 à Sofia", "Sofia paie 12 à Lina", "Lina paie 3 à Hugo"], O = [], L = V.slice(), touche = false, repare = 1, zone = h("div.blocs"), q = h("div");
    (function () { var p = "000000"; V.forEach(function (t) { var s = sceau(p + t); O.push([p, s]); p = s; }); })();
    z.append(h("h2", "Peux-tu tricher dans la chaîne ?"), h("p", "Une blockchain est un registre partagé. Chaque bloc porte un sceau calculé avec son texte et avec le sceau du bloc précédent. Change un montant dans un bloc du milieu, et regarde."), zone, q);
    function dessine(garde) {
      if (!garde) { zone.textContent = ""; L.forEach(function (t, i) { var x = h("input", { type: "text", value: t, id: "bl" + i, autocomplete: "off" }); x.addEventListener("input", function () { L[i] = x.value; dessine(true); }); zone.appendChild(h("div.bloc", h("label", { for: "bl" + i }, "Bloc " + (i + 1)), x, h("small", "Sceau précédent : ", h("code", O[i][0])), h("small", "Sceau écrit : ", h("code", O[i][1])), h("small", "Sceau recalculé : ", h("code.rec")))); }); }
      var casse = false, p = "000000"; L.forEach(function (t, i) { var s = sceau(p + t), b = zone.children[i]; b.querySelector(".rec").textContent = s; var ko = s !== O[i][1]; b.classList.toggle("casse", ko); if (ko) casse = true; p = s; });
      if (casse && !touche) { touche = true; Jeu.points(2); Jeu.dire("Le bloc modifié et tous les suivants sont cassés. La triche se voit tout de suite.", "ok"); question(); }
    }
    function question() {
      var ok = false; q.append(h("h3", { style: "margin-top:18px" }, "Quand une blockchain est-elle plus utile qu'une base classique ?"), h("div.choix", ["Quand une seule école gère ses propres notes", "Quand plusieurs organisations partagent un registre sans se faire confiance", "Quand on veut corriger souvent les données"].map(function (t, i) { return h("button.ghost", { type: "button", clic: function () { if (ok) return; if (i !== 1) { this.disabled = true; Jeu.points(-1); Jeu.dire(i ? "Au contraire : dans une chaîne de blocs, on ne corrige pas, on ajoute." : "Un seul responsable suffit : une base relationnelle est plus simple et plus rapide.", "ko"); return; } ok = true; this.classList.remove("ghost"); Jeu.points(2); Jeu.dire("Personne ne peut réécrire l'histoire en cachette, car chacun garde une copie. Pour le reste, MySQL fait mieux.", "ok"); Jeu.suite("Trier les rôles"); } }, t); })));
    }
    dessine(); Jeu.dire("Change par exemple 5 en 50 dans le bloc 2.");
  }
  Jeu.init({ id: "coulisses", minutes: 15, max: 25, fin: "Les coulisses n'ont plus de secret", manches: ["Derrière chaque clic", "La fouille", "La chaîne", "Quel rôle ?"], jouer: [coulisses(0), fouille, chaine,
    Manches.tapis({ titre: "Quel rôle joue la base ?", intro: "Une même base peut servir de plusieurs façons. Envoie chaque situation dans le bon bac.", suite: "Voir mon score", aide: "Demande-toi : la base fait-elle tourner une application, vend-elle, cherche-t-elle des habitudes, ou partage-t-elle un registre ?", bacs: [["b", "Back-end", "Elle fait tourner une application"], ["e", "E-commerce", "Elle gère produits, paniers et commandes"], ["d", "Data mining", "On y cherche des habitudes"], ["c", "Blockchain", "Un registre partagé, impossible à réécrire en cachette"]], items: [
      ["L'application de l'école affiche ton horaire.", "b", "L'écran est devant, la base est derrière."], ["Une application de messagerie retrouve tes anciens messages.", "b", "La base garde les messages, l'application les montre."], ["Le stock baisse quand un client paie ses baskets.", "e", "Produits, commandes et stock sont reliés."], ["Un panier abandonné est encore là le lendemain.", "e", "Le panier est enregistré avec le compte."], ["Une banque repère un achat qui ne ressemble pas aux habitudes du client.", "d", "On compare un achat à des milliers d'autres."], ["Un magasin découvre que les couches et les bières se vendent ensemble.", "d", "C'est l'exemple célèbre du data mining, souvent raconté comme une légende."], ["Dix entreprises suivent un lot de café sans qu'aucune ne puisse réécrire son trajet.", "c", "Le registre est partagé entre des acteurs qui ne se font pas confiance."], ["Des bitcoins passent d'une personne à une autre sans banque.", "c", "Chaque participant garde une copie du registre."]] })] });
})();
