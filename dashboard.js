// LaciKu - Dashboard Module

function loadDashboard() {
    console.log('[Dashboard] Loading dashboard...');
    
    try {
        const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
        const expenses = JSON.parse(localStorage.getItem('expenses') || '[]');
        
        // Calculate statistics
        const today = todayWita();
        const todayTransactions = transactions.filter(t => t.date === today);
        const todayRevenue = todayTransactions.reduce((sum, t) => sum + (Number(t.total) || 0), 0);
        const todayExpenses = expenses.filter(e => e.date === today).reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
        const productsForProfit = JSON.parse(localStorage.getItem('products') || '[]');
        const todayHpp = todayTransactions.reduce((sum, t) => sum + (Array.isArray(t.items) ? t.items.reduce((itemSum, item) => {
            const product = productsForProfit.find(p => p.name === item.name);
            return itemSum + (Number(product?.cost) || 0) * item.quantity;
        }, 0) : 0), 0);
        const todayProfit = todayRevenue - todayExpenses - todayHpp;
        const todayTransactionCount = todayTransactions.length;
        
        console.log('[Dashboard] Stats:', {
            revenue: todayRevenue,
            expenses: todayExpenses,
            profit: todayProfit,
            transactions: todayTransactionCount
        });
        
        // Update statistics cards
        updateStatCard('todayRevenue', todayRevenue);
        updateStatCard('todayExpenses', todayExpenses);
        updateStatCard('todayProfit', todayProfit);
        updateStatCard('todayTransactions', todayTransactionCount, false);
        
        // Load other sections
        loadTopItems(todayTransactions);
        loadRecentActivity();
        loadLowStockList();
        loadRecentTransactions(todayTransactions);
        loadSalesChart(transactions);
        loadPaymentMethodChart(transactions);
        
        console.log('[Dashboard] Dashboard loaded successfully');
    } catch (error) {
        console.error('[Dashboard] Error loading dashboard:', error);
        alert('Error loading dashboard. Check console for details.');
    }
}

function loadTopItems(todayTransactions) {
    console.log('[Dashboard] Loading top items...');
    
    const topItemsList = document.getElementById('topItemsList');
    if (!topItemsList) {
        console.warn('[Dashboard] topItemsList element not found');
        return;
    }
    
    // Calculate item sales from transactions
    const itemSales = {};
    todayTransactions.forEach(transaction => {
        if (Array.isArray(transaction.items)) {
            transaction.items.forEach(item => {
                if (!itemSales[item.name]) {
                    itemSales[item.name] = {
                        name: item.name,
                        quantity: 0,
                        revenue: 0
                    };
                }
                itemSales[item.name].quantity += Number(item.quantity) || 0;
                itemSales[item.name].revenue += (Number(item.price) || 0) * (Number(item.quantity) || 0);
            });
        }
    });
    
    // Convert to array and sort by quantity
    const sortedItems = Object.values(itemSales)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5); // Top 5
    
    if (sortedItems.length === 0) {
        topItemsList.innerHTML = '<p class="text-gray-500 text-xs text-center py-8">Belum ada penjualan hari ini</p>';
        return;
    }
    
    let html = '';
    sortedItems.forEach((item, index) => {
        html += `
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-700 font-bold text-sm">
                    ${index + 1}
                </div>
                <div class="flex-1">
                    <p class="text-sm font-semibold text-text">${item.name}</p>
                    <p class="text-xs text-gray-600">${item.quantity} terjual</p>
                </div>
                <p class="text-sm font-bold text-primary">${formatCurrency(item.revenue)}</p>
            </div>
        `;
    });
    
    topItemsList.innerHTML = html;
    
    console.log('[Dashboard] Top items loaded:', sortedItems.length);
}

