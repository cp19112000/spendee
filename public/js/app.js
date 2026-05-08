// public/js/app.js
// Entry point - khởi tạo toàn bộ ứng dụng

const App = {
    async init() {
        console.log('🚀 Spendee App Starting...');

        // Khởi tạo date mặc định
        AppState.getCurrentMonthStr();

        // Khôi phục theme từ localStorage
        const saved = localStorage.getItem('spendee_dark_mode');
        const isDark = saved === null ? true : saved === 'true';
        if (!isDark) {
            document.body.classList.add('light-mode');
        }

        // Khởi tạo tất cả màn hình & components
        LoginScreen.init();
        OnboardingScreen.init();
        PaywallScreen.init();
        TimelineScreen.init();
        WalletScreen.init();
        BudgetScreen.init();
        ActivityScreen.init();
        MoreScreen.init();
        Router.init();

        // Gán sự kiện đăng xuất với auth
        document.getElementById('btn-logout')?.addEventListener('click', async () => {
            if (confirm('Bạn có muốn đăng xuất không?')) {
                this.stopDemoSync();
                try {
                    await AuthAPI.logout();
                } catch (_) {}
                localStorage.removeItem('spendee_session');
                document.getElementById('app-main')?.classList.add('hidden');
                LoginScreen.show();
            }
        });

        // Ẩn loading
        this.hideLoading();
    },

    async enterMain() {
        // Ẩn các màn hình trước
        document.getElementById('screen-onboarding')?.classList.add('hidden');
        document.getElementById('screen-paywall')?.classList.add('hidden');

        // Hiện app chính
        const appMain = document.getElementById('app-main');
        if (appMain) appMain.classList.remove('hidden');

        // Load dữ liệu song song
        try {
            await Promise.all([
                MoreScreen.loadUserInfo(),
                this.loadGlobalData()
            ]);

            // Load tab đầu tiên
            await TimelineScreen.loadTransactions();
            await TimelineScreen.loadChartData();

            // Khởi động Demo Sync (Tự động đồng bộ với DB mỗi 5 giây)
            this.startDemoSync();
        } catch (err) {
            console.error('enterMain error:', err);
            Toast.error('Không thể kết nối đến server. Kiểm tra backend đang chạy.');
        }
    },

    async loadGlobalData() {
        // Load wallets và categories vào state (dùng chung toàn app)
        const userId = AppState.getDefaultUserId();
        try {
            const [walletRes, catRes] = await Promise.all([
                WalletAPI.getAll(userId),
                CategoryAPI.getAll(userId)
            ]);
            AppState.wallets    = walletRes.data || [];
            AppState.categories = catRes.data    || [];
        } catch (err) {
            console.warn('loadGlobalData error:', err.message);
        }
    },

    updatePremiumUI() {
        const badge = document.getElementById('premium-badge');
        if (badge) badge.classList.toggle('hidden', !AppState.isPremium);

        const upgradeBanner = document.getElementById('upgrade-banner');
        if (upgradeBanner) upgradeBanner.classList.toggle('hidden', AppState.isPremium);

        const moreBadge = document.getElementById('more-user-badge');
        if (moreBadge) {
            moreBadge.textContent = AppState.isPremium ? 'Premium' : 'Free';
            moreBadge.className   = `user-badge ${AppState.isPremium ? 'premium' : 'free'}`;
        }
    },

    hideLoading() {
        const overlay = document.getElementById('loading-overlay');
        if (!overlay) return;
        overlay.classList.add('fade-out');
        setTimeout(() => overlay.classList.add('hidden'), 400);
    },

    // ============================================================
    // DEMO SYNC (Lắng nghe thay đổi từ Database)
    // ============================================================
    syncIntervalId: null,

    startDemoSync() {
        if (this.syncIntervalId) return;
        console.log('🔄 Live Demo Sync: Started (5s interval)');
        
        this.syncIntervalId = setInterval(async () => {
            const currentTab = Router.currentTab;
            
            // Hiệu ứng nháy nhẹ indicator khi sync
            const dot = document.querySelector('.sync-dot');
            if (dot) dot.style.backgroundColor = '#f1c40f'; // Màu vàng khi đang nạp

            try {
                switch (currentTab) {
                    case 'timeline': await TimelineScreen.checkForUpdates(); break;
                    case 'wallet':   await WalletScreen.loadWallets();        break;
                    case 'budget':   await BudgetScreen.loadBudgets(true);   break;
                    case 'activity': await ActivityScreen.loadActivity();      break;
                }
                
                // Cập nhật lại User Info (để cập nhật Badge Premium nếu có thay đổi)
                await MoreScreen.loadUserInfo();

            } catch (err) {
                console.warn('Sync error:', err.message);
            } finally {
                if (dot) dot.style.backgroundColor = '#00b894'; // Trả về xanh
            }
        }, 5000);
    },

    stopDemoSync() {
        if (this.syncIntervalId) {
            clearInterval(this.syncIntervalId);
            this.syncIntervalId = null;
            console.log('🔄 Live Demo Sync: Stopped');
        }
    }
};

// Khởi động khi DOM sẵn sàng
document.addEventListener('DOMContentLoaded', () => {
    App.init().catch(err => {
        console.error('App init failed:', err);
        document.getElementById('loading-overlay')?.classList.add('hidden');
        Toast.error('Không thể khởi động ứng dụng. Vui lòng tải lại trang.', 6000);
    });
});
