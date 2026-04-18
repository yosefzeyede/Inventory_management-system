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
    
    $stats = [];
    
    // Total products
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM products");
    $stats['totalProducts'] = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    // Low stock items (less than min_stock)
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM products WHERE stock < min_stock");
    $stats['lowStock'] = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    // Total suppliers
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM suppliers");
    $stats['totalSuppliers'] = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    // Total inventory value
    $stmt = $pdo->query("SELECT SUM(price * stock) as total FROM products");
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    $stats['totalValue'] = $result['total'] ? round($result['total'], 2) : 0;
    
    echo json_encode(['success' => true, 'stats' => $stats]);
    
} catch (Exception $e) {
    error_log("Dashboard data error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Failed to fetch dashboard data']);
}
?>