function loadRecentActivity() {
    console.log('[Dashboard] Loading recent activity...');
    
    const activityList = document.getElementById('recentActivityList');
    const activityCard = document.getElementById('recentActivityCard');
    
    if (!activityList || !activityCard) {
        console.warn('[Dashboard] Activity elements not found');
        return;
    }
    
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const expenses = JSON.parse(localStorage.getItem('expenses') || '[]');
    
    // Get recent activities (last 5)
    const activities = [];
    
    // Recent transactions
    transactions.slice(-5).reverse().forEach(t => {
        activities.push({
            type: 'transaction',
            icon: 'check',
            color: 'primary',
            title: 'Transaksi berhasil',
            detail: `${formatCurrency(t.total)} • ${getTimeAgo(t.date, t.time)}`,
            timestamp: new Date(`${t.date}T${t.time}`)
        });
    });
    
    // Low stock warnings
    products.forEach(p => {
        if (p.stock < 10 && p.stock > 0) {
            activities.push({
                type: 'warning',
                icon: 'warning',
                color: 'gold-warm',
                title: 'Stok menipis',
                detail: `${p.name} • ${p.stock} tersisa`,
                timestamp: new Date()
            });
        }
    });
    
    // Recent expenses
    expenses.slice(-3).reverse().forEach(e => {
        activities.push({
            type: 'expense',
            icon: 'money',
            color: 'danger',
            title: 'Pengeluaran dicatat',
            detail: `${formatCurrency(e.amount)} • ${e.category}`,
            timestamp: new Date(e.date)
        });
    });
    
    // Sort by timestamp and get top 5
    activities.sort((a, b) => b.timestamp - a.timestamp);
    const recentActivities = activities.slice(0, 5);
    
    if (recentActivities.length === 0) {
        activityCard.style.display = 'none';
        return;
    }
    
    activityCard.style.display = 'block';
    
    const iconMap = {
        'check': '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
        'warning': '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>',
        'money': '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>'
    };
    
    let html = '';
    recentActivities.forEach((activity, index) => {
        const isLast = index === recentActivities.length - 1;
        html += `
            <div class="activity-item${isLast ? '' : ''}">
                <div class="flex gap-3">
                    <div class="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 font-bold text-gray-700">
                        ${index + 1}
                    </div>
                    <div class="flex-1 min-w-0">
                        <p class="text-xs font-semibold text-text truncate">${activity.title}</p>
                        <p class="text-xs text-gray-600">${activity.detail}</p>
                    </div>
                </div>
            </div>
        `;
    });
    
    activityList.innerHTML = html;
    
    console.log('[Dashboard] Recent activities loaded:', recentActivities.length);
}

function getTimeAgo(date, time) {
    const now = new Date();
    const activityDate = new Date(`${date}T${time || '00:00:00'}`);
    const diffMs = now - activityDate;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Baru saja';
    if (diffMins < 60) return `${diffMins} menit lalu`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} jam lalu`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} hari lalu`;
}

function updateStatCard(elementId, value, isCurrency = true) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = isCurrency ? formatCurrency(value) : value;
        console.log(`[Dashboard] Updated ${elementId}:`, value);
    } else {
        console.warn(`[Dashboard] Element ${elementId} not found`);
    }
}

function loadLowStockList() {
    console.log('[Dashboard] Loading low stock list...');
    
    const lowStockList = document.getElementById('lowStockList');
    if (!lowStockList) {
        console.warn('[Dashboard] lowStockList element not found');
        return;
    }
    
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const lowStockProducts = products.filter(p => p.stock < 10);
    
    if (lowStockProducts.length === 0) {
        lowStockList.innerHTML = '<p class="text-gray-500 text-sm text-center py-8">Semua stok aman</p>';
        return;
    }
    
    let html = '';
    lowStockProducts.forEach(product => {
        const categories = JSON.parse(localStorage.getItem('categories') || '[]');
        const category = categories.find(c => c.id === product.categoryId);
        
        html += `
            <div class="flex justify-between items-center p-3 bg-red-50 border border-red-200 rounded-lg">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-gray-200"></div>
                    <div>
                        <p class="font-semibold text-sm text-gray-800">${product.name}</p>
                        <p class="text-xs text-gray-600">Stok: <span class="font-bold text-red-600">${product.stock}</span></p>
                    </div>
                </div>
                <span class="text-xs px-2 py-1 bg-red-500 text-white rounded-full font-semibold">Menipis</span>
            </div>
        `;
    });
    lowStockList.innerHTML = html;
    
    console.log('[Dashboard] Low stock items:', lowStockProducts.length);
}

