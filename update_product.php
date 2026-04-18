<?php
require_once 'config.php';
require_once 'auth_check.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

try {
    checkAuth('admin'); // Only admin can update products
    
    $pdo = getDBConnection();
    if (!$pdo) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        exit;
    }
    
    $productId = $_POST['productId'] ?? '';
    $name = $_POST['productName'] ?? '';
    $category = $_POST['productCategory'] ?? '';
    $price = $_POST['productPrice'] ?? 0;
    $stock = $_POST['productStock'] ?? 0;
    $supplier_id = $_POST['productSupplier'] ?? null;
    $description = $_POST['productDescription'] ?? '';
    $imageUrl = $_POST['productImage'] ?? '';
    
    // Validate image URL if provided
    if (!empty($imageUrl) && !filter_var($imageUrl, FILTER_VALIDATE_URL)) {
        echo json_encode(['success' => false, 'message' => 'Invalid image URL']);
        exit;
    }
    
    $stmt = $pdo->prepare("UPDATE products SET name = ?, category = ?, price = ?, stock = ?, supplier_id = ?, image = ?, description = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?");
    $result = $stmt->execute([$name, $category, $price, $stock, $supplier_id, $imageUrl, $description, $productId]);
    
    if ($result) {
        // Log activity
        $stmt = $pdo->prepare("INSERT INTO activities (title, description) VALUES (?, ?)");
        $stmt->execute(['Product Updated', "Product '{$name}' updated"]);
        
        echo json_encode(['success' => true, 'message' => 'Product updated successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update product']);
    }
    
} catch (Exception $e) {
    error_log("Update product error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'An error occurred while updating the product']);
}
?>