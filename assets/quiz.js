/* Quiz de révision de l'Unité 4. Les questions sont dans quiz-questions.js.
   Dans chaque question, la première réponse de « r » est la bonne : elles sont mélangées à l'affichage. */
(function () {
  function el(id) { return document.getElementById(id); }
  function melanger(t) {
    for (var i = t.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), x = t[i];
      t[i] = t[j]; t[j] = x;
    }
    return t;
  }
  function lire() { try { return JSON.parse(localStorage.getItem("u4:quiz")) || {}; } catch (e) { return {}; } }
  function garder() { try { localStorage.setItem("u4:quiz", JSON.stringify(acquis)); } catch (e) {} }

  var toutes = window.QUIZ_QUESTIONS, noms = window.QUIZ_POINTS;
  var acquis = lire();          // numéro de question : 1 (juste) ou 0 (à revoir)
  var serie = [], rang = 0, justes = 0;

  function choisir(mode) {
    var ids = toutes.map(function (q, i) { return i; });
    if (mode === "revoir") ids = ids.filter(function (i) { return acquis[i] === 0; });
    else if (mode !== "tout") ids = ids.filter(function (i) { return toutes[i].e.charAt(0) === mode; });
    return melanger(ids).slice(0, 10);
  }

  function commencer(mode) {
    serie = choisir(mode); rang = 0; justes = 0;
    el("qzFin").hidden = true;
    if (!serie.length) {
      el("qzCarte").hidden = true;
      el("qzFin").hidden = false;
      el("qzFin").textContent = "Aucune question à revoir pour le moment. Choisis une autre série.";
      return;
    }
    el("qzCarte").hidden = false;
    afficher();
  }

  function afficher() {
    var q = toutes[serie[rang]];
    el("qzRang").textContent = "Question " + (rang + 1) + " sur " + serie.length + " · point " + q.e;
    el("qzTexte").textContent = q.q;
    el("qzRetour").textContent = "";
    el("qzSuite").hidden = true;
    var zone = el("qzChoix");
    zone.textContent = "";
    melanger(q.r.map(function (texte, i) { return { texte: texte, bon: i === 0 }; })).forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "ghost choix"; b.textContent = c.texte;
      if (c.bon) b.setAttribute("data-bon", "1");
      b.addEventListener("click", function () { repondre(b, c.bon, q); });
      zone.appendChild(b);
    });
  }

  function repondre(bouton, bon, q) {
    [].forEach.call(el("qzChoix").children, function (b) {
      b.disabled = true;
      if (b.getAttribute("data-bon")) { b.classList.add("bon"); b.textContent = "✓ " + b.textContent; }
    });
    if (bon) justes++;
    else { bouton.classList.add("faux"); bouton.textContent = "✗ " + bouton.textContent; }
    acquis[serie[rang]] = bon ? 1 : 0;
    garder(); bilan();
    var p = noms[q.e], retour = el("qzRetour");
    retour.textContent = (bon ? "Juste. " : "Pas encore. ") + q.x + " ";
    var lien = document.createElement("a");
    lien.href = p.lien; lien.textContent = "Revoir la leçon";
    retour.appendChild(lien);
    el("qzSuite").textContent = rang + 1 < serie.length ? "Question suivante" : "Voir mon résultat";
    el("qzSuite").hidden = false;
    el("qzSuite").focus();
  }

  function finir() {
    el("qzCarte").hidden = true;
    var f = el("qzFin");
    f.hidden = false;
    f.textContent = justes + " sur " + serie.length + ". " +
      (justes === serie.length ? "Tout est juste. Essaie une autre série." :
       "Relis les points marqués « à revoir » dans le tableau, puis lance « Mes points à revoir ».");
  }

  function bilan() {
    var corps = el("qzBilan");
    corps.textContent = "";
    Object.keys(noms).forEach(function (e) {
      var faits = 0, bons = 0, total = 0;
      toutes.forEach(function (q, i) {
        if (q.e !== e) return;
        total++;
        if (acquis[i] !== undefined) faits++;
        if (acquis[i] === 1) bons++;
      });
      var ligne = corps.insertRow();
      ligne.insertCell().textContent = e;
      var a = document.createElement("a");
      a.href = noms[e].lien; a.textContent = noms[e].nom;
      ligne.insertCell().appendChild(a);
      ligne.insertCell().textContent = !faits ? "Pas encore fait" : bons === total ? "✓ Acquis" : bons === faits ? "En cours" : "À revoir";
    });
  }

  [].forEach.call(document.querySelectorAll("[data-serie]"), function (b) {
    b.addEventListener("click", function () { commencer(b.getAttribute("data-serie")); });
  });
  el("qzSuite").addEventListener("click", function () { rang++; if (rang < serie.length) afficher(); else finir(); });
  el("qzVider").addEventListener("click", function () { acquis = {}; garder(); bilan(); });
  bilan();
  commencer("tout");
})();
