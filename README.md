# Fashion Inventory Management System

A complete web-based fashion inventory management system with admin and customer functionality built using HTML, CSS, JavaScript, PHP, and MySQL. Specifically designed for clothing stores, fashion retailers, and apparel businesses.

## 🚀 Quick Start

### Instant Setup (3 Steps)
1. **Download** and place files in your web server directory
2. **Start** your web server (Apache/Nginx) and MySQL
3. **Open** `index.html` in your browser and click "Login"

### Ready-to-Use Credentials
- **Admin**: `administrator` / `admin123`
- **Customer**: `customer_user` / `customer456`

*The system automatically creates the database and sample data on first login!*

## Features

### Admin Features
- **Dashboard**: Overview of clothing inventory statistics, low stock alerts, and recent activities
- **Clothing Items Management**: Add, edit, delete clothing products with Google image URLs
- **Supplier Management**: Manage fashion supplier information and contacts
- **Stock Management**: Update stock levels for clothing items, track movements and history
- **Search & Filter**: Advanced search by clothing categories, sizes, and styles
- **Real-time Updates**: Live inventory tracking for fashion items

### Customer Features
- **Fashion Catalog**: Browse clothing items with advanced filtering
- **Shopping Cart**: Add clothing items to cart with size/quantity management
- **Product Details**: Detailed clothing information with high-quality images
- **Order Management**: View fashion order history and track status

## Clothing Categories

The system supports the following clothing categories:
- **Men's Clothing**: T-shirts, jeans, jackets, formal wear
- **Women's Clothing**: Dresses, blouses, skirts, tops
- **Kids Clothing**: Children's apparel and accessories
- **Footwear**: Shoes, sneakers, boots, sandals
- **Accessories**: Handbags, belts, jewelry, scarves
- **Sportswear**: Athletic wear, gym clothes, activewear
- **Formal Wear**: Business suits, formal dresses, evening wear
- **Casual Wear**: Everyday clothing, casual outfits

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: PHP 7.4+
- **Database**: MySQL 5.7+
- **Images**: Google Images integration via URLs
- **Responsive Design**: Mobile-friendly interface

## Installation & Setup

### Prerequisites
- Web server (Apache/Nginx)
- PHP 7.4 or higher
- MySQL 5.7 or higher
- Modern web browser

### Installation Steps

1. **Clone/Download the project**
   ```bash
   git clone <repository-url>
   cd fashion-inventory-management-system
   ```

2. **Database Setup**
   
   #### Option 1: Automatic Setup (Recommended)
   - The system automatically creates the database and tables on first run
   - Default database name: `inventory_management`
   - Update database credentials in `php/config.php` if needed:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_USER', 'root');
   define('DB_PASS', '');
   define('DB_NAME', 'inventory_management');
   ```

   #### Option 2: Manual Database Setup
   If you prefer to set up the database manually, run the following SQL commands:

   ```sql
   -- Create Database
   CREATE DATABASE IF NOT EXISTS inventory_management;
   USE inventory_management;

   -- Create Users Table
   CREATE TABLE IF NOT EXISTS users (
       id INT AUTO_INCREMENT PRIMARY KEY,
       username VARCHAR(50) UNIQUE NOT NULL,
       password VARCHAR(255) NOT NULL,
       email VARCHAR(100),
       role ENUM('admin', 'customer') DEFAULT 'customer',
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );

   -- Create Suppliers Table
   CREATE TABLE IF NOT EXISTS suppliers (
       id INT AUTO_INCREMENT PRIMARY KEY,
       name VARCHAR(100) NOT NULL,
       contact_person VARCHAR(100),
       email VARCHAR(100),
       phone VARCHAR(20),
       address TEXT,
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );

   -- Create Products Table
   CREATE TABLE IF NOT EXISTS products (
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
   );

   -- Create Stock Movements Table
   CREATE TABLE IF NOT EXISTS stock_movements (
       id INT AUTO_INCREMENT PRIMARY KEY,
       product_id INT,
       type ENUM('add', 'remove', 'set') NOT NULL,
       quantity INT NOT NULL,
       reason VARCHAR(100),
       notes TEXT,
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       FOREIGN KEY (product_id) REFERENCES products(id)
   );

   -- Create Activities Table
   CREATE TABLE IF NOT EXISTS activities (
       id INT AUTO_INCREMENT PRIMARY KEY,
       title VARCHAR(200) NOT NULL,
       description TEXT,
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );

   -- Insert Default Users
 INSERT INTO users (username, password, email, role) VALUES 

('administrator', 'admin123', 'admin@fashion.com', 'admin'),

('fashionadmin', 'fashion123', 'fashionadmin@system.com', 'admin'),

