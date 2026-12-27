<?php
require "config.php";
$erreur = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    verifierJeton();
    $req = $pdo->prepare("SELECT login, mot_de_passe FROM gescom_app.utilisateur WHERE login = ?");
    $req->execute([$_POST["login"] ?? ""]);
    $utilisateur = $req->fetch();

    if ($utilisateur && password_verify($_POST["mot_de_passe"] ?? "", $utilisateur["mot_de_passe"])) {
        session_regenerate_id(true);                 // nouvel identifiant de session
        $_SESSION["login"] = $utilisateur["login"];
        messageFlash("Connexion réussie.");
        header("Location: index.php");
        exit;
    }
    $erreur = "Login ou mot de passe incorrect.";    // ne dit pas lequel des deux
}

entete("Connexion");
?>
<?php if ($erreur): ?><p class="erreur" role="alert"><?= h($erreur) ?></p><?php endif ?>
<form method="post">
  <?= champJeton() ?>
  <label for="login">Login</label>
  <input id="login" name="login" required autocomplete="username">
  <label for="mdp">Mot de passe</label>
  <input id="mdp" name="mot_de_passe" type="password" required autocomplete="current-password">
  <button>Se connecter</button>
</form>
<?php pied();
