// LaciKu - Utility Functions

function formatCurrency(amount) {
    return 'Rp ' + amount.toLocaleString('id-ID');
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('id-ID', options);
}

// Tanggal WITA (YYYY-MM-DD)
function todayWita(d = new Date()) { return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Makassar' }); }
