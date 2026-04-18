<?php
// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'inventory_management');

// Create database connection
function getDBConnection() {
    try {
        $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME, DB_USER, DB_PASS);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        return $pdo;
    } catch(PDOException $e) {
        error_log("Connection failed: " . $e->getMessage());
        return null;
    }
}

// Initialize database and tables
function initializeDatabase() {
    try {
        // Create database if it doesn't exist
        $pdo = new PDO("mysql:host=" . DB_HOST, DB_USER, DB_PASS);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        
        $pdo->exec("CREATE DATABASE IF NOT EXISTS " . DB_NAME);
        $pdo->exec("USE " . DB_NAME);
        
        // Create tables
        $tables = [
            "CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                email VARCHAR(100),
                role ENUM('admin', 'customer') DEFAULT 'customer',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )",
            
            "CREATE TABLE IF NOT EXISTS suppliers (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                contact_person VARCHAR(100),
                email VARCHAR(100),
                phone VARCHAR(20),
                address TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )",
            
            "CREATE TABLE IF NOT EXISTS products (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                category VARCHAR(50),
                price DECIMAL(10,2),
                stock INT DEFAULT 0,
                min_stock INT DEFAULT 10,
                supplier_id INT,
                image VARCHAR(255),
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
            )",
            
            "CREATE TABLE IF NOT EXISTS stock_movements (
                id INT AUTO_INCREMENT PRIMARY KEY,
                product_id INT,
                type ENUM('add', 'remove', 'set') NOT NULL,
                quantity INT NOT NULL,
                reason VARCHAR(100),
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products(id)
            )",
            
            "CREATE TABLE IF NOT EXISTS activities (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(200) NOT NULL,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )"
        ];
        
        foreach ($tables as $table) {
            $pdo->exec($table);
        }
        
        // Insert multiple admin users for guarantee
        $adminUsers = [
            ['administrator', 'admin123', 'admin@fashion.com'],
            ['fashionadmin', 'fashion2024', 'fashionadmin@system.com'],
            ['admin', 'password123', 'backup@admin.com']
        ];
        
        foreach ($adminUsers as $user) {
            $stmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE username = ?");
            $stmt->execute([$user[0]]);
            if ($stmt->fetchColumn() == 0) {
                $stmt = $pdo->prepare("INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, ?)");
                $stmt->execute([$user[0], password_hash($user[1], PASSWORD_DEFAULT), $user[2], 'admin']);
            }
        }
        
        // Insert multiple customer users for guarantee
        $customerUsers = [
            ['customer_user', 'customer456', 'customer@fashion.com'],
            ['shopper', 'shop2024', 'shopper@system.com'],
            ['customer', 'customer123', 'backup@customer.com']
        ];
        
        foreach ($customerUsers as $user) {
            $stmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE username = ?");
            $stmt->execute([$user[0]]);
            if ($stmt->fetchColumn() == 0) {
                $stmt = $pdo->prepare("INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, ?)");
                $stmt->execute([$user[0], password_hash($user[1], PASSWORD_DEFAULT), $user[2], 'customer']);
            }
        }
        
        // Insert sample data if tables are empty
        insertSampleData($pdo);
        
        return true;
    } catch(PDOException $e) {
        error_log("Database initialization failed: " . $e->getMessage());
        return false;
    }
}

function insertSampleData($pdo) {
    // Check if suppliers table is empty
    $stmt = $pdo->query("SELECT COUNT(*) FROM suppliers");
    if ($stmt->fetchColumn() == 0) {
        $suppliers = [
            ['Fashion Forward Inc', 'Sarah Johnson', 'sarah@fashionforward.com', '+1-555-0123', '123 Fashion Ave, New York, NY 10001'],
            ['StyleCorp International', 'Mike Chen', 'mike@stylecorp.com', '+1-555-0456', '456 Style Street, Los Angeles, CA 90210'],
            ['TrendSetters Ltd', 'Emma Wilson', 'emma@trendsetters.com', '+1-555-0789', '789 Trend Lane, Miami, FL 33101'],
            ['Urban Wear Co', 'David Brown', 'david@urbanwear.com', '+1-555-0321', '321 Urban Road, Chicago, IL 60601'],
            ['Classic Clothing', 'Lisa Garcia', 'lisa@classicclothing.com', '+1-555-0654', '654 Classic Blvd, Boston, MA 02101']
        ];
        
        $stmt = $pdo->prepare("INSERT INTO suppliers (name, contact_person, email, phone, address) VALUES (?, ?, ?, ?, ?)");
        foreach ($suppliers as $supplier) {
            $stmt->execute($supplier);
        }
    }
    
    // Check if products table is empty
    $stmt = $pdo->query("SELECT COUNT(*) FROM products");
    if ($stmt->fetchColumn() == 0) {
        $products = [
            ['Classic White T-Shirt', 'Men\'s Clothing', 19.99, 150, 20, 1, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Premium cotton white t-shirt for men'],
            ['Denim Jeans - Blue', 'Men\'s Clothing', 79.99, 85, 15, 1, 'https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Classic blue denim jeans with perfect fit'],
            ['Floral Summer Dress', 'Women\'s Clothing', 89.99, 45, 10, 2, 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Beautiful floral print summer dress'],
            ['Leather Jacket', 'Men\'s Clothing', 199.99, 25, 5, 2, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Genuine leather jacket for men'],
            ['Running Shoes', 'Footwear', 129.99, 75, 15, 3, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Comfortable running shoes for daily exercise'],
            ['Silk Blouse', 'Women\'s Clothing', 69.99, 35, 8, 2, 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Elegant silk blouse for professional wear'],
            ['Kids Cotton Hoodie', 'Kids Clothing', 39.99, 60, 12, 4, 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Soft cotton hoodie for children'],
            ['Formal Business Suit', 'Formal Wear', 299.99, 20, 5, 5, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Professional business suit for men'],
            ['Yoga Pants', 'Sportswear', 49.99, 90, 20, 3, 'https://images.unsplash.com/photo-1506629905607-d405d7d3b0d2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Flexible yoga pants for workout'],
            ['Designer Handbag', 'Accessories', 159.99, 30, 8, 2, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Luxury designer handbag for women'],
            ['Casual Sneakers', 'Footwear', 89.99, 65, 15, 3, 'https://images.unsplash.com/photo-1549298916-b41d501d3772?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Comfortable casual sneakers for everyday wear'],
            ['Winter Coat', 'Casual Wear', 179.99, 40, 10, 4, 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Warm winter coat for cold weather']
        ];
        
        $stmt = $pdo->prepare("INSERT INTO products (name, category, price, stock, min_stock, supplier_id, image, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        foreach ($products as $product) {
            $stmt->execute($product);
        }
    }
}

// Initialize database on first load
initializeDatabase();
?>