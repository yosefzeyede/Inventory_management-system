document.addEventListener('DOMContentLoaded', function() {
    // Set default dates
    const today = new Date();
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
    
    document.getElementById('dateFrom').value = lastMonth.toISOString().split('T')[0];
    document.getElementById('dateTo').value = today.toISOString().split('T')[0];
    
    // Load initial report
    updateReportData();
});

function updateReportData() {
    const reportType = document.getElementById('reportType').value;
    const dateFrom = document.getElementById('dateFrom').value;
    const dateTo = document.getElementById('dateTo').value;
    const category = document.getElementById('categoryFilter').value;
    
    // Update report title
    updateReportTitle(reportType);
    
    // Load report data based on type
    switch(reportType) {
        case 'inventory':
            loadInventoryReport(category);
            break;
        case 'low_stock':
            loadLowStockReport(category);
            break;
        case 'supplier':
            loadSupplierReport();
            break;
        case 'category':
            loadCategoryReport();
            break;
        case 'value':
            loadValueReport(category);
            break;
        default:
            loadInventoryReport(category);
    }
}

function updateReportTitle(reportType) {
    const titles = {
        'inventory': 'Inventory Summary Report',
        'low_stock': 'Low Stock Alert Report',
        'supplier': 'Supplier Performance Report',
        'category': 'Category Analysis Report',
        'value': 'Inventory Value Report'
    };
    
    document.getElementById('reportTitle').textContent = titles[reportType] || 'Report';
}

function loadInventoryReport(category) {
    // Update table headers
    const tableHead = document.getElementById('reportTableHead');
    tableHead.innerHTML = `
        <tr>
            <th>Item Name</th>
            <th>Category</th>
            <th>Current Stock</th>
            <th>Unit Price</th>
            <th>Total Value</th>
            <th>Status</th>
        </tr>
    `;
    
    // Load data (demo data for now)
    const demoData = [
        {
            name: 'Classic White T-Shirt',
            category: 'Men\'s Clothing',
            stock: 150,
            price: 19.99,
            status: 'Good Stock'
        },
        {
            name: 'Denim Jeans - Blue',
            category: 'Men\'s Clothing',
            stock: 85,
            price: 79.99,
            status: 'Good Stock'
        },
        {
            name: 'Cotton Summer Dress',
            category: 'Women\'s Clothing',
            stock: 45,
            price: 89.99,
            status: 'Medium Stock'
        },
        {
            name: 'Canvas Sneakers',
            category: 'Footwear',
            stock: 75,
            price: 129.99,
            status: 'Good Stock'
        },
        {
            name: 'Leather Handbag',
            category: 'Accessories',
            stock: 8,
            price: 159.99,
            status: 'Low Stock'
        }
    ];
    
    // Filter by category if selected
    const filteredData = category ? demoData.filter(item => item.category === category) : demoData;
    
    displayReportData(filteredData, 'inventory');
    updateSummaryStats(filteredData);
}

function loadLowStockReport(category) {
    const tableHead = document.getElementById('reportTableHead');
    tableHead.innerHTML = `
        <tr>
            <th>Item Name</th>
            <th>Category</th>
            <th>Current Stock</th>
            <th>Minimum Required</th>
            <th>Shortage</th>
            <th>Priority</th>
        </tr>
    `;
    
    const lowStockData = [
        {
            name: 'Leather Handbag',
            category: 'Accessories',
            stock: 8,
            minStock: 15,
            shortage: 7,
            priority: 'High'
        },
        {
            name: 'Winter Coat',
            category: 'Casual Wear',
            stock: 12,
            minStock: 20,
            shortage: 8,
            priority: 'Medium'
        },
        {
            name: 'Silk Blouse',
            category: 'Women\'s Clothing',
            stock: 5,
            minStock: 10,
            shortage: 5,
            priority: 'High'
        }
    ];
    
    const filteredData = category ? lowStockData.filter(item => item.category === category) : lowStockData;
    displayReportData(filteredData, 'low_stock');
    updateSummaryStats(filteredData);
}

function loadSupplierReport() {
    const tableHead = document.getElementById('reportTableHead');
    tableHead.innerHTML = `
        <tr>
            <th>Supplier Name</th>
            <th>Contact Person</th>
            <th>Products Supplied</th>
            <th>Total Value</th>
            <th>Performance</th>
            <th>Status</th>
        </tr>
    `;
    
    const supplierData = [
        {
            name: 'Fashion Forward Inc',
            contact: 'Sarah Johnson',
            products: 25,
            value: 15000,
            performance: 'Excellent',
            status: 'Active'
        },
        {
            name: 'StyleCorp International',
            contact: 'Mike Chen',
            products: 18,
            value: 12500,
            performance: 'Good',
            status: 'Active'
        },
        {
            name: 'TrendSetters Ltd',
            contact: 'Emma Wilson',
            products: 12,
            value: 8900,
            performance: 'Average',
            status: 'Active'
        }
    ];
    
    displayReportData(supplierData, 'supplier');
    updateSummaryStats(supplierData);
}

function loadCategoryReport() {
    const tableHead = document.getElementById('reportTableHead');
    tableHead.innerHTML = `
        <tr>
            <th>Category</th>
            <th>Total Items</th>
            <th>Total Stock</th>
            <th>Average Price</th>
            <th>Total Value</th>
            <th>Percentage</th>
        </tr>
    `;
    
    const categoryData = [
        {
            category: 'Men\'s Clothing',
            items: 45,
            stock: 320,
            avgPrice: 65.50,
            value: 20960,
            percentage: '40%'
        },
        {
            category: 'Women\'s Clothing',
            items: 38,
            stock: 240,
            avgPrice: 75.25,
            value: 18060,
            percentage: '30%'
        },
        {
            category: 'Footwear',
            items: 22,
            stock: 160,
            avgPrice: 95.00,
            value: 15200,
            percentage: '20%'
        },
        {
            category: 'Accessories',
            items: 15,
            stock: 120,
            avgPrice: 45.75,
            value: 5490,
            percentage: '10%'
        }
    ];
    
    displayReportData(categoryData, 'category');
    updateSummaryStats(categoryData);
}

