<?php
require "config.php";
exigerConnexion();
$table    = tableDemandee($pdo);
$colonnes = colonnes($pdo, $table);
$cle      = clePrimaire($colonnes);
$lignes   = $pdo->query("SELECT * FROM `$table` LIMIT 100")->fetchAll();

entete("Données : $table");
?>
<div class="actions">
  <a class="bouton" href="crud.php?action=ajouter&amp;table=<?= urlencode($table) ?>">Ajouter une ligne</a>
  <a class="bouton" href="index.php">Retour aux tables</a>
</div>
<?php if (!$lignes): ?><p>Cette table est vide.</p><?php endif ?>
<table>
  <thead><tr>
    <?php foreach ($colonnes as $c): ?><th><?= h($c["Field"]) ?></th><?php endforeach ?>
    <th>Actions</th>
  </tr></thead>
  <tbody>
  <?php foreach ($lignes as $ligne):
      // Exemple : table=lignecde&cle[NOCDE]=1301&cle[NOART]=37
      $cible = http_build_query(["table" => $table, "cle" => array_intersect_key($ligne, array_flip($cle))]); ?>
    <tr>
      <?php foreach ($ligne as $valeur): ?><td><?= h($valeur) ?></td><?php endforeach ?>
      <td class="actions-cell">
        <a href="crud.php?action=modifier&amp;<?= h($cible) ?>">Modifier</a>
        <form method="post" action="crud.php?action=supprimer&amp;<?= h($cible) ?>"
              onsubmit="return confirm('Supprimer cette ligne ?')">
          <?= champJeton() ?>
          <button class="lien">Supprimer</button>
        </form>
      </td>
    </tr>
  <?php endforeach ?>
  </tbody>
</table>
<?php pied();
