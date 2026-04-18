let products = [];
let suppliers = [];

document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    loadSuppliers();
    
    // Setup form submission
    document.getElementById('productForm').addEventListener('submit', handleProductSubmit);
});

function loadProducts() {
    fetch('php/get_products.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                products = data.products;
                displayProducts(products);
            } else {
                console.error('Failed to load products');
                loadDemoProducts();
            }
        })
        .catch(error => {
            console.error('Error loading products:', error);
            loadDemoProducts();
        });
}

function loadSuppliers() {
    fetch('php/get_suppliers.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                suppliers = data.suppliers;
                populateSupplierDropdown();
            } else {
                loadDemoSuppliers();
            }
        })
        .catch(error => {
            console.error('Error loading suppliers:', error);
            loadDemoSuppliers();
        });
}

function displayProducts(productsToShow) {
    const tbody = document.getElementById('productsTableBody');
    
    if (productsToShow.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8">No products found</td></tr>';
        return;
    }
    
    tbody.innerHTML = productsToShow.map(product => `
        <tr>
            <td>
                <img src="${product.image || 'images/no-image.png'}" alt="${product.name}" 
                     onerror="this.src='images/no-image.png'">
            </td>
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>ETB${parseFloat(product.price).toFixed(2)}</td>
            <td>
                <span class="status-badge ${getStockStatus(product.stock)}">
                    ${product.stock}
                </span>
            </td>
            <td>${product.supplier_name || 'N/A'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-primary" onclick="editProduct(${product.id})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteProduct(${product.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function getStockStatus(stock) {
    if (stock < 10) return 'status-low';
    if (stock < 50) return 'status-medium';
    return 'status-high';
}

function searchProducts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm) ||
        product.id.toString().includes(searchTerm)
    );
    displayProducts(filteredProducts);
}

function filterProducts() {
    const category = document.getElementById('categoryFilter').value;
    const filteredProducts = category ? 
        products.filter(product => product.category === category) : 
        products;
    displayProducts(filteredProducts);
}

function openAddProductModal() {
    document.getElementById('modalTitle').textContent = 'Add New Product';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('productModal').style.display = 'block';
}

function editProduct(productId) {
    const product = products.find(p => p.id == productId);
    if (!product) return;
    
    document.getElementById('modalTitle').textContent = 'Edit Product';
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productStock').value = product.stock;
    document.getElementById('productSupplier').value = product.supplier_id;
    document.getElementById('productDescription').value = product.description || '';
    document.getElementById('productImage').value = product.image || '';
    
    document.getElementById('productModal').style.display = 'block';
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
}

function handleProductSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const productId = formData.get('productId');
    const url = productId ? 'php/update_product.php' : 'php/add_product.php';
    
    // Convert FormData to URLSearchParams for proper encoding
    const params = new URLSearchParams();
    for (let [key, value] of formData.entries()) {
        params.append(key, value);
    }
    
    fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString()
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert('Product saved successfully!', 'success');
            closeProductModal();
            loadProducts();
        } else {
            showAlert(data.message || 'Failed to save product', 'error');
        }
    })
    .catch(error => {
        console.error('Error saving product:', error);
        showAlert('An error occurred while saving the product', 'error');
    });
}

function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    fetch('php/delete_product.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `productId=${productId}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert('Product deleted successfully!', 'success');
            loadProducts();
        } else {
            showAlert(data.message || 'Failed to delete product', 'error');
        }
    })
    .catch(error => {
        console.error('Error deleting product:', error);
        showAlert('An error occurred while deleting the product', 'error');
    });
}

function populateSupplierDropdown() {
    const select = document.getElementById('productSupplier');
    select.innerHTML = '<option value="">Select Supplier</option>';
    
    suppliers.forEach(supplier => {
        const option = document.createElement('option');
        option.value = supplier.id;
        option.textContent = supplier.name;
        select.appendChild(option);
    });
}

function loadDemoProducts() {
    products = [
        {
            id: 1,
            name: 'Classic White T-Shirt',
            category: 'Men\'s Clothing',
            price: 19.99,
            stock: 150,
            supplier_id: 1,
            supplier_name: 'Fashion Forward Inc',
            image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            description: 'Premium cotton white t-shirt for men'
        },
        {
            id: 2,
            name: 'Denim Jeans - Blue',
            category: 'Men\'s Clothing',
            price: 79.99,
            stock: 85,
            supplier_id: 1,
            supplier_name: 'Fashion Forward Inc',
            image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            description: 'Classic blue denim jeans with perfect fit'
        },
        {
            id: 3,
            name: 'Cotton Summer Dress',
            category: 'Women\'s Clothing',
            price: 89.99,
            stock: 45,
            supplier_id: 2,
            supplier_name: 'StyleCorp International',
            image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            description: 'Beautiful cotton print summer dress'
        },
        {
            id: 4,
            name: 'Canvas Sneakers',
            category: 'Footwear',
            price: 129.99,
            stock: 75,
            supplier_id: 3,
            supplier_name: 'TrendSetters Ltd',
            image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            description: 'Comfortable canvas sneakers for daily wear'
        },
        {
            id: 5,
            name: 'Leather Handbag',
            category: 'Accessories',
            price: 159.99,
            stock: 30,
            supplier_id: 2,
            supplier_name: 'StyleCorp International',
            image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            description: 'Premium leather handbag for women'
        }
    ];
    displayProducts(products);
}

function loadDemoSuppliers() {
    suppliers = [
        { id: 1, name: 'Fashion Forward Inc' },
        { id: 2, name: 'StyleCorp International' },
        { id: 3, name: 'TrendSetters Ltd' },
        { id: 4, name: 'Urban Wear Co' },
        { id: 5, name: 'Classic Clothing' }
    ];
    populateSupplierDropdown();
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
    const modal = document.getElementById('productModal');
    if (event.target === modal) {
        closeProductModal();
    }
}