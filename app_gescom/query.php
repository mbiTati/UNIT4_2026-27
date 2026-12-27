<?php
require "config.php";
exigerConnexion();
$sql = trim($_POST["sql"] ?? "");
$lignes = null;
$erreur = "";

if ($sql !== "") {
    verifierJeton();
    try {
        // Un deuxième compte, limité à la lecture : même DELETE sera refusé par MySQL
        $lecture = connexion("lecture_gescom", "Lecture-Seule_2027!");
        $resultat = $lecture->query($sql);
        $entetes = [];
        for ($i = 0; $i < $resultat->columnCount(); $i++) {
            $entetes[] = $resultat->getColumnMeta($i)["name"];
        }
        $lignes = $entetes ? $resultat->fetchAll(PDO::FETCH_NUM) : [];
    } catch (PDOException $e) {
        $erreur = $e->getMessage();     // ici, le message technique aide la personne qui apprend le SQL
    }
}

entete("Interface requêtes SQL");
?>
<form method="post">
  <?= champJeton() ?>
  <label for="sql">Requête (lecture seule)</label>
  <textarea id="sql" name="sql" rows="6" required><?= h($sql ?: "SELECT NOCLI, RSCLI, VILCLI FROM client ORDER BY VILCLI;") ?></textarea>
  <button>Exécuter</button>
</form>
<?php if ($erreur): ?><p class="erreur" role="alert"><?= h($erreur) ?></p><?php endif ?>
<?php if ($lignes !== null): ?>
  <p class="ok" role="status"><?= count($lignes) ?> ligne(s)</p>
  <table>
    <thead><tr><?php foreach ($entetes as $e): ?><th><?= h($e) ?></th><?php endforeach ?></tr></thead>
    <tbody>
    <?php foreach ($lignes as $ligne): ?>
      <tr><?php foreach ($ligne as $v): ?><td><?= h($v) ?></td><?php endforeach ?></tr>
    <?php endforeach ?>
    </tbody>
  </table>
<?php endif ?>
<?php pied();
