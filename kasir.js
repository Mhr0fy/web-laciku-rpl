// LaciKu - Kasir (POS) Module

let allProducts = []; // Store all products for search
let currentCategoryFilter = null;

function loadMenuKasir() {
    console.log('[Kasir] Loading menu kasir...');
    cart = [];
    updateCartDisplay();
    
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const categories = JSON.parse(localStorage.getItem('categories') || '[]');
    
    allProducts = products; // Store for search
    currentCategoryFilter = null;
    
    displayProducts(products, categories);
    updateCurrentInvoice();
}

function updateCurrentInvoice() {
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const today = todayWita();
    const todayTransactions = transactions.filter(t => t.date === today);
    const nextNumber = (todayTransactions.length + 1).toString().padStart(4, '0');
    
    const invoiceEl = document.getElementById('currentInvoice');
    if (invoiceEl) {
        invoiceEl.textContent = nextNumber;
    }
}

function filterByCategory(categoryId) {
    currentCategoryFilter = categoryId;
    
    // Update pill styles
    const pills = document.querySelectorAll('.category-pill');
    pills.forEach(pill => {
        pill.classList.remove('active', 'bg-primary', 'text-white');
        pill.classList.add('bg-white', 'text-gray-700', 'border', 'border-gray-200');
    });
    
    const activePill = event?.target;
    if (activePill) {
        activePill.classList.add('active', 'bg-primary', 'text-white');
        activePill.classList.remove('bg-white', 'text-gray-700', 'border', 'border-gray-200');
    }
    
    // Filter products
    let filtered = allProducts;
    if (categoryId !== null) {
        filtered = allProducts.filter(p => p.categoryId === categoryId);
    }
    
    displayProducts(filtered);
}

