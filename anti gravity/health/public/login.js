/* ==========================================================================
   🔐 MediGuide Login & Authentication Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const tabLoginBtn = document.getElementById('tab-login-btn');
    const tabSignupBtn = document.getElementById('tab-signup-btn');
    const tabIndicator = document.getElementById('tab-indicator');
    const loginView = document.getElementById('login-view');
    const signupView = document.getElementById('signup-view');

    const formLogin = document.getElementById('form-login');
    const formSignup = document.getElementById('form-signup');
    const loginEmailInput = document.getElementById('login-email');
    const signupNameInput = document.getElementById('signup-name');
    const signupEmailInput = document.getElementById('signup-email');
    const signupPhoneInput = document.getElementById('signup-phone');
    const signupDobInput = document.getElementById('signup-dob');
    const signupCitySelect = document.getElementById('signup-city');

    const btnLoginSubmit = document.getElementById('btn-login-submit');
    const btnSignupSubmit = document.getElementById('btn-signup-submit');
    const btnGoogleLogin = document.getElementById('btn-google-login');

    const linkGotoSignup = document.getElementById('link-goto-signup');
    const linkGotoLogin = document.getElementById('link-goto-login');

    // State Variables
    let activeGender = "Male"; // Default gender selection

    // Auto-focus on first field on load
    if (loginEmailInput) {
        loginEmailInput.focus();
    }

    // Initialize Lucide vector icons
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // ==========================================================================
    // Tab Switching Navigation
    // ==========================================================================
    
    const showLoginView = () => {
        tabLoginBtn.classList.add('active');
        tabSignupBtn.classList.remove('active');
        tabIndicator.style.transform = 'translateX(0%)';
        loginView.classList.add('active');
        signupView.classList.remove('active');
        // Reset and focus
        formLogin.reset();
        loginEmailInput.focus();
        resetInlineValidationMarkers();
    };

    const showSignupView = () => {
        tabLoginBtn.classList.remove('active');
        tabSignupBtn.classList.add('active');
        tabIndicator.style.transform = 'translateX(100%)';
        loginView.classList.remove('active');
        signupView.classList.add('active');
        // Reset and focus
        formSignup.reset();
        signupNameInput.focus();
        resetInlineValidationMarkers();
    };

    tabLoginBtn.addEventListener('click', showLoginView);
    tabSignupBtn.addEventListener('click', showSignupView);
    linkGotoSignup.addEventListener('click', (e) => { e.preventDefault(); showSignupView(); });
    linkGotoLogin.addEventListener('click', (e) => { e.preventDefault(); showLoginView(); });

    // ==========================================================================
    // Eye Password Toggles (Show / Hide Password)
    // ==========================================================================

    const eyeButtons = document.querySelectorAll('.eye-toggle-btn');
    eyeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.previousElementSibling;
            const eyeOpen = btn.querySelector('.eye-open');
            const eyeClosed = btn.querySelector('.eye-closed');

            if (input.type === 'password') {
                input.type = 'text';
                eyeOpen.style.display = 'none';
                eyeClosed.style.display = 'block';
            } else {
                input.type = 'password';
                eyeOpen.style.display = 'block';
                eyeClosed.style.display = 'none';
            }
        });
    });

    // ==========================================================================
    // Real-Time Password Strength Checker Bar
    // ==========================================================================

    const passwordInput = document.getElementById('signup-password');
    const confirmPasswordInput = document.getElementById('signup-confirm-password');
    const strengthProgress = document.getElementById('strength-progress');
    const strengthLabel = document.getElementById('strength-label');

    if (passwordInput) {
        passwordInput.addEventListener('input', () => {
            const val = passwordInput.value;
            let score = 0;

            if (val.length >= 6) score += 1;
            if (/[0-9]/.test(val)) score += 1;
            if (/[A-Z]/.test(val)) score += 1;
            if (/[^a-zA-Z0-9]/.test(val)) score += 1;

            // Map score to visual strength bar progress
            if (val.length === 0) {
                strengthProgress.style.width = '0%';
                strengthLabel.innerHTML = 'Password Strength: <strong>None</strong>';
            } else if (score <= 1) {
                strengthProgress.style.width = '25%';
                strengthProgress.style.backgroundColor = 'var(--color-red)';
                strengthLabel.innerHTML = 'Password Strength: <strong style="color:var(--color-red)">Weak</strong> (Add caps, numbers or symbols)';
            } else if (score <= 3) {
                strengthProgress.style.width = '60%';
                strengthProgress.style.backgroundColor = 'var(--color-yellow)';
                strengthLabel.innerHTML = 'Password Strength: <strong style="color:var(--color-yellow)">Medium</strong> (Secure enough)';
            } else {
                strengthProgress.style.width = '100%';
                strengthProgress.style.backgroundColor = 'var(--color-green)';
                strengthLabel.innerHTML = 'Password Strength: <strong style="color:var(--color-green)">Strong</strong> (Secured)';
            }
            validatePasswordMatching();
        });
    }

    // Confirm password matching validation
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', validatePasswordMatching);
    }

    function validatePasswordMatching() {
        if (!confirmPasswordInput.value) {
            confirmPasswordInput.classList.remove('error-border');
            return;
        }
        if (passwordInput.value !== confirmPasswordInput.value) {
            confirmPasswordInput.classList.add('error-border');
        } else {
            confirmPasswordInput.classList.remove('error-border');
        }
    }

    // ==========================================================================
    // Gender Toggle Selectors
    // ==========================================================================

    const genderButtons = document.querySelectorAll('.gender-toggle-btn');
    genderButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            genderButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeGender = btn.getAttribute('data-gender');
        });
    });

    // ==========================================================================
    // Real-Time Inline Input Validator Dots
    // ==========================================================================

    const setupInlineValidator = (inputEl, regex) => {
        if (!inputEl) return;
        
        const dot = inputEl.nextElementSibling;
        
        inputEl.addEventListener('input', () => {
            const val = inputEl.value.trim();
            if (val === '') {
                dot.classList.remove('valid', 'invalid');
                inputEl.classList.remove('error-border');
                return;
            }

            if (regex.test(val)) {
                dot.classList.add('valid');
                dot.classList.remove('invalid');
                inputEl.classList.remove('error-border');
            } else {
                dot.classList.remove('valid');
                dot.classList.add('invalid');
            }
        });

        inputEl.addEventListener('blur', () => {
            const val = inputEl.value.trim();
            if (val !== '' && !regex.test(val)) {
                inputEl.classList.add('error-border');
            }
        });
    };

    // Validators
    setupInlineValidator(loginEmailInput, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    setupInlineValidator(signupEmailInput, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    setupInlineValidator(signupNameInput, /^[A-Za-z\s]{3,35}$/);
    setupInlineValidator(signupPhoneInput, /^[6-9]\d{9}$/);

    function resetInlineValidationMarkers() {
        const dots = document.querySelectorAll('.validation-dot');
        dots.forEach(dot => dot.classList.remove('valid', 'invalid'));
        const inputs = document.querySelectorAll('.form-input-box');
        inputs.forEach(input => input.classList.remove('error-border'));
    }

    // ==========================================================================
    // Custom Slide-in Toast Notifications
    // ==========================================================================

    const showToast = (message, type) => {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast-alert toast-${type}`;
        
        // Dynamic icons based on types
        const icon = type === 'success' ? 'check-circle' : 'alert-circle';
        
        toast.innerHTML = `
            <i data-lucide="${icon}"></i>
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        if (window.lucide) {
            window.lucide.createIcons();
        }

        // Auto remove toast after 4.5 seconds
        setTimeout(() => {
            toast.classList.add('toast-fade-out');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 4200);
    };

    // ==========================================================================
    // Form Submit Handlers (API Post Requests)
    // ==========================================================================

    // 1. LOGIN API FETCH
    formLogin.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = loginEmailInput.value.trim();
        const password = document.getElementById('login-password').value;

        // Toggle loading state on button
        const btnText = btnLoginSubmit.querySelector('.btn-text');
        const spinner = btnLoginSubmit.querySelector('.spinner-small');
        
        btnLoginSubmit.disabled = true;
        btnText.style.display = 'none';
        spinner.style.display = 'block';

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (res.ok && data.status === 'success') {
                showToast(data.message, 'success');
                
                // Write session token and user info
                sessionStorage.setItem('mediguide_session', data.token);
                sessionStorage.setItem('mediguide_user', JSON.stringify(data.user));

                // Save remember me in localStorage if checked
                const rememberCheckbox = document.getElementById('login-remember');
                if (rememberCheckbox && rememberCheckbox.checked) {
                    localStorage.setItem('mediguide_remember_email', email);
                } else {
                    localStorage.removeItem('mediguide_remember_email');
                }

                // Redirect to dashboard after 1.2s
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1200);
            } else {
                showToast(data.message || 'Invalid credentials. Please try again.', 'error');
                resetButtonSpinner(btnLoginSubmit, btnText, spinner);
            }
        } catch (error) {
            console.error('Login error:', error);
            showToast('Unable to connect to the Bangalore server. Please verify connections.', 'error');
            resetButtonSpinner(btnLoginSubmit, btnText, spinner);
        }
    });

    // 2. SIGNUP API FETCH
    formSignup.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = signupNameInput.value.trim();
        const email = signupEmailInput.value.trim();
        const dob = signupDobInput.value;
        const city = signupCitySelect.value;
        const phone = signupPhoneInput.value.trim();
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        // Double check validations
        if (password !== confirmPassword) {
            showToast("Passwords do not match. Please verify.", 'error');
            return;
        }

        const btnText = btnSignupSubmit.querySelector('.btn-text');
        const spinner = btnSignupSubmit.querySelector('.spinner-small');
        
        btnSignupSubmit.disabled = true;
        btnText.style.display = 'none';
        spinner.style.display = 'block';

        try {
            const res = await fetch('/api/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    mobile: `+91${phone}`,
                    dob,
                    gender: activeGender,
                    city
                })
            });

            const data = await res.json();

            if (res.ok && data.status === 'success') {
                showToast(data.message, 'success');
                
                // Switch back to Login tab after 1.8 seconds so they can sign in
                setTimeout(() => {
                    showLoginView();
                    // Pre-fill email for convenience
                    loginEmailInput.value = email;
                    resetButtonSpinner(btnSignupSubmit, btnText, spinner);
                }, 1800);
            } else {
                showToast(data.message || 'Signup failed. Please try again.', 'error');
                resetButtonSpinner(btnSignupSubmit, btnText, spinner);
            }
        } catch (error) {
            console.error('Signup error:', error);
            showToast('Server connection failed. Please ensure Python backend is running.', 'error');
            resetButtonSpinner(btnSignupSubmit, btnText, spinner);
        }
    });

    function resetButtonSpinner(btn, textSpan, spinnerDiv) {
        btn.disabled = false;
        textSpan.style.display = 'block';
        spinnerDiv.style.display = 'none';
    }

    // ==========================================================================
    // Mock Google Sign-In Handler
    // ==========================================================================

    if (btnGoogleLogin) {
        btnGoogleLogin.addEventListener('click', () => {
            showToast("Mock Google Sign-In initiated...", 'success');
            
            // Simulate OAuth token delay
            setTimeout(() => {
                showToast("OAuth verification successful! Welcome Chandan.", 'success');
                
                // Seed mock user credentials
                sessionStorage.setItem('mediguide_session', 'google-oauth-mock-session-token');
                sessionStorage.setItem('mediguide_user', JSON.stringify({
                    name: 'Chandan Kumar',
                    email: 'chandan@example.com',
                    mobile: '+919876543210',
                    gender: 'Male',
                    city: 'Bangalore'
                }));

                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1200);
            }, 800);
        });
    }

    // Pre-fill remember me email if active on load
    const savedEmail = localStorage.getItem('mediguide_remember_email');
    if (savedEmail && loginEmailInput) {
        loginEmailInput.value = savedEmail;
        const rememberCheckbox = document.getElementById('login-remember');
        if (rememberCheckbox) rememberCheckbox.checked = true;
    }
});
