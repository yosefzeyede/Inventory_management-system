<?php
// Debug Login System - Comprehensive Error Detection
require_once 'php/config.php';

echo "<!DOCTYPE html>
<html>
<head>
    <title>Login Debug - Inventory Management System</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 1000px; margin: 0 auto; background: white; padding: 20px; border-radius: 10px; }
        .status { padding: 10px; margin: 10px 0; border-radius: 5px; }
        .success { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
        .error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
        .warning { background: #fff3cd; color: #856404; border: 1px solid #ffeaa7; }
        .info { background: #cce5ff; color: #004085; border: 1px solid #b3d7ff; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; }
        th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background-color: #f2f2f2; }
        .test-form { background: #e7f3ff; padding: 20px; border-radius: 5px; margin: 20px 0; }
        .test-result { margin-top: 20px; }
        input, button { padding: 10px; margin: 5px; border: 1px solid #ddd; border-radius: 3px; }
        button { background: #007bff; color: white; cursor: pointer; }
        button:hover { background: #0056b3; }
    </style>
</head>
<body>
    <div class='container'>
        <h1>🔍 Login System Debug & Test</h1>";

// 1. Check PHP Configuration
echo "<h2>📋 PHP Configuration</h2>";
echo "<div class='status info'>PHP Version: " . PHP_VERSION . "</div>";
echo "<div class='status " . (extension_loaded('pdo') ? 'success' : 'error') . "'>PDO Extension: " . (extension_loaded('pdo') ? 'Available' : 'Missing') . "</div>";
echo "<div class='status " . (extension_loaded('pdo_mysql') ? 'success' : 'error') . "'>PDO MySQL: " . (extension_loaded('pdo_mysql') ? 'Available' : 'Missing') . "</div>";

// 2. Test Database Connection
echo "<h2>🗄️ Database Connection Test</h2>";
try {
    $pdo = getDBConnection();
    if ($pdo) {
        echo "<div class='status success'>✅ Database Connection: Successful</div>";
        echo "<div class='status info'>Database: " . DB_NAME . " | Host: " . DB_HOST . " | User: " . DB_USER . "</div>";
        
        // Test users table
        try {
            $stmt = $pdo->query("SELECT COUNT(*) as count FROM users");
            $userCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
            echo "<div class='status success'>✅ Users Table: Found ({$userCount} users)</div>";
            
            // List all users
            echo "<h3>👥 Available User Accounts</h3>";
            $stmt = $pdo->query("SELECT id, username, role, email, created_at FROM users ORDER BY role, username");
            $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            if ($users) {
                echo "<table>";
                echo "<tr><th>ID</th><th>Username</th><th>Role</th><th>Email</th><th>Created</th><th>Test Login</th></tr>";
                foreach ($users as $user) {
                    $statusClass = $user['role'] === 'admin' ? 'success' : 'info';
                    echo "<tr>";
                    echo "<td>{$user['id']}</td>";
                    echo "<td><strong>{$user['username']}</strong></td>";
                    echo "<td><span class='status {$statusClass}'>{$user['role']}</span></td>";
                    echo "<td>{$user['email']}</td>";
                    echo "<td>" . date('Y-m-d H:i', strtotime($user['created_at'])) . "</td>";
                    echo "<td><button onclick=\"testLogin('{$user['username']}')\">Test</button></td>";
                    echo "</tr>";
                }
                echo "</table>";
            }
            
        } catch (Exception $e) {
            echo "<div class='status error'>❌ Users Table Error: " . $e->getMessage() . "</div>";
            echo "<div class='status warning'>⚠️ Attempting to initialize database...</div>";
            
            try {
                initializeDatabase();
                echo "<div class='status success'>✅ Database Initialized Successfully</div>";
                echo "<div class='status info'>🔄 Please refresh this page</div>";
            } catch (Exception $initError) {
                echo "<div class='status error'>❌ Database Initialization Failed: " . $initError->getMessage() . "</div>";
            }
        }
        
    } else {
        echo "<div class='status error'>❌ Database Connection Failed</div>";
        echo "<div class='status warning'>Check MySQL service and credentials in php/config.php</div>";
    }
} catch (Exception $e) {
    echo "<div class='status error'>❌ Database Error: " . $e->getMessage() . "</div>";
}

// 3. Test Login Form
echo "<div class='test-form'>
    <h2>🔐 Test Login System</h2>
    <p>Use this form to test login with different credentials:</p>
    
    <form id='testLoginForm'>
        <div>
            <label>Username:</label>
            <input type='text' id='testUsername' placeholder='administrator' required>
        </div>
        <div>
            <label>Password:</label>
            <input type='password' id='testPassword' placeholder='admin123' required>
        </div>
        <button type='submit'>Test Login</button>
        <button type='button' onclick='fillAdmin()'>Fill Admin</button>
        <button type='button' onclick='fillCustomer()'>Fill Customer</button>
    </form>
    
    <div id='testResult' class='test-result'></div>
</div>";

// 4. Guaranteed Credentials
echo "<div class='status info'>
    <h3>🔑 GUARANTEED CREDENTIALS</h3>
    <p><strong>Admin:</strong> administrator / admin123</p>
    <p><strong>Customer:</strong> customer_user / customer456</p>
    <p><strong>Backup Admin:</strong> fashionadmin / fashion2024</p>
    <p><strong>Backup Customer:</strong> shopper / shop2024</p>
</div>";

// 5. Quick Actions
echo "<h2>🚀 Quick Actions</h2>";
echo "<p><a href='index.html' style='background: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>🏠 Go to Home Page</a></p>";
echo "<p><a href='login.html' style='background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>🔐 Go to Login Page</a></p>";
echo "<p><a href='system_check.php' style='background: #6c757d; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>🔧 System Status</a></p>";

echo "<script>
function fillAdmin() {
    document.getElementById('testUsername').value = 'administrator';
    document.getElementById('testPassword').value = 'admin123';
}

function fillCustomer() {
    document.getElementById('testUsername').value = 'customer_user';
    document.getElementById('testPassword').value = 'customer456';
}

function testLogin(username) {
    document.getElementById('testUsername').value = username;
    // You'll need to know the password for each user
    const passwords = {
        'administrator': 'admin123',
        'fashionadmin': 'fashion2024',
        'admin': 'password123',
        'customer_user': 'customer456',
        'shopper': 'shop2024',
        'customer': 'customer123'
    };
    document.getElementById('testPassword').value = passwords[username] || '';
}

document.getElementById('testLoginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('testUsername').value;
    const password = document.getElementById('testPassword').value;
    const resultDiv = document.getElementById('testResult');
    
    resultDiv.innerHTML = '<div class=\"status info\">Testing login...</div>';
    
    fetch('php/login.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'username=' + encodeURIComponent(username) + '&password=' + encodeURIComponent(password)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            resultDiv.innerHTML = '<div class=\"status success\">✅ Login Successful!<br>Role: ' + data.role + '<br>Redirect: ' + data.redirect + '</div>';
        } else {
            resultDiv.innerHTML = '<div class=\"status error\">❌ Login Failed: ' + data.message + '</div>';
        }
    })
    .catch(error => {
        resultDiv.innerHTML = '<div class=\"status error\">❌ Network Error: ' + error.message + '</div>';
        console.error('Login test error:', error);
    });
});
</script>";

echo "</div></body></html>";
?>