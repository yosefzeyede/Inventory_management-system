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
    
    $sql = "SELECT p.*, s.name as supplier_name 
            FROM products p 
            LEFT JOIN suppliers s ON p.supplier_id = s.id 
            ORDER BY p.name";
    
    $stmt = $pdo->query($sql);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode(['success' => true, 'products' => $products]);
    
} catch (Exception $e) {
    error_log("Get products error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Failed to fetch products']);
}
?>