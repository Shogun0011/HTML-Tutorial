// ============================================
// TechHub Pro - Complete JavaScript
// ============================================

// ============================================
// CONFIG - Easy to modify settings
// ============================================
const CONFIG = {
    API_URL: 'https://dummyjson.com/products',
    API_LIMIT: 20,
    SIDEBAR_WIDTH: '250px',
    CART_STORAGE_KEY: 'phoneStoreCart',
    USER_STORAGE_KEY: 'techhubUser',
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
    },

    // Show inline error
    showError(elementId, message) {
        const element = Utils.$(elementId);
        if (element) {
            element.textContent = message;
            element.style.display = message ? 'block' : 'none';
        }
    },

    // Clear error
    clearError(elementId) {
        this.showError(elementId, '');
    }
};

// ============================================
// VALIDATION FUNCTIONS
// ============================================
const Validation = {
    // Email validation
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // Password validation (min 8 chars, at least 1 number, 1 special char)
    isValidPassword(password) {
        const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,}$/;
        return passwordRegex.test(password);
    },

    // Phone validation
    isValidPhone(phone) {
        const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    },

    // Name validation
    isValidName(name) {
        return name.trim().length >= 2 && /^[a-zA-Z\s]+$/.test(name);
    },

    // Address validation
    isValidAddress(address) {
        return address.trim().length >= 5;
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
            if (sidebar && !sidebar.contains(e.target) && burger && !burger.contains(e.target)) {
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
    
    // Get subtotal price
    getSubtotal() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },

    // Get shipping cost
    getShipping() {
        const subtotal = this.getSubtotal();
        return subtotal > 50 ? 0 : 9.99;
    },

    // Get tax
    getTax() {
        return this.getSubtotal() * 0.1;
    },

    // Get total price
    getTotal() {
        return this.getSubtotal() + this.getShipping() + this.getTax();
    },
    
    // Add item to cart
    add(product) {
        const existing = this.items.find(item => item.id === product.id);
        
        if (existing) {
            existing.quantity++;
        } else {
            this.items.push({
                id: product.id,
                title: product.title,
                price: product.price,
                thumbnail: product.thumbnail,
                quantity: 1
            });
        }
        
        this.save();
        this.updateUI();
        Utils.showAlert(`${product.title} added to cart!`);
    },
    
    // Remove item from cart
    remove(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.save();
        this.updateUI();
    },

    // Update quantity
    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity = Math.max(1, parseInt(quantity) || 1);
            this.save();
            this.updateUI();
        }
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
        const subtotalElement = Utils.$('subtotal-price');
        const shippingElement = Utils.$('shipping-price');
        const taxElement = Utils.$('tax-price');
        const totalElement = Utils.$('total-price');
        
        if (!container) return;
        
        if (this.items.length === 0) {
            container.innerHTML = '<p class="empty-cart">Your cart is empty! <a href="phones.html">Continue Shopping</a></p>';
            if (subtotalElement) subtotalElement.textContent = '0.00';
            if (shippingElement) shippingElement.textContent = '0.00';
            if (taxElement) taxElement.textContent = '0.00';
            if (totalElement) totalElement.textContent = '0.00';
            return;
        }
        
        container.innerHTML = this.items.map(item => `
            <div class="cart-item">
                <img src="${item.thumbnail}" alt="${item.title}">
                <div class="cart-item-info">
                    <h3>${item.title}</h3>
                    <p class="price">${Utils.formatPrice(item.price)}</p>
                </div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="Cart.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <input type="number" value="${item.quantity}" min="1" onchange="Cart.updateQuantity(${item.id}, this.value)">
                    <button class="qty-btn" onclick="Cart.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
                <div class="cart-item-total">
                    <p>${Utils.formatPrice(item.price * item.quantity)}</p>
                </div>
                <button class="remove-btn" onclick="Cart.remove(${item.id})">Remove</button>
            </div>
        `).join('');
        
        // Update totals
        const subtotal = this.getSubtotal();
        const shipping = this.getShipping();
        const tax = this.getTax();
        const total = this.getTotal();

        if (subtotalElement) subtotalElement.textContent = subtotal.toFixed(2);
        if (shippingElement) shippingElement.textContent = shipping.toFixed(2);
        if (taxElement) taxElement.textContent = tax.toFixed(2);
        if (totalElement) totalElement.textContent = total.toFixed(2);
    },
    
    // Checkout
    checkout() {
        if (this.items.length === 0) {
            Utils.showAlert('Your cart is empty!');
            return;
        }
        
        Utils.showAlert(`Thank you for your purchase!\n\nOrder Summary:\nSubtotal: ${Utils.formatPrice(this.getSubtotal())}\nShipping: ${Utils.formatPrice(this.getShipping())}\nTax: ${Utils.formatPrice(this.getTax())}\n\nTotal: ${Utils.formatPrice(this.getTotal())}\n\nYour order has been placed successfully!`);
        this.clear();
    }
};

