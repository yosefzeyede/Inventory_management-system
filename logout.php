<?php
session_start();

// Log activity before destroying session
if (isset($_SESSION['username'])) {
    require_once 'config.php';
    try {
        $pdo = getDBConnection();
        if ($pdo) {
            $stmt = $pdo->prepare("INSERT INTO activities (title, description) VALUES (?, ?)");
            $stmt->execute(['User Logout', "User {$_SESSION['username']} logged out"]);
        }
    } catch (Exception $e) {
        error_log("Logout activity log error: " . $e->getMessage());
    }
}

// Destroy session
session_destroy();

// Redirect to login page
header('Location: ../index.html');
exit;
?>