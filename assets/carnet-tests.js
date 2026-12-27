/* Carnet de tests : fiches gardées dans le navigateur, export CSV. */
(function () {
  var f = document.getElementById("fiche"), tab = document.getElementById("fTab"), msg = document.getElementById("fMsg");
  var C = [["id", "Identifiant"], ["exigence", "Exigence"], ["type", "Type"], ["modele", "Modèle"], ["cible", "Écran ou requête"], ["donnees", "Données"], ["justification", "Justification"], ["attendu", "Attendu"], ["obtenu", "Obtenu"], ["verdict", "Verdict"]];
  var L = [];
  try { L = JSON.parse(localStorage.getItem("u4:carnet") || "[]"); } catch (e) {}
  function garder() { try { localStorage.setItem("u4:carnet", JSON.stringify(L)); } catch (e) {} afficher(); }
  function bouton(t, nom, fn) { var b = document.createElement("button"); b.type = "button"; b.className = "ghost"; b.textContent = t; b.setAttribute("aria-label", t + " " + nom); b.style.cssText = "padding:6px 10px;margin:2px"; b.onclick = fn; return b; }
  function afficher() {
    tab.textContent = "";
    if (!L.length) { tab.insertRow().insertCell().textContent = "Aucune fiche. Remplis le formulaire ci-dessus pour créer la première."; return; }
    var h = tab.insertRow();
    ["id", "exigence", "donnees", "attendu", "obtenu", "verdict"].forEach(function (k) { var t = document.createElement("th"); t.textContent = C.filter(function (c) { return c[0] === k; })[0][1]; h.appendChild(t); });
    var a = document.createElement("th"); a.textContent = "Actions"; h.appendChild(a);
    L.forEach(function (x, i) {
      var r = tab.insertRow();
      ["id", "exigence", "donnees", "attendu", "obtenu", "verdict"].forEach(function (k) { r.insertCell().textContent = x[k] || ""; });
      var c = r.insertCell();
      c.appendChild(bouton("Modifier", x.id, function () { C.forEach(function (k) { f.elements[k[0]].value = x[k[0]] || ""; }); f.elements.id.focus(); }));
      c.appendChild(bouton("Retirer", x.id, function () { L.splice(i, 1); msg.textContent = "Fiche " + x.id + " retirée."; garder(); }));
    });
  }
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var x = {}; C.forEach(function (k) { x[k[0]] = f.elements[k[0]].value.trim(); });
    var i = L.map(function (y) { return y.id; }).indexOf(x.id);
    if (i > -1) L[i] = x; else L.push(x);
    msg.textContent = "Fiche " + x.id + (i > -1 ? " mise à jour." : " ajoutée."); f.reset(); garder();
  });
  document.getElementById("fCsv").addEventListener("click", function () {
    if (!L.length) { msg.textContent = "Ajoute au moins une fiche avant d'exporter."; return; }
    var q = function (v) { v = String(v || ""); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var t = "\ufeff" + [C.map(function (c) { return q(c[1]); }).join(";")].concat(L.map(function (x) { return C.map(function (c) { return q(x[c[0]]); }).join(";"); })).join("\r\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t], { type: "text/csv" })); a.download = "carnet_de_tests.csv"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    msg.textContent = L.length + " fiche(s) exportée(s).";
  });
  afficher();
})();
