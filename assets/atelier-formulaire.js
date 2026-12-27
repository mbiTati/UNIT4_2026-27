/* Formulaire de prêt utilisé dans l'atelier de tests (LO3).
   Il contient des défauts VOLONTAIRES. Ne lis ce code qu'à l'étape « boîte blanche ». */
(function () {
  function champ(id) { return document.getElementById(id); }
  var resultat = champ("pRes");

  function entier(id) {
    var texte = champ(id).value.trim();
    return /^-?\d+$/.test(texte) ? Number(texte) : NaN;
  }

  function verifier() {
    var nom = champ("pNom").value;
    if (nom.length < 2 || nom.length > 40) return "Nom : écris de 2 à 40 caractères.";

    var age = entier("pAge");
    if (isNaN(age)) return "Âge : écris un nombre entier.";
    if (!(age > 12 && age <= 99)) return "Nom : valeur incorrecte.";

    var mail = champ("pMail").value.trim();
    if (!/^[^@\s]+@[^@\s]+$/.test(mail)) return "E-mail : écris une adresse complète.";

    var nombre = entier("pNb");
    if (isNaN(nombre) || nombre < 1 || nombre > 6) return "Nombre de livres : choisis de 1 à 5.";

    if (!champ("pDate").value) return "Date d'emprunt : choisis une date.";
    return "";
  }

  function dateRetour() {
    var duree = Number(document.querySelector('[name="pDuree"]:checked').value);
    var date = new Date(champ("pDate").value + "T12:00:00Z");
    if (duree === 21) date.setUTCDate(date.getUTCDate() + 21);
    else date.setUTCDate(date.getUTCDate() + 40);
    return date.toISOString().slice(0, 10).split("-").reverse().join(".");
  }

  champ("pret").addEventListener("submit", function (evenement) {
    evenement.preventDefault();
    var message = verifier();
    resultat.textContent = message ? "Refusé. " + message : "Prêt enregistré. Retour prévu le " + dateRetour() + ".";
  });

  champ("pEff").addEventListener("click", function () {
    champ("pret").reset();
    resultat.textContent = "Formulaire vidé.";
  });

  champ("pAide").addEventListener("click", function () {
    resultat.textContent = "Aide : pour modifier le catalogue, ouvre le menu Livres puis clique sur Ajouter.";
  });
})();
