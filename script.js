// ============================================
// Phone Store - Modular JavaScript
// ============================================

// ============================================
// CONFIG - Easy to modify settings
// ============================================
const CONFIG = {
    API_URL: 'https://dummyjson.com/products',
    API_LIMIT: 20,
    SIDEBAR_WIDTH: '250px',
    CART_STORAGE_KEY: 'phoneStoreCart',
    ALLOWED_CATEGORIES: ['smartphones', 'laptops', 'mobile-accessories']
};

// ============================================
// UTILITY FUNCTIONS
// ============================================
const Utils = {
    // Safe DOM element getter
    $(id) {
        return document.getElementById(id);
    },
    
    // Safe query selector
    $$(selector) {
        return document.querySelector(selector);
    },
    
    // Query all elements
    $$$(selector) {
        return document.querySelectorAll(selector);
    },
    
    // Format price
    formatPrice(price) {
        return `$${price.toFixed(2)}`;
    },
    
    // Show alert
    showAlert(message, type = 'info') {
        alert(message);
    }
};

// ============================================
// SIDEBAR MODULE
// ============================================
const Sidebar = {
    toggle() {
        const sidebar = Utils.$('sidebar');
        if (!sidebar) return;
        
        const isOpen = sidebar.style.width === CONFIG.SIDEBAR_WIDTH;
        sidebar.style.width = isOpen ? '0' : CONFIG.SIDEBAR_WIDTH;
    },
    
    init() {
        // Close sidebar when clicking outside
        document.addEventListener('click', (e) => {
            const sidebar = Utils.$('sidebar');
            const burger = Utils.$('burger');
            if (sidebar && !sidebar.contains(e.target) && !burger.contains(e.target)) {
                sidebar.style.width = '0';
            }
        });
    }
};

// ============================================
// CART MODULE
// ============================================
const Cart = {
    items: [],
    
    // Load cart from localStorage
    load() {
        try {
            const stored = localStorage.getItem(CONFIG.CART_STORAGE_KEY);
            this.items = stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error('Cart load error:', e);
            this.items = [];
        }
    },
    
    // Save cart to localStorage
    save() {
        try {
            localStorage.setItem(CONFIG.CART_STORAGE_KEY, JSON.stringify(this.items));
        } catch (e) {
            console.error('Cart save error:', e);
        }
    },
    
    // Get total item count
    getCount() {
        return this.items.reduce((sum, item) => sum + item.quantity, 0);
    },
    
    // Get total price
    getTotal() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    
    // Add item to cart
    add(product) {
        const existing = this.items.find(item => item.id === product.id);
        
        if (existing) {
            existing.quantity += 1;
        } else {
            this.items.push({
                id: product.id,
                title: product.title,
                price: product.price,
                image: product.thumbnail || product.image,
                quantity: 1
            });
        }
        
        this.save();
        this.updateUI();
    },
    
    // Remove item from cart
    remove(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.save();
        this.updateUI();
    },
    
    // Clear cart
    clear() {
        this.items = [];
        this.save();
        this.updateUI();
    },
    
    // Update cart count in UI
    updateUI() {
        const countElements = Utils.$$$('#cart-count');
        const count = this.getCount();
        countElements.forEach(el => {
            el.textContent = count;
        });
    },
    
    // Render cart items
    render() {
        const container = Utils.$('cart-items');
        const totalElement = Utils.$('total-price');
        
        if (!container) return;
        
        if (this.items.length === 0) {
            container.innerHTML = '<p class="loading">Your cart is empty!</p>';
            if (totalElement) totalElement.textContent = '0';
            return;
        }
        
        let total = 0;
        container.innerHTML = this.items.map(item => {
            total += item.price * item.quantity;
            return `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.title}">
                    <div class="cart-item-info">
                        <h3>${item.title}</h3>
                        <p class="price">${Utils.formatPrice(item.price)} x ${item.quantity}</p>
                    </div>
                    <button class="remove-btn" onclick="Cart.remove(${item.id})">Remove</button>
                </div>
            `;
        }).join('');
        
        if (totalElement) {
            totalElement.textContent = total.toFixed(2);
        }
    },
    
    // Checkout
    checkout() {
        if (this.items.length === 0) {
            Utils.showAlert('Your cart is empty!');
            return;
        }
        
        Utils.showAlert(`Thank you for your purchase!\nTotal: ${Utils.formatPrice(this.getTotal())}`);
        this.clear();
    }
};

// ============================================
// PRODUCTS MODULE
// ============================================
const Products = {
    all: [],
    
    // Fetch products from API
    async fetch() {
        const container = Utils.$('products');
        if (!container) return;
        
        try {
            container.innerHTML = '<div class="loading">Loading phones...</div>';
            
            const response = await fetch(`${CONFIG.API_URL}?limit=${CONFIG.API_LIMIT}`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            // Filter by allowed categories
            this.all = data.products.filter(p => 
                CONFIG.ALLOWED_CATEGORIES.includes(p.category)
            );
            
            this.render();
        } catch (error) {
            console.error('Error fetching products:', error);
            if (container) {
                container.innerHTML = '<p class="loading">Error loading products. Please try again.</p>';
            }
        }
    },
    
    // Render products to DOM
    render() {
        const container = Utils.$('products');
        if (!container || this.all.length === 0) return;
        
        container.innerHTML = this.all.map(product => `
            <div class="product-card">
                <img src="${product.thumbnail}" alt="${product.title}" loading="lazy">
                <h3>${product.title}</h3>
                <p class="brand">${product.brand || 'Unknown'}</p>
                <p class="price">${Utils.formatPrice(product.price)}</p>
                <button class="add-to-cart-btn" onclick="Cart.add(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                    Add to Cart
                </button>
            </div>
        `).join('');
    }
};

// ============================================
// INITIALIZATION
// ============================================
function toggleSidebar() {
    Sidebar.toggle();
}

function addToCart(id, title, price, image) {
    Cart.add({ id, title, price, thumbnail: image });
}

function removeFromCart(id) {
    Cart.remove(id);
}

function checkout() {
    Cart.checkout();
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize modules
    Cart.load();
    Cart.updateUI();
    Sidebar.init();
    
    // Load products if on products page
    if (Utils.$('products')) {
        Products.fetch();
    }
    
    // Render cart if on cart page
    if (Utils.$('cart-items')) {
        Cart.render();
    }
});