function displayProducts(products, categories = null) {
    const menuGrid = document.getElementById('menuGridKasir');
    
    if (!menuGrid) {
        console.error('[Kasir] menuGridKasir not found!');
        return;
    }
    
    menuGrid.innerHTML = '';
    
    if (products.length === 0) {
        menuGrid.innerHTML = `
            <div class="col-span-full text-center py-16">
                <svg class="w-20 h-20 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
                </svg>
                <p class="text-gray-500 font-medium">Tidak ada produk tersedia</p>
                <p class="text-gray-400 text-sm mt-1">Tambahkan produk baru dari menu</p>
            </div>
        `;
        return;
    }
    
    if (!categories) {
        categories = JSON.parse(localStorage.getItem('categories') || '[]');
    }
    
    products.forEach(product => {
        const category = categories.find(c => c.id === product.categoryId);
        const price = product.promo ? product.promoPrice : product.price;
        
        const card = document.createElement('div');
        card.className = 'product-card cursor-pointer';
        card.onclick = () => addToCart(product);
        
        card.innerHTML = `
            ${product.image ? 
                `<img src="${product.image}" alt="${product.name}" class="w-full h-40 object-cover">` : 
                `<div class="product-image-placeholder">
                    <svg class="w-14 h-14 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 7h16v10H4zM7 7V5h10v2M8 12h8"></path></svg>
                </div>`
            }
            <div class="p-4">
                <h3 class="font-bold text-sm mb-2 text-gray-800 truncate">${product.name}</h3>
                ${product.promo ? `
                    <div class="flex gap-2 items-center mb-2">
                        <span class="text-xs line-through text-gray-400">
                            ${formatCurrency(product.price)}
                        </span>
                        <span class="text-sm font-bold text-red-600">
                            ${formatCurrency(product.promoPrice)}
                        </span>
                    </div>
                ` : `
                    <div class="text-base font-bold text-primary mb-2">
                        ${formatCurrency(price)}
                    </div>
                `}
                <div class="flex items-center justify-between">
                    <span class="text-xs text-gray-600">
                        Stok: <span class="font-bold ${product.stock < 10 ? 'text-red-600' : 'text-primary'}">${product.stock}</span>
                    </span>
                    <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
        
        menuGrid.appendChild(card);
    });
}

function searchMenuKasir(keyword) {
    if (!keyword) {
        let filtered = allProducts;
        if (currentCategoryFilter !== null) {
            filtered = allProducts.filter(p => p.categoryId === currentCategoryFilter);
        }
        displayProducts(filtered);
        return;
    }
    
    let filtered = allProducts.filter(p => 
        p.name.toLowerCase().includes(keyword.toLowerCase())
    );
    
    if (currentCategoryFilter !== null) {
        filtered = filtered.filter(p => p.categoryId === currentCategoryFilter);
    }
    
    displayProducts(filtered);
}

function addToCart(product) {
    console.log('[Kasir] Adding to cart:', product.name);
    
    if (product.stock <= 0) {
        alert('Stok produk habis');
        return;
    }
    
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        if (existingItem.quantity < product.stock) {
            existingItem.quantity++;
        } else {
            alert('Stok tidak mencukupi');
            return;
        }
    } else {
        const price = product.promo ? product.promoPrice : product.price;
        cart.push({
            id: product.id,
            name: product.name,
            price: price,
            quantity: 1,
            stock: product.stock
        });
    }
    
    updateCartDisplay();
}

function updateCartQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== productId);
    } else if (item.quantity > item.stock) {
        alert('Stok tidak mencukupi');
        item.quantity = item.stock;
    }
    
    updateCartDisplay();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartDisplay();
}

function clearCart() {
    if (cart.length === 0) return;
    if (confirm('Yakin ingin membatalkan transaksi ini?')) {
        cart = [];
        updateCartDisplay();
    }
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const subtotalEl = document.getElementById('subtotal');
    const discountInput = document.getElementById('discount');
    const totalEl = document.getElementById('total');
    const processButton = document.getElementById('processPaymentBtn');
    const taxLabel = document.getElementById('taxLabel');
    const taxAmount = document.getElementById('taxAmount');
    const taxPercent = Number(localStorage.getItem('store_tax') || 0);
    const cartSubtitle = document.getElementById('cartSubtitle');
    
    if (!cartItems || !subtotalEl || !totalEl) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="text-center py-16">
                <svg class="w-20 h-20 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
                </svg>
                <p class="text-gray-500 text-sm font-medium">Keranjang masih kosong</p>
                <p class="text-gray-400 text-xs mt-1">Tambahkan produk dari daftar</p>
            </div>
        `;
        subtotalEl.textContent = 'Rp 0';
        totalEl.textContent = 'Rp 0';
        if (processButton) {
            processButton.disabled = true;
            processButton.className = 'w-full bg-gray-300 text-gray-500 py-3.5 rounded-xl font-bold text-base transition shadow-sm border-2 border-transparent flex items-center justify-center gap-2';
        }
        if (taxLabel) taxLabel.textContent = `Pajak/PPN (${taxPercent}%)`;
        if (taxAmount) taxAmount.textContent = 'Rp 0';
        if (cartSubtitle) cartSubtitle.textContent = 'Keranjang masih kosong';
        return;
    }
    
    let html = '';
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        html += `
            <div class="cart-item">
                <div class="flex justify-between items-start mb-3">
                    <div class="flex-1 min-w-0">
                        <h4 class="font-semibold text-sm text-gray-800 truncate">${item.name}</h4>
                        <p class="text-xs text-gray-600">${formatCurrency(item.price)} / item</p>
                    </div>
                    <button onclick="removeFromCart(${item.id})" class="text-red-500 hover:text-red-700 ml-2">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                </div>
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <button onclick="updateCartQuantity(${item.id}, -1)" class="qty-control bg-gray-200 hover:bg-gray-300 text-gray-700">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M20 12H4"></path>
                            </svg>
                        </button>
                        <span class="font-bold text-lg text-gray-800 w-8 text-center">${item.quantity}</span>
                        <button onclick="updateCartQuantity(${item.id}, 1)" class="qty-control bg-primary hover:bg-teal-700 text-white">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4"></path>
                            </svg>
                        </button>
                    </div>
                    <span class="font-bold text-base text-primary">${formatCurrency(itemTotal)}</span>
                </div>
            </div>
        `;
    });
    
    cartItems.innerHTML = html;
    
    const discount = discountInput ? parseInt(discountInput.value) || 0 : 0;
    const total = subtotal - discount;
    const tax = Math.round(subtotal * taxPercent / 100);
    const grandTotal = total + tax;
    
    subtotalEl.textContent = formatCurrency(subtotal);
    totalEl.textContent = formatCurrency(grandTotal);
    if (taxLabel) taxLabel.textContent = `Pajak/PPN (${taxPercent}%)`;
    if (taxAmount) taxAmount.textContent = formatCurrency(tax);
    if (cartSubtitle) cartSubtitle.textContent = `${cart.length} item dalam keranjang`;
    if (processButton) {
        processButton.disabled = false;
        processButton.className = 'w-full bg-primary text-white py-3.5 rounded-xl font-bold text-base hover:bg-opacity-90 transition shadow-lg hover:shadow-xl border-2 border-transparent flex items-center justify-center gap-2';
    }
}

function quickAmount(amount) {
    const cashReceivedEl = document.getElementById('cashReceived');
    if (cashReceivedEl) {
        cashReceivedEl.value = amount;
        calculateChange();
    }
}

function updateTotal() {
    updateCartDisplay();
}

