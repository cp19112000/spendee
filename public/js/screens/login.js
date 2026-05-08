// public/js/screens/login.js
// Màn hình đăng nhập / đăng ký với OTP

const LoginScreen = {
    currentMethod: 'phone',
    currentAuthMode: 'login',
    pendingMaNguoiDung: null,

    init() {
        this.checkSession();

        // Auth mode tabs: Đăng nhập / Đăng ký
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentAuthMode = tab.dataset.mode;
                this.toggleAuthMode();
            });
        });

        // Login method tabs: Phone / Email
        document.querySelectorAll('.login-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                document.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentMethod = tab.dataset.method;
                this.toggleMethodFields();
            });
        });

        // Phone input - only allow numeric characters
        document.getElementById('login-phone')?.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/[^0-9]/g, '');
        });

        document.getElementById('login-phone')?.addEventListener('keydown', (e) => {
            const allowed = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'];
            if (allowed.includes(e.key)) return;
            if (e.ctrlKey || e.metaKey) return;
            if (!/^[0-9]$/.test(e.key)) {
                e.preventDefault();
            }
        });

        document.getElementById('login-phone')?.addEventListener('paste', (e) => {
            e.preventDefault();
            const paste = (e.clipboardData || window.clipboardData).getData('text');
            e.target.value = paste.replace(/[^0-9]/g, '');
        });

        // Register phone input - only allow numeric characters
        document.getElementById('register-phone')?.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/[^0-9]/g, '');
        });

        document.getElementById('register-phone')?.addEventListener('keydown', (e) => {
            const allowed = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'];
            if (allowed.includes(e.key)) return;
            if (e.ctrlKey || e.metaKey) return;
            if (!/^[0-9]$/.test(e.key)) {
                e.preventDefault();
            }
        });

        document.getElementById('register-phone')?.addEventListener('paste', (e) => {
            e.preventDefault();
            const paste = (e.clipboardData || window.clipboardData).getData('text');
            e.target.value = paste.replace(/[^0-9]/g, '');
        });

        // Login form submit
        document.getElementById('form-login')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Register form submit
        document.getElementById('form-register')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        // Verify OTP
        document.getElementById('btn-verify-otp')?.addEventListener('click', () => {
            this.verifyOTP();
        });

        // Resend OTP
        document.getElementById('btn-resend-otp')?.addEventListener('click', () => {
            this.handleResendOTP();
        });

        // OTP input auto-focus
        document.querySelectorAll('.otp-input').forEach((input, idx, inputs) => {
            input.addEventListener('input', (e) => {
                const val = e.target.value.replace(/[^0-9]/g, '');
                e.target.value = val;
                if (val && idx < inputs.length - 1) {
                    inputs[idx + 1].focus();
                }
            });

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && !e.target.value && idx > 0) {
                    inputs[idx - 1].focus();
                }
            });

            input.addEventListener('input', () => {
                const allFilled = Array.from(inputs).every(i => i.value.length === 1);
                if (allFilled) {
                    setTimeout(() => this.verifyOTP(), 200);
                }
            });
        });
    },

    checkSession() {
        const session = localStorage.getItem('spendee_session');
        if (session) {
            try {
                const user = JSON.parse(session);
                if (user && user.MaNguoiDung) {
                    AppState.setUser(user);
                    App.enterMain();
                    return;
                }
            } catch (_) {}
        }
        this.show();
    },

    show() {
        document.getElementById('screen-login')?.classList.remove('hidden');
        document.getElementById('screen-onboarding')?.classList.add('hidden');
        document.getElementById('screen-paywall')?.classList.add('hidden');
        document.getElementById('app-main')?.classList.add('hidden');
        this.resetForm();
    },

    resetForm() {
        const otpSection = document.getElementById('otp-section');
        if (otpSection) otpSection.classList.add('hidden');

        const phoneInput = document.getElementById('login-phone');
        const emailInput = document.getElementById('login-email');
        if (phoneInput) phoneInput.value = '';
        if (emailInput) emailInput.value = '';

        const regName = document.getElementById('register-name');
        const regEmail = document.getElementById('register-email');
        const regPhone = document.getElementById('register-phone');
        if (regName) regName.value = '';
        if (regEmail) regEmail.value = '';
        if (regPhone) regPhone.value = '';

        document.querySelectorAll('.otp-input').forEach(input => {
            input.value = '';
        });

        this.pendingMaNguoiDung = null;

        const phoneTab = document.querySelector('[data-method="phone"]');
        const emailTab = document.querySelector('[data-method="email"]');
        if (phoneTab && emailTab) {
            phoneTab.classList.add('active');
            emailTab.classList.remove('active');
            this.currentMethod = 'phone';
            this.toggleMethodFields();
        }

        const loginTab = document.getElementById('tab-login-mode');
        const registerTab = document.getElementById('tab-register-mode');
        if (loginTab && registerTab) {
            loginTab.classList.add('active');
            registerTab.classList.remove('active');
            this.currentAuthMode = 'login';
            this.toggleAuthMode();
        }
    },

    hide() {
        document.getElementById('screen-login')?.classList.add('hidden');
    },

    toggleAuthMode() {
        const loginForm = document.getElementById('form-login');
        const registerForm = document.getElementById('form-register');
        const methodTabs = document.querySelector('.login-method-tabs');

        const otpSection = document.getElementById('otp-section');
        if (otpSection) otpSection.classList.add('hidden');

        if (this.currentAuthMode === 'login') {
            if (loginForm) loginForm.classList.remove('hidden');
            if (registerForm) registerForm.classList.add('hidden');
            if (methodTabs) methodTabs.style.display = 'flex';
        } else {
            if (loginForm) loginForm.classList.add('hidden');
            if (registerForm) registerForm.classList.remove('hidden');
            if (methodTabs) methodTabs.style.display = 'none';
        }
    },

    toggleMethodFields() {
        const phoneGroup = document.getElementById('login-phone-group');
        const emailGroup = document.getElementById('login-email-group');
        if (this.currentMethod === 'phone') {
            phoneGroup.classList.remove('hidden');
            emailGroup.classList.add('hidden');
        } else {
            phoneGroup.classList.add('hidden');
            emailGroup.classList.remove('hidden');
        }
    },

    async handleLogin() {
        const btn = document.getElementById('btn-login');
        const originalText = btn.textContent;
        btn.classList.add('loading');
        btn.disabled = true;
        btn.textContent = 'Đang xử lý...';

        try {
            const body = {};
            if (this.currentMethod === 'phone') {
                const phone = document.getElementById('login-phone').value.trim();
                if (!phone) {
                    Toast.error('Vui lòng nhập số điện thoại');
                    return;
                }
                if (!/^[0-9]{10,11}$/.test(phone)) {
                    Toast.error('Số điện thoại không hợp lệ. Vui lòng nhập 10-11 số.');
                    return;
                }
                body.phone = phone;
            } else {
                const email = document.getElementById('login-email').value.trim();
                if (!email) {
                    Toast.error('Vui lòng nhập email');
                    return;
                }
                body.email = email;
            }

            const result = await AuthAPI.sendOTP(body);
            this.pendingMaNguoiDung = result.maNguoiDung;
            document.getElementById('otp-section').classList.remove('hidden');

            const firstInput = document.querySelector('.otp-input');
            if (firstInput) firstInput.focus();

            const otpHint = result.debugOtp ? ` (Demo: nhập ${result.debugOtp})` : '';
            Toast.success(`Mã OTP đã được gửi${otpHint}. Vui lòng kiểm tra.`);
        } catch (err) {
            Toast.error(err.message || 'Không thể đăng nhập. Vui lòng thử lại.');
        } finally {
            btn.classList.remove('loading');
            btn.disabled = false;
            btn.textContent = originalText;
        }
    },

    async handleRegister() {
        const btn = document.getElementById('btn-register');
        const originalText = btn.textContent;
        btn.classList.add('loading');
        btn.disabled = true;
        btn.textContent = 'Đang xử lý...';

        try {
            const hoTen = document.getElementById('register-name').value.trim();
            const email = document.getElementById('register-email').value.trim();
            const soDienThoai = document.getElementById('register-phone').value.trim();

            if (!hoTen) {
                Toast.error('Vui lòng nhập họ và tên');
                return;
            }
            if (!email) {
                Toast.error('Vui lòng nhập email');
                return;
            }
            if (soDienThoai && !/^[0-9]{10,11}$/.test(soDienThoai)) {
                Toast.error('Số điện thoại không hợp lệ. Vui lòng nhập 10-11 số.');
                return;
            }

            const result = await AuthAPI.register({ hoTen, email, soDienThoai });
            this.pendingMaNguoiDung = result.maNguoiDung;
            document.getElementById('otp-section').classList.remove('hidden');

            const firstInput = document.querySelector('.otp-input');
            if (firstInput) firstInput.focus();

            const otpHint = result.debugOtp ? ` (Demo: nhập ${result.debugOtp})` : '';
            Toast.success(`Đăng ký thành công! Nhập mã OTP để xác thực${otpHint}.`);
        } catch (err) {
            Toast.error(err.message || 'Không thể đăng ký. Vui lòng thử lại.');
        } finally {
            btn.classList.remove('loading');
            btn.disabled = false;
            btn.textContent = originalText;
        }
    },

    handleResendOTP() {
        if (this.currentAuthMode === 'login') {
            this.handleLogin();
        } else {
            this.handleRegister();
        }
    },

    async verifyOTP() {
        const inputs = document.querySelectorAll('.otp-input');
        const otp = Array.from(inputs).map(i => i.value).join('');

        if (otp.length !== 6) {
            Toast.error('Vui lòng nhập đủ 6 số OTP');
            return;
        }

        const btn = document.getElementById('btn-verify-otp');
        const originalText = btn.textContent;
        btn.classList.add('loading');
        btn.disabled = true;
        btn.textContent = 'Đang xác thực...';

        try {
            const result = await AuthAPI.verifyOTP({
                maNguoiDung: this.pendingMaNguoiDung,
                otp: otp
            });

            localStorage.setItem('spendee_session', JSON.stringify(result.data));
            AppState.setUser(result.data);

            this.hide();
            Toast.success('🎉 Đăng nhập thành công!');

            OnboardingScreen.showIfNeeded();

            App.hideLoading();

        } catch (err) {
            Toast.error(err.message || 'Mã OTP không đúng');
        } finally {
            btn.classList.remove('loading');
            btn.disabled = false;
            btn.textContent = originalText;
        }
    }
};