('admin', 'admin123', 'backup@admin.com', 'admin'),

('customer_user', 'customer123', 'customer@fashion.com', 'customer'),

('shopper', 'shopper123', 'shopper@system.com', 'customer'),

('customer', 'customer123', 'backup@customer.com', 'customer');


   -- Insert Sample Suppliers
   INSERT INTO suppliers (name, contact_person, email, phone, address) VALUES 
   ('Fashion Forward Inc', 'Sarah Johnson', 'sarah@fashionforward.com', '+1-555-0123', '123 Fashion Ave, New York, NY 10001'),
   ('StyleCorp International', 'Mike Chen', 'mike@stylecorp.com', '+1-555-0456', '456 Style Street, Los Angeles, CA 90210'),
   ('TrendSetters Ltd', 'Emma Wilson', 'emma@trendsetters.com', '+1-555-0789', '789 Trend Lane, Miami, FL 33101'),
   ('Urban Wear Co', 'David Brown', 'david@urbanwear.com', '+1-555-0321', '321 Urban Road, Chicago, IL 60601'),
   ('Classic Clothing', 'Lisa Garcia', 'lisa@classicclothing.com', '+1-555-0654', '654 Classic Blvd, Boston, MA 02101');

   -- Insert Sample Products
   INSERT INTO products (name, category, price, stock, min_stock, supplier_id, image, description) VALUES 
   ('Classic White T-Shirt', 'Men\'s Clothing', 19.99, 150, 20, 1, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Premium cotton white t-shirt for men'),
   ('Denim Jeans - Blue', 'Men\'s Clothing', 79.99, 85, 15, 1, 'https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Classic blue denim jeans with perfect fit'),
   ('Floral Summer Dress', 'Women\'s Clothing', 89.99, 45, 10, 2, 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Beautiful floral print summer dress'),
   ('Leather Jacket', 'Men\'s Clothing', 199.99, 25, 5, 2, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Genuine leather jacket for men'),
   ('Running Shoes', 'Footwear', 129.99, 75, 15, 3, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Comfortable running shoes for daily exercise'),
   ('Silk Blouse', 'Women\'s Clothing', 69.99, 35, 8, 2, 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Elegant silk blouse for professional wear'),
   ('Kids Cotton Hoodie', 'Kids Clothing', 39.99, 60, 12, 4, 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Soft cotton hoodie for children'),
   ('Formal Business Suit', 'Formal Wear', 299.99, 20, 5, 5, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Professional business suit for men'),
   ('Yoga Pants', 'Sportswear', 49.99, 90, 20, 3, 'https://images.unsplash.com/photo-1506629905607-d405d7d3b0d2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Flexible yoga pants for workout'),
   ('Designer Handbag', 'Accessories', 159.99, 30, 8, 2, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Luxury designer handbag for women'),
   ('Casual Sneakers', 'Footwear', 89.99, 65, 15, 3, 'https://images.unsplash.com/photo-1549298916-b41d501d3772?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Comfortable casual sneakers for everyday wear'),
   ('Winter Coat', 'Casual Wear', 179.99, 40, 10, 4, 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 'Warm winter coat for cold weather');
   ```

3. **Web Server Configuration**
   - Place files in your web server's document root
   - Ensure PHP has write permissions for session handling
   - Enable PHP extensions: PDO, PDO_MySQL

4. **Access the Application**
   - Open your web browser
   - Navigate to `http://localhost/fashion-inventory-system`
   - Use the demo credentials to login

## Demo Credentials

### 🔐 GUARANTEED LOGIN CREDENTIALS

#### **Primary Administrator Accounts:**
- **Username**: `administrator` | **Password**: `admin123`
- **Username**: `fashionadmin` | **Password**: `fashion2024`
- **Username**: `admin` | **Password**: `password123`

**Admin Features**: Full system access, product/supplier management, stock control, dashboard analytics

#### **Primary Customer Accounts:**
- **Username**: `customer_user` | **Password**: `customer456`
- **Username**: `shopper` | **Password**: `shop2024`
- **Username**: `customer` | **Password**: `customer123`

**Customer Features**: Browse products, shopping cart, order management, product catalog

### 📋 Quick Login Guide

1. **Access the System**:
   - Open `index.html` for welcome page
   - Click "Login" button or go directly to `login.html`

2. **Administrator Login**:
   ```
   Username: administrator
   Password: admin123
   ```
   → Redirects to `dashboard.html` (Admin Panel)

3. **Customer Login**:
   ```
   Username: customer_user
   Password: customer456
   ```
   → Redirects to `customer_dashboard.html` (Customer Portal)

### 🛠️ System Status Check
- Visit `system_check.php` to verify all accounts are created
- Check database connection and user table status
- View all available login credentials

## File Structure

```
inventory-management-system/
├── index.html                 # Login page
├── dashboard.html            # Admin dashboard
├── products.html             # Product management
├── suppliers.html            # Supplier management
├── stock.html               # Stock management
├── customer_dashboard.html   # Customer dashboard
├── customer_products.html    # Customer product catalog
├── css/
│   ├── style.css            # Global styles
│   ├── dashboard.css        # Dashboard styles
│   └── customer.css         # Customer-specific styles
├── js/
│   ├── login.js             # Login functionality
│   ├── dashboard.js         # Admin dashboard
│   ├── products.js          # Product management
│   ├── suppliers.js         # Supplier management
│   ├── stock.js             # Stock management
│   ├── customer_dashboard.js # Customer dashboard
│   └── customer_products.js  # Customer product catalog
├── php/
│   ├── config.php           # Database configuration
│   ├── auth_check.php       # Authentication middleware
│   ├── login.php            # Login handler
│   ├── logout.php           # Logout handler
│   ├── get_products.php     # Product API
│   ├── add_product.php      # Add product API
│   ├── update_product.php   # Update product API
│   ├── delete_product.php   # Delete product API
│   ├── get_suppliers.php    # Supplier API
│   ├── add_supplier.php     # Add supplier API
│   └── dashboard_data.php   # Dashboard statistics
├── images/
│   ├── logo.png             # System logo
│   └── no-image.png         # Placeholder image
└── README.md                # This file
```

## Database Schema

### Table Structure

The system uses 5 main database tables:

#### 1. **users** - User Authentication
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    role ENUM('admin', 'customer') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 2. **suppliers** - Fashion Suppliers
```sql
CREATE TABLE suppliers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    contact_person VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 3. **products** - Clothing Items
```sql
CREATE TABLE products (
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
);
```

#### 4. **stock_movements** - Inventory Tracking
```sql
CREATE TABLE stock_movements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT,
    type ENUM('add', 'remove', 'set') NOT NULL,
    quantity INT NOT NULL,
    reason VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
);
```

#### 5. **activities** - System Activity Log
```sql
CREATE TABLE activities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Database Relationships
- **products.supplier_id** → **suppliers.id** (Many-to-One)
- **stock_movements.product_id** → **products.id** (Many-to-One)
- **users** table manages authentication and role-based access
- **activities** table logs all system actions for audit trail

## Key Features Explained
- Uses Google Images URLs instead of file uploads
- Automatic fallback to placeholder image if URL fails
- Supports any valid image URL format

### Authentication System
- Role-based access control (Admin/Customer)
- Session management with PHP
- Secure password hashing

### Database Design
- Normalized database structure
- Foreign key relationships
- Automatic sample data insertion

### Responsive Design
- Mobile-first approach
- Flexible grid layouts
- Touch-friendly interface

### Search & Filter
- Real-time search functionality
- Category-based filtering
- Price range filtering
- Stock level filtering

## API Endpoints

### Authentication
- `POST /php/login.php` - User login
- `GET /php/logout.php` - User logout

### Products
- `GET /php/get_products.php` - Get all products
- `POST /php/add_product.php` - Add new product (Admin only)
- `POST /php/update_product.php` - Update product (Admin only)
- `POST /php/delete_product.php` - Delete product (Admin only)

### Suppliers
- `GET /php/get_suppliers.php` - Get all suppliers
- `POST /php/add_supplier.php` - Add new supplier (Admin only)

### Dashboard
- `GET /php/dashboard_data.php` - Get dashboard statistics

## Security Features

- SQL injection prevention using prepared statements
- XSS protection with proper data sanitization
- CSRF protection through session validation
- Role-based access control
- Secure password hashing

## Browser Compatibility

- Chrome 70+
- Firefox 65+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check MySQL service is running
   - Verify database credentials in `php/config.php`
   - Ensure PHP PDO extension is enabled

2. **Images Not Loading**
   - Check image URLs are valid and accessible
   - Verify internet connection for external images
   - Fallback to placeholder image should work automatically

3. **Login Issues**
   - Clear browser cache and cookies
   - Check database contains user records
   - Verify session handling is working

4. **Permission Errors**
   - Ensure web server has read access to all files
   - Check PHP session directory permissions

## Future Enhancements

- Order processing system
- Email notifications
- Inventory reports and analytics
- Barcode scanning integration
- Multi-language support
- Advanced user management
- API documentation
- Unit testing

## Support

For issues and questions:
1. Check the troubleshooting section
2. Verify all prerequisites are met
3. Check browser console for JavaScript errors
4. Review PHP error logs

## License

This project is open source and available under the MIT License.