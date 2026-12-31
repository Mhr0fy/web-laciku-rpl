// LaciKu - Reports Module

function loadLaporan() {
    console.log('[Laporan] Loading laporan...');
    
    const startDate = document.getElementById('startDate')?.value;
    const endDate = document.getElementById('endDate')?.value;
    
    if (!startDate || !endDate) {
        const today = todayWita();
        const startInput = document.getElementById('startDate');
        const endInput = document.getElementById('endDate');
        if (startInput) startInput.value = today;
        if (endInput) endInput.value = today;
        generateReport();
        return;
    }
    
    generateReport();
}

function generateReport() {
    const startDate = document.getElementById('startDate')?.value;
    const endDate = document.getElementById('endDate')?.value;
    
    if (!startDate || !endDate) {
        alert('Mohon pilih periode laporan');
        return;
    }
    
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const expenses = JSON.parse(localStorage.getItem('expenses') || '[]');
    
    // Filter by date range
    const filteredTransactions = transactions.filter(t => t.date >= startDate && t.date <= endDate);
    const filteredExpenses = expenses.filter(e => e.date >= startDate && e.date <= endDate);
    
    // Calculate summary
    const totalRevenue = filteredTransactions.reduce((sum, t) => sum + (t.total || 0), 0);
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const profit = totalRevenue - totalExpenses;
    const transactionCount = filteredTransactions.length;
    
    // Update summary
    const revenueEl = document.getElementById('reportRevenue') || document.getElementById('totalRevenue');
    const expensesEl = document.getElementById('reportExpenses') || document.getElementById('totalExpenses');
    const profitEl = document.getElementById('reportProfit') || document.getElementById('totalProfit');
    const transactionsEl = document.getElementById('reportTransactions') || document.getElementById('totalTransactions');
    
    if (revenueEl) revenueEl.textContent = formatCurrency(totalRevenue);
    if (expensesEl) expensesEl.textContent = formatCurrency(totalExpenses);
    if (profitEl) profitEl.textContent = formatCurrency(profit);
    if (transactionsEl) transactionsEl.textContent = transactionCount;
    
    // Update period
    const reportPeriod = document.getElementById('reportPeriod');
    if (reportPeriod) {
        reportPeriod.textContent = `Periode: ${formatDate(startDate)} - ${formatDate(endDate)}`;
    }
    
    // Show report content
    const reportContent = document.getElementById('reportContent');
    if (reportContent) {
        reportContent.classList.remove('hidden');
    }
    const emptyState = document.getElementById('emptyState');
    if (emptyState) emptyState.classList.add('hidden');
    
    // Load transaction details
    const tbody = document.getElementById('reportTableBody');
    if (tbody) {
        tbody.innerHTML = '';
        
        if (filteredTransactions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-gray-500">Tidak ada transaksi pada periode ini</td></tr>';
        } else {
            filteredTransactions.forEach(transaction => {
                const tr = document.createElement('tr');
                tr.className = 'border-b';
                
                const itemsList = transaction.items.map(item => `${item.name} (${item.quantity}x)`).join(', ');
                
                tr.innerHTML = `
                    <td class="p-3 text-sm">${formatDate(transaction.date)}</td>
                    <td class="p-3 text-sm">${transaction.time || '-'}</td>
                    <td class="p-3 text-sm">${itemsList}</td>
                    <td class="p-3 text-sm font-semibold">${formatCurrency(transaction.total || 0)}</td>
                    <td class="p-3 text-sm">${transaction.cashier || 'Kasir'}</td>
                `;
                tbody.appendChild(tr);
            });
        }
    }
    
    console.log('[Laporan] Report generated:', {
        transactions: transactionCount,
        revenue: totalRevenue,
        expenses: totalExpenses,
        profit: profit
    });
}

function exportToExcel() {
    const startDate = document.getElementById('startDate')?.value;
    const endDate = document.getElementById('endDate')?.value;
    
    if (!startDate || !endDate) {
        alert('Mohon pilih periode laporan');
        return;
    }
    
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const filteredTransactions = transactions.filter(t => t.date >= startDate && t.date <= endDate);
    
    if (filteredTransactions.length === 0) {
        alert('Tidak ada data untuk diekspor');
        return;
    }
    
    // Create CSV content
    let csv = 'Tanggal,Waktu,Items,Total,Kasir\n';
    
    filteredTransactions.forEach(t => {
        const itemsList = t.items.map(item => `${item.name} (${item.quantity}x)`).join('; ');
        csv += `${t.date},${t.time || '-'},"${itemsList}",${t.total || 0},${t.cashier || 'Kasir'}\n`;
    });
    
    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan_${startDate}_${endDate}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    console.log('[Laporan] Exported', filteredTransactions.length, 'transactions');
}

// Make function available globally
window.generateReport = generateReport;
