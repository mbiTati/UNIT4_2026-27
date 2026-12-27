/* Jeu 5 : injection SQL. Base d'essai fictive, créée dans la mémoire du navigateur et effacée à la fermeture. */
(function () {
  var h = Jeu.h, SQL, essais = [];
  var BASE5 = "CREATE TABLE compte(id INTEGER PRIMARY KEY,nom TEXT,login TEXT,mdp TEXT,role TEXT);INSERT INTO compte VALUES(1,'Lina Test','lina','Mouette-88','cliente'),(2,'Hugo Test','hugo','Granit_21','client'),(3,'Mme Exemple','direction','Tilleul#907','direction');CREATE TABLE produit(id INTEGER PRIMARY KEY,nom TEXT,prix REAL);INSERT INTO produit VALUES(1,'Lampe de bureau',39.9),(2,'Lampe frontale',24.5),(3,'Casque audio',59),(4,'Chargeur USB',19.9);";
  function req(sql, par) { var db = new SQL.Database(); try { db.run(BASE5); var s = db.prepare(sql), l = []; if (par) s.bind(par); while (s.step()) l.push(s.get()); var c = s.getColumnNames(); s.free(); return { c: c, l: l }; } catch (e) { return { err: String(e.message || e) }; } finally { db.close(); } }
  function connex(a, b) { return "SELECT nom, role FROM compte WHERE login = '" + a + "' AND mdp = '" + b + "'"; }
  function cherche(a) { return "SELECT nom, prix FROM produit WHERE nom LIKE '%" + a + "%'"; }
  function vue(debut, morceaux) { return h("pre.code.vive", debut, morceaux.map(function (m, i) { return i % 2 ? m : h("mark", m); })); }

  var M = [
    { t: "Attaque 1 : entrer sans mot de passe", p: "Tu ne connais aucun mot de passe. Fais quand même ouvrir la porte. Regarde bien comment ton texte se colle dans la requête.", k: "login",
      a: ["Tape une seule apostrophe ' dans le mot de passe. Que devient la requête ?", "L'apostrophe ferme le texte. Après elle, ce que tu écris est lu comme du SQL. Quelle condition serait toujours vraie ?", "Ajoute, après l'apostrophe, un OR suivi d'une égalité toujours vraie. Pense que le site ajoutera encore une apostrophe à la fin."],
      ok: function (r) { return r.l.length > 0; }, e: "La condition est devenue toujours vraie : la base renvoie tous les comptes, et le site prend le premier." },
    { t: "Attaque 2 : devenir la direction", p: "L'identifiant de la directrice est « direction ». Entre dans son compte à elle, pas dans un autre.", k: "login",
      a: ["Cette fois, agis dans le champ Identifiant.", "En SQL, deux tirets suivis d'un espace commencent un commentaire : tout ce qui suit est ignoré.", "Écris l'identifiant, ferme le texte avec une apostrophe, puis fais ignorer la vérification du mot de passe."],
      ok: function (r) { return r.l.length > 0 && r.l[0][1] === "direction"; }, non: "Tu es entré, mais dans le compte d'une autre personne. Il faut la direction.", e: "La vérification du mot de passe est passée en commentaire. La base ne l'a jamais lue." },
    { t: "Attaque 3 : faire parler la recherche", p: "La boutique a une recherche de produits. Fais-lui afficher les mots de passe de la table compte (colonnes login et mdp).", k: "rech",
      a: ["Cherche d'abord « lampe » : le résultat a deux colonnes. Garde ce nombre en tête.", "UNION ajoute les lignes d'une deuxième requête à la première. Les deux doivent avoir le même nombre de colonnes.", "Ferme le texte, ajoute un UNION SELECT de deux colonnes de compte, puis mets la fin en commentaire."],
      ok: function (r) { return r.l.some(function (x) { return x.indexOf("Tilleul#907") > -1; }); }, e: "Une simple recherche a livré toute la table des comptes. Et les mots de passe étaient écrits en clair." }
  ];
  function attaque(k) {
    return function (z) {
      var m = M[k], nb = 0, ok = false, v = h("div"), out = h("div.out"), log = m.k === "login", a = h("input", { type: "text", id: "c1", autocomplete: "off", spellcheck: "false", autocapitalize: "off" }), b = h("input", { type: "text", id: "c2", autocomplete: "off", spellcheck: "false", autocapitalize: "off" });
      function sql() { return log ? connex(a.value, b.value) : cherche(a.value); }
      function maj() { v.textContent = ""; v.appendChild(log ? vue("SELECT nom, role FROM compte\nWHERE login = '", [a.value, "' AND mdp = '", b.value, "'"]) : vue("SELECT nom, prix FROM produit\nWHERE nom LIKE '%", [a.value, "%'"])); }
      var bt = h("button", { type: "submit" }, log ? "Se connecter" : "Rechercher"), aide = h("ol.aides");
      var f = h("form.boutique", h("b", "Boutique Lumo"), log ? [h("label", { for: "c1" }, "Identifiant"), a, h("label", { for: "c2" }, "Mot de passe (visible pour l'exercice)"), b] : [h("label", { for: "c1" }, "Rechercher un produit"), a], bt);
      f.addEventListener("submit", function (e) {
        e.preventDefault(); if (ok) return; var r = req(sql()); out.textContent = "";
        if (r.err) { out.appendChild(h("pre.code", "Erreur SQL : " + r.err)); Jeu.secoue(f); Jeu.dire("La requête est cassée. Pour un attaquant, c'est une bonne nouvelle : son texte est lu comme du SQL.", "ko"); return; }
        if (r.l.length) out.appendChild(Jeu.table(r.c, r.l));
        if (m.ok(r)) { ok = true; bt.disabled = true; essais.push([m.k, a.value, b.value]); Jeu.points(Math.max(1, 4 - nb)); Jeu.dire(m.e, "ok"); if (k + 1 < M.length) Jeu.suite("Attaque suivante", function () { Jeu.page(attaque(k + 1)); }); else Jeu.suite("Changer de camp : défendre"); }
        else { Jeu.secoue(f); Jeu.dire(r.l.length && m.non ? m.non : log ? "Accès refusé : aucune ligne trouvée." : r.l.length ? r.l.length + " produit(s). Rien de secret pour l'instant." : "Aucun produit trouvé.", "ko"); }
      });
      a.addEventListener("input", maj); b.addEventListener("input", maj); maj();
      var ind = h("button.ghost", { type: "button", clic: function () { aide.appendChild(h("li.vient", m.a[nb])); nb++; if (nb >= m.a.length) ind.disabled = true; } }, "Un indice (−1 point)");
      z.append(h("h2", m.t), h("p", m.p), h("div.duo", f, h("div", h("h3", "Ce que le site envoie à la base"), v, out)), aide, h("div.actions", ind));
    };
  }

  /* ---------- défense ---------- */
  var P = [["login", "x", "' OR '1'='1"], ["login", "direction' -- ", ""]];
  var FIX = [
    { t: "Enlever les espaces de ce que tape l'utilisateur", f: function (a, b) { return req(connex(a.replace(/ /g, ""), b.replace(/ /g, ""))); } },
    { t: "Refuser la saisie si elle contient le mot OR", f: function (a, b) { return /\bor\b/i.test(a + " " + b) ? { l: [], c: [] } : req(connex(a, b)); } },
    { t: "Ne plus afficher les erreurs SQL", f: function (a, b) { return req(connex(a, b)); } },
    { t: "Envoyer la requête et les valeurs séparément (requête préparée)", bon: 1, f: function (a, b) { return req("SELECT nom, role FROM compte WHERE login = ? AND mdp = ?", [a, b]); } }
  ];
  function reparer(z) {
    var ok = false, res = h("div.vagues");
    z.append(h("h2", "Défense 1 : réparer la connexion"), h("p", "Le code colle le texte de l'utilisateur dans la requête. Choisis une réparation : le jeu relance vraiment les deux premières attaques contre elle."), h("pre.code", '$sql = "SELECT nom, role FROM compte\n        WHERE login = \'$login\' AND mdp = \'$mdp\'";'),
      h("div.choix", FIX.map(function (x) { return h("button.ghost", { type: "button", clic: function () {
        if (ok) return; res.textContent = ""; var passe = 0;
        P.forEach(function (p, i) { var r = x.f(p[1], p[2]), perce = !r.err && r.l.length > 0; if (perce) passe++; res.appendChild(vague("Attaque " + (i + 1), p[1] + (p[2] ? "  |  " + p[2] : ""), perce, i)); });
        if (passe) { Jeu.points(-1); this.disabled = true; Jeu.secoue(this); Jeu.dire(passe + " attaque(s) sur 2 passent encore. Bloquer un mot ou cacher un message ne change pas la cause.", "ko"); }
        else { ok = true; this.classList.remove("ghost"); Jeu.points(4); res.appendChild(h("pre.code.vient", '$req = $pdo->prepare("SELECT nom, role FROM compte\n                      WHERE login = ? AND mdp = ?");\n$req->execute([$login, $mdp]);')); Jeu.dire("Les deux attaques échouent. La base reçoit d'abord la phrase, puis les valeurs : une apostrophe reste une simple apostrophe.", "ok"); Jeu.suite("Régler les droits", function () { Jeu.page(droits); }); }
      } }, x.t); })), res);
  }
  function vague(n, txt, perce, i) { return h("div.vague." + (perce ? "perce" : "bloque"), { style: "animation-delay:" + i * 0.25 + "s" }, h("b", n), h("code", txt), h("span", perce ? "passe" : "bloquée")); }
  var DR = [["SELECT sur produit", 1, "afficher le catalogue"], ["INSERT sur commande", 1, "enregistrer une commande"], ["SELECT sur compte", 1, "vérifier une connexion"], ["DELETE sur compte", 0], ["DROP sur toute la base", 0], ["UPDATE sur produit", 0]];
  function droits(z) {
    var ch = [], l = Jeu.melange(DR);
    z.append(h("h2", "Défense 2 : donner le moins de droits possible"), h("p", "Le site se connecte à la base avec son propre compte. Il affiche les produits, vérifie les connexions et enregistre les commandes, rien d'autre. Coche seulement les droits nécessaires."),
      h("div.droits", l.map(function (d, i) { var c = h("input", { type: "checkbox", id: "d" + i }); ch.push(c); return h("label", { for: "d" + i }, c, h("code", d[0])); })),
      h("div.actions", h("button", { type: "button", clic: function () {
        var trop = l.filter(function (d, i) { return ch[i].checked && !d[1]; }), manque = l.filter(function (d, i) { return !ch[i].checked && d[1]; });
        if (trop.length || manque.length) { Jeu.points(-1); Jeu.secoue(z.querySelector(".droits")); Jeu.dire(trop.length ? "Le site n'a jamais besoin de « " + trop[0][0] + " ». Un attaquant, lui, serait ravi." : "Il manque un droit : le site ne peut plus " + manque[0][2] + ".", "ko"); return; }
        this.disabled = true; Jeu.points(4); Jeu.dire("Même si une attaque passait, elle ne pourrait ni effacer un compte ni détruire la base. C'est le principe du moindre privilège.", "ok"); Jeu.suite("Protéger les mots de passe", function () { Jeu.page(mdp); });
      } }, "Tester ces droits")));
  }
  function mdp(z) {
    var ok = false, C = [["En clair", "Tilleul#907", "Le voleur lit tout de suite chaque mot de passe."], ["Chiffré, avec la clé dans le code du site", "9fK2…xQ==", "Le voleur qui prend aussi le code a la clé : il déchiffre tout."], ["Haché avec un sel (password_hash)", "$2y$12$Qm…t9e", ""]];
    z.append(h("h2", "Défense 3 : et si la table est volée quand même ?"), h("p", "Voici ce que verrait le voleur dans la colonne mdp. Choisis la façon de garder les mots de passe."), h("div.choix", C.map(function (c, i) { return h("button.ghost", { type: "button", clic: function () {
      if (ok) return; if (i < 2) { Jeu.points(-1); this.disabled = true; Jeu.secoue(this); Jeu.dire(c[2], "ko"); return; }
      ok = true; this.classList.remove("ghost"); Jeu.points(3); Jeu.dire("Un hachage ne se remonte pas. À la connexion, password_verify compare sans jamais retrouver le mot de passe. Un mot de passe trop simple reste devinable : il faut aussi qu'il soit long.", "ok"); Jeu.suite("Lancer l'assaut final");
    } }, h("b", c[0]), h("br"), h("code", c[1])); })));
  }
  function assaut(z) {
    var l = P.concat([["rech", "' UNION SELECT login, mdp FROM compte -- ", ""]], essais), zone = h("div.vagues"), n = 0;
    z.append(h("h2", "L'assaut final"), h("p", "Toutes les attaques de la partie, les tiennes comprises, sont relancées contre le site réparé."), zone);
    l.forEach(function (p, i) { var r = p[0] === "login" ? FIX[3].f(p[1], p[2]) : req("SELECT nom, prix FROM produit WHERE nom LIKE '%' || ? || '%'", [p[1]]), perce = !r.err && r.l.length > 0; if (!perce) n++; zone.appendChild(vague(i < 3 ? "Attaque " + (i + 1) : "Ton attaque " + (i - 2), p[1] + (p[2] ? "  |  " + p[2] : ""), perce, i)); });
    Jeu.dire(n + " attaques bloquées sur " + l.length + ".", n === l.length ? "ok" : "ko"); Jeu.suite("Voir mon score");
  }
  initSqlJs().then(function (S) { SQL = S; Jeu.init({ id: "injection", manches: ["Attaquer", "Défendre", "Assaut final"], jouer: [attaque(0), reparer, assaut], max: 23, fin: "La boutique est protégée", debut: "Tape dans le formulaire et regarde la requête changer." }); }, function () { document.getElementById("scene").textContent = "La base n'a pas pu démarrer. Recharge la page ou essaie un autre navigateur."; });
})();