// ============================================
// PRODUCTS MODULE
// ============================================
const Products = {
    all: [],
    filtered: [],
    
    // Fetch products from API
    async fetch() {
        const container = Utils.$('products');
        if (!container) return;
        
        try {
            const response = await fetch(`${CONFIG.API_URL}?limit=${CONFIG.API_LIMIT}`);
            const data = await response.json();
            
            // Filter products by allowed categories
            this.all = data.products.filter(p => 
                CONFIG.ALLOWED_CATEGORIES.includes(p.category)
            );
            
            this.filtered = [...this.all];
            this.render();
        } catch (error) {
            console.error('Fetch error:', error);
            container.innerHTML = '<p class="error">Error loading products. Please try again later.</p>';
        }
    },

    // Filter products
    filterByCategory(category) {
        if (!category) {
            this.filtered = [...this.all];
        } else {
            this.filtered = this.all.filter(p => p.category === category);
        }
    },

    // Sort products
    sort(sortBy) {
        switch(sortBy) {
            case 'price-low':
                this.filtered.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                this.filtered.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                this.filtered.sort((a, b) => b.rating - a.rating);
                break;
            default:
                break;
        }
    },
    
    // Render products to DOM
    render() {
        const container = Utils.$('products');
        if (!container || this.filtered.length === 0) {
            if (container) container.innerHTML = '<p class="no-products">No products found.</p>';
            return;
        }
        
        container.innerHTML = this.filtered.map(product => `
            <div class="product-card">
                <div class="product-image">
                    <img src="${product.thumbnail}" alt="${product.title}" loading="lazy">
                    <span class="product-badge">⭐ ${product.rating || 'N/A'}</span>
                </div>
                <div class="product-info">
                    <h3>${product.title}</h3>
                    <p class="brand">${product.brand || 'Generic'}</p>
                    <p class="description">${product.description.substring(0, 80)}...</p>
                    <p class="price">${Utils.formatPrice(product.price)}</p>
                    <button class="add-to-cart-btn" onclick="Cart.add(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                        🛒 Add to Cart
                    </button>
                </div>
            </div>
        `).join('');
    }
};

// ============================================
// FORM VALIDATION MODULE
// ============================================
const FormValidator = {
    // Sign Up validation
    validateSignUp(formData) {
        let isValid = true;

        // Full Name
        if (!formData.fullName.trim()) {
            Utils.showError('fullNameError', 'Full name is required');
            isValid = false;
        } else if (!Validation.isValidName(formData.fullName)) {
            Utils.showError('fullNameError', 'Full name must contain only letters and be at least 2 characters');
            isValid = false;
        } else {
            Utils.clearError('fullNameError');
        }

        // Email
        if (!formData.email) {
            Utils.showError('signupEmailError', 'Email is required');
            isValid = false;
        } else if (!Validation.isValidEmail(formData.email)) {
            Utils.showError('signupEmailError', 'Please enter a valid email address');
            isValid = false;
        } else {
            Utils.clearError('signupEmailError');
        }

        // Phone
        if (!formData.phone) {
            Utils.showError('phoneError', 'Phone number is required');
            isValid = false;
        } else if (!Validation.isValidPhone(formData.phone)) {
            Utils.showError('phoneError', 'Please enter a valid phone number');
            isValid = false;
        } else {
            Utils.clearError('phoneError');
        }

        // Address
        if (!formData.address.trim()) {
            Utils.showError('addressError', 'Address is required');
            isValid = false;
        } else if (!Validation.isValidAddress(formData.address)) {
            Utils.showError('addressError', 'Address must be at least 5 characters');
            isValid = false;
        } else {
            Utils.clearError('addressError');
        }

        // City
        if (!formData.city.trim()) {
            Utils.showError('cityError', 'City is required');
            isValid = false;
        } else {
            Utils.clearError('cityError');
        }

        // Password
        if (!formData.password) {
            Utils.showError('signupPasswordError', 'Password is required');
            isValid = false;
        } else if (!Validation.isValidPassword(formData.password)) {
            Utils.showError('signupPasswordError', 'Password must be at least 8 characters with numbers and special characters (!@#$%^&*)');
            isValid = false;
        } else {
            Utils.clearError('signupPasswordError');
        }

        // Confirm Password
        if (!formData.confirmPassword) {
            Utils.showError('confirmPasswordError', 'Please confirm your password');
            isValid = false;
        } else if (formData.password !== formData.confirmPassword) {
            Utils.showError('confirmPasswordError', 'Passwords do not match');
            isValid = false;
        } else {
            Utils.clearError('confirmPasswordError');
        }

        // Terms
        if (!formData.terms) {
            Utils.showError('termsError', 'You must agree to the terms and conditions');
            isValid = false;
        } else {
            Utils.clearError('termsError');
        }

        return isValid;
    },

    // Sign In validation
    validateSignIn(formData) {
        let isValid = true;

        // Email
        if (!formData.email) {
            Utils.showError('signinEmailError', 'Email is required');
            isValid = false;
        } else if (!Validation.isValidEmail(formData.email)) {
            Utils.showError('signinEmailError', 'Please enter a valid email address');
            isValid = false;
        } else {
            Utils.clearError('signinEmailError');
        }

        // Password
        if (!formData.password) {
            Utils.showError('signinPasswordError', 'Password is required');
            isValid = false;
        } else {
            Utils.clearError('signinPasswordError');
        }

        return isValid;
    },

    // Contact form validation
    validateContact(formData) {
        let isValid = true;

        // Name
        if (!formData.name.trim()) {
            Utils.showError('contactNameError', 'Name is required');
            isValid = false;
        } else if (!Validation.isValidName(formData.name)) {
            Utils.showError('contactNameError', 'Name must contain only letters');
            isValid = false;
        } else {
            Utils.clearError('contactNameError');
        }

        // Email
        if (!formData.email) {
            Utils.showError('contactEmailError', 'Email is required');
            isValid = false;
        } else if (!Validation.isValidEmail(formData.email)) {
            Utils.showError('contactEmailError', 'Please enter a valid email address');
            isValid = false;
        } else {
            Utils.clearError('contactEmailError');
        }

        // Phone
        if (!formData.phone) {
            Utils.showError('contactPhoneError', 'Phone is required');
            isValid = false;
        } else if (!Validation.isValidPhone(formData.phone)) {
            Utils.showError('contactPhoneError', 'Please enter a valid phone number');
            isValid = false;
        } else {
            Utils.clearError('contactPhoneError');
        }

        // Subject
        if (!formData.subject) {
            Utils.showError('contactSubjectError', 'Please select a subject');
            isValid = false;
        } else {
            Utils.clearError('contactSubjectError');
        }

        // Message
        if (!formData.message.trim()) {
            Utils.showError('contactMessageError', 'Message is required');
            isValid = false;
        } else if (formData.message.trim().length < 10) {
            Utils.showError('contactMessageError', 'Message must be at least 10 characters');
            isValid = false;
        } else {
            Utils.clearError('contactMessageError');
        }

        return isValid;
    }
};