function loadRecentTransactions(todayTransactions) {
    console.log('[Dashboard] Loading recent transactions...');
    
    const tbody = document.getElementById('recentTransactions');
    if (!tbody) {
        console.warn('[Dashboard] recentTransactions element not found');
        return;
    }
    
    if (todayTransactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-gray-500 text-sm">Belum ada transaksi hari ini</td></tr>';
        return;
    }
    
    let html = '';
    // Show last 5 transactions, newest first
    todayTransactions.slice(-5).reverse().forEach(t => {
        html += `
            <tr class="border-b hover:bg-gray-50">
                <td class="text-left py-3 px-4 text-sm font-mono">${t.no || '#'+t.id}</td>
                <td class="text-left py-3 px-4 text-sm">${t.time || '-'}</td>
                <td class="text-left py-3 px-4 text-sm">${t.cashier || 'Kasir'}</td>
                <td class="text-left py-3 px-4 text-sm">${t.paymentMethod || '-'}</td>
                <td class="text-right py-3 px-4 text-sm font-bold text-primary">${formatCurrency(t.total || 0)}</td>
                <td class="text-center py-3 px-4">
                    <button onclick="deleteTransaction(${t.id})" class="text-red-600 hover:text-red-800 text-xs font-semibold">
                        Hapus
                    </button>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
    
    console.log('[Dashboard] Recent transactions loaded:', todayTransactions.length);
}

function deleteTransaction(transactionId) {
    if (!confirm('Yakin ingin menghapus transaksi ini?')) return;

    let transactions = [];
    try {
        transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
        if (!Array.isArray(transactions)) transactions = [];
    } catch (error) {
        transactions = [];
    }

    const targetId = String(transactionId);

    // Find the transaction to restore stock
    const transaction = transactions.find(t => String(t.id) === targetId);
    if (transaction) {
        // Restore stock
        const products = JSON.parse(localStorage.getItem('products') || '[]');
        if (Array.isArray(transaction.items)) transaction.items.forEach(item => {
            const quantity = Number(item.quantity) || 0;
            const product = products.find(p => p.name === item.name);
            if (product) {
                product.stock = (Number(product.stock) || 0) + quantity;
            }
        });
        localStorage.setItem('products', JSON.stringify(products));
    }

    // Delete transaction
    transactions = transactions.filter(t => String(t.id) !== targetId);
    localStorage.setItem('transactions', JSON.stringify(transactions));

    if (transaction) {
        let deletedTransactions = [];
        try {
            deletedTransactions = JSON.parse(localStorage.getItem('transactions_deleted') || '[]');
            if (!Array.isArray(deletedTransactions)) deletedTransactions = [];
        } catch (error) {
            deletedTransactions = [];
        }
        deletedTransactions.push({
            ...transaction,
            deletedAt: new Date().toISOString(),
            deletedBy: currentUser?.name || 'Unknown'
        });
        localStorage.setItem('transactions_deleted', JSON.stringify(deletedTransactions));
    }

    console.log('[Dashboard] Transaction deleted:', transactionId);

    // Reload dashboard
    loadDashboard();
    if (typeof tampilRiwayat === 'function' && document.getElementById('riwayatPage') && document.getElementById('riwayatPage').classList.contains('active')) {
        tampilRiwayat();
    }
    alert('Transaksi berhasil dihapus dan stok dikembalikan');
}

function loadPaymentMethodChart(transactions) {
    const wrap = document.getElementById('paymentMethodChartWrap');
    if (!wrap) return;

    const tunai = transactions
        .filter(t => (t.paymentMethod || '').toLowerCase() === 'cash' || (t.paymentMethod || '').toLowerCase() === 'tunai')
        .reduce((sum, t) => sum + (Number(t.total) || 0), 0);
    const qris = transactions
        .filter(t => (t.paymentMethod || '').toLowerCase() === 'qris')
        .reduce((sum, t) => sum + (Number(t.total) || 0), 0);
    const total = tunai + qris;

    if (window.paymentMethodChartInstance) {
        window.paymentMethodChartInstance.destroy();
    }

    if (total <= 0) {
        wrap.innerHTML = '<p class="text-gray-500 text-sm text-center py-16">Belum ada transaksi</p>';
        return;
    }

    if (!wrap.querySelector('canvas')) {
        wrap.innerHTML = '<canvas id="paymentMethodChart"></canvas>';
    }
    const chartCanvas = document.getElementById('paymentMethodChart');

    window.paymentMethodChartInstance = new Chart(chartCanvas, {
        type: 'doughnut',
        data: {
            labels: ['Tunai', 'QRIS'],
            datasets: [{
                data: [tunai, qris],
                backgroundColor: ['#2E7D32', '#D97706'],
                borderColor: '#FFFFFF',
                borderWidth: 3,
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '62%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        padding: 14,
                        font: { size: 12, family: "'Inter', sans-serif" }
                    }
                },
                tooltip: {
                    callbacks: {
                        label(context) {
                            const value = Number(context.raw) || 0;
                            const percentage = total ? (value / total * 100).toFixed(1) : '0.0';
                            return `${context.label}: ${percentage}% (${formatCurrency(value)})`;
                        }
                    }
                }
            }
        }
    });
}

function loadSalesChart(transactions) {
    console.log('[Dashboard] Loading sales chart...');
    
    const ctx = document.getElementById('salesChart');
    if (!ctx) {
        console.warn('[Dashboard] salesChart canvas not found');
        return;
    }
    
    // Get last 7 days
    const last7Days = [];
    const salesData = [];
    const labels = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = todayWita(date);
        last7Days.push(dateStr);
        
        // Format label
        const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
        const dayName = dayNames[date.getDay()];
        const dateLabel = date.getDate() + '/' + (date.getMonth() + 1);
        labels.push(`${dayName}\n${dateLabel}`);
        
        const dayTotal = transactions
            .filter(t => t.date === dateStr)
            .reduce((sum, t) => sum + (Number(t.total) || 0), 0);
        salesData.push(dayTotal);
    }
    
    console.log('[Dashboard] Chart data:', salesData);

    // Destroy existing chart if any
    if (window.salesChartInstance) {
        window.salesChartInstance.destroy();
    }
    
    try {
        window.salesChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Penjualan Harian',
                    data: salesData,
                    backgroundColor: '#2E7D32',
                    borderColor: '#2E7D32',
                    borderRadius: 6,
                    borderSkipped: false,
                    maxBarThickness: 48
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: '#0F172A',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        padding: 12,
                        cornerRadius: 8,
                        displayColors: false,
                        callbacks: {
                            label: function(context) {
                                return 'Total: Rp ' + context.parsed.y.toLocaleString('id-ID');
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                if (value >= 1000000) {
                                    return 'Rp ' + (value / 1000000).toFixed(1) + 'jt';
                                } else if (value >= 1000) {
                                    return 'Rp ' + (value / 1000).toFixed(0) + 'rb';
                                }
                                return 'Rp ' + value;
                            },
                            font: {
                                size: 12,
                                family: "'Inter', sans-serif"
                            },
                            color: '#64748B'
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)',
                            drawBorder: false
                        },
                        border: {
                            display: false
                        }
                    },
                    x: {
                        grid: {
                            display: false,
                            drawBorder: false
                        },
                        ticks: {
                            font: {
                                size: 12,
                                family: "'Inter', sans-serif"
                            },
                            color: '#64748B'
                        },
                        border: {
                            display: false
                        }
                    }
                }
            }
        });
        
        console.log('[Dashboard] Chart created successfully');
    } catch (error) {
        console.error('[Dashboard] Error creating chart:', error);
        ctx.parentElement.innerHTML = '<p class="text-center py-8 text-gray-500">Error loading chart</p>';
    }
}

// Make deleteTransaction available globally
window.deleteTransaction = deleteTransaction;
