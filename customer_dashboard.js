document.addEventListener('DOMContentLoaded', function() {
    loadCustomerDashboardData();
    loadRecentOrders();
    loadFeaturedProducts();
});

function loadCustomerDashboardData() {
    fetch('php/customer_dashboard_data.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                updateCustomerStats(data.stats);
            } else {
                console.error('Failed to load customer dashboard data');
                loadDemoCustomerData();
            }
        })
        .catch(error => {
            console.error('Error loading customer dashboard data:', error);
            loadDemoCustomerData();
        });
}

function updateCustomerStats(stats) {
    document.getElementById('totalOrders').textContent = stats.totalOrders || 0;
    document.getElementById('pendingOrders').textContent = stats.pendingOrders || 0;
    document.getElementById('completedOrders').textContent = stats.completedOrders || 0;
    document.getElementById('totalSpent').textContent = 'ETB' + (stats.totalSpent || 0).toLocaleString();
}

function loadRecentOrders() {
    fetch('php/customer_orders.php?recent=5')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayRecentOrders(data.orders);
            } else {
                displayDemoOrders();
            }
        })
        .catch(error => {
            console.error('Error loading recent orders:', error);
            displayDemoOrders();
        });
}

function displayRecentOrders(orders) {
    const tbody = document.getElementById('recentOrdersBody');
    
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">No orders found</td></tr>';
        return;
    }
    
    tbody.innerHTML = orders.map(order => `
        <tr>
            <td>#${order.id}</td>
            <td>${formatDate(order.created_at)}</td>
            <td>${order.items_count} items</td>
            <td>ETB${parseFloat(order.total).toFixed(2)}</td>
            <td>
                <span class="order-status status-${order.status}">
                    ${order.status}
                </span>
            </td>
            <td>
                <button class="btn btn-primary" onclick="viewOrder(${order.id})">View</button>
            </td>
        </tr>
    `).join('');
}

function loadFeaturedProducts() {
    fetch('php/get_products.php?featured=6')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayFeaturedProducts(data.products.slice(0, 6));
            } else {
                displayDemoFeaturedProducts();
            }
        })
        .catch(error => {
            console.error('Error loading featured products:', error);
            displayDemoFeaturedProducts();
        });
}

function displayFeaturedProducts(products) {
    const container = document.getElementById('featuredProducts');
    
    container.innerHTML = products.map(product => `
        <div class="product-card" onclick="viewProduct(${product.id})">
            <div class="product-image">
                <img src="${product.image || 'images/no-image.png'}" alt="${product.name}" 
                     onerror="this.src='images/no-image.png'">
            </div>
            <div class="product-card-body">
                <h3>${product.name}</h3>
                <p class="product-category">${product.category}</p>
                <p class="product-price">ETB${parseFloat(product.price).toFixed(2)}</p>
                <p class="product-stock ${getStockClass(product.stock)}">
                    ${getStockText(product.stock)}
                </p>
            </div>
        </div>
    `).join('');
}

function getStockClass(stock) {
    if (stock === 0) return 'stock-out';
    if (stock < 10) return 'stock-low';
    return 'stock-available';
}

function getStockText(stock) {
    if (stock === 0) return 'Out of Stock';
    if (stock < 10) return `Low Stock (${stock} left)`;
    return `In Stock (${stock} available)`;
}

function viewProduct(productId) {
    window.location.href = `customer_products.html?product=${productId}`;
}

function viewOrder(orderId) {
    window.location.href = `customer_orders.html?order=${orderId}`;
}

function loadDemoCustomerData() {
    updateCustomerStats({
        totalOrders: 12,
        pendingOrders: 2,
        completedOrders: 10,
        totalSpent: 2450.75
    });
}

function displayDemoOrders() {
    const demoOrders = [
        {
            id: 1001,
            created_at: new Date().toISOString(),
            items_count: 3,
            total: 1299.97,
            status: 'pending'
        },
        {
            id: 1000,
            created_at: new Date(Date.now() - 86400000).toISOString(),
            items_count: 1,
            total: 999.99,
            status: 'shipped'
        },
        {
            id: 999,
            created_at: new Date(Date.now() - 172800000).toISOString(),
            items_count: 2,
            total: 179.98,
            status: 'delivered'
        }
    ];
    
    displayRecentOrders(demoOrders);
}

function displayDemoFeaturedProducts() {
    const demoProducts = [
        {
            id: 1,
            name: 'Classic White T-Shirt',
            category: 'Men\'s Clothing',
            price: 19.99,
            stock: 150,
            image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
        },
        {
            id: 2,
            name: 'Floral Summer Dress',
            category: 'Women\'s Clothing',
            price: 89.99,
            stock: 45,
            image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
        },
        {
            id: 3,
            name: 'Running Shoes',
            category: 'Footwear',
            price: 129.99,
            stock: 75,
            image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
        }
    ];
    
    displayFeaturedProducts(demoProducts);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}