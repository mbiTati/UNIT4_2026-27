(function () {
  var f = document.getElementById("demoForm"), $ = function (i) { return document.getElementById(i); };
  $("dTel").addEventListener("input", function () {
    var d = this.value.replace(/\D/g, "").slice(0, 10);
    this.value = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean).join(" ");
  });
  function err(id, m) { $(id + "E").textContent = m; $(id).setAttribute("aria-invalid", m ? "true" : "false"); return !m; }
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var tel = $("dTel").value.replace(/\s/g, ""), nom = $("dNom").value.trim(), mail = $("dMail").value.trim();
    var ok = [["dNom", err("dNom", nom ? "" : "Indique un nom.")],
      ["dMail", err("dMail", /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail) ? "" : "Écris une adresse complète, par exemple nom@example.ch.")],
      ["dTel", err("dTel", /^0\d{9}$/.test(tel) ? "" : "Il faut 10 chiffres, en commençant par 0.")],
      ["dLoc", err("dLoc", $("dLoc").value ? "" : "Choisis une localité dans la liste.")]];
    var out = $("demoOut"); out.textContent = "";
    var faux = ok.filter(function (x) { return !x[1]; });
    if (faux.length) { $(faux[0][0]).focus(); return; }
    var p = document.createElement("p"); p.textContent = "Saisie valide. Requête préparée, puis valeurs envoyées séparément :";
    var c = document.createElement("pre"); c.className = "code";
    c.textContent = "INSERT INTO abonne (nom, email, telephone, type_abo, id_localite)\nVALUES (?, ?, ?, ?, ?);\n\n" +
      JSON.stringify([nom, mail, tel, f.querySelector('[name="dAbo"]:checked').value, Number($("dLoc").value)]);
    out.appendChild(p); out.appendChild(c);
  });
})();
