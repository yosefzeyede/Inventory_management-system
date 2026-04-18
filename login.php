<?php
session_start();
require_once 'config.php';

header('Content-Type: application/json');

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

$username = $_POST['username'] ?? '';
$password = $_POST['password'] ?? '';

if (empty($username) || empty($password)) {
    echo json_encode(['success' => false, 'message' => 'Username and password are required']);
    exit;
}

try {
    $pdo = getDBConnection();
    if (!$pdo) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed. Please check server configuration.']);
        exit;
    }
    
    // Debug: Check if users table exists and has data
    try {
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM users");
        $userCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
        
        if ($userCount == 0) {
            // Force re-initialization if no users exist
            initializeDatabase();
        }
    } catch (Exception $e) {
        // Table might not exist, force initialization
        initializeDatabase();
    }
    
    $stmt = $pdo->prepare("SELECT id, username, password, role FROM users WHERE username = ?");
    $stmt->execute([$username]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($user && ($password === $user['password'] || password_verify($password, $user['password']))) {
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];
        $_SESSION['role'] = $user['role'];
        
        // Log activity
        try {
            $stmt = $pdo->prepare("INSERT INTO activities (title, description) VALUES (?, ?)");
            $stmt->execute(['User Login', "User {$user['username']} logged in"]);
        } catch (Exception $e) {
            // Activity logging failed, but login still successful
        }
        
        echo json_encode([
            'success' => true, 
            'message' => 'Login successful',
            'role' => $user['role'],
            'username' => $user['username'],
            'redirect' => $user['role'] === 'admin' ? 'dashboard.html' : 'customer_dashboard.html'
        ]);
    } else {
        // Debug: Provide more specific error information
        if (!$user) {
            // Check if username exists with different case
            $stmt = $pdo->prepare("SELECT username FROM users WHERE LOWER(username) = LOWER(?)");
            $stmt->execute([$username]);
            $similarUser = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($similarUser) {
                echo json_encode(['success' => false, 'message' => "Username found but case sensitive. Try: {$similarUser['username']}"]);
            } else {
                // List available usernames for debugging
                $stmt = $pdo->query("SELECT username FROM users ORDER BY username");
                $availableUsers = $stmt->fetchAll(PDO::FETCH_COLUMN);
                echo json_encode([
                    'success' => false, 
                    'message' => 'Username not found. Available users: ' . implode(', ', $availableUsers)
                ]);
            }
        } else {
            echo json_encode(['success' => false, 'message' => 'Invalid password. Please check your password and try again.']);
        }
    }
} catch (Exception $e) {
    error_log("Login error: " . $e->getMessage());
    echo json_encode([
        'success' => false, 
        'message' => 'Login system error: ' . $e->getMessage() . '. Please check server configuration.'
    ]);
}
?>