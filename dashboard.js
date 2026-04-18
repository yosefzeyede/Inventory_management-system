document.addEventListener('DOMContentLoaded', function() {
    loadDashboardData();
    loadRecentActivities();
    loadLowStockAlerts();
});

function loadDashboardData() {
    fetch('php/dashboard_data.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                updateDashboardStats(data.stats);
            } else {
                console.error('Failed to load dashboard data');
            }
        })
        .catch(error => {
            console.error('Error loading dashboard data:', error);
            // Load demo data if API fails
            loadDemoData();
        });
}

function updateDashboardStats(stats) {
    document.getElementById('totalProducts').textContent = stats.totalProducts || 0;
    document.getElementById('lowStock').textContent = stats.lowStock || 0;
    document.getElementById('totalSuppliers').textContent = stats.totalSuppliers || 0;
    document.getElementById('totalValue').textContent = 'ETB' + (stats.totalValue || 0).toLocaleString();
}

function loadRecentActivities() {
    fetch('php/recent_activities.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayRecentActivities(data.activities);
            }
        })
        .catch(error => {
            console.error('Error loading recent activities:', error);
            displayDemoActivities();
        });
}

function displayRecentActivities(activities) {
    const container = document.getElementById('recentActivities');
    
    if (activities.length === 0) {
        container.innerHTML = '<p>No recent activities</p>';
        return;
    }
    
    container.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <h4>${activity.title}</h4>
            <p>${activity.description} - ${formatDate(activity.date)}</p>
        </div>
    `).join('');
}

function loadLowStockAlerts() {
    fetch('php/low_stock_alerts.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayLowStockAlerts(data.alerts);
            }
        })
        .catch(error => {
            console.error('Error loading low stock alerts:', error);
            displayDemoAlerts();
        });
}

function displayLowStockAlerts(alerts) {
    const container = document.getElementById('lowStockAlert');
    
    if (alerts.length === 0) {
        container.innerHTML = '<p>No low stock alerts</p>';
        return;
    }
    
    container.innerHTML = alerts.map(alert => `
        <div class="alert-item">
            <h4>${alert.product_name}</h4>
            <p>Current stock: ${alert.current_stock} | Minimum required: ${alert.min_stock}</p>
        </div>
    `).join('');
}

function loadDemoData() {
    // Demo data for when PHP backend is not available
    updateDashboardStats({
        totalProducts: 156,
        lowStock: 8,
        totalSuppliers: 23,
        totalValue: 45670
    });
}

function displayDemoActivities() {
    const demoActivities = [
        {
            title: 'Stock Updated',
            description: 'iPhone 13 stock increased by 50 units',
            date: new Date().toISOString()
        },
        {
            title: 'New Product Added',
            description: 'Samsung Galaxy S23 added to inventory',
            date: new Date(Date.now() - 3600000).toISOString()
        },
        {
            title: 'Supplier Updated',
            description: 'TechCorp contact information updated',
            date: new Date(Date.now() - 7200000).toISOString()
        }
    ];
    
    displayRecentActivities(demoActivities);
}

function displayDemoAlerts() {
    const demoAlerts = [
        {
            product_name: 'Cotton T-Shirt',
            current_stock: 5,
            min_stock: 10
        },
        {
            product_name: 'Denim Jeans',
            current_stock: 2,
            min_stock: 5
        },
        {
            product_name: 'Canvas Shoes',
            current_stock: 8,
            min_stock: 15
        }
    ];
    
    displayLowStockAlerts(demoAlerts);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}