function loadValueReport(category) {
    const tableHead = document.getElementById('reportTableHead');
    tableHead.innerHTML = `
        <tr>
            <th>Item Name</th>
            <th>Category</th>
            <th>Unit Price</th>
            <th>Stock Quantity</th>
            <th>Total Value</th>
            <th>Value Rank</th>
        </tr>
    `;
    
    const valueData = [
        {
            name: 'Formal Business Suit',
            category: 'Formal Wear',
            price: 299.99,
            stock: 20,
            value: 5999.80,
            rank: 1
        },
        {
            name: 'Leather Jacket',
            category: 'Men\'s Clothing',
            price: 199.99,
            stock: 25,
            value: 4999.75,
            rank: 2
        },
        {
            name: 'Designer Handbag',
            category: 'Accessories',
            price: 159.99,
            stock: 30,
            value: 4799.70,
            rank: 3
        }
    ];
    
    const filteredData = category ? valueData.filter(item => item.category === category) : valueData;
    displayReportData(filteredData, 'value');
    updateSummaryStats(filteredData);
}

function displayReportData(data, reportType) {
    const tbody = document.getElementById('reportTableBody');
    
    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">No data available for the selected criteria</td></tr>';
        return;
    }
    
    tbody.innerHTML = data.map(item => {
        switch(reportType) {
            case 'inventory':
                return `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.category}</td>
                        <td>${item.stock}</td>
                        <td>ETB${item.price.toFixed(2)}</td>
                        <td>ETB${(item.stock * item.price).toFixed(2)}</td>
                        <td><span class="status-badge ${getStatusClass(item.status)}">${item.status}</span></td>
                    </tr>
                `;
            case 'low_stock':
                return `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.category}</td>
                        <td>${item.stock}</td>
                        <td>${item.minStock}</td>
                        <td>${item.shortage}</td>
                        <td><span class="status-badge ${getPriorityClass(item.priority)}">${item.priority}</span></td>
                    </tr>
                `;
            case 'supplier':
                return `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.contact}</td>
                        <td>${item.products}</td>
                        <td>ETB${item.value.toLocaleString()}</td>
                        <td><span class="status-badge ${getPerformanceClass(item.performance)}">${item.performance}</span></td>
                        <td><span class="status-badge status-high">${item.status}</span></td>
                    </tr>
                `;
            case 'category':
                return `
                    <tr>
                        <td>${item.category}</td>
                        <td>${item.items}</td>
                        <td>${item.stock}</td>
                        <td>ETB${item.avgPrice.toFixed(2)}</td>
                        <td>ETB${item.value.toLocaleString()}</td>
                        <td>${item.percentage}</td>
                    </tr>
                `;
            case 'value':
                return `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.category}</td>
                        <td>ETB${item.price.toFixed(2)}</td>
                        <td>${item.stock}</td>
                        <td>ETB${item.value.toFixed(2)}</td>
                        <td>#${item.rank}</td>
                    </tr>
                `;
            default:
                return '';
        }
    }).join('');
}

function updateSummaryStats(data) {
    // Update summary statistics based on current data
    let totalItems = 0;
    let totalValue = 0;
    let lowStockCount = 0;
    let supplierCount = 0;
    
    if (data.length > 0) {
        totalItems = data.length;
        
        data.forEach(item => {
            if (item.stock !== undefined && item.price !== undefined) {
                totalValue += item.stock * item.price;
            }
            if (item.value !== undefined) {
                totalValue += item.value;
            }
            if (item.status === 'Low Stock' || item.priority === 'High') {
                lowStockCount++;
            }
        });
        
        supplierCount = new Set(data.map(item => item.supplier || item.name)).size;
    }
    
    document.getElementById('reportTotalItems').textContent = totalItems;
    document.getElementById('reportTotalValue').textContent = 'ETB' + totalValue.toLocaleString();
    document.getElementById('reportLowStock').textContent = lowStockCount;
    document.getElementById('reportSuppliers').textContent = supplierCount;
}

function getStatusClass(status) {
    switch(status) {
        case 'Good Stock': return 'status-high';
        case 'Medium Stock': return 'status-medium';
        case 'Low Stock': return 'status-low';
        default: return 'status-medium';
    }
}

function getPriorityClass(priority) {
    switch(priority) {
        case 'High': return 'status-low';
        case 'Medium': return 'status-medium';
        case 'Low': return 'status-high';
        default: return 'status-medium';
    }
}

function getPerformanceClass(performance) {
    switch(performance) {
        case 'Excellent': return 'status-high';
        case 'Good': return 'status-medium';
        case 'Average': return 'status-medium';
        case 'Poor': return 'status-low';
        default: return 'status-medium';
    }
}

function generateReport() {
    showAlert('Report generated successfully!', 'success');
    updateReportData();
}

function exportReport() {
    showAlert('Report export feature will be available soon!', 'info');
    // Here you would implement PDF export functionality
}

function showAlert(message, type) {
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type === 'error' ? 'danger' : type}`;
    alert.textContent = message;
    
    const mainContent = document.querySelector('.main-content');
    mainContent.insertBefore(alert, mainContent.firstChild);
    
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 5000);
}