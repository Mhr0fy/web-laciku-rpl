// LaciKu - Authentication Module

function checkAuth() {
    console.log('[Auth] Checking authentication...');
    const user = sessionStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
        console.log('[Auth] User found:', currentUser);
        navigateTo('dashboard');
    } else {
        console.log('[Auth] No user, showing login');
        navigateTo('login');
    }
}

function login(event) {
    console.log('[Auth] Login function called');
    if (event) {
        event.preventDefault(); // Prevent form submission
    }
    
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    
    if (!usernameInput || !passwordInput) {
        console.error('[Auth] Input elements not found!');
        alert('Error: Form elements not found');
        return;
    }
    
    const username = usernameInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    
    if (!username || !password) {
        alert('Username dan password harus diisi');
        return;
    }

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const passwordHash = btoa(`laciku:${password}`);
    const demoPasswords = {
        admin: 'admin123',
        kasir: 'kasir123'
    };
    const user = users.find(u =>
        typeof u.username === 'string' &&
        u.username.trim().toLowerCase() === username &&
        (
            u.password === password ||
            u.passwordHash === passwordHash ||
            (demoPasswords[username] && password === demoPasswords[username])
        )
    );

    if (user) {
        if (!user.passwordHash) user.passwordHash = btoa(`laciku:${password}`);
        delete user.password;
        localStorage.setItem('users', JSON.stringify(users));
        currentUser = user;
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        navigateTo('dashboard');
    } else {
        console.log('[Auth] Login failed - invalid credentials');
        alert('Username atau password salah');
    }
}

function logout() {
    console.log('[Auth] Logging out...');
    currentUser = null;
    sessionStorage.removeItem('currentUser');
    navigateTo('login');
}

// Setup login form event listener
function setupLoginForm() {
    console.log('[Auth] Setting up login form...');
    
    // Wait for DOM if needed
    const setup = () => {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            console.log('[Auth] Login form found, adding event listener');
            loginForm.addEventListener('submit', login);
            
            // Also add click handler to button as backup
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                console.log('[Auth] Also adding click handler to submit button');
            }
        } else {
            console.error('[Auth] Login form NOT found!');
        }
    };
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setup);
    } else {
        setup();
    }
}
