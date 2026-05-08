// public/js/screens/timeline.js
// Tab 1: Dòng thời gian - Danh sách giao dịch theo tháng

const TimelineScreen = {
    currentEditId: null,
    currentTransactionType: 'Expense',
    chartVisible: false,
    cachedChartData: null,
    lastSyncedMonth: null,
    lastFullLoadTime: 0,
    knownTransactionIds: new Set(),

    init() {
        // Month navigation
        document.getElementById('prev-month')?.addEventListener('click', () => {
            AppState.prevMonth();
            this.loadTransactions();
        });

        document.getElementById('next-month')?.addEventListener('click', () => {
            AppState.nextMonth();
            this.loadTransactions();
        });

        // Open filter modal by clicking the month label
        document.getElementById('current-month')?.addEventListener('click', () => {
            Modal.open('modal-filter-timeline');
        });

        // Filter button
        document.getElementById('btn-apply-filters')?.addEventListener('click', async () => {
            AppState.timelineFilters.dateFrom   = document.getElementById('filter-date-from').value;
            AppState.timelineFilters.dateTo     = document.getElementById('filter-date-to').value;
            AppState.timelineFilters.walletId   = document.getElementById('filter-wallet').value;
            AppState.timelineFilters.categoryIds = this.getSelectedCategoryIds();
            AppState.timelineFilters.amountMin  = document.getElementById('filter-amount-min').value;
            AppState.timelineFilters.amountMax  = document.getElementById('filter-amount-max').value;
            await this.applyFiltersAndRender();
            Modal.close('modal-filter-timeline');
            Toast.info('Đã áp dụng bộ lọc giao dịch');
        });

        // Category search
        document.getElementById('filter-category-search')?.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            document.querySelectorAll('.category-chip').forEach(chip => {
                const text = chip.dataset.categoryName.toLowerCase();
                chip.style.display = text.includes(query) || query === '' ? '' : 'none';
            });
            document.querySelectorAll('.category-chip-type-label').forEach(label => {
                const nextVisible = this.getNextVisibleSibling(label);
                label.style.display = nextVisible ? '' : 'none';
            });
        });

        // Reset filter button
        document.getElementById('btn-reset-filters')?.addEventListener('click', () => {
            AppState.timelineFilters = {
                dateFrom:    '',
                dateTo:      '',
                walletId:    '',
                categoryIds: [],
                amountMin:   '',
                amountMax:   '',
                type:        ''
            };
            // Reset UI
            document.getElementById('filter-date-from').value = '';
            document.getElementById('filter-date-to').value = '';
            document.getElementById('filter-wallet').value = '';
            document.getElementById('filter-category-search').value = '';
            document.getElementById('filter-amount-min').value = '';
            document.getElementById('filter-amount-max').value = '';
            this.resetCategoryChips();
            
            this.applyFiltersAndRender();
            Modal.close('modal-filter-timeline');
            Toast.info('Đã khôi phục bộ lọc mặc định');
        });

        // FAB button
        document.getElementById('btn-fab-add')?.addEventListener('click', () => {
            this.openAddModal();
        });

        // Bank connect banner
        document.getElementById('bank-connect-banner')?.addEventListener('click', () => {
            WalletScreen.openBankSelectionModal();
        });
        document.getElementById('btn-connect-bank')?.addEventListener('click', (e) => {
            e.stopPropagation();
            WalletScreen.openBankSelectionModal();
        });

        // Transaction type tabs
        document.querySelectorAll('.type-tab').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.type-tab').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentTransactionType = btn.dataset.type;
                this.updateFormForType(this.currentTransactionType);
            });
        });

        // Recurring checkbox
        document.getElementById('checkbox-recurring')?.addEventListener('change', (e) => {
            const sel = document.getElementById('select-recurring');
            if (sel) sel.style.display = e.target.checked ? 'block' : 'none';
        });

        // AI Scan button
        document.getElementById('btn-ai-scan')?.addEventListener('click', () => {
            this.openAIScanModal();
        });

        // AI Scan start button
        document.getElementById('btn-ai-scan-start')?.addEventListener('click', () => {
            this.performAIScan();
        });

        // Nút Reload (Lazy Sync)
        document.getElementById('btn-reload-timeline')?.addEventListener('click', () => {
            this.applyPendingUpdates();
        });

        // Form submit
        document.getElementById('form-add-transaction')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveTransaction();
        });

        // Toggle chart
        document.getElementById('btn-view-chart')?.addEventListener('click', () => {
            this.toggleChart();
        });

        // Transaction detail - Edit
        document.getElementById('btn-edit-transaction')?.addEventListener('click', () => {
            const id = this.currentEditId;
            if (id) {
                const tx = AppState.transactions.find(t => t.MaGiaoDich === id);
                if (tx) {
                    Modal.close('modal-transaction-detail');
                    this.openEditModal(tx);
                }
            }
        });

        // Transaction detail - Delete
        document.getElementById('btn-delete-transaction')?.addEventListener('click', () => {
            const id = this.currentEditId;
            if (id && confirm('❗ Bạn có chắc muốn xóa giao dịch này không?')) {
                this.deleteTransaction(id);
            }
        });

        // Confirm discard modal
        document.getElementById('btn-continue-editing')?.addEventListener('click', () => {
            Modal.close('modal-confirm-discard');
        });

        document.getElementById('btn-discard-changes')?.addEventListener('click', () => {
            Modal.close('modal-confirm-discard');
            Modal.close('modal-add-transaction');
        });
    },

    async loadTransactions(dateRange) {
        const month = AppState.getCurrentMonthStr();
        document.getElementById('current-month').textContent = formatMonthDisplay(month);

        // Reset sync tracking — new month means we start fresh
        if (!dateRange?.tuNgay) {
            this.lastSyncedMonth = month;
            AppState.pendingTransactions = [];
        }
        this.hideReloadBanner();

        const userId = AppState.getDefaultUserId();
        const list   = document.getElementById('transactions-list');
        if (list) list.innerHTML = '<div class="skeleton-item skeleton"></div>'.repeat(5);

        try {
            let params = { maNguoiDung: userId };
            if (dateRange?.tuNgay && dateRange?.denNgay) {
                params.tuNgay = dateRange.tuNgay;
                params.denNgay = dateRange.denNgay;
            } else {
                params.thangNam = month;
            }
            const res = await TransactionAPI.getAll(params);
            AppState.transactions = res.data || [];
            this.lastFullLoadTime = Date.now();
            
            // Snapshot of known IDs for accurate new-transaction detection
            this.knownTransactionIds = new Set(AppState.transactions.map(t => String(t.MaGiaoDich)));
            
            // Reload chart data only for month-based views
            if (!dateRange?.tuNgay) {
                await this.loadChartData();
                if (this.chartVisible) {
                    ChartComponent.destroy();
                    const container = document.getElementById('chart-container');
                    if (container) container.innerHTML = '<canvas id="expense-pie-chart" width="250" height="250"></canvas><div id="chart-legend" class="chart-legend"></div>';
                    if (this.cachedChartData?.length) {
                        ChartComponent.render(this.cachedChartData);
                    } else {
                        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📊</div><div class="empty-state-text">Chưa có dữ liệu chi tiêu tháng này</div></div>';
                    }
                }
            }
            
            // Render selects cho filter bar
            this.populateFilterSelects();
            
            // Đồng bộ UI theo state phòng trường hợp nhảy từ ví sang
            document.getElementById('filter-wallet').value = AppState.timelineFilters.walletId || '';
            this.syncCategoryChipsFromState();
            
            // Xử lý filter & render
            if (dateRange?.tuNgay) {
                const filtered = this.getFilteredData(AppState.transactions, AppState.timelineFilters);
                this.renderTransactions(filtered);
                this.updateMonthlySummary(filtered);
                this.updateFilterIndicator();
            } else {
                this.applyFiltersAndRender();
            }
        } catch (err) {
            if (list) list.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⚠️</div><div class="empty-state-text">${err.message}</div></div>`;
        }
    },
    
    getFilteredData(txList, filters) {
        let filtered = txList || [];
        const f = filters || {};
        
        if (f.walletId) {
            filtered = filtered.filter(t => 
                (t.MaTaiKhoan && t.MaTaiKhoan.toString() === f.walletId) || 
                (t.MaTaiKhoanDich && t.MaTaiKhoanDich.toString() === f.walletId)
            );
        }
        if (f.categoryIds && f.categoryIds.length > 0) {
            filtered = filtered.filter(t => t.MaDanhMuc && f.categoryIds.includes(t.MaDanhMuc.toString()));
        }
        if (f.dateFrom) {
            filtered = filtered.filter(t => (t.NgayGiaoDich?.split('T')[0] || t.NgayGiaoDich) >= f.dateFrom);
        }
        if (f.dateTo) {
            filtered = filtered.filter(t => (t.NgayGiaoDich?.split('T')[0] || t.NgayGiaoDich) <= f.dateTo);
        }
        if (f.amountMin) {
            filtered = filtered.filter(t => t.SoTien >= parseFloat(f.amountMin));
        }
        if (f.amountMax) {
            filtered = filtered.filter(t => t.SoTien <= parseFloat(f.amountMax));
        }
        
        return filtered;
    },

    async applyFiltersAndRender() {
        const f = AppState.timelineFilters;
        // Date range set: re-fetch from backend to get all transactions in range
        if (f.dateFrom && f.dateTo) {
            await this.loadTransactions({ tuNgay: f.dateFrom, denNgay: f.dateTo });
            return;
        }
        const filtered = this.getFilteredData(AppState.transactions, f);
        this.renderTransactions(filtered);
        this.updateMonthlySummary(filtered);
        this.updateFilterIndicator();
    },

    updateFilterIndicator() {
        const f = AppState.timelineFilters;
        const indicator = document.getElementById('active-filter-indicator');
        const chipsContainer = document.getElementById('filter-chips-container');
        if (!indicator || !chipsContainer) return;

        chipsContainer.innerHTML = '';

        let hasAnyFilter = false;

        if (f.categoryIds && f.categoryIds.length > 0) {
            hasAnyFilter = true;
            f.categoryIds.forEach(catId => {
                const cat = AppState.categories.find(c => c.MaDanhMuc == catId);
                if (cat) {
                    const chip = document.createElement('span');
                    chip.className = 'filter-chip';
                    chip.innerHTML = `${cat.BieuTuong || ''} ${cat.TenDanhMuc}<span class="chip-remove">✕</span>`;
                    chip.addEventListener('click', () => {
                        this.removeCategoryFilter(catId);
                    });
                    chipsContainer.appendChild(chip);
                }
            });
        }

        if (f.walletId) {
            hasAnyFilter = true;
            const wallet = AppState.wallets.find(w => w.MaTaiKhoan == f.walletId);
            const chip = document.createElement('span');
            chip.className = 'filter-chip';
            chip.innerHTML = `${wallet?.BieuTuong || '👛'} ${wallet?.TenTaiKhoan || 'Ví'}<span class="chip-remove">✕</span>`;
            chip.addEventListener('click', () => {
                AppState.timelineFilters.walletId = '';
                document.getElementById('filter-wallet').value = '';
                this.applyFiltersAndRender();
            });
            chipsContainer.appendChild(chip);
        }

        if (f.dateFrom || f.dateTo || f.amountMin || f.amountMax) {
            hasAnyFilter = true;
            const parts = [];
            if (f.dateFrom) parts.push(formatDate(f.dateFrom));
            if (f.dateTo) parts.push(formatDate(f.dateTo));
            if (f.amountMin) parts.push(`≥${formatCurrency(parseFloat(f.amountMin))}`);
            if (f.amountMax) parts.push(`≤${formatCurrency(parseFloat(f.amountMax))}`);
            const chip = document.createElement('span');
            chip.className = 'filter-chip';
            chip.innerHTML = `📊 ${parts.join(' → ')}<span class="chip-remove">✕</span>`;
            chip.addEventListener('click', () => {
                AppState.timelineFilters.dateFrom = '';
                AppState.timelineFilters.dateTo = '';
                AppState.timelineFilters.amountMin = '';
                AppState.timelineFilters.amountMax = '';
                document.getElementById('filter-date-from').value = '';
                document.getElementById('filter-date-to').value = '';
                document.getElementById('filter-amount-min').value = '';
                document.getElementById('filter-amount-max').value = '';
                this.applyFiltersAndRender();
            });
            chipsContainer.appendChild(chip);
        }

        indicator.classList.toggle('hidden', !hasAnyFilter);

        document.getElementById('btn-clear-all-filters')?.addEventListener('click', () => {
            this.clearAllFilters();
        });
    },

    removeCategoryFilter(catId) {
        AppState.timelineFilters.categoryIds = AppState.timelineFilters.categoryIds.filter(id => id !== catId.toString());
        this.applyFiltersAndRender();
    },

    showCategoryFilterBadge(catName) {
        this.updateFilterIndicator();
    },

    clearAllFilters() {
        AppState.timelineFilters = {
            dateFrom: '', dateTo: '', walletId: '', categoryIds: [], amountMin: '', amountMax: '', type: ''
        };
        document.getElementById('filter-date-from').value = '';
        document.getElementById('filter-date-to').value = '';
        document.getElementById('filter-wallet').value = '';
        document.getElementById('filter-category-search').value = '';
        document.getElementById('filter-amount-min').value = '';
        document.getElementById('filter-amount-max').value = '';
        this.resetCategoryChips();
        this.loadTransactions();
        Toast.info('Đã bỏ lọc, hiển thị tất cả giao dịch');
    },

    populateFilterSelects() {
        populateSelect('filter-wallet', AppState.wallets.map(w => ({ value: w.MaTaiKhoan, label: `${w.BieuTuong||'👛'} ${w.TenTaiKhoan}` })), '-- Tất cả ví --');
        this.renderCategoryChips();
    },

    renderCategoryChips() {
        const container = document.getElementById('filter-category-chips');
        if (!container) return;

        const grouped = {};
        AppState.categories.forEach(c => {
            const type = c.LoaiDanhMuc || 'Other';
            if (!grouped[type]) grouped[type] = [];
            grouped[type].push(c);
        });

        const typeLabels = { Expense: 'Chi tiêu', Income: 'Thu nhập', Transfer: 'Chuyển tiền' };
        const selectedIds = new Set(AppState.timelineFilters.categoryIds.map(id => id.toString()));

        let html = '';
        for (const [type, cats] of Object.entries(grouped)) {
            html += `<div class="category-chip-type-label">${typeLabels[type] || type}</div>`;
            cats.forEach(c => {
                const isSelected = selectedIds.has(c.MaDanhMuc.toString());
                html += `<div class="category-chip ${isSelected ? 'selected' : ''}" 
                    data-category-id="${c.MaDanhMuc}" 
                    data-category-name="${c.TenDanhMuc}">
                    <span class="chip-emoji">${c.BieuTuong || '📂'}</span>
                    <span>${c.TenDanhMuc}</span>
                    <span class="chip-check">✓</span>
                </div>`;
            });
        }

        container.innerHTML = html;

        container.querySelectorAll('.category-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                chip.classList.toggle('selected');
            });
        });
    },

    getSelectedCategoryIds() {
        return Array.from(document.querySelectorAll('.category-chip.selected'))
            .map(chip => chip.dataset.categoryId);
    },

    resetCategoryChips() {
        document.querySelectorAll('.category-chip').forEach(chip => {
            chip.classList.remove('selected');
        });
    },

    syncCategoryChipsFromState() {
        const selectedIds = new Set(AppState.timelineFilters.categoryIds.map(id => id.toString()));
        document.querySelectorAll('.category-chip').forEach(chip => {
            const isSelected = selectedIds.has(chip.dataset.categoryId.toString());
            chip.classList.toggle('selected', isSelected);
        });
    },

    getNextVisibleSibling(element) {
        let next = element.nextElementSibling;
        while (next) {
            if (next.style.display !== 'none') return next;
            next = next.nextElementSibling;
        }
        return null;
    },

    updateMonthlySummary(txList) {
        let income = 0, expense = 0;
        txList.forEach(tx => {
            if (tx.PhanLoaiGiaoDich === 'Income')  income  += tx.SoTien;
            if (tx.PhanLoaiGiaoDich === 'Expense') expense += tx.SoTien;
        });
        document.getElementById('total-income').textContent  = formatCurrency(income);
        document.getElementById('total-expense').textContent = formatCurrency(expense);
        const bal = income - expense;
        const balEl = document.getElementById('total-balance');
        if (balEl) {
            balEl.textContent = formatCurrency(bal);
            balEl.style.color  = bal >= 0 ? 'var(--primary-light)' : 'var(--expense-color)';
        }
    },

    renderTransactions(txList) {
        const list = document.getElementById('transactions-list');
        if (!list) return;

        if (!txList.length) {
            list.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📋</div>
                    <div class="empty-state-text">Chưa có giao dịch nào trong tháng này</div>
                    <div class="empty-state-hint">Nhấn nút + để thêm giao dịch mới</div>
                </div>`;
            return;
        }

        // Nhóm theo ngày
        const grouped = {};
        txList.forEach(tx => {
            const day = tx.NgayGiaoDich?.split('T')[0] || tx.NgayGiaoDich;
            if (!grouped[day]) grouped[day] = [];
            grouped[day].push(tx);
        });

        const sortedDays = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

        list.innerHTML = sortedDays.map(day => {
            const dayTxs    = grouped[day];
            const dayTotal  = dayTxs.reduce((s, t) => {
                if (t.PhanLoaiGiaoDich === 'Income')  return s + t.SoTien;
                if (t.PhanLoaiGiaoDich === 'Expense') return s - t.SoTien;
                return s;
            }, 0);

            const txHTML = dayTxs.map(tx => this.renderTransactionItem(tx)).join('');
            const totalColor = dayTotal >= 0 ? 'var(--income-color)' : 'var(--expense-color)';
            const totalSign  = dayTotal >= 0 ? '+' : '';

            return `
                <div class="date-group">
                    <div class="date-group-header">
                        <span class="date-label">${formatRelativeDate(day)}</span>
                        <span class="date-total" style="color:${totalColor}">${totalSign}${formatCurrency(Math.abs(dayTotal))}</span>
                    </div>
                    ${txHTML}
                </div>
            `;
        }).join('');

        // Add click handlers
        list.querySelectorAll('.transaction-item').forEach(item => {
            item.addEventListener('click', () => {
                const id = item.dataset.id;
                const tx = AppState.transactions.find(t => t.MaGiaoDich === id);
                if (tx) this.openDetailModal(tx);
            });
        });
    },

    renderTransactionItem(tx) {
        const typeClass  = tx.PhanLoaiGiaoDich.toLowerCase();
        const sign       = tx.PhanLoaiGiaoDich === 'Income' ? '+' : tx.PhanLoaiGiaoDich === 'Transfer' ? '→' : '-';
        const icon       = tx.BieuTuongDM || (tx.PhanLoaiGiaoDich === 'Transfer' ? '↔️' :
                           tx.PhanLoaiGiaoDich === 'Income' ? '💵' : '💸');
        const iconBg     = tx.MauSacDM ? `${tx.MauSacDM}22` : 'var(--bg-input)';
        const nameLabel  = tx.GhiChu || tx.TenDanhMuc || tx.PhanLoaiGiaoDich;
        const subLabel   = tx.TenTaiKhoan + (tx.TenTaiKhoanDich ? ` → ${tx.TenTaiKhoanDich}` : '');
        const recurIcon  = tx.LapLai ? ' 🔄' : '';

        return `
            <div class="transaction-item" data-id="${tx.MaGiaoDich}">
                <div class="transaction-icon" style="background:${iconBg}">${icon}</div>
                <div class="transaction-info">
                    <div class="transaction-name">${nameLabel}${recurIcon}</div>
                    <div class="transaction-sub">${subLabel}</div>
                </div>
                <div class="transaction-amount ${typeClass}">${sign}${formatCurrency(tx.SoTien)}</div>
            </div>
        `;
    },

    openAddModal() {
        this.currentEditId = null;
        resetForm('form-add-transaction');
        document.getElementById('modal-add-title').textContent = 'Thêm giao dịch';
        document.getElementById('btn-save-transaction').textContent = 'Lưu giao dịch';

        // Set ngày mặc định hôm nay
        document.getElementById('input-date').value = getTodayISO();

        // Reset type tabs
        document.querySelectorAll('.type-tab').forEach(b => b.classList.remove('active'));
        document.querySelector('[data-type="Expense"]')?.classList.add('active');
        this.currentTransactionType = 'Expense';
        this.updateFormForType('Expense');

        // Load danh mục & ví vào select
        this.populateCategorySelect('Expense');
        this.populateWalletSelect();

        Modal.open('modal-add-transaction');
    },

    openEditModal(tx) {
        this.currentEditId = tx.MaGiaoDich;
        document.getElementById('modal-add-title').textContent = 'Sửa giao dịch';
        document.getElementById('btn-save-transaction').textContent = 'Cập nhật';
        document.getElementById('editing-transaction-id').value = tx.MaGiaoDich;

        // Set type tab
        this.currentTransactionType = tx.PhanLoaiGiaoDich;
        document.querySelectorAll('.type-tab').forEach(b => b.classList.remove('active'));
        document.querySelector(`[data-type="${tx.PhanLoaiGiaoDich}"]`)?.classList.add('active');
        this.updateFormForType(tx.PhanLoaiGiaoDich);

        // Fill form values
        document.getElementById('input-amount').value = tx.SoTien;
        document.getElementById('input-date').value   = tx.NgayGiaoDich?.split('T')[0] || '';
        document.getElementById('input-note').value   = tx.GhiChu || '';
        document.getElementById('input-label').value  = tx.NhanGD || '';

        // Populate selects then set values
        this.populateCategorySelect(tx.PhanLoaiGiaoDich, tx.MaDanhMuc);
        this.populateWalletSelect(tx.MaTaiKhoan);

        Modal.open('modal-add-transaction');
    },

    openDetailModal(tx) {
        this.currentEditId = tx.MaGiaoDich;
        const content = document.getElementById('transaction-detail-content');
        if (!content) return;

        const typeColor = tx.PhanLoaiGiaoDich === 'Income' ? 'var(--income-color)' :
                          tx.PhanLoaiGiaoDich === 'Transfer' ? 'var(--transfer-color)' : 'var(--expense-color)';
        const sign      = tx.PhanLoaiGiaoDich === 'Income' ? '+' : tx.PhanLoaiGiaoDich === 'Transfer' ? '→' : '-';
        const typeLabel = tx.PhanLoaiGiaoDich === 'Income' ? 'Thu nhập' :
                          tx.PhanLoaiGiaoDich === 'Transfer' ? 'Chuyển tiền' : 'Chi tiêu';

        content.innerHTML = `
            <div class="td-amount-large" style="color:${typeColor}">
                ${sign}${formatCurrency(tx.SoTien)}
            </div>
            <div class="transaction-detail-row">
                <div class="td-label">Loại</div>
                <div class="td-value" style="color:${typeColor}; font-weight:600;">${typeLabel}</div>
            </div>
            <div class="transaction-detail-row">
                <div class="td-label">Danh mục</div>
                <div class="td-value">${tx.BieuTuongDM || ''} ${tx.TenDanhMuc || 'Chuyển tiền'}</div>
            </div>
            <div class="transaction-detail-row">
                <div class="td-label">Ví</div>
                <div class="td-value">${tx.TenTaiKhoan || ''}${tx.TenTaiKhoanDich ? ' → ' + tx.TenTaiKhoanDich : ''}</div>
            </div>
            <div class="transaction-detail-row">
                <div class="td-label">Ngày</div>
                <div class="td-value">${formatDate(tx.NgayGiaoDich)}</div>
            </div>
            ${tx.GhiChu ? `
            <div class="transaction-detail-row">
                <div class="td-label">Ghi chú</div>
                <div class="td-value">${tx.GhiChu}</div>
            </div>` : ''}
            ${tx.NhanGD ? `
            <div class="transaction-detail-row">
                <div class="td-label">Nhãn</div>
                <div class="td-value">${tx.NhanGD}</div>
            </div>` : ''}
            ${tx.LapLai ? `
            <div class="transaction-detail-row">
                <div class="td-label">Lặp lại</div>
                <div class="td-value">🔄 ${tx.ChuKyLapLai || 'Monthly'}</div>
            </div>` : ''}
        `;

        Modal.open('modal-transaction-detail');
    },

    updateFormForType(type) {
        const catGroup    = document.getElementById('category-group');
        const destGroup   = document.getElementById('wallet-dest-group');
        if (catGroup)  catGroup.style.display  = type === 'Transfer' ? 'none' : 'block';
        if (destGroup) destGroup.style.display = type === 'Transfer' ? 'block' : 'none';

        if (type !== 'Transfer') {
            this.populateCategorySelect(type);
        }
    },

    populateCategorySelect(type, selectedId) {
        const cats = AppState.categories.filter(c => c.LoaiDanhMuc === type);
        const items = cats.map(c => ({ value: c.MaDanhMuc, label: `${c.BieuTuong || ''} ${c.TenDanhMuc}` }));
        populateSelect('select-category', items, '-- Chọn danh mục --');
        if (selectedId) document.getElementById('select-category').value = selectedId;
    },

    populateWalletSelect(selectedId) {
        const items = AppState.wallets.map(w => ({ value: w.MaTaiKhoan, label: `${w.BieuTuong || '👛'} ${w.TenTaiKhoan}` }));
        populateSelect('select-wallet', items, '-- Chọn ví --');
        populateSelect('select-wallet-dest', items, '-- Chọn ví đích --');
        if (selectedId) {
            document.getElementById('select-wallet').value = selectedId;
        }
    },

    async saveTransaction() {
        const btn = document.getElementById('btn-save-transaction');
        const isEdit = !!this.currentEditId;

        // Validate
        const amount = parseAmount(document.getElementById('input-amount').value);
        const maTaiKhoan = document.getElementById('select-wallet').value;
        const ngayGiaoDich = document.getElementById('input-date').value;

        if (!amount || amount <= 0) return Toast.error('Vui lòng nhập số tiền hợp lệ');
        if (!maTaiKhoan) return Toast.error('Vui lòng chọn ví');
        if (!ngayGiaoDich) return Toast.error('Vui lòng chọn ngày');

        const maDanhMuc       = document.getElementById('select-category').value;
        const maTaiKhoanDich  = document.getElementById('select-wallet-dest').value;
        const ghiChu          = document.getElementById('input-note').value;
        const nhanGD          = document.getElementById('input-label').value;
        const lapLai          = document.getElementById('checkbox-recurring').checked;
        const chuKyLapLai     = lapLai ? document.getElementById('select-recurring').value : null;

        if (this.currentTransactionType === 'Transfer' && !maTaiKhoanDich) {
            return Toast.error('Vui lòng chọn ví đích cho giao dịch chuyển tiền');
        }

        const originalText = btn?.textContent;
        if (btn) { btn.classList.add('loading'); btn.disabled = true; btn.textContent = 'Đang lưu...'; }

        try {
            if (isEdit) {
                await TransactionAPI.update(this.currentEditId, {
                    maNguoiDung:     AppState.getDefaultUserId(),
                    maTaiKhoan:      parseInt(maTaiKhoan),
                    maTaiKhoanDich:  this.currentTransactionType === 'Transfer' && maTaiKhoanDich ? parseInt(maTaiKhoanDich) : null,
                    maDanhMuc:       this.currentTransactionType !== 'Transfer' && maDanhMuc ? parseInt(maDanhMuc) : null,
                    soTien: amount, ghiChu, nhanGD, ngayGiaoDich
                });
                Toast.success('Cập nhật giao dịch thành công ✅');
            } else {
                await TransactionAPI.create({
                    maNguoiDung:     AppState.getDefaultUserId(),
                    maTaiKhoan:      parseInt(maTaiKhoan),
                    maTaiKhoanDich:  maTaiKhoanDich ? parseInt(maTaiKhoanDich) : null,
                    maDanhMuc:       maDanhMuc ? parseInt(maDanhMuc) : null,
                    phanLoaiGiaoDich: this.currentTransactionType,
                    soTien: amount, ghiChu, nhanGD, ngayGiaoDich,
                    lapLai, chuKyLapLai
                });
                Toast.success('Thêm giao dịch thành công ✅');
            }
            Modal.close('modal-add-transaction');
            // Reload data
            await this.loadTransactions();
            await WalletScreen.loadWallets();
        } catch (err) {
            Toast.error(err.message || 'Có lỗi xảy ra');
        } finally {
            if (btn) { btn.classList.remove('loading'); btn.disabled = false; btn.textContent = originalText; }
        }
    },

    async deleteTransaction(id) {
        try {
            await TransactionAPI.delete(id, AppState.getDefaultUserId());
            Modal.close('modal-transaction-detail');
            Toast.success('Đã xóa giao dịch');
            await this.loadTransactions();
            await WalletScreen.loadWallets();
        } catch (err) {
            Toast.error(err.message || 'Không thể xóa giao dịch');
        }
    },

    // --- Lazy Sync / Incremental Update ---

    async checkForUpdates() {
        if (this.isChecking) return;
        this.isChecking = true;

        try {
            const currentMonth = AppState.getCurrentMonthStr();
            
            // Skip if user navigated to a different month than last full load
            if (this.lastSyncedMonth !== currentMonth) {
                this.hideReloadBanner();
                return;
            }

            // Skip if data was just fully loaded (avoid false positives)
            if (Date.now() - this.lastFullLoadTime < 3000) {
                return;
            }

            const params = {
                maNguoiDung: AppState.getDefaultUserId(),
                thangNam: currentMonth
            };
            const res = await TransactionAPI.getAll(params);
            const latestData = res.data || [];

            // Normalize IDs to strings for reliable comparison
            // Compare against snapshot from last full load (ignores deletions)
            const newOnes = latestData.filter(t => !this.knownTransactionIds.has(String(t.MaGiaoDich)));

            if (newOnes.length > 0) {
                newOnes.sort((a, b) => b.MaGiaoDich - a.MaGiaoDich);
                
                // Add to both the main list and the known set
                AppState.transactions = [...newOnes, ...AppState.transactions];
                newOnes.forEach(t => this.knownTransactionIds.add(String(t.MaGiaoDich)));
                AppState.pendingTransactions = newOnes;
                
                this.showReloadBanner(newOnes.length);
            } else {
                this.hideReloadBanner();
            }
        } catch (err) {
            console.warn('Check for updates failed:', err.message);
        } finally {
            this.isChecking = false;
        }
    },

    showReloadBanner(count) {
        const banner = document.getElementById('reload-banner-container');
        const countEl = document.getElementById('new-tx-count');
        if (banner && countEl) {
            countEl.textContent = count;
            banner.classList.remove('hidden');
            setTimeout(() => banner.classList.add('visible'), 10);
        }
    },

    hideReloadBanner() {
        const banner = document.getElementById('reload-banner-container');
        if (banner) {
            banner.classList.remove('visible');
            setTimeout(() => banner.classList.add('hidden'), 400);
        }
    },

    applyPendingUpdates() {
        if (!AppState.pendingTransactions.length) return;

        console.log('✨ Applying incremental updates:', AppState.pendingTransactions.length);

        // Keep current filters — just re-render to include new transactions
        this.applyFiltersAndRender();
        
        // Clear pending and hide banner
        AppState.pendingTransactions = [];
        this.hideReloadBanner();
        
        Toast.success('Đã cập nhật giao dịch mới ✅');
    },

    async loadChartData() {
        const month  = AppState.getCurrentMonthStr();
        const userId = AppState.getDefaultUserId();
        try {
            const res = await ActivityAPI.getStats({ maNguoiDung: userId, thangNam: month });
            this.cachedChartData = res.data?.phanBoDM || [];
        } catch (err) {
            console.warn('loadChartData error:', err.message);
        }
    },

    toggleChart() {
        const container = document.getElementById('chart-container');
        const btn       = document.getElementById('btn-view-chart');
        if (!container) return;

        this.chartVisible = !this.chartVisible;
        container.classList.toggle('hidden', !this.chartVisible);

        if (this.chartVisible) {
            btn.textContent = '📊 Ẩn biểu đồ';
            if (this.cachedChartData?.length) {
                ChartComponent.render(this.cachedChartData);
            } else {
                container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📊</div><div class="empty-state-text">Chưa có dữ liệu chi tiêu tháng này</div></div>';
            }
        } else {
            btn.textContent = '📊 Xem biểu đồ chi tiêu theo danh mục';
            ChartComponent.destroy();
            // Restore original container HTML
            container.innerHTML = '<canvas id="expense-pie-chart" width="250" height="250"></canvas><div id="chart-legend" class="chart-legend"></div>';
        }
    },

    openAIScanModal() {
        const premiumSection = document.getElementById('ai-scan-premium');
        const actionsSection = document.getElementById('ai-scan-actions');
        const progressSection = document.getElementById('ai-scan-progress');
        const icon = document.getElementById('ai-scan-icon');
        const desc = document.getElementById('ai-scan-desc');

        icon.textContent = '🤖';
        desc.textContent = 'Tự động nhận diện giao dịch từ hóa đơn.';
        progressSection.classList.add('hidden');

        if (AppState.isPremium) {
            premiumSection.classList.add('hidden');
            actionsSection.style.display = 'flex';
        } else {
            premiumSection.classList.remove('hidden');
            actionsSection.style.display = 'none';
        }

        Modal.open('modal-ai-scan');
    },

    async performAIScan() {
        const icon = document.getElementById('ai-scan-icon');
        const desc = document.getElementById('ai-scan-desc');
        const progressSection = document.getElementById('ai-scan-progress');
        const progressStatus = document.getElementById('ai-scan-status');
        const progressBar = document.getElementById('ai-scan-bar');
        const actionsSection = document.getElementById('ai-scan-actions');

        actionsSection.style.display = 'none';
        progressSection.classList.remove('hidden');
        icon.textContent = '📸';
        desc.textContent = 'Đang quét hóa đơn...';

        // Simulate scanning progress
        const steps = [
            { pct: 20, text: '📷 Đang nhận diện hình ảnh...' },
            { pct: 45, text: '🔍 Đang trích xuất thông tin...' },
            { pct: 70, text: '📊 Đang phân loại giao dịch...' },
            { pct: 90, text: '✅ Đang tạo giao dịch...' },
        ];

        for (const step of steps) {
            await new Promise(r => setTimeout(r, 500 + Math.random() * 400));
            progressBar.style.width = step.pct + '%';
            progressStatus.textContent = step.text;
        }

        // Generate random receipt data
        const receipt = this.generateRandomReceipt();

        if (!receipt.maTaiKhoan) {
            Toast.error('⚠️ Chưa có ví nào. Hãy tạo ví trước khi sử dụng AI Scan.');
            actionsSection.style.display = 'flex';
            progressBar.style.width = '0%';
            return;
        }

        await new Promise(r => setTimeout(r, 400));
        progressBar.style.width = '100%';
        progressStatus.textContent = 'Hoàn tất!';

        await new Promise(r => setTimeout(r, 500));

        // Create the transaction
        try {
            await TransactionAPI.create(receipt);
            Modal.close('modal-ai-scan');
            Toast.success('🤖 AI đã tạo giao dịch thành công!');

            // Reset modal state
            icon.textContent = '🤖';
            desc.textContent = 'Tự động nhận diện giao dịch từ hóa đơn.';
            progressBar.style.width = '0%';

            // Reload transactions
            await this.loadTransactions();
            await WalletScreen.loadWallets();
        } catch (err) {
            Toast.error(err.message || 'Lỗi khi tạo giao dịch');
            actionsSection.style.display = 'flex';
        }
    },

    generateRandomReceipt() {
        const expenseTemplates = [
            { note: 'Cà phê sáng', emoji: '☕', cats: 'Ăn uống', min: 15000, max: 65000 },
            { note: 'Ăn trưa văn phòng', emoji: '🍜', cats: 'Ăn uống', min: 35000, max: 120000 },
            { note: 'Đổ xăng', emoji: '⛽', cats: 'Di chuyển', min: 50000, max: 300000 },
            { note: 'Mua sắm tại siêu thị', emoji: '🛒', cats: 'Mua sắm', min: 100000, max: 500000 },
            { note: 'Tiện ích điện nước', emoji: '💡', cats: 'Nhà cửa', min: 200000, max: 800000 },
            { note: 'Mua thuốc', emoji: '💊', cats: 'Sức khỏe', min: 30000, max: 200000 },
            { note: 'Grab/GoFood', emoji: '🛵', cats: 'Ăn uống', min: 25000, max: 150000 },
            { note: 'Mua quần áo', emoji: '👕', cats: 'Mua sắm', min: 100000, max: 500000 },
            { note: 'Vé xem phim', emoji: '🎬', cats: 'Giải trí', min: 70000, max: 150000 },
            { note: 'Sách và văn phòng phẩm', emoji: '📚', cats: 'Giáo dục', min: 30000, max: 200000 },
            { note: 'Tiện điện thoại/internet', emoji: '📱', cats: 'Liên lạc', min: 100000, max: 350000 },
            { note: 'Quà tặng', emoji: '🎁', cats: 'Mua sắm', min: 50000, max: 500000 },
        ];

        const template = expenseTemplates[Math.floor(Math.random() * expenseTemplates.length)];
        const amount = Math.floor(template.min + Math.random() * (template.max - template.min));
        const roundedAmount = Math.round(amount / 1000) * 1000;

        // Pick a random wallet from first available (always needs one)
        const wallets = AppState.wallets || [];
        if (wallets.length === 0) {
            return { maTaiKhoan: null };
        }
        const wallet = wallets[Math.floor(Math.random() * wallets.length)];

        // Pick a matching category — fallback to any expense category
        const expenseCats = AppState.categories.filter(c => c.LoaiDanhMuc === 'Expense');
        let category = null;

        // Try to find a matching category
        const keyword = template.cats.toLowerCase().split(' ')[0];
        const matchingCats = expenseCats.filter(c => c.TenDanhMuc.toLowerCase().includes(keyword));
        if (matchingCats.length > 0) {
            category = matchingCats[Math.floor(Math.random() * matchingCats.length)];
        } else if (expenseCats.length > 0) {
            category = expenseCats[Math.floor(Math.random() * expenseCats.length)];
        }

        // Random date within current month
        const now = new Date();
        const day = Math.floor(Math.random() * Math.min(now.getDate(), 28)) + 1;
        const txDate = new Date(now.getFullYear(), now.getMonth(), day);

        return {
            maNguoiDung:      AppState.getDefaultUserId(),
            maTaiKhoan:      parseInt(wallet.MaTaiKhoan),
            maDanhMuc:       category ? parseInt(category.MaDanhMuc) : null,
            phanLoaiGiaoDich: 'Expense',
            soTien:          roundedAmount,
            ghiChu:          template.note,
            ngayGiaoDich:    txDate.toISOString().split('T')[0]
        };
    }
};
