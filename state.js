// LaciKu - State Management
// Global state variables

let currentUser = null;
let currentPage = 'login';
let cart = [];
let currentEditId = null;
let currentEditType = null;

// Initialize Demo Data
function initializeDemoData() {
    const demoUsers = [
        { id: 1, username: 'admin', password: 'admin123', role: 'admin', name: 'Administrator' },
        { id: 2, username: 'kasir', password: 'kasir123', role: 'kasir', name: 'Kasir 1' }
    ];

    // The initialized flag can exist while users are missing or were cleared.
    // Keep demo accounts available without removing accounts added by the user.
    let users = [];
    try {
        users = JSON.parse(localStorage.getItem('users') || '[]');
        if (!Array.isArray(users)) users = [];
    } catch (error) {
        users = [];
    }

    demoUsers.forEach(demoUser => {
        const exists = users.some(user =>
            typeof user.username === 'string' &&
            user.username.trim().toLowerCase() === demoUser.username
        );
        if (!exists) users.push(demoUser);
    });
    localStorage.setItem('users', JSON.stringify(users));

    if (!localStorage.getItem('initialized')) {
        // Demo Categories
        const categories = [
            { id: 1, name: 'Minuman', icon: '' },
            { id: 2, name: 'Makanan', icon: '' },
            { id: 3, name: 'Snack', icon: '' }
        ];
        localStorage.setItem('categories', JSON.stringify(categories));

        // Demo Products
        const products = [
            { id: 1, name: 'Kopi Susu', categoryId: 1, price: 15000, stock: 50, image: '', promo: false, promoPrice: 0 },
            { id: 2, name: 'Es Teh Manis', categoryId: 1, price: 8000, stock: 100, image: '', promo: false, promoPrice: 0 },
            { id: 3, name: 'Nasi Goreng', categoryId: 2, price: 20000, stock: 30, image: '', promo: true, promoPrice: 18000 },
            { id: 4, name: 'Mie Goreng', categoryId: 2, price: 18000, stock: 25, image: '', promo: false, promoPrice: 0 },
            { id: 5, name: 'Keripik', categoryId: 3, price: 5000, stock: 80, image: '', promo: false, promoPrice: 0 }
        ];
        localStorage.setItem('products', JSON.stringify(products));

        // Demo Materials
        const materials = [
            { id: 1, name: 'Beras', unit: 'kg', stock: 100, minStock: 20 },
            { id: 2, name: 'Gula', unit: 'kg', stock: 50, minStock: 10 },
            { id: 3, name: 'Kopi Bubuk', unit: 'kg', stock: 30, minStock: 5 }
        ];
        localStorage.setItem('materials', JSON.stringify(materials));

        // Initialize empty arrays
        localStorage.setItem('transactions', JSON.stringify([]));
        localStorage.setItem('expenses', JSON.stringify([]));
        localStorage.setItem('initialized', 'true');
    }
}
