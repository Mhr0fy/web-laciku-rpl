// LaciKu - Navigation Module

function navigateTo(page) {
    console.log('[Navigation] Navigating to:', page);
    currentPage = page;
    
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(p => {
        p.classList.add('hidden');
        p.classList.remove('active');
    });
    
    // Get elements
    const loginPage = document.getElementById('loginPage');
    const sidebar = document.getElementById('sidebar');
    
    if (page === 'login') {
        // Show login page, hide sidebar
        if (loginPage) {
            loginPage.classList.remove('hidden');
            loginPage.classList.add('active');
        }
        if (sidebar) sidebar.classList.add('closed');
        return;
    }
    
    // Hide login page, show sidebar
    if (loginPage) {
        loginPage.classList.add('hidden');
        loginPage.classList.remove('active');
    }
    if (sidebar) sidebar.classList.remove('closed');
    
    // Update sidebar active state
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => item.classList.remove('active'));
    
    // Find and activate menu by onclick attribute
    menuItems.forEach(item => {
        const onclick = item.getAttribute('onclick');
        if (onclick && onclick.includes(`'${page}'`)) {
            item.classList.add('active');
        }
    });
    
    // Show selected page
    const selectedPage = document.getElementById(page + 'Page');
    if (selectedPage) {
        selectedPage.classList.remove('hidden');
        selectedPage.classList.add('active');
    }
    
    // Update user info in sidebar
    if (currentUser) {
        const userInfo = document.getElementById('sidebarUserInfo');
        if (userInfo) {
            userInfo.textContent = currentUser.role === 'admin' ? 'Admin' : 'Kasir';
        }
    }
    
    // Load page-specific data
    setTimeout(() => {
        try {
            switch(page) {
                case 'dashboard':
                    if (typeof loadDashboard === 'function') loadDashboard();
                    break;
                case 'kasir':
                    if (typeof loadMenuKasir === 'function') loadMenuKasir();
                    break;
                case 'menu':
                    if (typeof loadMenuList === 'function') loadMenuList();
                    break;
                case 'pengeluaran':
                    if (typeof loadExpenses === 'function') loadExpenses();
                    break;
                case 'laporan':
                    if (typeof loadLaporan === 'function') loadLaporan();
                    break;
            }
        } catch (error) {
            console.error('[Navigation] Error loading page:', error);
        }
    }, 100);
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    
    if (sidebar) {
        sidebar.classList.toggle('open');
        sidebar.classList.toggle('closed');
    }
    if (overlay) {
        overlay.classList.toggle('active');
    }
}
