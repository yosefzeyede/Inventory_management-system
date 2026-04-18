let products = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentProduct = null;

document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    updateCartCount();
    
    // Check if specific product is requested
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('product');
    if (productId) {
        setTimeout(() => openProductDetails(productId), 500);
    }
});

function loadProducts() {
    fetch('php/get_products.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                products = data.products.filter(p => p.stock > 0); // Only show available products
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

function displayProducts(productsToShow) {
    const container = document.getElementById('productsGrid');
    
    if (productsToShow.length === 0) {
        container.innerHTML = '<p class="text-center">No products available</p>';
        return;
    }
    
    container.innerHTML = productsToShow.map(product => `
        <div class="product-card" onclick="openProductDetails(${product.id})">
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
                <div class="product-actions">
                    <button class="btn btn-primary" onclick="event.stopPropagation(); quickAddToCart(${product.id})">
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function searchProducts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm)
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

function filterByPrice() {
    const priceRange = document.getElementById('priceFilter').value;
    let filteredProducts = products;
    
    if (priceRange) {
        if (priceRange === '500+') {
            filteredProducts = products.filter(product => parseFloat(product.price) >= 500);
        } else {
            const [min, max] = priceRange.split('-').map(Number);
            filteredProducts = products.filter(product => {
                const price = parseFloat(product.price);
                return price >= min && price <= max;
            });
        }
    }
    
    displayProducts(filteredProducts);
}

function openProductDetails(productId) {
    const product = products.find(p => p.id == productId);
    if (!product) return;
    
    currentProduct = product;
    
    document.getElementById('modalProductImage').src = product.image || 'images/no-image.png';
    document.getElementById('modalProductName').textContent = product.name;
    document.getElementById('modalProductCategory').textContent = product.category;
    document.getElementById('modalProductPrice').textContent = `ETB${parseFloat(product.price).toFixed(2)}`;
    document.getElementById('modalProductStock').textContent = getStockText(product.stock);
    document.getElementById('modalProductDescription').textContent = product.description || 'No description available';
    
    document.getElementById('quantity').value = 1;
    document.getElementById('quantity').max = product.stock;
    
    document.getElementById('productModal').style.display = 'block';
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
    currentProduct = null;
}

function quickAddToCart(productId) {
    const product = products.find(p => p.id == productId);
    if (!product) return;
    
    addProductToCart(product, 1);
}

function addToCart() {
    if (!currentProduct) return;
    
    const quantity = parseInt(document.getElementById('quantity').value);
    addProductToCart(currentProduct, quantity);
    closeProductModal();
}

function addProductToCart(product, quantity) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += quantity;
        if (existingItem.quantity > product.stock) {
            existingItem.quantity = product.stock;
            showAlert(`Only ${product.stock} items available in stock`, 'warning');
        }
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: Math.min(quantity, product.stock)
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showAlert(`${product.name} added to cart!`, 'success');
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = totalItems;
}

function viewCart() {
    displayCartItems();
    document.getElementById('cartModal').style.display = 'block';
}

function displayCartItems() {
    const container = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
        document.getElementById('cartTotal').textContent = '0.00';
        return;
    }
    
    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">
                <img src="${item.image || 'images/no-image.png'}" alt="${item.name}" 
                     onerror="this.src='images/no-image.png'">
            </div>
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>ETB${parseFloat(item.price).toFixed(2)} each</p>
            </div>
            <div class="cart-item-quantity">
                <button onclick="updateCartQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button onclick="updateCartQuantity(${item.id}, 1)">+</button>
            </div>
            <div class="cart-item-price">
                ETB${(parseFloat(item.price) * item.quantity).toFixed(2)}
            </div>
            <div class="cart-item-remove" onclick="removeFromCart(${item.id})">
                ×
            </div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
    document.getElementById('cartTotal').textContent = total.toFixed(2);
}

function updateCartQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    const product = products.find(p => p.id === productId);
    const newQuantity = item.quantity + change;
    
    if (newQuantity <= 0) {
        removeFromCart(productId);
    } else if (newQuantity <= product.stock) {
        item.quantity = newQuantity;
        localStorage.setItem('cart', JSON.stringify(cart));
        displayCartItems();
        updateCartCount();
    } else {
        showAlert(`Only ${product.stock} items available in stock`, 'warning');
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    displayCartItems();
    updateCartCount();
}

function clearCart() {
    if (confirm('Are you sure you want to clear your cart?')) {
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        displayCartItems();
        updateCartCount();
    }
}

function closeCartModal() {
    document.getElementById('cartModal').style.display = 'none';
}

function checkout() {
    if (cart.length === 0) {
        showAlert('Your cart is empty', 'warning');
        return;
    }
    
    // Simulate checkout process
    const total = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
    
    if (confirm(`Proceed with checkout? Total: ETB${total.toFixed(2)}`)) {
        // Here you would typically send the order to the server
        showAlert('Order placed successfully! Thank you for your purchase.', 'success');
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        closeCartModal();
        
        // Redirect to orders page after a delay
        setTimeout(() => {
            window.location.href = 'customer_orders.html';
        }, 2000);
    }
}

function buyNow() {
    if (!currentProduct) return;
    
    const quantity = parseInt(document.getElementById('quantity').value);
    const total = parseFloat(currentProduct.price) * quantity;
    
    if (confirm(`Buy ${quantity} x ${currentProduct.name} for ETB${total.toFixed(2)}?`)) {
        showAlert('Order placed successfully! Thank you for your purchase.', 'success');
        closeProductModal();
        
        setTimeout(() => {
            window.location.href = 'customer_orders.html';
        }, 2000);
    }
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

function loadDemoProducts() {
    products = [
        {
            id: 1,
            name: 'Classic White T-Shirt',
            category: 'Men\'s Clothing',
            price: 19.99,
            stock: 150,
            image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            description: 'Premium cotton white t-shirt for men'
        },
        {
            id: 2,
            name: 'Denim Jeans - Blue',
            category: 'Men\'s Clothing',
            price: 79.99,
            stock: 85,
            image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            description: 'Classic blue denim jeans with perfect fit'
        },
        {
            id: 3,
            name: 'Floral Summer Dress',
            category: 'Women\'s Clothing',
            price: 89.99,
            stock: 45,
            image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            description: 'Beautiful floral print summer dress'
        },
        {
            id: 4,
            name: 'Running Shoes',
            category: 'Footwear',
            price: 129.99,
            stock: 75,
            image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            description: 'Comfortable running shoes for daily exercise'
        },
        {
            id: 5,
            name: 'Designer Handbag',
            category: 'Accessories',
            price: 159.99,
            stock: 30,
            image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            description: 'Luxury designer handbag for women'
        },
        {
            id: 6,
            name: 'Leather Jacket',
            category: 'Men\'s Clothing',
            price: 199.99,
            stock: 25,
            image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            description: 'Genuine leather jacket for men'
        }
    ];
    displayProducts(products);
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

// Close modals when clicking outside
window.onclick = function(event) {
    const productModal = document.getElementById('productModal');
    const cartModal = document.getElementById('cartModal');
    
    if (event.target === productModal) {
        closeProductModal();
    }
    if (event.target === cartModal) {
        closeCartModal();
    }
}