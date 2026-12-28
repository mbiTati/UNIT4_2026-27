/* Jeu 8 : l'usine à besoins. Des phrases du client jusqu'au dictionnaire des données. */
(function () {
  var phrases = [
    ["La programmatrice voit tous les concerts du mois sur un seul écran.", "eu", "On dit ce qu'une personne veut faire : c'est une exigence utilisateur."],
    ["Le comptable exporte la liste des cachets en PDF.", "eu", "La phrase commence par une personne et son action."],
    ["Le vendeur cherche un album par son titre.", "eu", "C'est le geste d'un utilisateur."],
    ["Le système additionne les cachets de chaque artiste.", "sf", "Le système fait un travail : c'est une exigence fonctionnelle."],
    ["Le système envoie un message quand un album est épuisé dans une boutique.", "sf", "On décrit une action du système."],
    ["Le système enregistre qui a modifié un concert, et quand.", "sf", "Encore une action du système, pas une qualité."],
    ["La liste des concerts s'affiche en moins de 2 secondes pour 10 000 lignes.", "sn", "On mesure une qualité, ici la rapidité."],
    ["Les mots de passe sont stockés hachés, jamais en clair.", "sn", "La sécurité est une qualité du système."],
    ["Cinquante personnes peuvent utiliser le site en même temps.", "sn", "On mesure une qualité : la charge supportée."],
    ["Un album est signé par un seul artiste.", "rg", "C'est vrai dans le métier, même sans ordinateur. Cette règle donnera une cardinalité."],
    ["Une salle n'accueille qu'un concert par soir.", "rg", "Cette règle du métier existait avant la base."],
    ["Un artiste appartient à un seul genre musical.", "rg", "Encore une règle du métier : elle décidera d'une cardinalité."]
  ], donnees = [
    ["Titre de l'album", "g", "Personne ne peut le deviner à partir d'une autre donnée."],
    ["Date de sortie de l'album", "g", "C'est une donnée de base, elle ne change plus."],
    ["Cachet payé pour un concert", "g", "Il est négocié pour chaque concert : on doit l'écrire."],
    ["Date de naissance de l'artiste", "g", "Elle ne change jamais, et elle permet de retrouver l'âge."],
    ["Prix de vente de l'album", "g", "C'est une décision du label, pas un calcul."],
    ["Âge de l'artiste", "c", "L'âge change chaque année. On garde la date de naissance et on calcule."],
    ["Total des cachets d'un artiste", "c", "C'est la somme des cachets de ses concerts."],
    ["Nombre d'albums d'un artiste", "c", "Il suffit de compter ses albums."],
    ["Valeur du stock d'une boutique", "c", "Prix multiplié par quantité, puis une somme."],
    ["Date du jour", "p", "Une seule valeur à un moment donné, et l'ordinateur la connaît déjà."],
    ["Nom du label, Onde Bleue", "p", "Il a une seule valeur pour toute la base : ce n'est pas une colonne."]
  ], dico = [
    ["nom_scene : le nom sur l'affiche, par exemple « Studio 54 »", "AN", "Le nom peut contenir un chiffre : lettres et chiffres."],
    ["telephone : par exemple 079 000 00 01", "AN", "On n'additionne pas des téléphones, et le zéro du début doit rester."],
    ["prix : le prix de vente en francs", "N", "On calcule avec : c'est un nombre."],
    ["capacite : le nombre de places de la salle", "N", "On compare et on additionne des places."],
    ["date_sortie : le jour où l'album sort", "Date", "Le type Date permet de trier et de compter des jours."],
    ["actif : l'artiste travaille-t-il encore avec le label ?", "Booléen", "Deux réponses possibles, oui ou non."],
    ["nom_genre : rock, folk, jazz…", "A", "Seulement des lettres."],
    ["email : l'adresse de contact", "AN", "Lettres, chiffres et signes comme @."]
  ];
  Jeu.init({ id: "usine", minutes: 15, max: 31, fin: "L'usine tourne", manches: ["Trier les phrases", "Garder ou calculer", "Remplir le dictionnaire"], jouer: [
    Manches.tapis({ titre: "Les phrases du client arrivent sur le tapis", intro: "Nadia dirige Onde Bleue, un petit label de musique. Elle t'a tout raconté en vrac. Envoie chaque phrase dans le bon bac.", items: phrases, suite: "Passer aux données", bacs: [["eu", "Exigence utilisateur", "Que veut faire la personne ?"], ["sf", "Système, fonctionnelle", "Que doit faire le système ?"], ["sn", "Système, non fonctionnelle", "Avec quelle qualité ?"], ["rg", "Règle de gestion", "Qu'est-ce qui est toujours vrai dans le métier ?"]], aide: "Pas dans ce bac. Cherche le sujet de la phrase : une personne, le système, une mesure de qualité, ou une règle du métier ?" }),
    Manches.tapis({ titre: "Faut-il l'écrire dans la base ?", intro: "Une donnée que l'on peut recalculer ne se stocke pas : elle finirait par être fausse. Trie les données de Nadia.", items: donnees, suite: "Ouvrir le dictionnaire", bacs: [["g", "À garder", "Impossible à retrouver autrement"], ["c", "À calculer", "Se retrouve à partir d'autres données"], ["p", "Ni l'un ni l'autre", "Une seule valeur pour toute la base"]], aide: "Demande-toi : si je l'efface, est-ce que je peux la retrouver avec d'autres données ?" }),
    Manches.placer({ titre: "Le dictionnaire des données", intro: "Donne un type à chaque code : A (lettres), AN (lettres, chiffres, signes), N (nombre avec lequel on calcule), Date ou Booléen. Une carte sert plusieurs fois.", lignes: dico, cartes: ["A", "AN", "N", "Date", "Booléen"], suite: "Voir mon score", erreur: function (k, i) { return i === 1 && k === "N" ? "Si le téléphone devient un nombre, 079 000 00 01 perd son zéro. Est-ce que tu calcules avec un téléphone ?" : k === "N" ? "Est-ce que tu ferais une addition avec cette donnée ?" : k === "A" ? "Regarde bien : y a-t-il des chiffres ou des signes dans cette donnée ?" : k === "Booléen" ? "Un booléen n'a que deux réponses : oui ou non." : k === "Date" ? "Cette donnée n'est pas un jour du calendrier." : "Il existe un type plus précis pour cette donnée."; } })
  ] });
})();
