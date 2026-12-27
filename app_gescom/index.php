<?php
require "config.php";
exigerConnexion();

entete("Tables de GESCOM");
?>
<table>
  <thead><tr><th>Table</th><th>Lignes</th><th>Actions</th></tr></thead>
  <tbody>
  <?php foreach (tables($pdo) as $table): ?>
    <tr>
      <td><?= h($table) ?></td>
      <td><?= $pdo->query("SELECT COUNT(*) FROM `$table`")->fetchColumn() ?></td>
      <td>
        <a href="table.php?table=<?= urlencode($table) ?>">Voir</a>
        <a href="crud.php?action=ajouter&amp;table=<?= urlencode($table) ?>">Ajouter</a>
      </td>
    </tr>
  <?php endforeach ?>
  </tbody>
</table>
<?php pied();
