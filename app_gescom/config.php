<?php
// config.php : inclus en première ligne de toutes les pages
session_start();

function connexion(string $compte, string $motDePasse): PDO {
    return new PDO("mysql:host=localhost;dbname=gescom;charset=utf8mb4", $compte, $motDePasse, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,  // une erreur SQL devient une exception
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,        // une ligne = un tableau associatif
        PDO::ATTR_EMULATE_PREPARES   => false,                   // vraies requêtes préparées
    ]);
}

try {
    $pdo = connexion("app_gescom", "Change-Moi_2027!");
} catch (PDOException $e) {
    error_log($e->getMessage());
    die("La base de données ne répond pas. Vérifie que MySQL est démarré.");
}

// Affiche un texte sans jamais exécuter de HTML
function h($texte): string {
    return htmlspecialchars((string) $texte, ENT_QUOTES);
}

// À appeler en haut de chaque page protégée
function exigerConnexion(): void {
    if (!isset($_SESSION["login"])) {
        header("Location: login.php");
        exit;
    }
}

// Liste blanche : seules les tables qui existent vraiment sont acceptées
function tables(PDO $pdo): array {
    return $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
}
function tableDemandee(PDO $pdo): string {
    $table = $_GET["table"] ?? "";
    if (!in_array($table, tables($pdo), true)) {
        http_response_code(404);
        die("Table inconnue.");
    }
    return $table;
}

// Colonnes d'une table : Field, Type, Null, Key…
function colonnes(PDO $pdo, string $table): array {
    return $pdo->query("DESCRIBE `$table`")->fetchAll();
}
// La clé primaire peut avoir plusieurs colonnes (lignecde, tarif…)
function clePrimaire(array $colonnes): array {
    return array_column(array_filter($colonnes, fn($c) => $c["Key"] === "PRI"), "Field");
}

// Jeton secret : prouve que le formulaire vient bien de notre site
function jeton(): string {
    return $_SESSION["jeton"] ??= bin2hex(random_bytes(32));
}
function champJeton(): string {
    return '<input type="hidden" name="jeton" value="' . jeton() . '">';
}
function verifierJeton(): void {
    if (!hash_equals(jeton(), $_POST["jeton"] ?? "")) {
        http_response_code(403);
        die("Formulaire expiré. Recharge la page.");
    }
}

// Traduit les erreurs MySQL pour l'utilisateur
function messageErreur(PDOException $e): string {
    error_log($e->getMessage());
    return match ($e->errorInfo[1] ?? 0) {
        1062       => "Cet identifiant existe déjà.",
        1048, 1364 => "Un champ obligatoire est vide.",
        1406, 1264 => "Une valeur est trop longue ou trop grande.",
        1292, 1366 => "Une valeur n'a pas le bon format (date ou nombre).",
        1217, 1451 => "Suppression refusée : cette ligne est utilisée ailleurs.",
        1216, 1452 => "Une valeur désigne une ligne qui n'existe pas dans une autre table.",
        default    => "L'opération a été refusée par la base.",
    };
}

// Message affiché une seule fois sur la page suivante
function messageFlash(?string $texte = null, string $classe = "ok"): string {
    if ($texte !== null) { $_SESSION["flash"] = [$texte, $classe]; return ""; }
    if (!isset($_SESSION["flash"])) { return ""; }
    [$texte, $classe] = $_SESSION["flash"];
    unset($_SESSION["flash"]);
    return "<p class=\"$classe\" role=\"status\">" . h($texte) . "</p>";
}

function entete(string $titre): void {
    echo '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">',
         '<meta name="viewport" content="width=device-width, initial-scale=1">',
         "<title>", h($titre), ' | GESCOM</title><link rel="stylesheet" href="style.css"></head><body>',
         '<div class="container"><h1>', h($titre), "</h1>";
    if (isset($_SESSION["login"])) {
        echo '<nav><a href="index.php">Tables</a> <a href="query.php">Requête SQL</a> ',
             "<span>Connecté : ", h($_SESSION["login"]), '</span> <a href="logout.php">Se déconnecter</a></nav>';
    }
    echo messageFlash();
}
function pied(): void {
    echo "</div></body></html>";
}
