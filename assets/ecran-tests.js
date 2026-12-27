/* Écran « Guichet » utilisé dans le dossier de tests (LO3).
   Il contient des défauts VOLONTAIRES. Teste d'abord l'écran, lis ce code ensuite. */
(function () {
  function el(id) { return document.getElementById(id); }
  var connus = ["MIS-01", "MIS-02", "SAI-01", "DER-01"];
  var message = el("gMsg");

  el("gForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var ref = el("gRef").value.trim();
    var delai = Number(el("gDelai").value);
    if (connus.indexOf(ref) === -1) {
      message.textContent = "Référence inconnue. Exemple : MIS-01.";
      el("gRef").value = "";
      el("gDelai").value = "";
      return;
    }
    if (!(delai >= 1 && delai <= 60)) {
      message.textContent = "Erreur 3819.";
      return;
    }
    message.textContent = "Emprunt enregistré pour " + ref + ", " + delai + " jours.";
  });

  var aide = el("gAide");
  el("gBtnAide").addEventListener("click", function () { aide.showModal(); });
  el("gAideFermer").addEventListener("click", function () { aide.close(); });

  var popup = el("gPopup");
  el("gSuppr").addEventListener("click", function () { popup.showModal(); });
  popup.addEventListener("cancel", function (e) { e.preventDefault(); });
  popup.addEventListener("keydown", function (e) { if (e.key === "Escape") e.preventDefault(); });
  el("gNon").addEventListener("click", function () { popup.close(); });
  el("gOui").addEventListener("click", function () {
    popup.close();
    message.textContent = "L'emprunt n° 1 est supprimé.";
  });

  document.querySelectorAll("#gPlan [data-salle]").forEach(function (zone) {
    function ouvrir() { el("gSalle").textContent = zone.getAttribute("data-salle"); }
    zone.addEventListener("click", ouvrir);
    zone.addEventListener("keydown", function (e) { if (e.key === "Enter") ouvrir(); });
  });
})();
