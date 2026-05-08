// public/js/state.js
// Quản lý state tập trung của ứng dụng

const AppState = {
    user:          null,      // { MaNguoiDung, HoTen, Email, LoaiTaiKhoan, ... }
    wallets:       [],        // Danh sách ví
    categories:    [],        // Danh sách danh mục
    transactions:  [],        // Giao dịch tháng hiện tại
    budgets:       [],        // Ngân sách tháng hiện tại
    currentMonth:  null,      // 'YYYY-MM' - tháng đang xem
    isPremium:     false,     // Trạng thái Premium
    selectedPlan:  null,      // Gói đang chọn trong paywall
    pendingTransactions: [], // Giao dịch mới đang chờ nạp (Lazy Load)

    timelineFilters: {
        dateFrom:    '',
        dateTo:      '',
        walletId:    '',
        categoryIds: [],
        amountMin:   '',
        amountMax:   '',
        type:        ''
    },
    activityFilters: {
        type:   '', // vd: Income, Expense
        status: ''  // vd: Unread, etc.
    },

    // Setters
    setUser(user) {
        this.user      = user;
        this.isPremium = user && user.LoaiTaiKhoan === 'Premium';
    },

    getDefaultUserId() {
        if (this.user && this.user.MaNguoiDung) return this.user.MaNguoiDung;
        const session = localStorage.getItem('spendee_session');
        if (session) {
            try {
                const u = JSON.parse(session);
                if (u && u.MaNguoiDung) return u.MaNguoiDung;
            } catch (_) {}
        }
        return null;
    },

    getCurrency() {
        return {
            code: localStorage.getItem('spendee_currency') || 'VND',
            symbol: localStorage.getItem('spendee_currency_symbol') || '₫'
        };
    },

    getCurrentMonthStr() {
        if (!this.currentMonth) {
            const now = new Date();
            this.currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        }
        return this.currentMonth;
    },

    // Chuyển tháng
    prevMonth() {
        const [y, m] = this.currentMonth.split('-').map(Number);
        const d = new Date(y, m - 2, 1);
        this.currentMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        return this.currentMonth;
    },

    nextMonth() {
        const [y, m] = this.currentMonth.split('-').map(Number);
        const d = new Date(y, m, 1);
        this.currentMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        return this.currentMonth;
    }
};
