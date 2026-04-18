<?php
// Test Password Hashing and Verification
require_once 'php/config.php';

echo "<!DOCTYPE html>
<html>
<head>
    <title>Password Test - Inventory Management System</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 20px; border-radius: 10px; }
        .status { padding: 10px; margin: 10px 0; border-radius: 5px; }
        .success { background: #d4edda; color: #155724; }
        .error { background: #f8d7da; color: #721c24; }
        .info { background: #cce5ff; color: #004085; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; }
        th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background-color: #f2f2f2; }
    </style>
</head>
<body>
    <div class='container'>
        <h1>🔐 Password Verification Test</h1>";

try {
    $pdo = getDBConnection();
    if (!$pdo) {
        echo "<div class='status error'>❌ Database connection failed</div>";
        exit;
    }
    
    // Test credentials
    $testCredentials = [
        ['administrator', 'admin123'],
        ['customer_user', 'customer456'],
        ['fashionadmin', 'fashion2024'],
        ['shopper', 'shop2024']
    ];
    
    echo "<h2>🧪 Password Verification Tests</h2>";
    echo "<table>";
    echo "<tr><th>Username</th><th>Password</th><th>Hash in DB</th><th>Verification</th><th>Status</th></tr>";
    
    foreach ($testCredentials as $cred) {
        $username = $cred[0];
        $password = $cred[1];
        
        // Get user from database
        $stmt = $pdo->prepare("SELECT password FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user) {
            $hashInDb = $user['password'];
            $verification = password_verify($password, $hashInDb);
            $status = $verification ? '✅ PASS' : '❌ FAIL';
            $statusClass = $verification ? 'success' : 'error';
            
            echo "<tr>";
            echo "<td><strong>{$username}</strong></td>";
            echo "<td>{$password}</td>";
            echo "<td>" . substr($hashInDb, 0, 30) . "...</td>";
            echo "<td>" . ($verification ? 'TRUE' : 'FALSE') . "</td>";
            echo "<td><span class='status {$statusClass}'>{$status}</span></td>";
            echo "</tr>";
        } else {
            echo "<tr>";
            echo "<td><strong>{$username}</strong></td>";
            echo "<td>{$password}</td>";
            echo "<td colspan='3'><span class='status error'>❌ USER NOT FOUND</span></td>";
            echo "</tr>";
        }
    }
    echo "</table>";
    
    // Test password hashing
    echo "<h2>🔨 Password Hash Generation Test</h2>";
    $testPassword = 'admin123';
    $newHash = password_hash($testPassword, PASSWORD_DEFAULT);
    $verifyNew = password_verify($testPassword, $newHash);
    
    echo "<div class='status info'>Test Password: {$testPassword}</div>";
    echo "<div class='status info'>Generated Hash: {$newHash}</div>";
    echo "<div class='status " . ($verifyNew ? 'success' : 'error') . "'>Verification: " . ($verifyNew ? 'PASS' : 'FAIL') . "</div>";
    
    // Manual user creation test
    echo "<h2>🔧 Manual User Creation Test</h2>";
    
    // Try to create a test user
    $testUser = 'test_admin';
    $testPass = 'test123';
    $testHash = password_hash($testPass, PASSWORD_DEFAULT);
    
    try {
        // Check if test user exists
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE username = ?");
        $stmt->execute([$testUser]);
        $exists = $stmt->fetchColumn() > 0;
        
        if (!$exists) {
            $stmt = $pdo->prepare("INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, ?)");
            $result = $stmt->execute([$testUser, $testHash, 'test@admin.com', 'admin']);
            
            if ($result) {
                echo "<div class='status success'>✅ Test user '{$testUser}' created successfully</div>";
                echo "<div class='status info'>Credentials: {$testUser} / {$testPass}</div>";
                
                // Verify the created user
                $stmt = $pdo->prepare("SELECT password FROM users WHERE username = ?");
                $stmt->execute([$testUser]);
                $createdUser = $stmt->fetch(PDO::FETCH_ASSOC);
                
                if ($createdUser && password_verify($testPass, $createdUser['password'])) {
                    echo "<div class='status success'>✅ Test user verification: PASS</div>";
                } else {
                    echo "<div class='status error'>❌ Test user verification: FAIL</div>";
                }
            } else {
                echo "<div class='status error'>❌ Failed to create test user</div>";
            }
        } else {
            echo "<div class='status info'>ℹ️ Test user already exists</div>";
        }
    } catch (Exception $e) {
        echo "<div class='status error'>❌ Error creating test user: " . $e->getMessage() . "</div>";
    }
    
} catch (Exception $e) {
    echo "<div class='status error'>❌ Error: " . $e->getMessage() . "</div>";
}

echo "<h2>🚀 Quick Actions</h2>";
echo "<p><a href='debug_login.php' style='background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>🔍 Login Debug</a></p>";
echo "<p><a href='login.html' style='background: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>🔐 Try Login</a></p>";

echo "</div></body></html>";
?>