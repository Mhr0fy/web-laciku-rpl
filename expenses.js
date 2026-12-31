// LaciKu - Expenses Management Module

function loadExpenses() {
    console.log('[Expenses] Loading expenses...');
    
    const expenses = JSON.parse(localStorage.getItem('expenses') || '[]');
    const tbody = document.getElementById('expensesList');
    
    if (!tbody) {
        console.error('[Expenses] expensesList not found');
        return;
    }
    
    // Get month filter
    const monthFilter = document.getElementById('monthFilter');
    let filterMonth = '';
    
    if (monthFilter) {
        if (!monthFilter.value) {
            const today = new Date();
            filterMonth = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0');
            monthFilter.value = filterMonth;
        } else {
            filterMonth = monthFilter.value;
        }
    }
    
    // Filter expenses by month
    const filteredExpenses = expenses.filter(e => {
        if (!filterMonth) return true;
        return e.date.startsWith(filterMonth);
    });
    
    tbody.innerHTML = '';
    
    if (filteredExpenses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-gray-500">Belum ada pengeluaran bulan ini</td></tr>';
        
        const monthTotal = document.getElementById('monthTotal');
        if (monthTotal) monthTotal.textContent = 'Rp 0';
        return;
    }
    
    filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(expense => {
        const tr = document.createElement('tr');
        tr.className = 'border-b hover:bg-gray-50';
        
        tr.innerHTML = `
            <td class="p-3 text-sm">${formatDate(expense.date)}</td>
            <td class="p-3 text-sm">${expense.category}</td>
            <td class="p-3 text-sm">${expense.description || '-'}</td>
            <td class="p-3 text-sm font-semibold">${formatCurrency(expense.amount)}</td>
            <td class="p-3">
                <button onclick="deleteExpense(${expense.id})" class="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600">Hapus</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    
    // Calculate total
    const total = filteredExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const monthTotal = document.getElementById('monthTotal');
    if (monthTotal) monthTotal.textContent = formatCurrency(total);
    
    console.log('[Expenses] Loaded', filteredExpenses.length, 'expenses, total:', total);
}

function showExpenseModal() {
    const modal = document.getElementById('expenseModal');
    const form = document.getElementById('expenseForm');
    
    if (!modal || !form) {
        console.error('[Expenses] Modal not found');
        return;
    }
    
    form.reset();
    
    // Set today's date as default
    const dateInput = document.getElementById('expenseDate');
    if (dateInput) {
        dateInput.value = todayWita();
    }
    
    modal.classList.remove('hidden');
}

function closeExpenseModal() {
    const modal = document.getElementById('expenseModal');
    if (modal) modal.classList.add('hidden');
}

function saveExpense() {
    const date = document.getElementById('expenseDate')?.value;
    const category = document.getElementById('expenseCategory')?.value;
    const description = document.getElementById('expenseNote')?.value || '';
    const amount = parseInt(document.getElementById('expenseAmount')?.value);
    
    if (!date || !category || !amount) {
        alert('Mohon lengkapi semua field yang wajib');
        return;
    }
    
    if (amount <= 0) {
        alert('Nominal harus lebih dari 0');
        return;
    }
    
    const expenses = JSON.parse(localStorage.getItem('expenses') || '[]');
    const newExpense = {
        id: Date.now(),
        date, 
        category, 
        description, 
        amount
    };
    expenses.push(newExpense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    
    console.log('[Expenses] Expense saved:', newExpense);
    
    closeExpenseModal();
    loadExpenses();
}

function deleteExpense(expenseId) {
    if (!confirm('Yakin ingin menghapus pengeluaran ini?')) return;
    
    let expenses = JSON.parse(localStorage.getItem('expenses') || '[]');
    expenses = expenses.filter(e => e.id !== expenseId);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    
    console.log('[Expenses] Expense deleted:', expenseId);
    loadExpenses();
}

// Setup form submit handler
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('expenseForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            saveExpense();
        });
    }
});

// Make functions available globally
window.showAddExpenseModal = showExpenseModal;
