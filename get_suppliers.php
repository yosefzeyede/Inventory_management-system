<?php
require_once 'config.php';
require_once 'auth_check.php';

header('Content-Type: application/json');

try {
    checkAuth(); // Require authentication
    
    $pdo = getDBConnection();
    if (!$pdo) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        exit;
    }
    
    $stmt = $pdo->query("SELECT * FROM suppliers ORDER BY name");
    $suppliers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode(['success' => true, 'suppliers' => $suppliers]);
    
} catch (Exception $e) {
    error_log("Get suppliers error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Failed to fetch suppliers']);
}
?>