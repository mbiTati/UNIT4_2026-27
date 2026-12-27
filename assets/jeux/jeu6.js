/* Jeu 6 : la chasse aux bugs. Un signalement compte seulement si le dernier essai le prouve. */
(function () {
  var h = Jeu.h, AUJ = "2027-04-12";
  var EX = [
    ["E1", "Le nom est obligatoire.", 2], ["E2", "L'adresse e-mail contient un @ suivi d'un domaine, comme @example.ch.", 2], ["E3", "On loue de 1 à 5 vélos, 1 et 5 compris.", 3],
    ["E4", "La date de début ne peut pas être passée.", 0], ["E5", "La date de fin est le même jour que le début, ou après.", 3], ["E6", "Le prix est de 20 CHF par vélo et par jour. Le premier et le dernier jour comptent.", 0],
    ["E7", "Dès 7 jours de location, le prix baisse de 10 %.", 3], ["E8", "Une même adresse e-mail ne réserve pas deux fois pour la même date de début, même écrite en majuscules.", 2], ["E9", "« Annuler » supprime la réservation choisie, et seulement elle.", 3],
    ["E10", "Le compteur affiche le nombre de réservations de la liste.", 1], ["E11", "Un message d'erreur dit quel champ corriger, et comment.", 1], ["E12", "Le nom est enregistré exactement comme il est tapé.", 2]
  ];
  var liste, compteur, preuve = {}, trouves = {}, faux = 0;
  function j(d) { return Date.parse(d + "T00:00:00Z") / 864e5; }
  function jour(d) { return d.split("-").reverse().join("."); }
  /* Le programme testé, avec ses défauts. Renvoie {msg, resa} */
  function programme(s) {
    if (s.nom === "") return { msg: "Champ Nom : écris le nom du client." };
    if (s.mail.indexOf("@") < 1) return { msg: "Champ E-mail : il manque le @." };
    if (!s.deb || !s.fin) return { msg: "Champs Début et Fin : choisis les deux dates." };
    if (s.deb < AUJ) return { msg: "Champ Début : choisis une date à partir du 12.04.2027." };
    if (+s.deb.slice(8) > +s.fin.slice(8)) return { msg: "Erreur 1292" };
    if (s.nb === "" || !/^-?\d+$/.test(s.nb)) return { msg: "Champ Vélos : écris un nombre entier." };
    if (+s.nb < 1 || +s.nb >= 5) return { msg: "Champ Vélos : choisis de 1 à 5 vélos." };
    if (liste.some(function (r) { return r.mail === s.mail && r.deb === s.deb; })) return { msg: "Champ E-mail : cette adresse a déjà une réservation pour ce jour." };
    var n = j(s.fin) - j(s.deb) + 1, p = 20 * s.nb * n; if (n > 7) p *= 0.9;
    return { msg: "Réservation enregistrée.", resa: { nom: s.nom.split("'")[0], mail: s.mail, nb: +s.nb, deb: s.deb, fin: s.fin, prix: p } };
  }
  /* Quelles exigences cet essai contredit-il ? */
  function juge(s, r, avant) {
    var v = {}, ok = !!r.resa, n = j(s.fin) - j(s.deb) + 1, mailBon = /^[^@\s]+@[^@\s]+\.[^@\s.]+$/.test(s.mail.trim());
    if (ok && !s.nom.trim()) v.E1 = 1;
    if (ok && !mailBon) v.E2 = 1;
    if (!ok && s.nb === "5" && /V\u00e9los/.test(r.msg)) v.E3 = 1;
    if (ok && n < 1) v.E5 = 1;
    if (r.msg === "Erreur 1292") { v.E11 = 1; if (n >= 1) v.E5 = 1; }
    if (ok && n >= 1) { var att = 20 * s.nb * n * (n >= 7 ? 0.9 : 1); if (Math.abs(att - r.resa.prix) > 0.001 && n >= 7) v.E7 = 1; }
    if (ok && avant.some(function (x) { return x.mail !== s.mail && x.mail.toLowerCase() === s.mail.toLowerCase() && x.deb === s.deb; })) v.E8 = 1;
    if (ok && r.resa.nom !== s.nom) v.E12 = 1;
    if (compteur !== liste.length) v.E10 = 1;
    return v;
  }
  function chasse(z) {
    liste = [{ nom: "Lina Rochat", mail: "lina@example.ch", nb: 2, deb: "2027-04-15", fin: "2027-04-16", prix: 80 }, { nom: "Jonas Meier", mail: "jonas@example.ch", nb: 1, deb: "2027-04-20", fin: "2027-04-22", prix: 60 }, { nom: "Amina Favre", mail: "amina@example.ch", nb: 3, deb: "2027-05-03", fin: "2027-05-03", prix: 60 }]; compteur = 3;
    var f = {}, total = EX.filter(function (e) { return e[2]; }).length;
    function champ(id, l, type) { f[id] = h("input", { type: type || "text", id: "v" + id, autocomplete: "off" }); return h("div", h("label", { for: "v" + id }, l), f[id]); }
    var msg = h("p.msgapp", { role: "status" }), cor = h("div"), cpt = h("b"), carnet = h("ol.carnet"), prog = h("b", "0"), der = h("p.dernier", "Aucun essai pour le moment.");
    var app = h("form.app", { novalidate: true }, h("div.apptete", h("b", "Vélos du Lac"), h("span", "Aujourd'hui : 12.04.2027")), h("div.champs", champ("nom", "Nom"), champ("mail", "E-mail"), champ("deb", "Début", "date"), champ("fin", "Fin", "date"), champ("nb", "Vélos")), h("button", { type: "submit" }, "Réserver"), msg, h("p.cpt", "Réservations : ", cpt), cor);
    f.nb.inputMode = "numeric";
    function dessine() { cpt.textContent = compteur; cor.textContent = ""; var t = Jeu.table(["", "Nom", "CHF", "Vélos", "Début", "Fin", "E-mail"], liste.map(function (r) { return ["", r.nom, r.prix.toFixed(2), r.nb, jour(r.deb), jour(r.fin), r.mail]; })); [].forEach.call(t.querySelectorAll("tr"), function (tr, i) { if (i) { var c = tr.firstChild; c.textContent = ""; c.appendChild(h("button.ghost.mini", { type: "button", clic: function () { annule(i - 1); }, "aria-label": "Annuler la réservation " + i }, "Annuler")); } }); cor.appendChild(t); }
    function note(t) { der.textContent = "Dernier essai : " + t; }
    app.addEventListener("submit", function (e) {
      e.preventDefault(); var s = {}; for (var k in f) s[k] = k === "nom" ? f[k].value : f[k].value.trim(); var avant = liste.slice(), r = programme(s); if (r.resa) { liste.push(r.resa); compteur++; }
      msg.textContent = r.msg; msg.className = "msgapp " + (r.resa ? "ok" : "ko"); dessine(); preuve = juge(s, r, avant);
      note("« " + s.nom + " », " + (s.mail || "sans e-mail") + ", " + (s.deb ? jour(s.deb) : "?") + " au " + (s.fin ? jour(s.fin) : "?") + ", " + (s.nb || "?") + " vélo(s). Réponse : " + r.msg + (r.resa ? " Prix : " + r.resa.prix.toFixed(2) + " CHF." : ""));
    });
    function annule(i) { var n = liste[i].nom; preuve = {}; if (i !== 0) preuve.E9 = 1; preuve.E10 = 1; var parti = liste.shift(); msg.textContent = "Réservation annulée."; msg.className = "msgapp ok"; dessine(); note("clic sur Annuler pour " + n + ". Réservation disparue : " + parti.nom + "."); }
    var ex = h("div.exig", EX.map(function (e) { var b = h("button.ghost.mini", { type: "button", clic: function () { signale(e, b, li); }, "aria-label": "Signaler un défaut sur " + e[0] }, "Signaler"), li = h("div.ex", h("code", e[0]), h("span", e[1]), b); return li; }));
    function signale(e, b, li) {
      if (trouves[e[0]]) return;
      if (!preuve[e[0]]) { faux++; Jeu.points(-1); Jeu.secoue(li); Jeu.dire("Fausse alerte : ton dernier essai ne contredit pas " + e[0] + ". Un testeur prouve ce qu'il signale. Refais l'essai juste avant de signaler.", "ko"); return; }
      trouves[e[0]] = 1; var g = ["", "mineur", "majeur", "bloquant"][e[2]]; b.disabled = true; b.textContent = "Trouvé"; li.classList.add("vu"); Jeu.secoue(li, "oui"); Jeu.points(e[2]); carnet.appendChild(h("li.vient", h("b", e[0] + ", " + g + " : "), der.textContent.replace("Dernier essai : ", ""))); var n = Object.keys(trouves).length; prog.textContent = n; Jeu.dire("Défaut " + g + " confirmé : +" + e[2] + ". Ta preuve est dans le carnet.", "ok");
      if (n === total) { Jeu.fete(); Jeu.dire("Tous les défauts sont trouvés. L'appli peut repartir chez les développeurs.", "ok"); Jeu.suite("Faire le tri"); }
    }
    z.append(h("h2", "Vélos du Lac : l'appli arrive demain chez le client"), h("p", "Elle contient " + total + " défauts. Fais un essai, observe, puis clique sur « Signaler » à côté de l'exigence contredite. Attention : certaines exigences sont bien respectées."), h("div.duo.chasse", app, h("div", h("h3", "Ce que le client a demandé"), ex)), der, h("h3", "Ton carnet : ", prog, " défaut(s) sur " + total), carnet, h("div.actions", h("button.ghost", { type: "button", clic: function () { Jeu.aller(1); } }, "Arrêter la chasse et passer au tri")));
    dessine();
  }
  var TRI = [["Le prix du devis est faux d'un franc sur dix", 1, "Le client perd de l'argent à chaque location : à corriger tout de suite."], ["Un mot est mal orthographié dans l'aide", 3, "Cela ne gêne pas l'utilisation."], ["Le bouton Annuler efface la mauvaise réservation", 1, "Des données sont perdues : on ne livre pas."], ["La liste met 6 secondes à s'afficher au lieu de 2", 2, "L'appli marche, mais une exigence n'est pas tenue."], ["Le message d'erreur affiche un code incompréhensible", 2, "L'utilisateur reste bloqué sans aide, mais rien n'est perdu."], ["Le logo est un peu trop à gauche", 3, "Un détail visuel, à garder pour plus tard."]];
  function tri(z) {
    var n = TRI.length, b = [null, h("ul"), h("ul"), h("ul")];
    z.append(h("h2", "Quel bug corrige-t-on en premier ?"), h("p", "Il reste une heure avant la livraison. Classe ces défauts selon leurs conséquences pour l'utilisateur."), h("div.mots.pilee", Jeu.melange(TRI).map(function (t) { return h("button", { type: "button", "data-piece": TRI.indexOf(t) }, t[0]); })), h("div.tiroirs", [[1, "Bloquant : on ne livre pas"], [2, "Majeur : à corriger vite"], [3, "Mineur : plus tard"]].map(function (g) { return h("div.tiroir", { "data-cible": g[0], "aria-label": g[1] }, h("b", g[1]), b[g[0]]); })));
    Jeu.glisser(z, function (p, c) { var t = TRI[p.dataset.piece]; if (String(t[1]) !== c.dataset.cible) { Jeu.points(-1); Jeu.secoue(c); Jeu.dire("Que se passe-t-il pour l'utilisateur ? Perd-il des données ou de l'argent, est-il gêné, ou ne remarque-t-il presque rien ?", "ko"); return; } b[t[1]].appendChild(h("li.oui", t[0])); p.remove(); Jeu.points(1); n--; Jeu.dire(t[2], "ok"); if (!n) Jeu.suite("Voir mon score"); });
  }
  Jeu.init({ id: "bugs", manches: ["Chasser", "Trier"], jouer: [chasse, tri], max: EX.reduce(function (a, e) { return a + e[2]; }, 0) + TRI.length, fin: "Rapport de test rendu", debut: "Commence par les bords : le plus petit nombre permis, le plus grand, une case vide." });
})();