function showPaymentModal() {
    if (cart.length === 0) {
        alert('Keranjang kosong');
        return;
    }
    
    const discount = parseInt(document.getElementById('discount')?.value || 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal - discount;
    
    const totalPaymentEl = document.getElementById('totalPayment');
    const cashReceivedEl = document.getElementById('cashReceived');
    const changeEl = document.getElementById('change');
    
    if (totalPaymentEl) totalPaymentEl.value = formatCurrency(total);
    if (cashReceivedEl) cashReceivedEl.value = '';
    if (changeEl) changeEl.value = 'Rp 0';
    
    // Reset payment method to Cash
    selectPaymentMethod('cash');
    
    // Create nominal buttons
    createNominalButtons(total);
    
    const modal = document.getElementById('paymentModal');
    if (modal) modal.classList.remove('hidden');
}

function selectPaymentMethod(method) {
    const cashSection = document.getElementById('cashPaymentSection');
    const qrisSection = document.getElementById('qrisPaymentSection');
    const cashBtn = document.getElementById('cashBtn');
    const qrisBtn = document.getElementById('qrisBtn');
    
    if (method === 'cash') {
        if (cashSection) cashSection.classList.remove('hidden');
        if (qrisSection) qrisSection.classList.add('hidden');
        if (cashBtn) {
            cashBtn.classList.add('bg-primary', 'text-white', 'border-transparent');
            cashBtn.classList.remove('bg-white', 'border-gray-300', 'text-gray-700');
        }
        if (qrisBtn) {
            qrisBtn.classList.remove('bg-primary', 'text-white');
            qrisBtn.classList.add('bg-white', 'border-2', 'border-gray-300', 'text-gray-700');
        }
    } else {
        if (cashSection) cashSection.classList.add('hidden');
        if (qrisSection) qrisSection.classList.remove('hidden');
        if (qrisBtn) {
            qrisBtn.classList.add('bg-primary', 'text-white', 'border-transparent');
            qrisBtn.classList.remove('bg-white', 'border-gray-300', 'text-gray-700');
        }
        if (cashBtn) {
            cashBtn.classList.remove('bg-primary', 'text-white');
            cashBtn.classList.add('bg-white', 'border-2', 'border-gray-300', 'text-gray-700');
        }
    }
}

function createNominalButtons(total) {
    const container = document.getElementById('nominalButtons');
    if (!container) return;
    
    // Generate suggested nominals
    const nominals = [];
    
    // Uang pas
    nominals.push(total);
    
    // Round up to nearest 1000, 5000, 10000, 50000, 100000
    const roundings = [1000, 5000, 10000, 50000, 100000];
    
    for (let round of roundings) {
        const rounded = Math.ceil(total / round) * round;
        if (rounded > total && !nominals.includes(rounded)) {
            nominals.push(rounded);
            if (nominals.length >= 6) break;
        }
    }
    
    // Create buttons
    container.innerHTML = '';
    nominals.slice(0, 6).forEach(nominal => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `px-3 py-2.5 ${nominal === total ? 'bg-primary text-white border-2 border-gold-warm' : 'bg-white border-2 border-gray-300 text-gray-700'} rounded-lg text-xs font-bold hover:bg-primary hover:text-white hover:border-primary transition`;
        button.textContent = nominal === total ? 'Pas' : formatCurrency(nominal).replace('Rp ', '').replace('.000', 'K');
        button.onclick = () => selectNominal(nominal);
        container.appendChild(button);
    });
}

function selectNominal(amount) {
    const cashReceivedEl = document.getElementById('cashReceived');
    if (cashReceivedEl) {
        cashReceivedEl.value = amount;
        calculateChange();
    }
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) modal.classList.add('hidden');
}

