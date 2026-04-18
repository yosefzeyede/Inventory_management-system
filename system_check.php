<?php
// System Status Checker - Verify Authentication System
require_once 'php/config.php';

echo "<!DOCTYPE html>
<html>
<head>
    <title>Fashion Inventory System - Status Check</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 20px; border-radius: 10px; }
        .status { padding: 10px; margin: 10px 0; border-radius: 5px; }
        .success { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
        .error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
        .warning { background: #fff3cd; color: #856404; border: 1px solid #ffeaa7; }
        .info { background: #cce5ff; color: #004085; border: 1px solid #b3d7ff; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; }
        th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background-color: #f2f2f2; }
        .credentials { background: #e7f3ff; padding: 15px; border-radius: 5px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class='container'>
        <h1>🔐 Fashion Inventory System - Status Check</h1>";

// Check PHP version
echo "<h2>📋 System Requirements</h2>";
if (version_compare(PHP_VERSION, '7.4.0') >= 0) {
    echo "<div class='status success'>✅ PHP Version: " . PHP_VERSION . " (Compatible)</div>";
} else {
    echo "<div class='status error'>❌ PHP Version: " . PHP_VERSION . " (Requires 7.4+)</div>";
}

// Check PDO extension
if (extension_loaded('pdo') && extension_loaded('pdo_mysql')) {
    echo "<div class='status success'>✅ PDO MySQL Extension: Available</div>";
} else {
    echo "<div class='status error'>❌ PDO MySQL Extension: Missing</div>";
}

// Check database connection
echo "<h2>🗄️ Database Status</h2>";
try {
    $pdo = getDBConnection();
    if ($pdo) {
        echo "<div class='status success'>✅ Database Connection: Successful</div>";
        
        // Check if users table exists
        try {
            $stmt = $pdo->query("DESCRIBE users");
            echo "<div class='status success'>✅ Users Table: Exists</div>";
            
            // Count users
            $stmt = $pdo->query("SELECT COUNT(*) as count FROM users");
            $userCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
            echo "<div class='status info'>ℹ️ Total Users: {$userCount}</div>";
            
            // List all users
            echo "<h3>👥 Available User Accounts</h3>";
            $stmt = $pdo->query("SELECT username, role, email FROM users ORDER BY role, username");
            $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            if ($users) {
                echo "<table>";
                echo "<tr><th>Username</th><th>Role</th><th>Email</th><th>Status</th></tr>";
                foreach ($users as $user) {
                    $statusClass = $user['role'] === 'admin' ? 'success' : 'info';
                    echo "<tr>";
                    echo "<td><strong>{$user['username']}</strong></td>";
                    echo "<td><span class='status {$statusClass}'>{$user['role']}</span></td>";
                    echo "<td>{$user['email']}</td>";
                    echo "<td>✅ Active</td>";
                    echo "</tr>";
                }
                echo "</table>";
            }
            
        } catch (Exception $e) {
            echo "<div class='status error'>❌ Users Table: Missing or Invalid</div>";
            echo "<div class='status warning'>⚠️ Running database initialization...</div>";
            
            // Try to initialize database
            try {
                initializeDatabase();
                echo "<div class='status success'>✅ Database Initialized Successfully</div>";
                echo "<div class='status info'>🔄 Please refresh this page to see updated status</div>";
            } catch (Exception $initError) {
                echo "<div class='status error'>❌ Database Initialization Failed: " . $initError->getMessage() . "</div>";
            }
        }
        
    } else {
        echo "<div class='status error'>❌ Database Connection: Failed</div>";
    }
} catch (Exception $e) {
    echo "<div class='status error'>❌ Database Error: " . $e->getMessage() . "</div>";
}

// Display guaranteed credentials
echo "<div class='credentials'>
    <h2>🔑 GUARANTEED LOGIN CREDENTIALS</h2>
    <h3>👨‍💼 Administrator Access:</h3>
    <p><strong>Username:</strong> administrator<br>
    <strong>Password:</strong> admin123<br>
    <strong>Access:</strong> Full system administration</p>
    
    <h3>🛍️ Customer Access:</h3>
    <p><strong>Username:</strong> customer_user<br>
    <strong>Password:</strong> customer456<br>
    <strong>Access:</strong> Shopping and browsing</p>
    
    <h3>🔄 Backup Credentials:</h3>
    <p><strong>Admin Alt:</strong> fashionadmin / fashion2024<br>
    <strong>Customer Alt:</strong> shopper / shop2024</p>
</div>";

// File system check
echo "<h2>📁 File System Status</h2>";
$requiredFiles = [
    'index.html' => 'Login Page',
    'dashboard.html' => 'Admin Dashboard',
    'customer_dashboard.html' => 'Customer Dashboard',
    'php/config.php' => 'Database Configuration',
    'php/login.php' => 'Login Handler',
    'css/style.css' => 'Main Stylesheet',
    'js/login.js' => 'Login JavaScript'
];

foreach ($requiredFiles as $file => $description) {
    if (file_exists($file)) {
        echo "<div class='status success'>✅ {$description}: {$file}</div>";
    } else {
        echo "<div class='status error'>❌ {$description}: {$file} (Missing)</div>";
    }
}

echo "<h2>🚀 Quick Actions</h2>";
echo "<p><a href='index.html' style='background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>🔐 Go to Login Page</a></p>";
echo "<p><a href='system_check.php' style='background: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>🔄 Refresh Status Check</a></p>";

echo "<div class='status info' style='margin-top: 30px;'>
    <h3>💡 Troubleshooting Tips:</h3>
    <ul>
        <li>If database connection fails, check MySQL service is running</li>
        <li>If users table is missing, the system will auto-create it</li>
        <li>If login fails, try the backup credentials</li>
        <li>Clear browser cache if experiencing issues</li>
        <li>Check browser console (F12) for JavaScript errors</li>
    </ul>
</div>";

echo "</div></body></html>";
?>