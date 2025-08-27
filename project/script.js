// Authentication data
const userData = {
    name: "Anitha Mary A",
    email: "anitha@gmail.com",
    phone: "9754328976",
    password: "password123"
};

// DOM elements
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const passwordToggle = document.getElementById('passwordToggle');
const loginBtn = document.querySelector('.login-btn');
const emailError = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');

// Password toggle functionality
passwordToggle.addEventListener('click', function() {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    
    // Update icon
    if (type === 'text') {
        passwordToggle.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" stroke="currentColor" stroke-width="2"/>
                <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                <path d="M1 1l22 22" stroke="currentColor" stroke-width="2"/>
            </svg>
        `;
    } else {
        passwordToggle.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" stroke-width="2" fill="none"/>
                <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" fill="none"/>
            </svg>
        `;
    }
});

// Form validation
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(errorId);
    
    input.style.borderColor = '#ef4444';
    error.textContent = message;
    error.style.display = 'block';
}

function hideError(inputId, errorId) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(errorId);
    
    input.style.borderColor = '#e5e7eb';
    error.style.display = 'none';
}

function showLoading() {
    loginBtn.classList.add('loading');
    loginBtn.disabled = true;
}

function hideLoading() {
    loginBtn.classList.remove('loading');
    loginBtn.disabled = false;
}

// Real-time validation
emailInput.addEventListener('input', function() {
    if (this.value && !validateEmail(this.value)) {
        showError('email', 'emailError', 'Please enter a valid email address');
    } else {
        hideError('email', 'emailError');
    }
});

passwordInput.addEventListener('input', function() {
    if (this.value && this.value.length < 6) {
        showError('password', 'passwordError', 'Password must be at least 6 characters');
    } else {
        hideError('password', 'passwordError');
    }
});

// Form submission
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    let hasErrors = false;
    
    // Reset errors
    hideError('email', 'emailError');
    hideError('password', 'passwordError');
    
    // Validate email
    if (!email) {
        showError('email', 'emailError', 'Email is required');
        hasErrors = true;
    } else if (!validateEmail(email)) {
        showError('email', 'emailError', 'Please enter a valid email address');
        hasErrors = true;
    }
    
    // Validate password
    if (!password) {
        showError('password', 'passwordError', 'Password is required');
        hasErrors = true;
    }
    
    if (hasErrors) {
        return;
    }
    
    // Show loading
    showLoading();
    
    // Simulate API call
    setTimeout(() => {
        // Check credentials
        if (email === userData.email && password === userData.password) {
            // Store user session
            localStorage.setItem('userSession', JSON.stringify({
                isLoggedIn: true,
                user: userData,
                loginTime: new Date().toISOString()
            }));
            
            // Success feedback
            loginBtn.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" stroke-width="2"/>
                    <polyline points="22,4 12,14.01 9,11.01" stroke="currentColor" stroke-width="2"/>
                </svg>
                <span>Success!</span>
            `;
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
            
        } else {
            hideLoading();
            
            // Show error for incorrect credentials
            if (email !== userData.email) {
                showError('email', 'emailError', 'Email not found');
            }
            if (password !== userData.password) {
                showError('password', 'passwordError', 'Incorrect password');
            }
        }
    }, 1500);
});

// Auto-fill demo credentials (for demo purposes)
document.addEventListener('DOMContentLoaded', function() {
    // Add a subtle animation to the login card
    const loginCard = document.querySelector('.login-card');
    setTimeout(() => {
        loginCard.style.transform = 'translateY(0) scale(1)';
        loginCard.style.opacity = '1';
    }, 100);
    
    // Focus on email input
    emailInput.focus();
});

// Handle remember me functionality
const rememberCheckbox = document.getElementById('remember');
const savedEmail = localStorage.getItem('rememberedEmail');

if (savedEmail) {
    emailInput.value = savedEmail;
    rememberCheckbox.checked = true;
}

rememberCheckbox.addEventListener('change', function() {
    if (this.checked) {
        localStorage.setItem('rememberedEmail', emailInput.value);
    } else {
        localStorage.removeItem('rememberedEmail');
    }
});

// Check if user is already logged in
const userSession = JSON.parse(localStorage.getItem('userSession') || '{}');
if (userSession.isLoggedIn && window.location.pathname.includes('index.html')) {
    window.location.href = 'dashboard.html';
}