function calculateChange() {
    const cashReceived = parseInt(document.getElementById('cashReceived')?.value || 0);
    const discount = parseInt(document.getElementById('discount')?.value || 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal - discount;
    const change = cashReceived - total;
    
    const changeEl = document.getElementById('change');
    if (changeEl) {
        changeEl.value = formatCurrency(change >= 0 ? change : 0);
    }
}

function processPayment() {
    if (cart.length === 0) {
        alert('Keranjang kosong');
        return;
    }
    
    const discount = parseInt(document.getElementById('discount')?.value || 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal - discount;
    
    // Check payment method
    const cashSection = document.getElementById('cashPaymentSection');
    const paymentMethod = cashSection && !cashSection.classList.contains('hidden') ? 'Cash' : 'QRIS';
    
    let cashReceived = total;
    let change = 0;
    
    if (paymentMethod === 'Cash') {
        cashReceived = parseInt(document.getElementById('cashReceived')?.value || 0);
        
        if (cashReceived < total) {
            alert('Uang yang diterima kurang dari total pembayaran');
            return;
        }
        
        change = cashReceived - total;
    }
    
    // Update stock
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    cart.forEach(cartItem => {
        const product = products.find(p => p.id === cartItem.id);
        if (product) {
            product.stock -= cartItem.quantity;
        }
    });
    localStorage.setItem('products', JSON.stringify(products));
    
    // Save transaction
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const transaction = {
        id: Date.now(),
        date: todayWita(),
        time: new Date().toTimeString().split(' ')[0].substring(0, 5),
        items: cart.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        subtotal: subtotal,
        discount: discount,
        total: total,
        paymentMethod: paymentMethod,
        cashReceived: cashReceived,
        change: change,
        cashier: currentUser ? currentUser.name : 'Kasir'
    };
    transactions.push(transaction);
    localStorage.setItem('transactions', JSON.stringify(transactions));
    
    console.log('[Kasir] Transaction saved:', transaction);
    
    // Show struk modal instead of printing
    showStrukModal(transaction);
    
    // Close payment modal and reset
    closePaymentModal();
    cart = [];
    if (document.getElementById('discount')) document.getElementById('discount').value = 0;
    loadMenuKasir();
}

function showStrukModal(transaction) {
    const modal = document.getElementById('strukModal');
    const strukContent = document.getElementById('strukModalContent');
    
    if (!modal || !strukContent) return;
    
    strukContent.innerHTML = `
        <div style="width: 100%; max-width: 300px; margin: 0 auto; font-family: monospace; padding: 20px; background: white;">
            <div style="text-align: center; margin-bottom: 20px;">
                <h2 style="margin: 0; font-size: 18px; font-weight: bold;">KIOS ADIBA 03</h2>
                <p style="margin: 5px 0; font-size: 11px;">Jl. Sungguminasa - Takalar</p>
                <p style="margin: 5px 0; font-size: 11px;">Bontosunggu</p>
                <p style="margin: 10px 0; border-top: 1px dashed #000; border-bottom: 1px dashed #000; padding: 5px 0; font-weight: bold;">STRUK PEMBAYARAN</p>
            </div>
            
            <div style="font-size: 12px; margin-bottom: 10px;">
                <p style="margin: 3px 0;">No: #${transaction.id}</p>
                <p style="margin: 3px 0;">Tanggal: ${transaction.date} ${transaction.time}</p>
                <p style="margin: 3px 0;">Kasir: ${transaction.cashier}</p>
                <p style="margin: 3px 0;">Metode: ${transaction.paymentMethod || 'Cash'}</p>
            </div>
            
            <div style="border-top: 1px dashed #000; padding-top: 10px; margin-bottom: 10px;">
                ${transaction.items.map(item => `
                    <div style="margin: 5px 0;">
                        <div style="display: flex; justify-content: space-between;">
                            <span style="font-weight: 600;">${item.name}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding-left: 10px; color: #666;">
                            <span>${item.quantity} x ${formatCurrency(item.price)}</span>
                            <span style="font-weight: 600;">${formatCurrency(item.price * item.quantity)}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div style="border-top: 1px dashed #000; padding-top: 10px; font-size: 12px;">
                <div style="display: flex; justify-content: space-between; margin: 3px 0;">
                    <span>Subtotal:</span>
                    <span style="font-weight: 600;">${formatCurrency(transaction.subtotal)}</span>
                </div>
                ${transaction.discount > 0 ? `
                    <div style="display: flex; justify-content: space-between; margin: 3px 0; color: #DC2626;">
                        <span>Diskon:</span>
                        <span style="font-weight: 600;">-${formatCurrency(transaction.discount)}</span>
                    </div>
                ` : ''}
                <div style="display: flex; justify-content: space-between; margin: 10px 0; font-weight: bold; font-size: 16px; border-top: 2px solid #000; padding-top: 8px;">
                    <span>TOTAL:</span>
                    <span>${formatCurrency(transaction.total)}</span>
                </div>
                ${transaction.paymentMethod !== 'QRIS' ? `
                    <div style="display: flex; justify-content: space-between; margin: 3px 0;">
                        <span>Bayar:</span>
                        <span style="font-weight: 600;">${formatCurrency(transaction.cashReceived)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin: 3px 0;">
                        <span>Kembali:</span>
                        <span style="font-weight: 600;">${formatCurrency(transaction.change)}</span>
                    </div>
                ` : ''}
            </div>
            
            <div style="text-align: center; margin-top: 20px; border-top: 1px dashed #000; padding-top: 10px; font-size: 11px;">
                <p style="margin: 5px 0;">Terima kasih atas kunjungan Anda</p>
                <p style="margin: 5px 0; font-weight: bold;">Selamat menikmati!</p>
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

function closeStrukModal() {
    const modal = document.getElementById('strukModal');
    if (modal) modal.classList.add('hidden');
}

function printStrukFromModal() {
    const strukContent = document.getElementById('strukModalContent').innerHTML;
    
    const printWindow = window.open('', '', 'width=400,height=600');
    printWindow.document.write('<html><head><title>Struk Pembayaran</title></head><body>');
    printWindow.document.write(strukContent);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 250);
}

// Make functions available globally
window.filterByCategory = filterByCategory;
window.searchMenuKasir = searchMenuKasir;
window.clearCart = clearCart;
window.quickAmount = quickAmount;
window.updateTotal = updateTotal;
window.showPaymentModal = showPaymentModal;
window.selectPaymentMethod = selectPaymentMethod;
window.closePaymentModal = closePaymentModal;
window.calculateChange = calculateChange;
window.selectNominal = selectNominal;
window.showStrukModal = showStrukModal;
window.closeStrukModal = closeStrukModal;
window.printStrukFromModal = printStrukFromModal;


function displayProducts(products, categories = null) {
    const menuGrid = document.getElementById('menuGridKasir');
    
    if (!menuGrid) {
        console.error('[Kasir] menuGridKasir not found!');
        return;
    }
    
    menuGrid.innerHTML = '';
    
    if (products.length === 0) {
        menuGrid.innerHTML = '<div class="col-span-full text-center py-12 text-gray-500">Belum ada produk.</div>';
        return;
    }
    
    if (!categories) {
        categories = JSON.parse(localStorage.getItem('categories') || '[]');
    }
    
    products.forEach(product => {
        const category = categories.find(c => c.id === product.categoryId);
        const price = product.promo ? product.promoPrice : product.price;
        
        const card = document.createElement('div');
        card.className = 'bg-white rounded-lg shadow hover:shadow-md transition cursor-pointer overflow-hidden';
        card.onclick = () => addToCart(product);
        
        card.innerHTML = `
            ${product.image ? 
                `<img src="${product.image}" alt="${product.name}" class="w-full h-32 object-cover">` : 
                `<div class="w-full h-32 bg-gray-200 flex items-center justify-center text-4xl">
                    <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 7h16v10H4zM7 7V5h10v2"></path></svg>
                </div>`
            }
            <div class="p-3">
                <div class="font-semibold text-sm mb-1">${product.name}</div>
                ${product.promo ? `
                    <div class="flex gap-2 items-center mb-1">
                        <span class="text-xs line-through text-gray-400">
                            ${formatCurrency(product.price)}
                        </span>
                        <span class="text-sm font-bold text-red-600">
                            ${formatCurrency(product.promoPrice)}
                        </span>
                    </div>
                ` : `
                    <div class="text-sm font-bold text-primary mb-1">
                        ${formatCurrency(price)}
                    </div>
                `}
                <div class="text-xs text-gray-600">
                    Stok: <span class="font-semibold ${product.stock < 10 ? 'text-red-600' : 'text-green-600'}">${product.stock}</span>
                </div>
            </div>
        `;
        
        menuGrid.appendChild(card);
    });
}

function searchMenuKasir(keyword) {
    if (!keyword) {
        displayProducts(allProducts);
        return;
    }
    
    const filtered = allProducts.filter(p => 
        p.name.toLowerCase().includes(keyword.toLowerCase())
    );
    
    displayProducts(filtered);
}

function addToCart(product) {
    console.log('[Kasir] Adding to cart:', product.name);
    
    if (product.stock <= 0) {
        alert('Stok produk habis');
        return;
    }
    
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        if (existingItem.quantity < product.stock) {
            existingItem.quantity++;
        } else {
            alert('Stok tidak mencukupi');
            return;
        }
    } else {
        const price = product.promo ? product.promoPrice : product.price;
        cart.push({
            id: product.id,
            name: product.name,
            price: price,
            quantity: 1,
            stock: product.stock
        });
    }
    
    updateCartDisplay();
}

function updateCartQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== productId);
    } else if (item.quantity > item.stock) {
        alert('Stok tidak mencukupi');
        item.quantity = item.stock;
    }
    
    updateCartDisplay();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartDisplay();
}

