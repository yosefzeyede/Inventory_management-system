let stockData = [];
let products = [];

document.addEventListener('DOMContentLoaded', function() {
    loadStockData();
    loadProducts();
    loadStockHistory();
    
    // Setup form submission
    document.getElementById('stockForm').addEventListener('submit', handleStockUpdate);
    
    // Setup product selection change
    document.getElementById('stockProduct').addEventListener('change', updateCurrentStock);
});

function loadStockData() {
    fetch('php/get_stock.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                stockData = data.stock;
                displayStock(stockData);
            } else {
                console.error('Failed to load stock data');
                loadDemoStockData();
            }
        })
        .catch(error => {
            console.error('Error loading stock data:', error);
            loadDemoStockData();
        });
}

function loadProducts() {
    fetch('php/get_products.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                products = data.products;
                populateProductDropdown();
            } else {
                loadDemoProducts();
            }
        })
        .catch(error => {
            console.error('Error loading products:', error);
            loadDemoProducts();
        });
}

function displayStock(stockToShow) {
    const tbody = document.getElementById('stockTableBody');
    
    if (stockToShow.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7">No stock data found</td></tr>';
        return;
    }
    
    tbody.innerHTML = stockToShow.map(item => `
        <tr>
            <td>${item.product_id}</td>
            <td>${item.product_name}</td>
            <td>${item.current_stock}</td>
            <td>${item.min_stock || 10}</td>
            <td>
                <span class="status-badge ${getStockStatusClass(item.current_stock, item.min_stock)}">
                    ${getStockStatusText(item.current_stock, item.min_stock)}
                </span>
            </td>
            <td>${formatDate(item.last_updated)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-primary" onclick="openStockUpdateModal(${item.product_id})">Update</button>
                    <button class="btn btn-warning" onclick="viewStockHistory(${item.product_id})">History</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function getStockStatusClass(currentStock, minStock = 10) {
    if (currentStock < minStock) return 'status-low';
    if (currentStock < minStock * 2) return 'status-medium';
    return 'status-high';
}

function getStockStatusText(currentStock, minStock = 10) {
    if (currentStock < minStock) return 'Low Stock';
    if (currentStock < minStock * 2) return 'Medium Stock';
    return 'Good Stock';
}

function searchStock() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filteredStock = stockData.filter(item => 
        item.product_name.toLowerCase().includes(searchTerm) ||
        item.product_id.toString().includes(searchTerm)
    );
    displayStock(filteredStock);
}

function filterStock() {
    const filter = document.getElementById('stockFilter').value;
    let filteredStock = stockData;
    
    switch(filter) {
        case 'low':
            filteredStock = stockData.filter(item => item.current_stock < (item.min_stock || 10));
            break;
        case 'medium':
            filteredStock = stockData.filter(item => {
                const minStock = item.min_stock || 10;
                return item.current_stock >= minStock && item.current_stock < minStock * 2;
            });
            break;
        case 'high':
            filteredStock = stockData.filter(item => item.current_stock >= (item.min_stock || 10) * 2);
            break;
    }
    
    displayStock(filteredStock);
}

function openStockUpdateModal(productId = null) {
    document.getElementById('stockForm').reset();
    
    if (productId) {
        document.getElementById('stockProduct').value = productId;
        updateCurrentStock();
    }
    
    document.getElementById('stockModal').style.display = 'block';
}

function closeStockModal() {
    document.getElementById('stockModal').style.display = 'none';
}

function updateCurrentStock() {
    const productId = document.getElementById('stockProduct').value;
    if (!productId) {
        document.getElementById('currentStock').value = '';
        return;
    }
    
    const stockItem = stockData.find(item => item.product_id == productId);
    document.getElementById('currentStock').value = stockItem ? stockItem.current_stock : 0;
}

function handleStockUpdate(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const params = new URLSearchParams();
    
    for (let [key, value] of formData.entries()) {
        params.append(key, value);
    }
    
    fetch('php/update_stock.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString()
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert('Stock updated successfully!', 'success');
            closeStockModal();
            loadStockData();
            loadStockHistory();
        } else {
            showAlert(data.message || 'Failed to update stock', 'error');
        }
    })
    .catch(error => {
        console.error('Error updating stock:', error);
        showAlert('An error occurred while updating stock', 'error');
    });
}

function loadStockHistory() {
    fetch('php/get_stock_history.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayStockHistory(data.history);
            } else {
                loadDemoStockHistory();
            }
        })
        .catch(error => {
            console.error('Error loading stock history:', error);
            loadDemoStockHistory();
        });
}

function displayStockHistory(history) {
    const tbody = document.getElementById('stockHistoryBody');
    
    if (history.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5">No stock history found</td></tr>';
        return;
    }
    
    tbody.innerHTML = history.slice(0, 10).map(item => `
        <tr>
            <td>${formatDate(item.date)}</td>
            <td>${item.product_name}</td>
            <td>
                <span class="status-badge ${item.type === 'add' ? 'status-high' : 'status-low'}">
                    ${item.type.toUpperCase()}
                </span>
            </td>
            <td>${item.quantity}</td>
            <td>${item.reason}</td>
        </tr>
    `).join('');
}

function populateProductDropdown() {
    const select = document.getElementById('stockProduct');
    select.innerHTML = '<option value="">Select Product</option>';
    
    products.forEach(product => {
        const option = document.createElement('option');
        option.value = product.id;
        option.textContent = `${product.name} (ID: ${product.id})`;
        select.appendChild(option);
    });
}

function loadDemoStockData() {
    stockData = [
        {
            product_id: 1,
            product_name: 'Classic White T-Shirt',
            current_stock: 150,
            min_stock: 20,
            last_updated: new Date().toISOString()
        },
        {
            product_id: 2,
            product_name: 'Denim Jeans - Blue',
            current_stock: 85,
            min_stock: 15,
            last_updated: new Date(Date.now() - 86400000).toISOString()
        },
        {
            product_id: 3,
            product_name: 'Floral Summer Dress',
            current_stock: 45,
            min_stock: 10,
            last_updated: new Date(Date.now() - 172800000).toISOString()
        }
    ];
    displayStock(stockData);
}

function loadDemoProducts() {
    products = [
        { id: 1, name: 'Classic White T-Shirt' },
        { id: 2, name: 'Denim Jeans - Blue' },
        { id: 3, name: 'Floral Summer Dress' }
    ];
    populateProductDropdown();
}

function loadDemoStockHistory() {
    const demoHistory = [
        {
            date: new Date().toISOString(),
            product_name: 'Classic White T-Shirt',
            type: 'add',
            quantity: 50,
            reason: 'Purchase'
        },
        {
            date: new Date(Date.now() - 3600000).toISOString(),
            product_name: 'Denim Jeans - Blue',
            type: 'remove',
            quantity: 5,
            reason: 'Sale'
        },
        {
            date: new Date(Date.now() - 7200000).toISOString(),
            product_name: 'Floral Summer Dress',
            type: 'add',
            quantity: 25,
            reason: 'Purchase'
        }
    ];
    displayStockHistory(demoHistory);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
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

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('stockModal');
    if (event.target === modal) {
        closeStockModal();
    }
}