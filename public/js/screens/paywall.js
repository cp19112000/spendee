// public/js/screens/paywall.js
// Màn hình Paywall - đăng ký Premium

const PaywallScreen = {
    selectedPlan: null,

    init() {
        // Nút đóng paywall
        document.getElementById('btn-close-paywall')?.addEventListener('click', () => {
            this.close();
        });

        // Nút "Bắt đầu ngay"
        document.getElementById('btn-start-today')?.addEventListener('click', () => {
            this.purchase(this.selectedPlan || '12months');
        });

        // Nút xem tất cả gói
        document.getElementById('btn-view-plans')?.addEventListener('click', () => {
            this.togglePlans();
        });

        // Chọn gói cước
        document.querySelectorAll('.plan-card').forEach(card => {
            card.addEventListener('click', () => {
                // Deselect tất cả
                document.querySelectorAll('.plan-card').forEach(c => {
                    c.classList.remove('selected');
                    c.querySelector('.plan-check')?.classList.add('hidden');
                });
                // Select card này
                card.classList.add('selected');
                card.querySelector('.plan-check')?.classList.remove('hidden');
                this.selectedPlan = card.dataset.plan;
                AppState.selectedPlan = this.selectedPlan;
            });
        });

        // Nút upgrade từ modal AI scan
        document.getElementById('btn-ai-upgrade')?.addEventListener('click', () => {
            Modal.close('modal-ai-scan');
            this.show();
        });
    },

    showIfNeeded() {
        if (AppState.isPremium) {
            App.enterMain();
            return;
        }
        const paywallSeen = localStorage.getItem('paywall_seen');
        if (!paywallSeen) {
            this.show();
        } else {
            App.enterMain();
        }
    },

    show(upgradeOnly = false) {
        document.getElementById('screen-onboarding')?.classList.add('hidden');
        document.getElementById('screen-paywall')?.classList.remove('hidden');
        document.getElementById('app-main')?.classList.add('hidden');

        if (upgradeOnly || AppState.isPremium) {
            this.renderUpgradeOnly();
        } else {
            this.renderDefaultPlans();
        }
    },

    renderUpgradeOnly() {
        const headerTitle = document.querySelector('.paywall-header h2');
        const headerDesc  = document.querySelector('.paywall-header p');
        const features    = document.querySelector('.paywall-features');
        const mainBtn     = document.getElementById('btn-start-today');
        const viewPlans   = document.getElementById('btn-view-plans');

        if (headerTitle) headerTitle.textContent = 'Nâng cấp gói Premium';
        if (headerDesc)  headerDesc.textContent  = 'Bạn đang dùng gói hiện tại. Nâng cấp để trải nghiệm tốt hơn!';

        const lifetimePlan = document.getElementById('plan-lifetime');
        document.querySelectorAll('.plan-card').forEach(card => {
            card.classList.toggle('hidden', card !== lifetimePlan);
        });

        if (lifetimePlan) {
            lifetimePlan.classList.remove('hidden');
            lifetimePlan.classList.add('selected');
            lifetimePlan.querySelector('.plan-check')?.classList.remove('hidden');
            this.selectedPlan = 'lifetime';
        }

        if (mainBtn) mainBtn.textContent = 'Nâng cấp Trọn Đời';
        if (viewPlans) viewPlans.classList.add('hidden');
        if (features)  features.classList.add('hidden');
    },

    renderDefaultPlans() {
        const headerTitle = document.querySelector('.paywall-header h2');
        const headerDesc  = document.querySelector('.paywall-header p');
        const mainBtn     = document.getElementById('btn-start-today');
        const viewPlans   = document.getElementById('btn-view-plans');
        const features    = document.querySelector('.paywall-features');

        if (headerTitle) headerTitle.textContent = 'Trải nghiệm Spendee Premium';
        if (headerDesc)  headerDesc.textContent  = 'Mở khóa toàn bộ tính năng không giới hạn';
        if (mainBtn)     mainBtn.textContent      = '🚀 Bắt đầu ngay hôm nay';
        if (viewPlans)   viewPlans.classList.remove('hidden');
        if (features)    features.classList.remove('hidden');

        document.querySelectorAll('.plan-card').forEach(card => card.classList.remove('hidden'));
        this.selectedPlan = '12months';
    },

    show() {
        document.getElementById('screen-onboarding')?.classList.add('hidden');
        document.getElementById('screen-paywall')?.classList.remove('hidden');
        document.getElementById('app-main')?.classList.add('hidden');
    },

    close() {
        localStorage.setItem('paywall_seen', '1');
        document.getElementById('screen-paywall')?.classList.add('hidden');
        App.enterMain();
    },

    togglePlans() {
        const container = document.getElementById('plans-container');
        const btn       = document.getElementById('btn-view-plans');
        if (!container) return;
        const hidden = container.classList.toggle('hidden');
        if (btn) btn.textContent = hidden ? 'Xem tất cả gói cước' : 'Ẩn bớt';
    },

    async purchase(plan) {
        const btn = document.getElementById('btn-start-today');
        if (!btn) return;

        const originalText = btn.textContent;
        btn.classList.add('loading');
        btn.disabled = true;
        btn.textContent = 'Đang xử lý thanh toán...';

        try {
            const result = await UserAPI.upgradePremium({
                maNguoiDung: AppState.getDefaultUserId(),
                goiCuoc:     plan || '12months'
            });

            if (result.success) {
                AppState.setUser({ ...AppState.user, LoaiTaiKhoan: 'Premium' });
                Toast.success('🎉 Nâng cấp Premium thành công!', 4000);
                localStorage.setItem('paywall_seen', '1');
                this.close();
                // Cập nhật UI Premium
                App.updatePremiumUI();
            }
        } catch (err) {
            Toast.error('❌ ' + (err.message || 'Thanh toán thất bại. Vui lòng thử lại.'), 4000);
        } finally {
            btn.classList.remove('loading');
            btn.disabled = false;
            btn.textContent = originalText;
        }
    }
};