function clearCart() {
    if (cart.length === 0) return;
    if (confirm('Yakin ingin membatalkan transaksi ini?')) {
        cart = [];
        updateCartDisplay();
    }
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const subtotalEl = document.getElementById('subtotal');
    const discountInput = document.getElementById('discount');
    const totalEl = document.getElementById('total');
    const processButton = document.getElementById('processPaymentBtn');
    const taxLabel = document.getElementById('taxLabel');
    const taxAmount = document.getElementById('taxAmount');
    const taxPercent = Number(localStorage.getItem('store_tax') || 0);
    const cartSubtitle = document.getElementById('cartSubtitle');
    
    if (!cartItems || !subtotalEl || !totalEl) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="text-center text-gray-500 py-8 text-sm">Keranjang kosong</div>';
        subtotalEl.textContent = 'Rp 0';
        totalEl.textContent = 'Rp 0';
        if (taxLabel) taxLabel.textContent = `Pajak/PPN (${taxPercent}%)`;
        if (taxAmount) taxAmount.textContent = 'Rp 0';
        if (cartSubtitle) cartSubtitle.textContent = 'Keranjang masih kosong';
        if (processButton) {
            processButton.disabled = true;
            processButton.className = 'w-full bg-gray-300 text-gray-500 py-3.5 rounded-xl font-bold text-base transition shadow-sm border-2 border-transparent flex items-center justify-center gap-2';
        }
        return;
    }
    
    let html = '';
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        html += `
            <div class="p-3 border-b border-gray-200 flex justify-between items-start gap-2">
                <div class="flex-1 min-w-0">
                    <div class="font-medium text-sm truncate">${item.name}</div>
                    <div class="text-xs text-gray-600">${formatCurrency(item.price)}</div>
                    <div class="flex gap-2 items-center mt-2">
                        <button onclick="updateCartQuantity(${item.id}, -1)" class="w-7 h-7 bg-gray-200 hover:bg-gray-300 rounded flex items-center justify-center">-</button>
                        <span class="w-8 text-center font-semibold">${item.quantity}</span>
                        <button onclick="updateCartQuantity(${item.id}, 1)" class="w-7 h-7 bg-primary text-white hover:bg-green-700 rounded flex items-center justify-center">+</button>
                    </div>
                </div>
                <div class="text-right">
                    <div class="font-semibold text-sm mb-2">${formatCurrency(itemTotal)}</div>
                    <button onclick="removeFromCart(${item.id})" class="text-xs text-red-600 hover:text-red-800">Hapus</button>
                </div>
            </div>
        `;
    });
    
    cartItems.innerHTML = html;
    
    const discount = discountInput ? parseInt(discountInput.value) || 0 : 0;
    const total = subtotal - discount;
    const tax = Math.round(subtotal * taxPercent / 100);
    const grandTotal = total + tax;
    
    subtotalEl.textContent = formatCurrency(subtotal);
    totalEl.textContent = formatCurrency(grandTotal);
    if (taxLabel) taxLabel.textContent = `Pajak/PPN (${taxPercent}%)`;
    if (taxAmount) taxAmount.textContent = formatCurrency(tax);
    if (cartSubtitle) cartSubtitle.textContent = `${cart.length} item dalam keranjang`;
    if (processButton) {
        processButton.disabled = false;
        processButton.className = 'w-full bg-primary text-white py-3.5 rounded-xl font-bold text-base hover:bg-opacity-90 transition shadow-lg hover:shadow-xl border-2 border-transparent flex items-center justify-center gap-2';
    }
}