// ============================================
// FORM HANDLERS
// ============================================

function handleSignUp(event) {
    event.preventDefault();

    const formData = {
        fullName: Utils.$('fullName').value,
        email: Utils.$('signupEmail').value,
        phone: Utils.$('phone').value,
        address: Utils.$('address').value,
        city: Utils.$('city').value,
        password: Utils.$('signupPassword').value,
        confirmPassword: Utils.$('confirmPassword').value,
        terms: Utils.$('terms').checked,
        newsletter: Utils.$('newsletter').checked
    };

    if (FormValidator.validateSignUp(formData)) {
        // Save user to localStorage (in a real app, this would go to a server)
        localStorage.setItem(CONFIG.USER_STORAGE_KEY, JSON.stringify({
            fullName: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            city: formData.city
        }));

        Utils.showAlert('Account created successfully! Welcome to TechHub Pro!');
        window.location.href = 'index.html';
    }
}

function handleSignIn(event) {
    event.preventDefault();

    const formData = {
        email: Utils.$('signinEmail').value,
        password: Utils.$('signinPassword').value
    };

    if (FormValidator.validateSignIn(formData)) {
        // In a real app, this would verify against a server
        Utils.showAlert('Sign in successful! Welcome back to TechHub Pro!');
        localStorage.setItem('techhubLoggedIn', JSON.stringify({ email: formData.email }));
        window.location.href = 'index.html';
    }
}

function handleContactForm(event) {
    event.preventDefault();

    const formData = {
        name: Utils.$('contactName').value,
        email: Utils.$('contactEmail').value,
        phone: Utils.$('contactPhone').value,
        subject: Utils.$('contactSubject').value,
        message: Utils.$('contactMessage').value,
        copy: Utils.$('contactCopy').checked
    };

    if (FormValidator.validateContact(formData)) {
        Utils.showAlert('Thank you for your message! We will get back to you within 24 hours.');
        document.getElementById('contactForm').reset();
    }
}

function handleNewsletterSignup(event) {
    event.preventDefault();

    const email = Utils.$('newsletterEmail').value;

    if (!Validation.isValidEmail(email)) {
        Utils.showError('newsletterError', 'Please enter a valid email address');
        return;
    }

    Utils.clearError('newsletterError');
    Utils.showAlert('Thank you for subscribing! Check your email for exclusive offers.');
    Utils.$('newsletterEmail').value = '';
}

function filterProducts() {
    const category = Utils.$('categoryFilter')?.value || '';
    const sortBy = Utils.$('sortFilter')?.value || 'featured';

    Products.filterByCategory(category);
    Products.sort(sortBy);
    Products.render();
}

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