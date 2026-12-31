// LaciKu - Main Application Initialization
// This file coordinates all modules and initializes the application

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    console.log('[App] DOM Content Loaded');
    
    // Initialize demo data first
    initializeDemoData();
    
    // Setup login form with delay to ensure DOM is ready
    setTimeout(() => {
        setupLoginForm();
        checkAuth();
    }, 100);
});

// Make functions globally available for onclick handlers in HTML

console.log('[App] All modules loaded and initialized');
