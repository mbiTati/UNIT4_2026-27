<?php
session_start();                  // 1. retrouver la session
$_SESSION = [];                   // 2. vider son contenu
session_destroy();                // 3. la détruire
header("Location: login.php");    // 4. revenir à la connexion
exit;                             // 5. arrêter le script
