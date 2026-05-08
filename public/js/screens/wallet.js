// public/js/screens/wallet.js
// Tab 2: Ví - CRUD tài khoản/ví

const WalletScreen = {
    init() {
        // Nút thêm ví
        document.getElementById('btn-add-wallet')?.addEventListener('click', () => {
            this.openAddModal();
        });

        // Wallet type selection trong modal
        document.getElementById('wallet-type-grid')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.wallet-type-btn');
            if (!btn) return;
            document.querySelectorAll('.wallet-type-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            document.getElementById('wallet-type-selected').value = btn.dataset.type;
        });

        // Emoji picker
        document.getElementById('wallet-emoji-picker')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.emoji-btn');
            if (!btn) return;
            document.querySelectorAll('.emoji-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('wallet-emoji-selected').value = btn.dataset.emoji;
        });

        // Color picker
        document.getElementById('wallet-color-picker')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.color-btn');
            if (!btn) return;
            document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('wallet-color-selected').value = btn.dataset.color;
        });

        // Form submit
        document.getElementById('form-add-wallet')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.createWallet();
        });

        // Nút kết nối ngân hàng
        document.getElementById('btn-connect-bank')?.addEventListener('click', () => {
            this.openBankSelectionModal();
        });

        // Tìm kiếm ngân hàng
        document.getElementById('bank-search-input')?.addEventListener('input', (e) => {
            const q = e.target.value.toLowerCase();
            const filtered = this.banks.filter(b => b.name.toLowerCase().includes(q));
            this.renderBankList(filtered);
        });

        // Form kết nối ngân hàng submit
        document.getElementById('form-bank-connect')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.linkBank();
        });
    },

    banks: [
        { id: 'vcb',  name: 'Vietcombank',  logo: '🏦', color: '#27AE60' },
        { id: 'tcb',  name: 'Techcombank',  logo: '🏛️', color: '#E74C3C' },
        { id: 'acb',  name: 'ACB',          logo: '🏢', color: '#3498DB' },
        { id: 'bidv', name: 'BIDV',         logo: '🏦', color: '#2980B9' },
        { id: 'vtb',  name: 'Vietinbank',   logo: '🏛️', color: '#C0392B' },
        { id: 'mb',   name: 'MB Bank',      logo: '📱', color: '#0984E3' },
        { id: 'shb',  name: 'SHB',          logo: '🏢', color: '#F1C40F' },
        { id: 'tpb',  name: 'TPBank',       logo: '💜', color: '#8E44AD' },
        { id: 'vpb',  name: 'VPBank',       logo: '🏦', color: '#00B894' }
    ],

    async loadWallets() {
        const userId = AppState.getDefaultUserId();

        try {
            const res = await WalletAPI.getAll(userId);
            AppState.wallets = res.data || [];

            this.renderWallets(AppState.wallets);
            this.updateTotalAssets(res.tongTaiSan || 0);
        } catch (err) {
            console.error('loadWallets error:', err);
        }
    },

    updateTotalAssets(total) {
        const el = document.getElementById('total-assets');
        if (el) el.textContent = formatCurrency(total);
    },

    renderWallets(wallets) {
        const list = document.getElementById('wallets-list');
        if (!list) return;

        if (!wallets.length) {
            list.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">👛</div>
                    <div class="empty-state-text">Chưa có ví nào</div>
                    <div class="empty-state-hint">Nhấn "+ Thêm ví" để tạo ví đầu tiên</div>
                </div>`;
            return;
        }

        list.innerHTML = wallets.map(w => this.renderWalletItem(w)).join('');

        // Click để xem giao dịch theo ví
        list.querySelectorAll('.wallet-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.wallet-delete-btn')) return;
                const id = parseInt(item.dataset.id);
                // Switch sang timeline tab và filter theo ví qua AppState
                AppState.timelineFilters.walletId = id.toString();
                const uiFilter = document.getElementById('filter-wallet');
                if (uiFilter) uiFilter.value = id;
                
                Router.navigate('timeline');
            });
        });

        // Nút xóa ví → mở modal chọn phương án
        list.querySelectorAll('.wallet-delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                const name = btn.dataset.name;
                this.openDeleteWalletModal(id, name);
            });
        });
    },

    renderWalletItem(w) {
        const bgColor = w.MauSac ? `${w.MauSac}25` : 'var(--bg-input)';
        const isLinked = w.LaLienKet || w.LoaiTaiKhoan === 'Tài khoản ngân hàng';
        
        return `
            <div class="wallet-item ${isLinked ? 'linked' : ''}" data-id="${w.MaTaiKhoan}">
                <div class="wallet-icon" style="background:${bgColor}; color:${w.MauSac || '#fff'}">
                    ${w.BieuTuong || '👛'}
                </div>
                <div class="wallet-info">
                    <div class="wallet-name">
                        ${w.TenTaiKhoan}
                        ${isLinked ? '<span class="badge-linked">🏦 Đã liên kết</span>' : ''}
                    </div>
                    <div class="wallet-type">
                        ${w.LoaiTaiKhoan} 
                        ${w.SoTaiKhoan ? `• ****${w.SoTaiKhoan.slice(-4)}` : ''}
                    </div>
                </div>
                <div class="wallet-balance">${formatCurrency(w.SoDu)}</div>
                <button class="wallet-delete-btn" data-id="${w.MaTaiKhoan}" data-name="${w.TenTaiKhoan}" 
                        title="Xóa ví" aria-label="Xóa ví ${w.TenTaiKhoan}">×</button>
            </div>
        `;
    },

    openAddModal() {
        resetForm('form-add-wallet');
        // Reset selections
        document.querySelectorAll('.wallet-type-btn').forEach((b, i) => b.classList.toggle('selected', i === 0));
        document.getElementById('wallet-type-selected').value = 'Tien mat';
        document.querySelectorAll('.emoji-btn').forEach((b, i) => b.classList.toggle('active', i === 0));
        document.getElementById('wallet-emoji-selected').value = '💵';
        document.querySelectorAll('.color-btn').forEach((b, i) => b.classList.toggle('active', i === 0));
        document.getElementById('wallet-color-selected').value = '#27AE60';
        Modal.open('modal-add-wallet');
    },

    async createWallet() {
        const name    = document.getElementById('wallet-name').value.trim();
        const balance = parseAmount(document.getElementById('wallet-balance').value);
        const type    = document.getElementById('wallet-type-selected').value;
        const emoji   = document.getElementById('wallet-emoji-selected').value;
        const color   = document.getElementById('wallet-color-selected').value;

        if (!name) return Toast.error('Vui lòng nhập tên ví');

        try {
            await WalletAPI.create({
                maNguoiDung:  AppState.getDefaultUserId(),
                tenTaiKhoan:  name,
                loaiTaiKhoan: type,
                soDuBanDau:   balance,
                bieuTuong:    emoji,
                mauSac:       color
            });
            Toast.success('Tạo ví thành công ✅');
            Modal.close('modal-add-wallet');
            await this.loadWallets();
        } catch (err) {
            Toast.error(err.message || 'Không thể tạo ví');
        }
    },

    async deleteWallet(id) {
        try {
            await WalletAPI.delete(id, AppState.getDefaultUserId());
            Toast.success('Đã xóa ví');
            await this.loadWallets();
        } catch (err) {
            Toast.error(err.message || 'Không thể xóa ví. Kiểm tra xem ví có giao dịch không.');
        }
    },

    openDeleteWalletModal(walletId, walletName) {
        const wallet = AppState.wallets.find(w => w.MaTaiKhoan === walletId);
        if (!wallet) return;

        document.getElementById('wallet-delete-name').textContent = walletName;

        // Đếm giao dịch của ví (từ API để lấy tổng số, không chỉ tháng hiện tại)
        let txCount = 0;
        TransactionAPI.getAll({ maNguoiDung: AppState.getDefaultUserId(), maTaiKhoan: walletId })
            .then(res => {
                txCount = res.total || res.data?.length || 0;
                document.getElementById('wallet-delete-tx-count').textContent = txCount;
            })
            .catch(() => {
                // Fallback: đếm từ state tháng hiện tại
                txCount = AppState.transactions.filter(t =>
                    t.MaTaiKhoan === walletId || t.MaTaiKhoanDich === walletId
                ).length;
                document.getElementById('wallet-delete-tx-count').textContent = txCount;
            });
        document.getElementById('wallet-delete-tx-count').textContent = '...';

        // Populate ví đích (loại trừ ví đang xóa)
        const destSelect = document.getElementById('wallet-transfer-dest');
        const otherWallets = AppState.wallets.filter(w => w.MaTaiKhoan !== walletId);
        destSelect.innerHTML = '<option value="">-- Chọn ví để chuyển giao dịch --</option>' +
            otherWallets.map(w =>
                `<option value="${w.MaTaiKhoan}">${w.BieuTuong || '👛'} ${w.TenTaiKhoan}</option>`
            ).join('');

        // Reset radio selection
        document.querySelector('input[name="wallet-delete-action"][value="delete-tx"]').checked = true;
        document.getElementById('wallet-transfer-dest-group').style.display = 'none';

        // Toggle transfer dest visibility
        document.querySelectorAll('input[name="wallet-delete-action"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                document.getElementById('wallet-transfer-dest-group').style.display =
                    e.target.value === 'transfer-tx' ? 'block' : 'none';
            });
        });

        // Confirm delete button
        const confirmBtn = document.getElementById('btn-confirm-delete-wallet');
        confirmBtn.onclick = () => this.confirmDeleteWallet(walletId);

        Modal.open('modal-delete-wallet');
    },

    async confirmDeleteWallet(walletId) {
        const action = document.querySelector('input[name="wallet-delete-action"]:checked').value;
        const btn = document.getElementById('btn-confirm-delete-wallet');
        const originalText = btn.textContent;

        btn.classList.add('loading');
        btn.disabled = true;
        btn.textContent = 'Đang xử lý...';

        try {
            if (action === 'delete-tx') {
                await WalletAPI.deleteWithOptions(walletId, {
                    maNguoiDung: AppState.getDefaultUserId(),
                    hanhDong: 'DeleteTransactions'
                });
                Toast.success('Đã xóa ví và tất cả giao dịch');
            } else {
                const maTaiKhoanMoi = document.getElementById('wallet-transfer-dest').value;
                if (!maTaiKhoanMoi) {
                    Toast.error('Vui lòng chọn ví đích để chuyển giao dịch');
                    return;
                }
                await WalletAPI.deleteWithOptions(walletId, {
                    maNguoiDung: AppState.getDefaultUserId(),
                    hanhDong: 'TransferTransactions',
                    maTaiKhoanMoi: parseInt(maTaiKhoanMoi)
                });
                Toast.success('Đã xóa ví và chuyển giao dịch');
            }
            Modal.close('modal-delete-wallet');
            await this.loadWallets();
            await TimelineScreen.loadTransactions();
        } catch (err) {
            Toast.error(err.message || 'Không thể xóa ví');
        } finally {
            btn.classList.remove('loading');
            btn.disabled = false;
            btn.textContent = originalText;
        }
    },

    // --- Bank Linking logic ---

    openBankSelectionModal() {
        this.renderBankList(this.banks);
        Modal.open('modal-bank-connect');
    },

    renderBankList(banks) {
        const list = document.getElementById('banks-list');
        if (!list) return;

        list.innerHTML = banks.map(b => `
            <div class="bank-item" data-id="${b.id}" data-name="${b.name}" data-logo="${b.logo}" data-color="${b.color}">
                <div class="bank-logo">${b.logo}</div>
                <div class="bank-name">${b.name}</div>
                <div class="bank-arrow">›</div>
            </div>
        `).join('');

        list.querySelectorAll('.bank-item').forEach(item => {
            item.addEventListener('click', () => {
                const bank = {
                    id:   item.dataset.id,
                    name: item.dataset.name,
                    logo: item.dataset.logo,
                    color:item.dataset.color
                };
                this.openBankDetailsModal(bank);
            });
        });
    },

    openBankDetailsModal(bank) {
        Modal.close('modal-bank-connect');
        resetForm('form-bank-connect');
        
        document.getElementById('bank-selected-name').value = bank.name;
        document.getElementById('bank-selected-logo').textContent = bank.logo;
        document.getElementById('bank-selected-display-name').textContent = bank.name;
        
        // Tự động điền tên chủ tài khoản từ hệ thống
        const holderInput = document.getElementById('bank-account-holder');
        if (holderInput) {
            holderInput.value = (AppState.user?.HoTen || '').toUpperCase();
        }
        
        Modal.open('modal-bank-details');
    },

    async linkBank() {
        const btn = document.getElementById('btn-submit-bank-link');
        const originalText = btn.textContent;
        
        const tenNganHang = document.getElementById('bank-selected-name').value;
        const soTaiKhoan  = document.getElementById('bank-account-number').value.trim();
        const chuTaiKhoan = document.getElementById('bank-account-holder').value.trim();
        const soDuBanDau  = parseAmount(document.getElementById('bank-initial-balance').value);

        if (!soTaiKhoan || !chuTaiKhoan) return Toast.error('Vui lòng nhập đầy đủ thông tin');

        btn.classList.add('loading');
        btn.disabled = true;
        btn.textContent = '🔄 Đang liên kết...';

        try {
            await WalletAPI.linkBank({
                maNguoiDung:  AppState.getDefaultUserId(),
                tenNganHang,
                soTaiKhoan,
                chuTaiKhoan,
                soDuBanDau
            });

            Toast.success(`Liên kết ${tenNganHang} thành công ✅`);
            Modal.close('modal-bank-details');
            await this.loadWallets();
        } catch (err) {
            Toast.error(err.message || 'Lỗi liên kết ngân hàng');
        } finally {
            btn.classList.remove('loading');
            btn.disabled = false;
            btn.textContent = originalText;
        }
    }
};