function updateTotal() {
    updateCartDisplay();
}

function showPaymentModal() {
    if (cart.length === 0) {
        alert('Keranjang kosong');
        return;
    }
    
    const discount = parseInt(document.getElementById('discount')?.value || 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal - discount;
    
    const totalPaymentEl = document.getElementById('totalPayment');
    const cashReceivedEl = document.getElementById('cashReceived');
    const changeEl = document.getElementById('change');
    
    if (totalPaymentEl) totalPaymentEl.value = formatCurrency(total);
    if (cashReceivedEl) cashReceivedEl.value = '';
    if (changeEl) changeEl.value = 'Rp 0';
    
    // Reset payment method to Cash
    selectPaymentMethod('cash');
    
    // Create nominal buttons
    createNominalButtons(total);
    
    const modal = document.getElementById('paymentModal');
    if (modal) modal.classList.remove('hidden');
}

function selectPaymentMethod(method) {
    const cashSection = document.getElementById('cashPaymentSection');
    const qrisSection = document.getElementById('qrisPaymentSection');
    const cashBtn = document.getElementById('cashBtn');
    const qrisBtn = document.getElementById('qrisBtn');
    
    if (method === 'cash') {
        if (cashSection) cashSection.classList.remove('hidden');
        if (qrisSection) qrisSection.classList.add('hidden');
        if (cashBtn) {
            cashBtn.classList.add('bg-primary', 'text-white');
            cashBtn.classList.remove('bg-gray-200', 'text-gray-800');
        }
        if (qrisBtn) {
            qrisBtn.classList.remove('bg-primary', 'text-white');
            qrisBtn.classList.add('bg-gray-200', 'text-gray-800');
        }
    } else {
        if (cashSection) cashSection.classList.add('hidden');
        if (qrisSection) qrisSection.classList.remove('hidden');
        if (qrisBtn) {
            qrisBtn.classList.add('bg-primary', 'text-white');
            qrisBtn.classList.remove('bg-gray-200', 'text-gray-800');
        }
        if (cashBtn) {
            cashBtn.classList.remove('bg-primary', 'text-white');
            cashBtn.classList.add('bg-gray-200', 'text-gray-800');
        }
    }
}

function createNominalButtons(total) {
    const container = document.getElementById('nominalButtons');
    if (!container) return;
    
    // Generate suggested nominals
    const nominals = [];
    
    // Uang pas
    nominals.push(total);
    
    // Round up to nearest 1000, 5000, 10000, 50000, 100000
    const roundings = [1000, 5000, 10000, 50000, 100000];
    
    for (let round of roundings) {
        const rounded = Math.ceil(total / round) * round;
        if (rounded > total && !nominals.includes(rounded)) {
            nominals.push(rounded);
            if (nominals.length >= 6) break;
        }
    }
    
    // Create buttons
    container.innerHTML = '';
    nominals.slice(0, 6).forEach(nominal => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `px-3 py-2 ${nominal === total ? 'bg-primary text-white' : 'bg-gray-200 text-gray-800'} rounded-lg text-sm font-semibold hover:bg-primary hover:text-white transition`;
        button.textContent = nominal === total ? 'Uang Pas' : formatCurrency(nominal).replace('Rp ', '');
        button.onclick = () => selectNominal(nominal);
        container.appendChild(button);
    });
}

