/* Jeu 7 : le guide à l'aveugle. Un robot suit le guide mot à mot, puis un vrai binôme. */
(function () {
  var h = Jeu.h;
  /* ---------- la petite application ---------- */
  function neuf(ecran) { return { e: ecran, c: {}, pop: null, msg: "", mat: [["1", "Trépied", "Photo"], ["4", "Micro-cravate", "Audio"], ["7", "Projecteur", "Vidéo"], ["9", "Caméra", "Vidéo"]], pr: [["12", "4", "Nora", "16.04.2027", "En cours"], ["13", "9", "Théo", "19.04.2027", "En cours"]] }; }
  function vue(s) {
    if (s.pop) return { b: ["Confirmer", "Revenir"], c: [], m: [], t: s.pop };
    var m = ["Matériel", "Prêts"];
    return { connexion: { c: ["Identifiant", "Mot de passe"], b: ["Entrer"], m: [], t: "Connexion" }, accueil: { c: [], b: [], m: m, t: "Bienvenue" }, materiel: { c: [], b: ["Ajouter"], m: m, t: "Matériel" }, ajout: { c: ["Nom", "Catégorie"], b: ["Enregistrer", "Revenir"], m: m, t: "Nouveau matériel" }, prets: { c: ["N° du prêt"], b: ["Marquer rendu", "Nouveau prêt"], m: m, t: "Prêts" }, pret: { c: ["Emprunteur", "N° du matériel", "Date de retour"], b: ["Valider", "Revenir"], m: m, t: "Nouveau prêt" } }[s.e];
  }
  function clic(s, n) {
    s.msg = "";
    if (s.pop) { var a = s.act; s.pop = null; if (n === "Confirmer") a(); return; }
    function va(e) { s.e = e; s.c = {}; }
    if (n === "Matériel") return va("materiel"); if (n === "Prêts") return va("prets"); if (n === "Ajouter") return va("ajout"); if (n === "Nouveau prêt") return va("pret"); if (n === "Revenir") return va(s.e === "ajout" ? "materiel" : "prets");
    var v = function (k) { return (s.c[k] || "").trim(); };
    if (n === "Entrer") { if (v("Identifiant") === "lina" && v("Mot de passe") === "atelier") va("accueil"); else s.msg = "Identifiant ou mot de passe incorrect."; }
    if (n === "Enregistrer") { if (!v("Nom")) s.msg = "Le champ Nom est vide."; else if (!v("Catégorie")) s.msg = "Le champ Catégorie est vide."; else { s.mat.push(["10", v("Nom"), v("Catégorie")]); va("materiel"); s.msg = "Matériel 10 enregistré."; } }
    if (n === "Marquer rendu") { var p = s.pr.filter(function (x) { return x[0] === v("N° du prêt"); })[0]; if (!p) s.msg = "Prêt introuvable."; else if (p[4] === "Rendu") s.msg = "Ce prêt est déjà rendu."; else { s.pop = "Marquer le prêt " + p[0] + " comme rendu ?"; s.act = function () { p[4] = "Rendu"; s.c = {}; s.msg = "Prêt " + p[0] + " rendu."; }; } }
    if (n === "Valider") { var m = s.mat.filter(function (x) { return x[0] === v("N° du matériel"); })[0]; if (!v("Emprunteur")) s.msg = "Le champ Emprunteur est vide."; else if (!m) s.msg = "Numéro de matériel inconnu."; else if (!/^\d\d\.\d\d\.\d{4}$/.test(v("Date de retour"))) s.msg = "Écris la date ainsi : 23.04.2027."; else { var l = ["14", m[0], v("Emprunteur"), v("Date de retour"), "En cours"]; s.pop = "Prêter " + m[1] + " à " + v("Emprunteur") + " ?"; s.act = function () { l[0] = String(12 + s.pr.length); s.pr.push(l); va("prets"); s.msg = "Prêt " + l[0] + " enregistré."; }; } }
  }
  function appli(s, humain) {
    var d = h("div.appli"), o = { el: d, clics: 0 };
    o.dessine = function () {
      var v = vue(s), corps; d.textContent = "";
      d.appendChild(h("div.apptete", h("b", "Prêt-Matos"), v.m.map(function (m) { return bouton(m, "menu"); })));
      corps = h("div.appcorps" + (s.pop ? ".pop" : ""), h("h3", v.t), v.c.map(function (c, i) { var x = h("input", { type: "text", "data-nom": c, id: (humain ? "h" : "r") + i, autocomplete: "off", autocapitalize: "off", disabled: !humain }); x.value = s.c[c] || ""; x.addEventListener("input", function () { s.c[c] = x.value; }); return h("div", h("label", { for: (humain ? "h" : "r") + i }, c), x); }), v.b.length ? h("div.actions", v.b.map(function (b) { return bouton(b, ""); })) : null, s.msg ? h("p.msgapp", { role: "status" }, s.msg) : null);
      if (!s.pop && s.e === "materiel") corps.appendChild(Jeu.table(["N°", "Nom", "Catégorie"], s.mat)); if (!s.pop && s.e === "prets") corps.appendChild(Jeu.table(["Prêt", "Matériel", "Emprunteur", "Retour", "État"], s.pr));
      d.appendChild(corps);
    };
    function bouton(n, k) { return h("button.ab" + (k ? "." + k : ""), { type: "button", "data-nom": n, disabled: !humain, clic: function () { o.clics++; clic(s, n); o.dessine(); } }, n); }
    o.trouve = function (n) { return [].filter.call(d.querySelectorAll("[data-nom]"), function (x) { return x.dataset.nom === n; })[0]; };
    o.dessine(); return o;
  }
  /* ---------- 1. le robot ---------- */
  function C(n) { return { t: "Clique sur « " + n + " ».", c: n }; }
  function S(v, n) { return { t: "Écris « " + v + " » dans le champ « " + n + " ».", s: n, v: v }; }
  function V(m) { return { t: "Vérifie que le message « " + m + " » s'affiche.", m: m }; }
  function F(t, r) { return { t: t, f: r }; }
  var MI = [
    { t: "Se connecter et ouvrir la liste des prêts", d: "connexion", ok: function (s) { return s.e === "prets"; }, b: [S("lina", "Identifiant"), S("atelier", "Mot de passe"), C("Entrer"), C("Prêts"), F("Connecte-toi comme d'habitude.", "« Comme d'habitude » ? C'est ma première fois."), C("Matériel")] },
    { t: "Marquer le prêt 12 comme rendu", d: "accueil", verif: 1, ok: function (s) { return s.pr[0][4] === "Rendu" && s.pr[1][4] !== "Rendu"; }, b: [C("Prêts"), S("12", "N° du prêt"), C("Marquer rendu"), C("Confirmer"), V("Prêt 12 rendu."), C("Revenir"), F("Clique sur le bouton du bas.", "Le bouton du bas ? Je ne sais pas lequel.")] },
    { t: "Ajouter un casque audio au matériel", d: "accueil", verif: 1, ok: function (s) { var l = s.mat[4]; return !!l && l[1] === "Casque audio" && l[2] === "Audio"; }, b: [C("Matériel"), C("Ajouter"), S("Casque audio", "Nom"), S("Audio", "Catégorie"), C("Enregistrer"), V("Matériel 10 enregistré."), F("Remplis le formulaire.", "Avec quoi ? Personne ne me dit quoi écrire."), C("Nouveau prêt")] }
  ];
  var ROBOT = '<svg viewBox="0 0 90 100" width="90" height="100" aria-hidden="true"><path d="M45 6v12" stroke="#566270" stroke-width="4"/><circle cx="45" cy="6" r="5" fill="#B26A00"/><rect x="14" y="18" width="62" height="44" rx="10" fill="#16294D"/><circle class="oeil" cx="33" cy="38" r="7" fill="#5EEAD4"/><circle class="oeil" cx="57" cy="38" r="7" fill="#5EEAD4"/><path d="M34 52h22" stroke="#C9D6E8" stroke-width="3"/><rect x="24" y="66" width="42" height="30" rx="6" fill="#0F766E"/></svg>';
  function robot(k) {
    return function (z) {
      var m = MI[k], rates = 0, marche = false, tas = h("div.mots.pilee", { "data-cible": "tas", "aria-label": "Phrases disponibles" }), guide = h("ol.guide", { "data-cible": "guide", "aria-label": "Ton guide" }), bulle = h("p.bulle", { role: "status" }, "Je fais exactement ce qui est écrit. Rien de plus."), boite = h("div"), ap = appli(neuf(m.d)); boite.appendChild(ap.el);
      Jeu.melange(m.b).forEach(function (b) { tas.appendChild(h("button", { type: "button", "data-piece": m.b.indexOf(b) }, b.t)); });
      var go = h("button", { type: "button", clic: function () {
        if (marche) return; var li = [].slice.call(guide.children); if (!li.length) { bulle.textContent = "Le guide est vide. J'attends."; return; }
        marche = true; go.disabled = true; var s = neuf(m.d), a = appli(s), i = 0, verifie = false; boite.textContent = ""; boite.appendChild(a.el); li.forEach(function (x) { x.className = ""; });
        function stop(t) { li[Math.min(i, li.length - 1)].classList.add("bug"); fin(t); }
        function fin(t) { rates++; marche = false; go.disabled = false; bulle.textContent = t; Jeu.points(-1); Jeu.dire("Le robot s'arrête. Corrige ton guide, puis relance-le.", "ko"); }
        (function pas() {
          if (!z.isConnected) return;
          if (i >= li.length) {
            if (!m.ok(s)) { i--; stop(s.pop ? "Une fenêtre me pose une question. Ton guide s'arrête là, alors j'attends." : s.msg ? "L'écran dit : « " + s.msg + " » Que dois-je faire ?" : "J'ai fini le guide, mais la mission n'est pas faite."); return; }
            if (m.verif && !verifie) { i--; stop("J'ai fini, je crois. Comment savoir si cela a marché ?"); return; }
            bulle.textContent = "Mission accomplie, sans une seule question."; Jeu.points(5); Jeu.dire("Ton guide suffit à lui tout seul.", "ok"); [].forEach.call(z.querySelectorAll("[data-piece]"), function (p) { p.disabled = true; });
            if (k + 1 < MI.length) Jeu.suite("Mission suivante", function () { Jeu.page(robot(k + 1)); }); else Jeu.suite("Corriger des phrases floues"); return;
          }
          var p = m.b[li[i].querySelector("[data-piece]").dataset.piece], n = p.c || p.s, x = n && a.trouve(n); li[i].className = "actif"; bulle.textContent = p.t;
          if (x) x.classList.add("vise");
          setTimeout(function () {
            if (p.f) { stop(p.f); return; }
            if (n && !x) { stop("Je cherche « " + n + " », mais je ne le vois pas sur cet écran."); return; }
            if (p.m) { if (s.msg !== p.m) { stop("Je ne vois pas ce message."); return; } verifie = m.ok(s); }
            if (p.s) { s.c[p.s] = p.v; } if (p.c) clic(s, p.c);
            a.dessine(); li[i].className = "fait"; i++; setTimeout(pas, 350);
          }, 750);
        })();
      } }, "Donner le guide au robot");
      z.append(h("h2", "Mission : " + m.t), h("p", "Construis le guide avec les phrases utiles, dans l'ordre. Toutes ne servent pas."), h("div.duo", h("div", h("h3", "Ton guide"), guide, h("h3", "Phrases"), tas, h("div.actions", go)), h("div", h("div.robot", Jeu.svg(ROBOT), bulle), boite)));
      Jeu.glisser(z, function (p, c, pt) {
        if (marche) return; var vieux = p.closest("li"), av = null;
        if (c === tas) { tas.appendChild(p); if (vieux) vieux.remove(); return; }
        if (pt) [].some.call(guide.children, function (l) { var r = l.getBoundingClientRect(); if (l !== vieux && pt.y < r.top + r.height / 2) { av = l; return true; } });
        guide.insertBefore(h("li", p), av); if (vieux) vieux.remove(); [].forEach.call(guide.children, function (l) { l.className = ""; });
      });
    };
  }

  /* ---------- 2. phrases floues ---------- */
  var FL = [
    ["Allez dans le truc en haut à gauche.", ["Clique sur le menu « Matériel », en haut de l'écran.", "Allez en haut, puis cherchez bien.", "Utilisez la barre de navigation principale de l'IHM."], 0, "Le nom exact du menu, et où il se trouve."],
    ["Mettez la date.", ["Entrez une valeur DATE valide.", "Écris la date de retour ainsi : 23.04.2027.", "Mettez la date correctement."], 1, "Quel champ, et sous quelle forme : l'exemple évite l'erreur."],
    ["Si ça ne marche pas, recommencez.", ["En cas d'exception, relancez la transaction.", "Appelez quelqu'un.", "Si « Prêt introuvable » s'affiche, vérifie le numéro dans la colonne « Prêt » de la liste."], 2, "Le message que l'on voit, puis l'action qui le corrige."],
    ["Validez et c'est bon.", ["Validez deux fois pour être sûr.", "Clique sur « Valider », puis sur « Confirmer ». Le message « Prêt enregistré » s'affiche.", "Validez, le système fait un INSERT."], 1, "Le lecteur sait à quoi ressemble la réussite."],
    ["Il faut avoir les droits, sinon cherchez l'admin.", ["Avant de commencer : demande ton identifiant à l'accueil, bureau 3.", "Les droits sont gérés par GRANT.", "Vous devez normalement avoir accès."], 0, "Ce qu'il faut avoir avant de commencer, et où l'obtenir."]
  ];
  function floues(k) {
    return function (z) {
      var f = FL[k], ok = false; z.append(h("h2", "Phrase floue " + (k + 1) + " sur " + FL.length), h("p.rg", "« " + f[0] + " »"), h("p", "Quelle version un débutant pourrait-il suivre sans poser de question ?"), h("div.choix", f[1].map(function (t, i) { return h("button.ghost", { type: "button", clic: function () { if (ok) return; if (i !== f[2]) { Jeu.points(-1); this.disabled = true; Jeu.secoue(this); Jeu.dire("Imagine quelqu'un qui n'a jamais vu l'écran et qui ne connaît pas l'informatique.", "ko"); return; } ok = true; this.classList.remove("ghost"); Jeu.points(2); Jeu.dire(f[3], "ok"); if (k + 1 < FL.length) Jeu.suite("Phrase suivante", function () { Jeu.page(floues(k + 1)); }); else Jeu.suite("Écrire pour un vrai binôme"); } }, t); })));
    };
  }
  /* ---------- 3. binôme ---------- */
  var texte = "", tours = 0;
  function ecrire(z) {
    var ta = h("textarea", { id: "guideTxt", rows: "11", placeholder: "1. …\n2. …" }); ta.value = texte;
    z.append(h("h2", "L'auteur écrit, seul devant l'écran"), h("p", "Mission secrète, ne la dis pas à ton binôme : prêter le projecteur à Hugo jusqu'au 23.04.2027. Essaie dans l'application, puis écris les étapes, sans donner le but."), h("div.duo", h("div", h("label", { for: "guideTxt" }, "Ton guide"), ta, h("div.actions", h("button", { type: "button", clic: function () { if (ta.value.trim().length < 40) { Jeu.dire("Ton guide est trop court pour quelqu'un qui ne connaît pas l'application.", "ko"); return; } texte = ta.value.trim(); Jeu.page(passer); } }, "Le guide est prêt"))), h("div", h("h3", "L'application, pour essayer"), appli(neuf("accueil"), true).el))); Jeu.dire("Tu peux tout essayer ici : l'application repartira de zéro pour ton binôme.");
  }
  function passer(z) { z.append(h("h2", "Change de place"), h("p", "Appelle ton binôme. À partir de maintenant, l'auteur regarde sans parler et sans montrer du doigt. Il note chaque hésitation."), h("div.actions", h("button", { type: "button", clic: function () { Jeu.page(suivre); } }, "Je suis le binôme, je commence"))); Jeu.dire("Le temps et les clics seront comptés."); }
  function suivre(z) {
    var s = neuf("accueil"), a = appli(s, true), t0 = Date.now(), fini = false;
    z.append(h("h2", "Le binôme suit le guide, mot à mot"), h("div.duo", h("div", h("h3", "Le guide"), h("div.papier", texte)), h("div", h("h3", "L'application"), a.el)), h("div.actions", h("button", { type: "button", clic: function () {
      if (fini) return; fini = true; this.disabled = true; tours++; var p = s.pr[2], d = Math.round((Date.now() - t0) / 1000), stats = " Temps : " + d + " s, clics : " + a.clics + ".", bon = s.pr.length === 3 && p[1] === "7" && p[2].toLowerCase() === "hugo" && p[3] === "23.04.2027" && s.mat.length === 4 && s.pr[0][4] === "En cours" && s.pr[1][4] === "En cours";
      if (bon) { Jeu.points(Math.max(4, 8 - 2 * (tours - 1))); Jeu.fete(); Jeu.dire("Le projecteur est prêté à Hugo jusqu'au 23.04.2027. Le guide fonctionne." + stats, "ok"); Jeu.suite("Voir notre score"); return; }
      var pb = !p ? "aucun prêt n'a été enregistré" : p[1] !== "7" ? "le matériel prêté n'est pas le bon" : p[2].toLowerCase() !== "hugo" ? "l'emprunteur n'est pas le bon" : p[3] !== "23.04.2027" ? "la date de retour n'est pas la bonne" : "d'autres données ont été modifiées";
      Jeu.dire("Résultat différent de celui attendu : " + pb + "." + stats + " Quelle phrase du guide manque, ou trompe le lecteur ?", "ko"); Jeu.suite("Corriger le guide", function () { Jeu.page(ecrire); }); document.getElementById("suite").appendChild(h("button.ghost", { type: "button", clic: function () { Jeu.aller(3); } }, "Terminer ici"));
    } }, "J'ai suivi tout le guide"))); Jeu.dire("Fais seulement ce qui est écrit. Si une étape manque, ne devine pas.");
  }
  Jeu.init({ id: "guide", minutes: 25, manches: ["Le robot", "Les phrases floues", "Le binôme"], jouer: [robot(0), floues(0), ecrire], max: 33, fin: "Un guide qui se suffit", debut: "Glisse les phrases dans le guide, puis donne-le au robot." });
})();
