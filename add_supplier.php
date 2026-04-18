<?php
require_once 'config.php';
require_once 'auth_check.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

try {
    checkAuth('admin'); // Only admin can add suppliers
    
    $pdo = getDBConnection();
    if (!$pdo) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        exit;
    }
    
    $name = $_POST['supplierName'] ?? '';
    $contactPerson = $_POST['contactPerson'] ?? '';
    $email = $_POST['supplierEmail'] ?? '';
    $phone = $_POST['supplierPhone'] ?? '';
    $address = $_POST['supplierAddress'] ?? '';
    
    if (empty($name) || empty($contactPerson) || empty($email)) {
        echo json_encode(['success' => false, 'message' => 'Name, contact person, and email are required']);
        exit;
    }
    
    $stmt = $pdo->prepare("INSERT INTO suppliers (name, contact_person, email, phone, address) VALUES (?, ?, ?, ?, ?)");
    $result = $stmt->execute([$name, $contactPerson, $email, $phone, $address]);
    
    if ($result) {
        // Log activity
        $stmt = $pdo->prepare("INSERT INTO activities (title, description) VALUES (?, ?)");
        $stmt->execute(['Supplier Added', "New supplier '{$name}' added"]);
        
        echo json_encode(['success' => true, 'message' => 'Supplier added successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to add supplier']);
    }
    
} catch (Exception $e) {
    error_log("Add supplier error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'An error occurred while adding the supplier']);
}
?>