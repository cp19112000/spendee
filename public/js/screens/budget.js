// public/js/screens/budget.js
// Tab 3: Ngân sách - Tạo, xem, xóa ngân sách

const BudgetScreen = {
    isFormDirty: false,

    init() {
        // Nút tạo ngân sách
        document.getElementById('btn-create-budget')?.addEventListener('click', () => {
            this.openCreateModal();
        });

        // Form submit
        document.getElementById('form-create-budget')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.createBudget();
        });

        // Exit intent: Track form dirty state
        document.getElementById('form-create-budget')?.addEventListener('input', () => {
            this.isFormDirty = true;
        });

        // Nút Hủy trong modal
        document.querySelector('#modal-create-budget .btn-ghost')?.addEventListener('click', (e) => {
            if (this.isFormDirty) {
                e.stopPropagation();
                Modal.close('modal-create-budget');
                setTimeout(() => Modal.open('modal-confirm-discard'), 100);
            }
        });

        // Confirm discard
        document.getElementById('btn-continue-editing')?.addEventListener('click', () => {
            Modal.close('modal-confirm-discard');
            Modal.open('modal-create-budget');
        });
    },

    async loadBudgets(silent = false) {
        const month  = AppState.getCurrentMonthStr();
        const userId = AppState.getDefaultUserId();

        const monthInfo = document.getElementById('budget-month-info');
        if (monthInfo) monthInfo.textContent = `Ngân sách ${formatMonthDisplay(month)}`;

        const list = document.getElementById('budgets-list');
        // Chỉ hiện skeleton nếu KHÔNG phải sync ngầm
        if (list && !silent) {
            list.innerHTML = '<div class="skeleton-item skeleton"></div>'.repeat(3);
        }

        try {
            const res = await BudgetAPI.getProgress({ maNguoiDung: userId, thangNam: month });
            const newData = res.data?.chiTiet || [];
            
            // So sánh dữ liệu cũ và mới để tránh render vô ích
            // (Dùng stringify là cách đơn giản & hiệu quả cho object nhỏ)
            const isChanged = JSON.stringify(newData) !== JSON.stringify(AppState.budgets);

            if (isChanged || !silent) {
                AppState.budgets = newData;
                this.renderBudgets(newData, res.data);
            }
        } catch (err) {
            if (list && !silent) list.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⚠️</div><div class="empty-state-text">${err.message}</div></div>`;
        }
    },

    renderBudgets(budgets, summary) {
        const list = document.getElementById('budgets-list');
        if (!list) return;

        // Lưu lại vị trí cuộn hiện tại
        const currentScroll = list.scrollTop;

        if (!budgets.length) {
            list.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">💰</div>
                    <div class="empty-state-text">Chưa có ngân sách tháng này</div>
                    <div class="empty-state-hint">Tạo ngân sách để kiểm soát chi tiêu của bạn</div>
                </div>`;
            return;
        }

        list.innerHTML = budgets.map(b => this.renderBudgetItem(b)).join('');

        // Khôi phục vị trí cuộn ngay sau khi render xong
        list.scrollTop = currentScroll;

        // Delete buttons
        list.querySelectorAll('.budget-delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id   = parseInt(btn.dataset.id);
                const name = btn.dataset.name;
                if (confirm(`Xóa ngân sách "${name}"?`)) this.deleteBudget(id);
            });
        });

        // Quick add transaction shortcut
        list.querySelectorAll('.budget-add-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Router.navigate('timeline');
                TimelineScreen.openAddModal();
                // Pre-select the category
                const catId = parseInt(btn.dataset.catId);
                setTimeout(() => {
                    const sel = document.getElementById('select-category');
                    if (sel) sel.value = catId;
                }, 300);
            });
        });
    },

    renderBudgetItem(b) {
        const pct       = Math.min(b.PhanTram || 0, 100);
        const stateClass = (b.TrangThai || 'SAFE').toLowerCase();
        const icon       = b.BieuTuong || '💰';
        const color      = b.MauSac || 'var(--primary)';
        const conLai     = b.GioiHanChiTieu - b.SoTienDaChi;

        return `
            <div class="budget-item">
                <div class="budget-header">
                    <div class="budget-name-group">
                        <span class="budget-emoji">${icon}</span>
                        <div>
                            <div class="budget-name">${b.TenNganSach}</div>
                        </div>
                    </div>
                    <span class="budget-cycle">${b.ChuKy || 'Monthly'}</span>
                </div>

                <div class="budget-amounts">
                    <span class="budget-spent">Đã chi: ${formatCurrency(b.SoTienDaChi)}</span>
                    <span class="budget-pct ${stateClass}">${b.PhanTram || 0}%</span>
                </div>

                <div class="progress-bar-wrap">
                    <div class="progress-bar ${stateClass}" style="width: ${pct}%"></div>
                </div>

                <div style="display:flex; justify-content:space-between; font-size:0.78rem; color:var(--text-muted); margin-bottom: 8px;">
                    <span>Hạn mức: ${formatCurrency(b.GioiHanChiTieu)}</span>
                    <span style="color:${conLai >= 0 ? 'var(--success)' : 'var(--danger)'}">
                        ${conLai >= 0 ? 'Còn lại: ' : 'Vượt: '}${formatCurrency(Math.abs(conLai))}
                    </span>
                </div>

                <div class="budget-actions">
                    <button class="btn btn-sm btn-outline budget-add-btn" 
                            data-cat-id="${b.MaDanhMuc}">+ Thêm chi tiêu</button>
                    <button class="btn btn-sm btn-danger budget-delete-btn" style="flex:0;"
                            data-id="${b.MaNganSach}" data-name="${b.TenNganSach}">🗑️</button>
                </div>
            </div>
        `;
    },

    openCreateModal() {
        this.isFormDirty = false;
        resetForm('form-create-budget');

        // Set tháng mặc định
        const month = AppState.getCurrentMonthStr();
        document.getElementById('budget-month').value = month;

        // Load danh mục Expense vào select
        const expCats = AppState.categories.filter(c => c.LoaiDanhMuc === 'Expense');
        populateSelect('budget-category', expCats.map(c => ({
            value: c.MaDanhMuc,
            label: `${c.BieuTuong || ''} ${c.TenDanhMuc}`
        })), '-- Chọn danh mục --');

        Modal.open('modal-create-budget');
    },

    async createBudget() {
        const name   = document.getElementById('budget-name').value.trim();
        const amount = parseAmount(document.getElementById('budget-amount').value);
        const catId  = document.getElementById('budget-category').value;
        const month  = document.getElementById('budget-month').value || AppState.getCurrentMonthStr();
        const cycle  = document.getElementById('budget-cycle').value;

        if (!name)   return Toast.error('Vui lòng nhập tên ngân sách');
        if (!amount) return Toast.error('Vui lòng nhập số tiền hạn mức');
        if (!catId)  return Toast.error('Vui lòng chọn danh mục');

        try {
            await BudgetAPI.create({
                maNguoiDung:    AppState.getDefaultUserId(),
                tenNganSach:    name,
                maDanhMuc:      parseInt(catId),
                gioiHanChiTieu: amount,
                thangNam:       month,
                chuKy:          cycle
            });
            Toast.success('Tạo ngân sách thành công ✅');
            this.isFormDirty = false;
            Modal.close('modal-create-budget');
            await this.loadBudgets();
        } catch (err) {
            Toast.error(err.message || 'Không thể tạo ngân sách');
        }
    },

    async deleteBudget(id) {
        try {
            await BudgetAPI.delete(id, AppState.getDefaultUserId());
            Toast.success('Đã xóa ngân sách');
            await this.loadBudgets();
        } catch (err) {
            Toast.error(err.message || 'Không thể xóa ngân sách');
        }
    }
};
