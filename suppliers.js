let suppliers = [];

document.addEventListener('DOMContentLoaded', function() {
    loadSuppliers();
    
    // Setup form submission
    document.getElementById('supplierForm').addEventListener('submit', handleSupplierSubmit);
});

function loadSuppliers() {
    fetch('php/get_suppliers.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                suppliers = data.suppliers;
                displaySuppliers(suppliers);
            } else {
                console.error('Failed to load suppliers');
                loadDemoSuppliers();
            }
        })
        .catch(error => {
            console.error('Error loading suppliers:', error);
            loadDemoSuppliers();
        });
}

function displaySuppliers(suppliersToShow) {
    const tbody = document.getElementById('suppliersTableBody');
    
    if (suppliersToShow.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7">No suppliers found</td></tr>';
        return;
    }
    
    tbody.innerHTML = suppliersToShow.map(supplier => `
        <tr>
            <td>${supplier.id}</td>
            <td>${supplier.name}</td>
            <td>${supplier.contact_person}</td>
            <td>${supplier.email}</td>
            <td>${supplier.phone}</td>
            <td>${supplier.address}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-primary" onclick="editSupplier(${supplier.id})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteSupplier(${supplier.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function searchSuppliers() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filteredSuppliers = suppliers.filter(supplier => 
        supplier.name.toLowerCase().includes(searchTerm) ||
        supplier.contact_person.toLowerCase().includes(searchTerm) ||
        supplier.email.toLowerCase().includes(searchTerm) ||
        supplier.phone.includes(searchTerm)
    );
    displaySuppliers(filteredSuppliers);
}

function openAddSupplierModal() {
    document.getElementById('modalTitle').textContent = 'Add New Supplier';
    document.getElementById('supplierForm').reset();
    document.getElementById('supplierId').value = '';
    document.getElementById('supplierModal').style.display = 'block';
}

function editSupplier(supplierId) {
    const supplier = suppliers.find(s => s.id == supplierId);
    if (!supplier) return;
    
    document.getElementById('modalTitle').textContent = 'Edit Supplier';
    document.getElementById('supplierId').value = supplier.id;
    document.getElementById('supplierName').value = supplier.name;
    document.getElementById('contactPerson').value = supplier.contact_person;
    document.getElementById('supplierEmail').value = supplier.email;
    document.getElementById('supplierPhone').value = supplier.phone;
    document.getElementById('supplierAddress').value = supplier.address;
    
    document.getElementById('supplierModal').style.display = 'block';
}

function closeSupplierModal() {
    document.getElementById('supplierModal').style.display = 'none';
}

function handleSupplierSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const supplierId = formData.get('supplierId');
    const url = supplierId ? 'php/update_supplier.php' : 'php/add_supplier.php';
    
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
            showAlert('Supplier saved successfully!', 'success');
            closeSupplierModal();
            loadSuppliers();
        } else {
            showAlert(data.message || 'Failed to save supplier', 'error');
        }
    })
    .catch(error => {
        console.error('Error saving supplier:', error);
        showAlert('An error occurred while saving the supplier', 'error');
    });
}

function deleteSupplier(supplierId) {
    if (!confirm('Are you sure you want to delete this supplier?')) return;
    
    fetch('php/delete_supplier.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `supplierId=${supplierId}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert('Supplier deleted successfully!', 'success');
            loadSuppliers();
        } else {
            showAlert(data.message || 'Failed to delete supplier', 'error');
        }
    })
    .catch(error => {
        console.error('Error deleting supplier:', error);
        showAlert('An error occurred while deleting the supplier', 'error');
    });
}

function loadDemoSuppliers() {
    suppliers = []; // Start with empty suppliers - manager will add them
    displaySuppliers(suppliers);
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
    const modal = document.getElementById('supplierModal');
    if (event.target === modal) {
        closeSupplierModal();
    }
}