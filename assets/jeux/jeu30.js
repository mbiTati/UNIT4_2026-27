/* Jeu 30 : le chasseur de limites. Faire apparaître un bug avec un petit nombre d'essais bien choisis. */
(function () {
  var h = Jeu.h;
  /* r : ce que dit la règle, p : ce que fait le programme (avec un bug) */
  function n(v) { return v === "" ? null : +v; }
  function oui(b) { return b ? "accepté" : "refusé"; }
  var P = [
    { t: "Une salle a entre 50 et 900 places, bornes comprises.", r: function (v) { return oui(v !== null && v >= 50 && v <= 900); }, p: function (v) { return oui(v !== null && v > 50 && v <= 900); }, x: "50 est permis, mais le programme le refuse. Il contient > au lieu de >=." },
    { t: "Une commande contient de 1 à 8 billets.", r: function (v) { return oui(v !== null && v >= 1 && v <= 8 && v % 1 === 0); }, p: function (v) { return oui(v !== null && v >= 0 && v <= 8 && v % 1 === 0); }, x: "Zéro billet est accepté ! Quelqu'un va recevoir une facture vide." },
    { t: "Le tarif de groupe s'applique dès 15 billets.", r: function (v) { return v === null || v < 1 ? "refusé" : v >= 15 ? "tarif de groupe" : "tarif normal"; }, p: function (v) { return v === null || v < 1 ? "refusé" : v > 15 ? "tarif de groupe" : "tarif normal"; }, x: "« Dès 15 » comprend 15. Avec 14 et 30, on n'aurait rien vu." },
    { t: "La note d'un concert est obligatoire. Elle va de 1 à 10.", r: function (v) { return oui(v !== null && v >= 1 && v <= 10); }, p: function (v) { return oui(v === null || (v >= 1 && v <= 10)); }, x: "Le champ vide passe. L'absence de valeur est un cas de test à part entière." }];
  function chasse(k) {
    return function (z) {
      var d = P[k], essais = 0, fini = false, vus = {}, inp = h("input", { type: "number", id: "valT", step: "any" }), l = h("tbody"), jauge = h("p.balles", "🎯🎯🎯🎯");
      var bt = h("button", { type: "button", clic: function () {
        if (fini) return; if (inp.validity && inp.validity.badInput) return; var v = n(inp.value), c = String(v); if (vus[c]) { Jeu.dire("Tu as déjà essayé cette valeur.", "ko"); return; } vus[c] = 1; essais++; jauge.textContent = "🎯".repeat(Math.max(0, 4 - essais)) || "Plus de cible : continue, mais les points baissent.";
        var a = d.r(v), b = d.p(v), bug = a !== b; l.appendChild(h("tr.vient" + (bug ? ".double" : ""), h("td", v === null ? "(vide)" : String(v)), h("td", a), h("td", b))); inp.value = ""; inp.focus();
        if (!bug) { Jeu.dire(essais === 3 ? "Toujours rien. Piste : les bugs aiment les bords, juste avant, pile dessus, juste après. Et le vide ?" : "Le programme a raison sur cette valeur. Elle ne t'apprend pas grand-chose. Où le programmeur a-t-il pu hésiter ?", ""); return; }
        fini = true; bt.disabled = true; Jeu.points(Math.max(1, essais < 4 ? 3 : 6 - essais)); Jeu.dire("Bug trouvé en " + essais + " essai(s). " + d.x, "ok"); if (k + 1 < P.length) Jeu.suite("Programme suivant", function () { Jeu.page(chasse(k + 1)); }); else Jeu.suite("Trier les valeurs");
      } }, "Tester cette valeur");
      z.append(h("h2", "Programme " + (k + 1) + " sur " + P.length), h("p.rg", "La règle : " + d.t), h("p", "Le programme contient un seul bug. Trouve une valeur qui le montre, en trois essais si possible. Tu peux aussi tester le champ vide."), jauge, h("div.actions", h("label", { for: "valT" }, "Valeur"), inp, bt), h("div.tw", h("table.t", h("tr", h("th", "Valeur"), h("th", "La règle dit"), h("th", "Le programme répond")), l)));
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") bt.click(); });
    };
  }
  Jeu.init({ id: "limites", minutes: 15, max: 26, fin: "Bugs au tableau de chasse", manches: ["La chasse", "Quatre sortes de valeurs", "Bien choisir"], jouer: [chasse(0),
    Manches.tapis({ titre: "Quelle sorte de valeur ?", intro: "La règle : un cachet va de 100 à 5000 francs, bornes comprises, et il est obligatoire.", mono: true, suite: "Choisir ses tests", aide: "Sur un bord ou juste à côté : limite. Au milieu : normale. Impossible à lire comme un montant : erronée. Rien du tout : absente.", bacs: [["n", "Normale", "Un cas courant"], ["l", "Limite", "Au bord, ou juste à côté"], ["e", "Erronée", "Mauvais type"], ["a", "Absente", "Rien n'est donné"]], items: [["1200", "n", "Elle représente toutes les valeurs du milieu."], ["2500", "n", "Même groupe que 1200 : une seule des deux suffit."], ["100", "l", "Elle doit être acceptée."], ["99.99", "l", "La plus proche valeur interdite."], ["5000", "l", "Elle doit être acceptée."], ["5000.01", "l", "Elle doit être refusée."], ["« mille deux cents »", "e", "Du texte à la place d'un nombre."], ["(champ vide)", "a", "Elle doit être refusée, avec un message."]] }),
    Manches.questions("Bien choisir", [
      { t: "La règle : un pseudo contient de 3 à 12 caractères. Quel lot de longueurs est le meilleur ?", c: ["5, 6, 7 et 8", "2, 3, 12 et 13", "1, 50, 100 et 1000"], b: 1, x: "Quatre tests, et les deux bords sont entourés.", i: "Où un programmeur peut-il se tromper d'un cran ?" },
      { t: "Le test avec 500 places réussit. Que t'apprend un deuxième test avec 510 ?", c: ["Beaucoup de choses", "Presque rien"], b: 1, x: "500 et 510 sont dans la même classe d'équivalence : le programme les traite pareil." },
      { t: "Pour tester la billetterie, quelles personnes mets-tu dans la base ?", c: ["Les vrais clients de l'an passé", "Des personnes inventées, avec des adresses en @example.ch"], b: 1, x: "Jamais de vraies données personnelles dans un test. example.ch n'écrit à personne." }], "Voir mon score")] });
})();
