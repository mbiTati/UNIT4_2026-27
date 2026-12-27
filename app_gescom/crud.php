<?php
require "config.php";
exigerConnexion();
$table    = tableDemandee($pdo);
$colonnes = colonnes($pdo, $table);
$noms     = array_column($colonnes, "Field");
$cle      = clePrimaire($colonnes);
$action   = $_GET["action"] ?? "";
$retour   = "table.php?table=" . urlencode($table);
$erreur   = "";
$ligne    = array_fill_keys($noms, "");

if (!in_array($action, ["ajouter", "modifier", "supprimer"], true)) {
    http_response_code(404);
    die("Action inconnue.");
}

// 1. Quelle ligne ? On construit « `NOCDE` = ? AND `NOART` = ? »
$condition = implode(" AND ", array_map(fn($c) => "`$c` = ?", $cle));
$valeursCle = [];
if ($action !== "ajouter") {
    foreach ($cle as $c) {
        $valeursCle[] = $_GET["cle"][$c] ?? die("Identifiant manquant.");
    }
}

// 2. L'utilisateur a envoyé le formulaire
if ($_SERVER["REQUEST_METHOD"] === "POST") {
    verifierJeton();
    $valeurs = [];
    foreach ($noms as $n) {
        $v = trim($_POST["champ"][$n] ?? "");
        $valeurs[] = $v === "" ? null : $v;           // une case vide devient NULL
    }
    try {
        if ($action === "ajouter") {
            $liste  = "`" . implode("`, `", $noms) . "`";
            $points = implode(", ", array_fill(0, count($noms), "?"));
            $pdo->prepare("INSERT INTO `$table` ($liste) VALUES ($points)")->execute($valeurs);
            messageFlash("Ligne ajoutée.");
        } elseif ($action === "modifier") {
            $set = implode(", ", array_map(fn($n) => "`$n` = ?", $noms));
            $pdo->prepare("UPDATE `$table` SET $set WHERE $condition")->execute([...$valeurs, ...$valeursCle]);
            messageFlash("Ligne modifiée.");
        } else {
            $pdo->prepare("DELETE FROM `$table` WHERE $condition")->execute($valeursCle);
            messageFlash("Ligne supprimée.");
        }
        header("Location: $retour");                  // évite un double envoi si on recharge
        exit;
    } catch (PDOException $e) {
        $erreur = messageErreur($e);
        if ($action === "supprimer") {
            messageFlash($erreur, "erreur");
            header("Location: $retour");
            exit;
        }
        $ligne = array_combine($noms, $valeurs);      // on garde la saisie
    }
} elseif ($action === "supprimer") {                  // jamais de suppression par un simple lien
    header("Location: $retour");
    exit;
} elseif ($action === "modifier") {                   // 3. On charge la ligne à modifier
    $req = $pdo->prepare("SELECT * FROM `$table` WHERE $condition");
    $req->execute($valeursCle);
    $ligne = $req->fetch() ?: die("Cette ligne n'existe plus.");
}

entete(($action === "ajouter" ? "Ajouter dans " : "Modifier dans ") . $table);
?>
<?php if ($erreur): ?><p class="erreur" role="alert"><?= h($erreur) ?></p><?php endif ?>
<form method="post">
  <?= champJeton() ?>
  <?php foreach ($colonnes as $c):
      $type = str_starts_with($c["Type"], "date") ? "date" : (preg_match("/int|decimal/", $c["Type"]) ? "number" : "text");
      $nom  = $c["Field"]; ?>
    <label for="<?= h($nom) ?>"><?= h($nom) ?><?= $c["Null"] === "NO" ? " *" : "" ?></label>
    <input id="<?= h($nom) ?>" name="champ[<?= h($nom) ?>]" type="<?= $type ?>"
           <?= $type === "number" ? 'step="any"' : "" ?> <?= $c["Null"] === "NO" ? "required" : "" ?>
           value="<?= h($ligne[$nom]) ?>">
  <?php endforeach ?>
  <button>Enregistrer</button> <a href="<?= h($retour) ?>">Annuler</a>
</form>
<?php pied();