function selectNominal(amount) {
    const cashReceivedEl = document.getElementById('cashReceived');
    if (cashReceivedEl) {
        cashReceivedEl.value = amount;
        calculateChange();
    }
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) modal.classList.add('hidden');
}

function calculateChange() {
    const cashReceived = parseInt(document.getElementById('cashReceived')?.value || 0);
    const discount = parseInt(document.getElementById('discount')?.value || 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal - discount;
    const change = cashReceived - total;
    
    const changeEl = document.getElementById('change');
    if (changeEl) {
        changeEl.value = formatCurrency(change >= 0 ? change : 0);
        if (change < 0) {
            changeEl.classList.add('text-red-600');
        } else {
            changeEl.classList.remove('text-red-600');
        }
    }
}

function processPayment() {
    if (cart.length === 0) {
        alert('Keranjang kosong');
        return;
    }
    
    const discount = parseInt(document.getElementById('discount')?.value || 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal - discount;
    
    // Check payment method
    const cashSection = document.getElementById('cashPaymentSection');
    const paymentMethod = cashSection && !cashSection.classList.contains('hidden') ? 'Cash' : 'QRIS';
    
    let cashReceived = total;
    let change = 0;
    
    if (paymentMethod === 'Cash') {
        cashReceived = parseInt(document.getElementById('cashReceived')?.value || 0);
        
        if (cashReceived < total) {
            alert('Uang yang diterima kurang dari total pembayaran');
            return;
        }
        
        change = cashReceived - total;
    }
    
    // Update stock
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    cart.forEach(cartItem => {
        const product = products.find(p => p.id === cartItem.id);
        if (product) {
            product.stock -= cartItem.quantity;
        }
    });
    localStorage.setItem('products', JSON.stringify(products));
    
    // Save transaction
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const transaction = {
        id: Date.now(),
        date: todayWita(),
        time: new Date().toTimeString().split(' ')[0].substring(0, 5),
        items: cart.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        subtotal: subtotal,
        discount: discount,
        total: total,
        paymentMethod: paymentMethod,
        cashReceived: cashReceived,
        change: change,
        cashier: currentUser ? currentUser.name : 'Kasir'
    };
    transactions.push(transaction);
    localStorage.setItem('transactions', JSON.stringify(transactions));
    
    console.log('[Kasir] Transaction saved:', transaction);
    
    // Show struk modal instead of printing
    showStrukModal(transaction);
    
    // Close payment modal and reset
    closePaymentModal();
    cart = [];
    if (document.getElementById('discount')) document.getElementById('discount').value = 0;
    loadMenuKasir();
}

function printStruk(transaction) {
    const strukContent = `
        <div style="width: 300px; font-family: monospace; padding: 20px;">
            <div style="text-align: center; margin-bottom: 20px;">
                <h2 style="margin: 0; font-size: 18px;">KIOS ADIBA 03</h2>
                <p style="margin: 5px 0; font-size: 11px;">Jl. Sungguminasa - Takalar</p>
                <p style="margin: 5px 0; font-size: 11px;">Bontosunggu</p>
                <p style="margin: 10px 0; border-top: 1px dashed #000; border-bottom: 1px dashed #000; padding: 5px 0;">STRUK PEMBAYARAN</p>
            </div>
            
            <div style="font-size: 12px; margin-bottom: 10px;">
                <p style="margin: 3px 0;">No: #${transaction.id}</p>
                <p style="margin: 3px 0;">Tanggal: ${transaction.date} ${transaction.time}</p>
                <p style="margin: 3px 0;">Kasir: ${transaction.cashier}</p>
                <p style="margin: 3px 0;">Metode: ${transaction.paymentMethod || 'Cash'}</p>
            </div>
            
            <div style="border-top: 1px dashed #000; padding-top: 10px; margin-bottom: 10px;">
                ${transaction.items.map(item => `
                    <div style="margin: 5px 0;">
                        <div style="display: flex; justify-content: space-between;">
                            <span>${item.name}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding-left: 10px;">
                            <span>${item.quantity} x ${formatCurrency(item.price)}</span>
                            <span>${formatCurrency(item.price * item.quantity)}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div style="border-top: 1px dashed #000; padding-top: 10px; font-size: 12px;">
                <div style="display: flex; justify-content: space-between; margin: 3px 0;">
                    <span>Subtotal:</span>
                    <span>${formatCurrency(transaction.subtotal)}</span>
                </div>
                ${transaction.discount > 0 ? `
                    <div style="display: flex; justify-content: space-between; margin: 3px 0;">
                        <span>Diskon:</span>
                        <span>-${formatCurrency(transaction.discount)}</span>
                    </div>
                ` : ''}
                <div style="display: flex; justify-content: space-between; margin: 10px 0; font-weight: bold; font-size: 14px;">
                    <span>TOTAL:</span>
                    <span>${formatCurrency(transaction.total)}</span>
                </div>
                ${transaction.paymentMethod !== 'QRIS' ? `
                    <div style="display: flex; justify-content: space-between; margin: 3px 0;">
                        <span>Bayar:</span>
                        <span>${formatCurrency(transaction.cashReceived)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin: 3px 0;">
                        <span>Kembali:</span>
                        <span>${formatCurrency(transaction.change)}</span>
                    </div>
                ` : ''}
            </div>
            
            <div style="text-align: center; margin-top: 20px; border-top: 1px dashed #000; padding-top: 10px; font-size: 11px;">
                <p style="margin: 5px 0;">Terima kasih atas kunjungan Anda</p>
                <p style="margin: 5px 0;">Selamat menikmati!</p>
            </div>
        </div>
    `;
    
    // Create print window
    const printWindow = window.open('', '', 'width=400,height=600');
    printWindow.document.write('<html><head><title>Struk Pembayaran</title></head><body>');
    printWindow.document.write(strukContent);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    
    // Print
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 250);
}

function showStrukModal(transaction) {
    const modal = document.getElementById('strukModal');
    const strukContent = document.getElementById('strukModalContent');
    
    if (!modal || !strukContent) return;
    
    strukContent.innerHTML = `
        <div style="width: 100%; max-width: 300px; margin: 0 auto; font-family: monospace; padding: 20px; background: white;">
            <div style="text-align: center; margin-bottom: 20px;">
                <h2 style="margin: 0; font-size: 18px;">KIOS ADIBA 03</h2>
                <p style="margin: 5px 0; font-size: 11px;">Jl. Sungguminasa - Takalar</p>
                <p style="margin: 5px 0; font-size: 11px;">Bontosunggu</p>
                <p style="margin: 10px 0; border-top: 1px dashed #000; border-bottom: 1px dashed #000; padding: 5px 0;">STRUK PEMBAYARAN</p>
            </div>
            
            <div style="font-size: 12px; margin-bottom: 10px;">
                <p style="margin: 3px 0;">No: #${transaction.id}</p>
                <p style="margin: 3px 0;">Tanggal: ${transaction.date} ${transaction.time}</p>
                <p style="margin: 3px 0;">Kasir: ${transaction.cashier}</p>
                <p style="margin: 3px 0;">Metode: ${transaction.paymentMethod || 'Cash'}</p>
            </div>
            
            <div style="border-top: 1px dashed #000; padding-top: 10px; margin-bottom: 10px;">
                ${transaction.items.map(item => `
                    <div style="margin: 5px 0;">
                        <div style="display: flex; justify-content: space-between;">
                            <span>${item.name}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding-left: 10px;">
                            <span>${item.quantity} x ${formatCurrency(item.price)}</span>
                            <span>${formatCurrency(item.price * item.quantity)}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div style="border-top: 1px dashed #000; padding-top: 10px; font-size: 12px;">
                <div style="display: flex; justify-content: space-between; margin: 3px 0;">
                    <span>Subtotal:</span>
                    <span>${formatCurrency(transaction.subtotal)}</span>
                </div>
                ${transaction.discount > 0 ? `
                    <div style="display: flex; justify-content: space-between; margin: 3px 0;">
                        <span>Diskon:</span>
                        <span>-${formatCurrency(transaction.discount)}</span>
                    </div>
                ` : ''}
                <div style="display: flex; justify-content: space-between; margin: 10px 0; font-weight: bold; font-size: 14px;">
                    <span>TOTAL:</span>
                    <span>${formatCurrency(transaction.total)}</span>
                </div>
                ${transaction.paymentMethod !== 'QRIS' ? `
                    <div style="display: flex; justify-content: space-between; margin: 3px 0;">
                        <span>Bayar:</span>
                        <span>${formatCurrency(transaction.cashReceived)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin: 3px 0;">
                        <span>Kembali:</span>
                        <span>${formatCurrency(transaction.change)}</span>
                    </div>
                ` : ''}
            </div>
            
            <div style="text-align: center; margin-top: 20px; border-top: 1px dashed #000; padding-top: 10px; font-size: 11px;">
                <p style="margin: 5px 0;">Terima kasih atas kunjungan Anda</p>
                <p style="margin: 5px 0;">Selamat menikmati!</p>
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

function closeStrukModal() {
    const modal = document.getElementById('strukModal');
    if (modal) modal.classList.add('hidden');
}

function printStrukFromModal() {
    const strukContent = document.getElementById('strukModalContent').innerHTML;
    
    const printWindow = window.open('', '', 'width=400,height=600');
    printWindow.document.write('<html><head><title>Struk Pembayaran</title></head><body>');
    printWindow.document.write(strukContent);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 250);
}

// Make functions available globally
window.searchMenuKasir = searchMenuKasir;
window.clearCart = clearCart;
window.updateTotal = updateTotal;
window.showPaymentModal = showPaymentModal;
window.selectPaymentMethod = selectPaymentMethod;
window.closePaymentModal = closePaymentModal;
window.calculateChange = calculateChange;
window.selectNominal = selectNominal;
window.showStrukModal = showStrukModal;
window.closeStrukModal = closeStrukModal;
window.printStrukFromModal = printStrukFromModal;
