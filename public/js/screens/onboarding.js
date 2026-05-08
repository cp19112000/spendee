// public/js/screens/onboarding.js
// Màn hình xin quyền thông báo (chỉ hiện lần đầu tiên sau khi đăng nhập)

const OnboardingScreen = {
    init() {
        document.getElementById('btn-allow-notif')?.addEventListener('click', () => {
            this.handleAllow();
        });

        document.getElementById('btn-skip-notif')?.addEventListener('click', () => {
            this.handleSkip();
        });
    },

    showIfNeeded() {
        const seen = localStorage.getItem('notif_seen');
        if (!seen) {
            this.show();
        } else {
            PaywallScreen.showIfNeeded();
        }
    },

    show() {
        document.getElementById('screen-login')?.classList.add('hidden');
        document.getElementById('screen-onboarding')?.classList.remove('hidden');
        document.getElementById('screen-paywall')?.classList.add('hidden');
        document.getElementById('app-main')?.classList.add('hidden');
    },

    hide() {
        document.getElementById('screen-onboarding')?.classList.add('hidden');
    },

    handleAllow() {
        if (!('Notification' in window)) {
            Toast.info('Trình duyệt không hỗ trợ thông báo. Bạn vẫn có thể sử dụng Spendee bình thường.');
            this.finishOnboarding();
            return;
        }

        if (Notification.permission === 'granted') {
            Toast.success('Đã bật thông báo ✅');
            this.finishOnboarding();
            return;
        }

        if (Notification.permission === 'denied') {
            Toast.info('Bạn đã từ chối thông báo. Vào cài đặt trình duyệt để thay đổi.');
            this.finishOnboarding();
            return;
        }

        // Request permission
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                Toast.success('Đã bật thông báo ✅');
            } else {
                Toast.info('Bạn có thể bật thông báo sau trong cài đặt trình duyệt.');
            }
            this.finishOnboarding();
        }).catch(() => {
            Toast.info('Không thể yêu cầu quyền thông báo.');
            this.finishOnboarding();
        });
    },

    finishOnboarding() {
        localStorage.setItem('notif_seen', '1');
        this.hide();
        PaywallScreen.showIfNeeded();
    },

    handleSkip() {
        localStorage.setItem('notif_seen', '1');
        this.hide();
        PaywallScreen.showIfNeeded();
    }
};
