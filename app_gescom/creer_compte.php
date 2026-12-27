<?php
// À lancer dans le terminal : php creer_compte.php
if (PHP_SAPI !== "cli") { http_response_code(404); exit; }   // jamais depuis le navigateur
require "config.php";

$login = trim(readline("Login : "));
$motDePasse = readline("Mot de passe (12 caractères minimum) : ");
if ($login === "" || strlen($motDePasse) < 12) {
    exit("Login vide ou mot de passe trop court.\n");
}
$req = $pdo->prepare("INSERT INTO gescom_app.utilisateur (login, mot_de_passe) VALUES (?, ?)");
$req->execute([$login, password_hash($motDePasse, PASSWORD_DEFAULT)]);
echo "Compte créé.\n";
