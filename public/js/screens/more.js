// public/js/screens/more.js
// Tab 5: More / Settings

const MoreScreen = {
    init() {
        // Click avatar header → navigate to More tab
        document.getElementById('header-user-info')?.addEventListener('click', () => {
            Router.navigate('more');
        });
        document.getElementById('header-avatar')?.addEventListener('click', () => {
            Router.navigate('more');
        });

        // Nút nâng cấp Premium
        document.getElementById('btn-upgrade')?.addEventListener('click', () => {
            PaywallScreen.show();
        });

        // Settings items
        document.getElementById('settings-wallets-link')?.addEventListener('click', () => {
            Router.navigate('wallet');
        });

        document.getElementById('settings-banks')?.addEventListener('click', () => {
            this.openBankAccountsList();
        });

        document.getElementById('settings-notifications')?.addEventListener('click', () => {
            Router.navigate('activity');
        });

        document.getElementById('settings-categories')?.addEventListener('click', () => {
            this.openCategoriesExplorer();
        });

        // Add category button
        document.getElementById('btn-add-category')?.addEventListener('click', () => {
            this.openCategoryForm(null);
        });

        // Category form submit
        document.getElementById('form-category')?.addEventListener('submit', (e) => {
            this.saveCategory(e);
        });

        document.getElementById('settings-recurring')?.addEventListener('click', () => {
            RecurringScreen.open();
        });

        document.getElementById('btn-currency')?.addEventListener('click', () => {
            CurrencyScreen.open();
        });

        document.getElementById('settings-advanced')?.addEventListener('click', () => {
            AdvancedSettingsScreen.open();
        });

        document.getElementById('settings-help')?.addEventListener('click', () => {
            HelpCenterScreen.open();
        });

        document.getElementById('settings-contact')?.addEventListener('click', () => {
            ContactSupportScreen.open();
        });
    },

    openCategoriesExplorer() {
        this.renderCategoryList();
        Modal.open('modal-categories-explorer');
    },

    async renderCategoryList() {
        const list = document.getElementById('categories-list');
        if (!list) return;

        // Reload categories
        const userId = AppState.getDefaultUserId();
        try {
            const res = await CategoryAPI.getAll(userId);
            AppState.categories = res.data || [];
        } catch (err) {
            console.warn('Failed to reload categories:', err.message);
        }

        const grouped = {};
        AppState.categories.forEach(c => {
            const type = c.LoaiDanhMuc || 'Other';
            if (!grouped[type]) grouped[type] = [];
            grouped[type].push(c);
        });

        const typeLabels = { Expense: 'Chi tiêu', Income: 'Thu nhập' };

        let html = '';
        for (const [type, cats] of Object.entries(grouped)) {
            html += `<div style="margin-bottom: 16px;">
                <div style="font-weight: 600; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 8px; text-transform: uppercase;">
                    ${typeLabels[type] || type} (${cats.length})
                </div>`;
            cats.forEach(c => {
                const isSystem = c.LaDanhMucHeThong || !c.MaDanhMuc;
                const actions = isSystem ? '' : `
                    <div class="cat-actions" style="display: flex; gap: 4px;">
                        <button class="btn-cat-edit" data-id="${c.MaDanhMuc}" style="background: none; border: none; color: var(--text-muted); cursor: pointer; padding: 4px;" title="Sửa">✏️</button>
                        <button class="btn-cat-delete" data-id="${c.MaDanhMuc}" style="background: none; border: none; color: var(--danger); cursor: pointer; padding: 4px;" title="Xóa">🗑️</button>
                    </div>`;
                html += `<div class="category-item-clickable" data-category-id="${c.MaDanhMuc}" data-category-name="${c.TenDanhMuc}" style="display: flex; align-items: center; gap: 12px; padding: 10px 12px; background: var(--bg-card); border-radius: var(--radius-sm); margin-bottom: 6px; transition: var(--transition-fast);">
                    <span style="font-size: 1.3rem; width: 32px; text-align: center;">${c.BieuTuong || '📂'}</span>
                    <div style="flex: 1; cursor: pointer;">
                        <div style="font-weight: 500; font-size: 0.9rem;">${c.TenDanhMuc}</div>
                    </div>
                    ${c.MauSac ? `<span style="width: 12px; height: 12px; border-radius: 50%; background: ${c.MauSac}; flex-shrink: 0;"></span>` : ''}
                    ${actions}
                </div>`;
            });
            html += '</div>';
        }

        list.innerHTML = html || '<div class="empty-state"><div class="empty-state-icon">📂</div><div class="empty-state-text">Chưa có danh mục nào</div></div>';

        // Click on category name to filter
        list.querySelectorAll('.category-item-clickable > div[style*="cursor: pointer"]').forEach(div => {
            div.addEventListener('click', () => {
                const item = div.closest('.category-item-clickable');
                const catId = item.dataset.categoryId;
                const catName = item.dataset.categoryName;
                Modal.close('modal-categories-explorer');

                if (!AppState.timelineFilters.categoryIds.includes(catId)) {
                    AppState.timelineFilters.categoryIds.push(catId);
                }

                Router.navigate('timeline');
                TimelineScreen.syncCategoryChipsFromState();
                TimelineScreen.applyFiltersAndRender();
                Toast.info(`Đã thêm danh mục "${catName}" vào bộ lọc`);
            });
        });

        // Edit buttons
        list.querySelectorAll('.btn-cat-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const catId = parseInt(btn.dataset.id);
                const cat = AppState.categories.find(c => c.MaDanhMuc == catId);
                if (cat) this.openCategoryForm(cat);
            });
        });

        // Delete buttons
        list.querySelectorAll('.btn-cat-delete').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const catId = parseInt(btn.dataset.id);
                const cat = AppState.categories.find(c => c.MaDanhMuc == catId);
                if (cat && confirm(`Xóa danh mục "${cat.TenDanhMuc}"?`)) {
                    try {
                        await CategoryAPI.delete(catId, AppState.getDefaultUserId());
                        Toast.success('Đã xóa danh mục');
                        this.renderCategoryList();
                    } catch (err) {
                        Toast.error(err.message || 'Không thể xóa danh mục');
                    }
                }
            });
        });
    },

    openCategoryForm(editCat) {
        document.getElementById('category-form-title').textContent = editCat ? 'Sửa danh mục' : 'Thêm danh mục mới';
        document.getElementById('category-edit-id').value = editCat ? editCat.MaDanhMuc : '';
        document.getElementById('input-cat-name').value = editCat ? editCat.TenDanhMuc : '';
        document.getElementById('input-cat-type').value = editCat ? editCat.LoaiDanhMuc : 'Expense';

        const emojis = ['🍜','🛍️','🚗','🏠','💡','🎮','🎬','📚','💊','🏥','✈️','🎁','💇','🐾','📱','💰','💵','🏦','💸','🎯','⚡','🍕','☕','🎵','🏃','💼','📦','🔧','🌟','❤️'];
        const colors = ['#FF6B6B','#FF9F43','#FECA57','#48DBFB','#0ABDE3','#6C5CE7','#A29BFE','#FD79A8','#00B894','#27AE60','#E17055','#74B9FF','#DFE6E9','#636E72','#2D3436','#D63031'];

        document.getElementById('emoji-picker-cat').innerHTML = emojis.map(e =>
            `<span class="emoji-option ${editCat && editCat.BieuTuong === e ? 'selected' : ''}" data-emoji="${e}" style="font-size: 1.4rem; cursor: pointer; padding: 4px; border-radius: 4px; border: 2px solid transparent; transition: var(--transition-fast);">${e}</span>`
        ).join('');

        document.getElementById('color-picker-cat').innerHTML = colors.map(c =>
            `<span class="color-option ${editCat && editCat.MauSac === c ? 'selected' : ''}" data-color="${c}" style="width: 28px; height: 28px; border-radius: 50%; background: ${c}; cursor: pointer; border: 3px solid transparent; transition: var(--transition-fast);"></span>`
        ).join('');

        document.querySelectorAll('.emoji-option').forEach(el => {
            el.addEventListener('click', () => {
                document.querySelectorAll('.emoji-option').forEach(o => { o.style.borderColor = 'transparent'; o.style.background = ''; });
                el.style.borderColor = 'var(--primary)';
                el.style.background = 'rgba(108,92,231,0.15)';
            });
        });

        document.querySelectorAll('.color-option').forEach(el => {
            el.addEventListener('click', () => {
                document.querySelectorAll('.color-option').forEach(o => o.style.borderColor = 'transparent');
                el.style.borderColor = '#fff';
            });
        });

        if (editCat) {
            // Select current emoji and color
            document.querySelector(`.emoji-option[data-emoji="${editCat.BieuTuong || ''}"]`)?.click();
            document.querySelector(`.color-option[data-color="${editCat.MauSac || ''}"]`)?.click();
        }

        Modal.open('modal-category-form');
    },

    async saveCategory(e) {
        e.preventDefault();
        const editId = document.getElementById('category-edit-id').value;
        const tenDanhMuc = document.getElementById('input-cat-name').value.trim();
        const loaiDanhMuc = document.getElementById('input-cat-type').value;
        const selectedEmoji = document.querySelector('.emoji-option.selected')?.dataset.emoji || '📂';
        const selectedColor = document.querySelector('.color-option.selected')?.dataset.color || '#6C5CE7';

        if (!tenDanhMuc) {
            Toast.error('Vui lòng nhập tên danh mục');
            return;
        }

        const btn = document.getElementById('btn-save-category');
        const originalText = btn.textContent;
        btn.classList.add('loading');
        btn.disabled = true;
        btn.textContent = 'Đang lưu...';

        try {
            const userId = AppState.getDefaultUserId();
            if (editId) {
                await CategoryAPI.update(editId, {
                    maNguoiDung: userId,
                    tenDanhMuc,
                    bieuTuong: selectedEmoji,
                    mauSac: selectedColor
                });
                Toast.success('Cập nhật danh mục thành công ✅');
            } else {
                await CategoryAPI.create({
                    maNguoiDung: userId,
                    tenDanhMuc,
                    loaiDanhMuc,
                    bieuTuong: selectedEmoji,
                    mauSac: selectedColor
                });
                Toast.success('Thêm danh mục thành công ✅');
            }
            Modal.close('modal-category-form');
            this.renderCategoryList();
        } catch (err) {
            Toast.error(err.message || 'Có lỗi xảy ra');
        } finally {
            btn.classList.remove('loading');
            btn.disabled = false;
            btn.textContent = originalText;
        }
    },

    async loadUserInfo() {
        const userId = AppState.getDefaultUserId();

        try {
            const res = await UserAPI.getInfo(userId);
            const user = res.data;
            AppState.setUser(user);

            const headerName = document.getElementById('header-username');
            if (headerName) headerName.textContent = user.HoTen;

            const premiumBadge = document.getElementById('premium-badge');
            if (premiumBadge) {
                premiumBadge.classList.toggle('hidden', !AppState.isPremium);
            }

            const moreUsername = document.getElementById('more-username');
            const moreEmail    = document.getElementById('more-email');
            const moreBadge    = document.getElementById('more-user-badge');
            const upgradeBanner = document.getElementById('upgrade-banner');

            if (moreUsername) moreUsername.textContent = user.HoTen;
            if (moreEmail)    moreEmail.textContent    = user.Email;

            if (moreBadge) {
                moreBadge.textContent = user.LoaiTaiKhoan;
                moreBadge.className   = `user-badge ${user.LoaiTaiKhoan === 'Premium' ? 'premium' : 'free'}`;
            }

            if (upgradeBanner) {
                upgradeBanner.classList.toggle('hidden', AppState.isPremium);
            }

        } catch (err) {
            console.error('loadUserInfo error:', err);
        }
    },

    async openBankAccountsList() {
        const list = document.getElementById('banks-list');
        const title = document.querySelector('#modal-bank-connect .modal-header h3');
        const searchBox = document.querySelector('#modal-bank-connect .bank-search');

        if (!list) return;

        // Refresh wallets from API to ensure latest state
        await WalletScreen.loadWallets();

        if (title) title.textContent = '🏦 Tài khoản ngân hàng đã liên kết';
        if (searchBox) searchBox.style.display = 'none';

        // Match the actual value stored in DB: N'Tài khoản ngân hàng'
        const bankWallets = (AppState.wallets || []).filter(w =>
            w.LoaiTaiKhoan === 'Tài khoản ngân hàng' ||
            w.LoaiTaiKhoan === 'Bank' ||
            w.LaLienKet === true ||
            w.LaLienKet === 1
        );

        if (!bankWallets.length) {
            list.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🏦</div>
                    <div class="empty-state-text">Chưa có tài khoản ngân hàng nào</div>
                    <div class="empty-state-hint">Nhấn nút bên dưới để thêm mới</div>
                </div>
                <button type="button" class="btn btn-primary" id="btn-add-new-bank" style="margin-top: 16px;">➕ Thêm tài khoản ngân hàng</button>
            `;
            document.getElementById('btn-add-new-bank').addEventListener('click', () => {
                Modal.close('modal-bank-connect');
                WalletScreen.openBankSelectionModal();
            });
        } else {
            list.innerHTML = bankWallets.map(w => `
                <div class="bank-item-connected" data-id="${w.MaTaiKhoan}">
                    <div class="bank-logo">${w.BieuTuong || '🏦'}</div>
                    <div class="bank-info">
                        <div class="bank-name">${w.TenTaiKhoan}</div>
                        <div class="bank-balance">${new Intl.NumberFormat('vi-VN').format(w.SoDu || 0)} ₫</div>
                    </div>
                    <button class="btn-disconnect-bank" data-id="${w.MaTaiKhoan}" data-name="${w.TenTaiKhoan}">✕</button>
                </div>
            `).join('');

            list.querySelectorAll('.btn-disconnect-bank').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const walletId = btn.dataset.id;
                    const walletName = btn.dataset.name;
                    if (confirm(`Hủy liên kết "${walletName}"?`)) {
                        try {
                            await WalletAPI.delete(walletId, AppState.getDefaultUserId());
                            Toast.success('Đã hủy liên kết');
                            await WalletScreen.loadWallets();
                            this.openBankAccountsList();
                        } catch (err) {
                            Toast.error(err.message || 'Không thể hủy liên kết');
                        }
                    }
                });
            });
        }

        Modal.open('modal-bank-connect');
    }
};

const RecurringScreen = {
    async open() {
        const list = document.getElementById('recurring-list');
        if (!list) return;

        const userId = AppState.getDefaultUserId();
        const month = AppState.getCurrentMonthStr();

        let allTx = [];
        try {
            const res = await TransactionAPI.getAll({ maNguoiDung: userId, thangNam: month });
            allTx = res.data || [];
            const recurring = allTx.filter(tx => tx.LapLai || tx.DaTamDung);

            if (!recurring.length) {
                list.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🔄</div><div class="empty-state-text">Chưa có giao dịch định kỳ nào</div><div class="empty-state-hint">Tạo giao dịch và bật "Lặp lại" để thêm vào đây</div></div>';
                Modal.open('modal-recurring-tx');
                return;
            }

            list.innerHTML = recurring.map(tx => {
                const typeColor = tx.PhanLoaiGiaoDich === 'Income' ? 'var(--income-color)' : 'var(--expense-color)';
                const icon = tx.BieuTuongDM || '🔄';
                const isPaused = tx.DaTamDung || !tx.LapLai;
                return `<div class="recurring-tx-item ${isPaused ? 'paused' : ''}" data-id="${tx.MaGiaoDich}">
                    <span style="font-size: 1.3rem;">${icon}</span>
                    <div style="flex: 1;">
                        <div style="font-weight: 600; font-size: 0.9rem;">${tx.GhiChu || tx.TenDanhMuc || tx.PhanLoaiGiaoDich}</div>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">${tx.ChuKyLapLai || 'Monthly'} · ${formatDate(tx.NgayGiaoDich)}</div>
                    </div>
                    <div style="font-weight: 700; font-size: 0.9rem; color: ${typeColor};">${formatCurrency(tx.SoTien)}</div>
                    <button class="recurring-toggle ${isPaused ? 'inactive' : 'active'}" data-action="${isPaused ? 'resume' : 'pause'}" data-id="${tx.MaGiaoDich}" title="${isPaused ? 'Tiếp tục' : 'Tạm dừng'}">
                        ${isPaused ? '▶' : '⏸'}
                    </button>
                </div>`;
            }).join('');

            list.querySelectorAll('.recurring-toggle').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const id = btn.dataset.id;
                    const action = btn.dataset.action;
                    const isPaused = action === 'pause';

                    try {
                        // Toggle LapLai flag (tạm dừng = tắt lặp lại)
                        const tx = allTx.find(t => t.MaGiaoDich === id);
                        if (!tx) return Toast.error('Không tìm thấy giao dịch');
                        await TransactionAPI.update(id, {
                            maNguoiDung: userId,
                            maTaiKhoan: tx.MaTaiKhoan,
                            maTaiKhoanDich: tx.MaTaiKhoanDich,
                            maDanhMuc: tx.MaDanhMuc,
                            soTien: tx.SoTien,
                            ghiChu: tx.GhiChu,
                            nhanGD: tx.NhanGD,
                            ngayGiaoDich: tx.NgayGiaoDich?.split('T')[0] || tx.NgayGiaoDich,
                            lapLai: !isPaused
                        });
                        Toast.success(isPaused ? 'Đã tạm dừng giao dịch định kỳ' : 'Đã tiếp tục giao dịch định kỳ');
                        this.open();
                    } catch (err) {
                        Toast.error(err.message || 'Không thể cập nhật');
                    }
                });
            });

        } catch (err) {
            list.innerHTML = `<div class="empty-state"><div class="empty-state-text">Lỗi: ${err.message}</div></div>`;
        }

        Modal.open('modal-recurring-tx');
    }
};

const CurrencyScreen = {
    open() {
        this.renderCurrent();

        document.querySelectorAll('.currency-option').forEach(opt => {
            opt.addEventListener('click', () => {
                const currency = opt.dataset.currency;
                const symbol = opt.dataset.symbol;
                localStorage.setItem('spendee_currency', currency);
                localStorage.setItem('spendee_currency_symbol', symbol);

                this.renderCurrent();
                this.updateAllDisplays();

                Modal.close('modal-currency');
                Toast.success(`Đã đổi tiền tệ sang ${currency} (${symbol})`);
            });
        });

        Modal.open('modal-currency');
    },

    getCurrent() {
        return {
            code: localStorage.getItem('spendee_currency') || 'VND',
            symbol: localStorage.getItem('spendee_currency_symbol') || '₫'
        };
    },

    renderCurrent() {
        const current = this.getCurrent();
        document.querySelectorAll('.currency-option').forEach(opt => {
            const isSelected = opt.dataset.currency === current.code;
            opt.classList.toggle('selected', isSelected);
            const check = opt.querySelector('.currency-check');
            if (check) check.classList.toggle('hidden', !isSelected);
        });
        const display = document.getElementById('current-currency-display');
        if (display) display.textContent = current.code;
    },

    updateAllDisplays() {
        document.querySelectorAll('.summary-amount, .stat-value, .total-amount, .td-amount-large, .transaction-amount, .wallet-balance, .budget-amount-spent, .budget-amount-limit').forEach(el => {
            if (el.dataset.originalValue) {
                el.textContent = formatCurrency(parseInt(el.dataset.originalValue));
            }
        });
    }
};

const AdvancedSettingsScreen = {
    darkModeListenerAttached: false,
    clearCacheListenerAttached: false,
    exportDataListenerAttached: false,

    applyTheme(isDark) {
        document.body.classList.toggle('light-mode', !isDark);
        localStorage.setItem('spendee_dark_mode', isDark ? 'true' : 'false');
    },

    open() {
        const darkToggle = document.getElementById('toggle-dark-mode');
        if (darkToggle) {
            const saved = localStorage.getItem('spendee_dark_mode');
            const isDark = saved === null ? true : saved === 'true';
            darkToggle.checked = isDark;

            if (!this.darkModeListenerAttached) {
                darkToggle.addEventListener('change', () => {
                    this.applyTheme(darkToggle.checked);
                    Toast.success(darkToggle.checked ? 'Đã bật chế độ tối' : 'Đã bật chế độ sáng');
                });
                this.darkModeListenerAttached = true;
            }
        }

        if (!this.exportDataListenerAttached) {
            document.getElementById('btn-export-data')?.addEventListener('click', () => {
                this.exportData();
            });
            this.exportDataListenerAttached = true;
        }

        if (!this.clearCacheListenerAttached) {
            document.getElementById('btn-clear-cache')?.addEventListener('click', () => {
                if (confirm('Xóa bộ nhớ đệm? Dữ liệu trên server sẽ không bị ảnh hưởng.')) {
                    localStorage.removeItem('notif_seen');
                    localStorage.removeItem('paywall_seen');
                    localStorage.removeItem('spendee_currency');
                    localStorage.removeItem('spendee_currency_symbol');
                    Toast.success('Đã xóa bộ nhớ đệm');
                    Modal.close('modal-advanced-settings');
                }
            });
            this.clearCacheListenerAttached = true;
        }

        Modal.open('modal-advanced-settings');
    },

    exportData() {
        const txs = AppState.transactions;
        if (!txs.length) {
            Toast.error('Không có giao dịch để xuất');
            return;
        }

        const headers = ['MaGiaoDich', 'PhanLoai', 'SoTien', 'DanhMuc', 'Vi', 'Ngay', 'GhiChu'];
        const rows = txs.map(tx => [
            tx.MaGiaoDich,
            tx.PhanLoaiGiaoDich,
            tx.SoTien,
            tx.TenDanhMuc || '',
            tx.TenTaiKhoan || '',
            tx.NgayGiaoDich?.split('T')[0] || '',
            tx.GhiChu || ''
        ]);

        const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${v}"`).join(','))].join('\n');
        const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `spendee_export_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);

        Toast.success('Đã xuất dữ liệu thành công');
    }
};

const HelpCenterScreen = {
    open() {
        document.querySelectorAll('.faq-question').forEach(btn => {
            btn.addEventListener('click', () => {
                const answer = btn.nextElementSibling;
                const arrow = btn.querySelector('.faq-arrow');

                if (answer.classList.contains('hidden')) {
                    answer.classList.remove('hidden');
                    arrow.classList.add('rotated');
                } else {
                    answer.classList.add('hidden');
                    arrow.classList.remove('rotated');
                }
            });
        });

        Modal.open('modal-help-center');
    }
};

const ContactSupportScreen = {
    open() {
        const form = document.getElementById('form-contact-support');
        if (form) {
            form.onsubmit = async (e) => {
                e.preventDefault();

                const subject = document.getElementById('support-subject').value;
                const email = document.getElementById('support-email').value;
                const message = document.getElementById('support-message').value;

                if (!subject || !email || !message) {
                    Toast.error('Vui lòng điền đầy đủ thông tin');
                    return;
                }

                const btn = document.getElementById('btn-send-support');
                const originalText = btn.textContent;
                btn.textContent = 'Đang gửi...';
                btn.disabled = true;

                try {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    console.log('[Support]', { subject, email, message });
                    Toast.success('Đã gửi yêu cầu hỗ trợ thành công! Chúng tôi sẽ phản hồi sớm nhất.');
                    form.reset();
                    Modal.close('modal-contact-support');
                } catch (err) {
                    Toast.error('Không thể gửi yêu cầu. Vui lòng thử lại.');
                } finally {
                    btn.textContent = originalText;
                    btn.disabled = false;
                }
            };
        }

        const user = AppState.user;
        const emailInput = document.getElementById('support-email');
        if (emailInput && user && user.Email) {
            emailInput.value = user.Email;
        }

        Modal.open('modal-contact-support');
    }
};
