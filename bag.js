const CONVENIENCE_FEES = 99;
let bagItemObjects = [];

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeBagPage();
});

function initializeBagPage() {
    loadBagItemObjects();
    displayBagItems();
    updateOrderSummary();
    updateBagCount();
    
    // Add event listener for place order button
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', placeOrder);
    }
}

function loadBagItemObjects() {
    const bagItems = JSON.parse(localStorage.getItem('bagItems') || '[]');
    
    bagItemObjects = bagItems.map(itemId => {
        for(let i = 0; i < items.length; i++) {
            if(itemId == items[i].id) {
                return items[i];
            }
        }
        return null;
    }).filter(item => item !== null);
    
    console.log('Loaded bag items:', bagItemObjects);
}

function displayBagItems() {
    const container = document.getElementById('bagItemsContainer');
    
    if (!bagItemObjects || bagItemObjects.length === 0) {
        container.innerHTML = `
            <div class="empty-bag">
                <span class="material-symbols-outlined empty-bag-icon">shopping_bag</span>
                <h2>Your bag is empty</h2>
                <p>Looks like you haven't added anything to your bag yet</p>
                <a href="index.html" class="continue-shopping-btn">Continue Shopping</a>
            </div>
        `;
        return;
    }
    
    let innerHTML = '';
    bagItemObjects.forEach((item, index) => {
        innerHTML += generateBagItemHTML(item, index);
    });
    container.innerHTML = innerHTML;
}

function generateBagItemHTML(item, index) {
    if (!item) return '';
    
    const discount = item.original_price > 0 
        ? Math.round(((item.original_price - item.current_price) / item.original_price) * 100)
        : 0;
    
    return `
    <div class="bag-item" data-item-id="${item.id}">
        <div class="bag-item-image">
            <img src="${item.image}" alt="${item.item_name}" 
                 onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjE2MCIgdmlld0JveD0iMCAwIDEyMCAxNjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEyMCIgaGVpZ2h0PSIxNjAiIGZpbGw9IiNGNUY1RjYiLz48dGV4dCB4PSI2MCIgeT0iODAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk0OTY5RiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg=='">
        </div>
        <div class="bag-item-details">
            <div class="bag-item-brand">${item.company || 'Brand'}</div>
            <div class="bag-item-name">${item.item_name || 'Product Name'}</div>
            <div class="bag-item-price">
                <span class="bag-item-current-price">₹${item.current_price || '0'}</span>
                ${item.original_price > item.current_price ? 
                    `<span class="bag-item-original-price">₹${item.original_price}</span>
                     <span class="bag-item-discount">(${discount}% OFF)</span>` 
                    : ''
                }
            </div>
            <div class="bag-item-return">
                <span class="material-symbols-outlined">autorenew</span>
                <span>${item.return_period || 14} days return available</span>
            </div>
            <div class="bag-item-delivery">
                Delivery by <span>${item.delivery_date || 'Soon'}</span>
            </div>
        </div>
        <button class="bag-item-remove" onclick="removeFromBag(${item.id})" title="Remove item">
            ×
        </button>
    </div>`;
}

function removeFromBag(itemId) {
    let bagItems = JSON.parse(localStorage.getItem('bagItems') || '[]');
    bagItems = bagItems.filter(bagItemId => bagItemId != itemId);
    localStorage.setItem('bagItems', JSON.stringify(bagItems));
    
    // Reload and update everything
    loadBagItemObjects();
    displayBagItems();
    updateOrderSummary();
    updateBagCount();
}

function updateOrderSummary() {
    const itemsCount = document.getElementById('itemsCount');
    const totalMRP = document.getElementById('totalMRP');
    const totalDiscount = document.getElementById('totalDiscount');
    const finalAmount = document.getElementById('finalAmount');
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    
    let totalItems = bagItemObjects.length;
    let mrp = 0;
    let discount = 0;
    
    bagItemObjects.forEach(item => {
        mrp += item.original_price;
        discount += (item.original_price - item.current_price);
    });
    
    let finalPayment = mrp - discount + CONVENIENCE_FEES;
    
    // Update DOM
    if (itemsCount) itemsCount.textContent = `(${totalItems} Items)`;
    if (totalMRP) totalMRP.textContent = `₹${mrp}`;
    if (totalDiscount) totalDiscount.textContent = `-₹${discount}`;
    if (finalAmount) finalAmount.textContent = `₹${finalPayment}`;
    
    // Enable/disable place order button
    if (placeOrderBtn) {
        if (totalItems === 0) {
            placeOrderBtn.disabled = true;
            placeOrderBtn.textContent = 'PLACE ORDER';
        } else {
            placeOrderBtn.disabled = false;
            placeOrderBtn.textContent = 'PLACE ORDER';
        }
    }
}

function updateBagCount() {
    const bagItems = JSON.parse(localStorage.getItem('bagItems') || '[]');
    const bagCountElement = document.querySelector('.bag-item-count');
    
    if (bagCountElement) {
        if (bagItems.length > 0) {
            bagCountElement.style.visibility = 'visible';
            bagCountElement.textContent = bagItems.length;
        } else {
            bagCountElement.style.visibility = 'hidden';
        }
    }
}

function placeOrder() {
    if (bagItemObjects.length === 0) {
        alert('Your bag is empty!');
        return;
    }
    
    if (confirm('Are you sure you want to place this order?')) {
        alert('Order placed successfully! Thank you for shopping with us.');
        localStorage.removeItem('bagItems');
        
        // Redirect to home page after successful order
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

// Make functions globally available
window.removeFromBag = removeFromBag;
window.placeOrder = placeOrder;