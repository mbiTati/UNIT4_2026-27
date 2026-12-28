/* Outils communs aux jeux de l'Unité 4 : barre de score, chronomètre, glisser-déposer
   (souris, doigt ou clavier), messages et écran de fin. Rien n'est envoyé sur Internet. */
var Jeu = (function () {
  var conf, score = 0, etape = 0, reste = 1200, horloge = null, elPts, elTps, elListe, scene, elDire, calme = matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* h("div.classe", {attributs}, enfants…) crée un élément */
  function h(sel, attrs) {
    var m = sel.split("."), e = document.createElement(m[0]);
    if (m.length > 1) e.className = m.slice(1).join(" ");
    var enfants = [].slice.call(arguments, 2);
    if (attrs && (attrs.nodeType || typeof attrs !== "object" || Array.isArray(attrs))) { enfants.unshift(attrs); attrs = null; }
    for (var k in attrs || {}) {
      if (k === "clic") e.addEventListener("click", attrs[k]);
      else if (attrs[k] !== false && attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    (function pose(l) { l.forEach(function (c) { if (Array.isArray(c)) pose(c); else if (c !== null && c !== undefined && c !== false) e.appendChild(c.nodeType ? c : document.createTextNode(c)); }); })(enfants);
    return e;
  }
  function svg(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; }
  function melange(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  function table(cols, lignes) {
    return h("div.tw", h("table.t", h("tr", cols.map(function (c) { return h("th", c); })),
      lignes.map(function (l) { return h("tr", l.map(function (v) { return v === null ? h("td.nul", "NULL") : h("td", String(v)); })); })));
  }

  function montre() { var a = Math.abs(reste), s = a % 60; elTps.textContent = (reste < 0 ? "+" : "") + Math.floor(a / 60) + ":" + (s < 10 ? "0" : "") + s; elTps.style.color = reste < 0 ? "#FCD38A" : ""; }
  function init(c) {
    conf = c; reste = (c.minutes || 20) * 60;
    var b = document.getElementById("barre");
    elListe = h("ol", c.manches.map(function (m, i) { return h("li", (i + 1) + ". " + m); }));
    elPts = h("span.pts", { role: "status" }); elTps = h("span.tps", { "aria-label": "Temps restant" });
    var btn = h("button", { type: "button", clic: function () {
      if (horloge) { clearInterval(horloge); horloge = null; btn.textContent = "Lancer le chrono"; }
      else { horloge = setInterval(function () { reste--; montre(); }, 1000); btn.textContent = "Pause"; }
    } }, "Lancer le chrono");
    b.append(elListe, elPts, elTps, btn, h("button", { type: "button", clic: function () { location.reload(); } }, "Recommencer"));
    scene = document.getElementById("scene"); montre(); points(0); aller(0);
  }
  function points(n) { score = Math.max(0, score + n); elPts.textContent = score + " pt" + (score > 1 ? "s" : ""); if (n > 0) { elPts.classList.remove("oui"); void elPts.offsetWidth; elPts.classList.add("oui"); } }
  function penalite(s) { reste -= s; montre(); }
  /* passe à une manche : vide la scène et appelle sa fonction */
  function aller(i) {
    etape = i;
    [].forEach.call(elListe.children, function (l, k) { l.className = k < i ? "ok" : k === i ? "en" : ""; });
    if (i >= conf.manches.length) return fin();
    page(conf.jouer[i]);
  }
  /* page(fn) : un écran dans une manche ; fn(zone) le remplit */
  function page(fn) {
    var bouge = scene.childNodes.length > 0;
    scene.textContent = ""; elDire = h("p.dire", { role: "status" });
    var z = h("div.zone"); scene.append(z, elDire, h("div.actions", { id: "suite" })); fn(z);
    if (!elDire.textContent) dire(conf.debut || "À toi de jouer.");
    if (bouge) { var y = scene.getBoundingClientRect().top; if (y < 0 || y > innerHeight * 0.6) scene.parentNode.scrollIntoView({ block: "start" }); var t = z.querySelector("h2"); if (t) { t.tabIndex = -1; t.style.outline = "none"; t.focus({ preventScroll: true }); } }
  }
  function dire(t, k) { elDire.textContent = t; elDire.className = "dire " + (k || ""); }
  function suite(txt, fn) { var s = document.getElementById("suite"); s.textContent = ""; var b = h("button.vient", { type: "button", clic: fn || function () { aller(etape + 1); } }, txt || "Manche suivante"); s.appendChild(b); b.focus({ preventScroll: true }); b.scrollIntoView({ block: "nearest" }); }
  function secoue(e, k) { e.classList.remove("non", "oui"); void e.offsetWidth; e.classList.add(k || "non"); }
  function fete() {
    if (calme) return;
    for (var i = 0; i < 60; i++) { var c = h("i.conf"); c.style.cssText = "left:" + Math.random() * 100 + "vw;background:" + ["#0F766E", "#5EEAD4", "#B26A00", "#16294D", "#8FB4F0"][i % 5] + ";animation-duration:" + (2 + Math.random() * 2) + "s;animation-delay:" + Math.random() * 0.8 + "s"; document.body.appendChild(c); setTimeout(function (x) { x.remove(); }, 5000, c); }
  }
  function fin() {
    if (horloge) { clearInterval(horloge); horloge = null; }
    var cle = "u4:jeu:" + conf.id, rec = 0; try { rec = +localStorage.getItem(cle) || 0; if (score > rec) localStorage.setItem(cle, score); } catch (e) {}
    scene.textContent = "";
    scene.appendChild(h("div.fini.vient", h("h2", { tabindex: "-1" }, conf.fin || "Partie terminée"), h("p.gros", score + (conf.max ? " / " + conf.max : "")), h("p", rec && rec >= score ? "Ton meilleur score sur cet ordinateur : " + rec + "." : "C'est ton meilleur score sur cet ordinateur."),
      h("div.actions", h("button", { type: "button", clic: function () { location.reload(); } }, "Rejouer"), h("a", { href: "#bilan", style: "align-self:center" }, "En parler en classe"))));
    fete();
  }

  /* Glisser-déposer : pièces [data-piece], cibles [data-cible]. poser(pièce, cible, point) :
     point est l'endroit du lâcher, absent si on a touché la cible.
     On peut glisser, ou toucher la pièce puis la cible (Entrée au clavier). */
  function glisser(zone, poser) {
    var pris = null, saute = false;
    function lache() { if (pris) pris.classList.remove("pris"); pris = null; }
    [].forEach.call(zone.querySelectorAll("[data-cible]"), function (c) { if (!c.matches("button")) { c.tabIndex = 0; c.setAttribute("role", "group"); } });
    zone.addEventListener("click", function (e) {
      if (saute) { saute = false; return; }
      var p = e.target.closest("[data-piece]"), c = e.target.closest("[data-cible]");
      if (pris && c && !(p && p === pris)) { var x = pris; lache(); poser(x, c); return; }
      if (p && !p.disabled) { var meme = p === pris; lache(); if (!meme) { pris = p; p.classList.add("pris"); } }
    });
    zone.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && pris && e.target.hasAttribute("data-cible")) { e.preventDefault(); var x = pris; lache(); poser(x, e.target); } if (e.key === "Escape") lache(); });
    zone.addEventListener("pointerdown", function (e) {
      var p = e.target.closest("[data-piece]"); if (!p || p.disabled || e.button) return;
      var x0 = e.clientX, y0 = e.clientY, f = null, sur = null, dernier = null, defile = null, r = p.getBoundingClientRect(); saute = false;
      function bouge(ev) {
        if (ev.pointerId !== e.pointerId) return;
        if (!f) { if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) < 7) return; lache(); f = p.cloneNode(true); f.removeAttribute("data-piece"); f.className = p.className + " fantome"; f.style.width = r.width + "px"; f.style.background = "#fff"; f.style.border = "1px solid #0F766E"; f.style.borderRadius = "5px"; document.body.appendChild(f); p.style.opacity = ".35"; }
        f.style.left = r.left + ev.clientX - x0 + "px"; f.style.top = r.top + ev.clientY - y0 + "px";
        var el = document.elementFromPoint(ev.clientX, ev.clientY), c = el && el.closest("[data-cible]"); if (c && !zone.contains(c)) c = null;
        if (sur !== c) { if (sur) sur.classList.remove("dessus"); if (c) c.classList.add("dessus"); sur = c; }
        dernier = ev; if (!defile) defile = setInterval(function () { var y = dernier.clientY, d = y > innerHeight - 60 ? 9 : y < 60 ? -9 : 0; if (d) { scrollBy(0, d); bouge(dernier); } }, 16);
      }
      function finit(ev) {
        if (ev.pointerId !== e.pointerId) return;
        document.removeEventListener("pointermove", bouge); document.removeEventListener("pointerup", finit); document.removeEventListener("pointercancel", finit);
        clearInterval(defile); if (!f) return; f.remove(); p.style.opacity = ""; if (sur) sur.classList.remove("dessus");
        saute = true; setTimeout(function () { saute = false; }, 60);
        if (sur && ev.type === "pointerup") poser(p, sur, { x: ev.clientX, y: ev.clientY });
      }
      document.addEventListener("pointermove", bouge); document.addEventListener("pointerup", finit); document.addEventListener("pointercancel", finit);
    });
  }
  /* empreinte courte, pour vérifier une réponse sans l'écrire en clair */
  function empreinte(s) { var a = 0xdeadbeef, b = 0x41c6ce57; s = String(s); for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ (b >>> 13); b = Math.imul(b ^ (b >>> 16), 3266489909) ^ (a >>> 13); return (b >>> 0).toString(36) + (a >>> 0).toString(36); }
  function resultat(rows, ordre) { var l = rows.map(function (r) { return r.map(function (v) { return v === null ? "\u2205" : typeof v === "number" ? String(Math.round(v * 100) / 100) : String(v).trim(); }).join("\u241F"); }); if (!ordre) l.sort(); return empreinte(l.join("\u241E")); }
  return { h: h, svg: svg, melange: melange, table: table, init: init, points: points, penalite: penalite, aller: aller, page: page, dire: dire, suite: suite, secoue: secoue, fete: fete, glisser: glisser, empreinte: empreinte, resultat: resultat, score: function () { return score; } };
})();
