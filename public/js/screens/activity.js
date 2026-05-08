// public/js/screens/activity.js
// Tab 4: Hoạt động - Thống kê, Pie Chart, Thông báo

const ActivityScreen = {
    init() {
        // Open activity filter modal by clicking the month label
        document.getElementById('activity-month-label')?.addEventListener('click', () => {
            Modal.open('modal-filter-activity');
        });

        // Close activity filter button
        document.getElementById('btn-close-activity-filter')?.addEventListener('click', () => {
            Modal.close('modal-filter-activity');
        });

        // Mark all as read
        document.getElementById('btn-mark-all-read')?.addEventListener('click', async () => {
            try {
                const btn = document.getElementById('btn-mark-all-read');
                if(btn) btn.textContent = 'Đang xử lý...';
                await ActivityAPI.markReadAll(AppState.getDefaultUserId());
                if (this.allNotifications) {
                    this.allNotifications.forEach(n => n.DaDoc = true);
                }
                document.querySelectorAll('.notification-item.unread').forEach(item => item.classList.remove('unread'));
                Toast.success('Đã đánh dấu tất cả là đã đọc');
                if(btn) btn.textContent = 'Đánh dấu đã đọc tất cả';
            } catch (err) {
                Toast.error('Không thể đánh dấu đọc: ' + err.message);
            }
        });

        // Filters
        document.getElementById('filter-activity-type')?.addEventListener('change', (e) => {
            AppState.activityFilters.type = e.target.value;
            this.applyNotificationFilters();
        });

        document.getElementById('filter-activity-status')?.addEventListener('change', (e) => {
            AppState.activityFilters.status = e.target.value;
            this.applyNotificationFilters();
        });

        // Reset activity filters
        document.getElementById('btn-reset-activity-filters')?.addEventListener('click', () => {
            AppState.activityFilters = {
                type:   '',
                status: ''
            };
            // Reset UI
            document.getElementById('filter-activity-type').value = '';
            document.getElementById('filter-activity-status').value = '';
            
            this.applyNotificationFilters();
            Modal.close('modal-filter-activity');
            Toast.info('Đã khôi phục bộ lọc thông báo');
        });
    },

    async loadActivity() {
        const month  = AppState.getCurrentMonthStr();
        const userId = AppState.getDefaultUserId();

        // Cập nhật label tháng
        const label = document.getElementById('activity-month-label');
        if (label) label.textContent = formatMonthDisplay(month);

        try {
            const [statsRes, notifRes] = await Promise.all([
                ActivityAPI.getStats({ maNguoiDung: userId, thangNam: month }),
                ActivityAPI.getNotifications(userId)
            ]);

            this.renderStats(statsRes.data?.tongHop);
            
            this.allNotifications = notifRes.data || [];
            this.applyNotificationFilters();

        } catch (err) {
            console.error('loadActivity error:', err);
        }
    },

    renderStats(tongHop) {
        if (!tongHop) return;
        document.getElementById('activity-income').textContent  = formatCurrency(tongHop.TongThu);
        document.getElementById('activity-expense').textContent = formatCurrency(tongHop.TongChi);
        const bal   = tongHop.SoDuThang || (tongHop.TongThu - tongHop.TongChi);
        const balEl = document.getElementById('activity-balance');
        if (balEl) {
            balEl.textContent = formatCurrency(bal);
            balEl.style.color = bal >= 0 ? 'var(--primary-light)' : 'var(--expense-color)';
        }
    },

    applyNotificationFilters() {
        if (!this.allNotifications) return;
        let filtered = this.allNotifications;
        const f = AppState.activityFilters;

        if (f.type) {
            filtered = filtered.filter(n => n.LoaiThongBao === f.type);
        }
        if (f.status === '0') {
            filtered = filtered.filter(n => !n.DaDoc); // Chưa đọc
        } else if (f.status === '1') {
            filtered = filtered.filter(n => n.DaDoc);  // Đã đọc
        }

        this.renderNotifications(filtered);
    },

    renderNotifications(notifications) {
        const list = document.getElementById('notifications-list');
        if (!list) return;

        if (!notifications.length) {
            list.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🔔</div>
                    <div class="empty-state-text">Không có thông báo nào</div>
                </div>`;
            return;
        }

        const iconMap = {
            BudgetAlert: '⚠️',
            Reminder:    '🔔',
            System:      '📢'
        };

        list.innerHTML = notifications.map(n => `
            <div class="notification-item ${n.DaDoc ? '' : 'unread'}" data-id="${n.MaThongBao}">
                <div class="notif-icon">${iconMap[n.LoaiThongBao] || '📢'}</div>
                <div class="notif-body">
                    <div class="notif-title">${n.TieuDe}</div>
                    <div class="notif-content">${n.NoiDung}</div>
                    <div class="notif-time">${formatRelativeDate(n.NgayTao)}</div>
                </div>
            </div>
        `).join('');

        // Mark as read on click + navigate to corresponding screen
        list.querySelectorAll('.notification-item').forEach(item => {
            item.addEventListener('click', async () => {
                if (item.classList.contains('unread')) {
                    item.classList.remove('unread');
                    try {
                        await ActivityAPI.markRead(item.dataset.id, AppState.getDefaultUserId());
                    } catch (_) {}
                }
                // Navigate based on notification type
                const notif = this.allNotifications.find(n => n.MaThongBao == item.dataset.id);
                if (notif) {
                    switch (notif.LoaiThongBao) {
                        case 'BudgetAlert':
                            Router.navigate('budget');
                            break;
                        case 'Reminder':
                            Router.navigate('timeline');
                            break;
                        case 'System':
                        default:
                            Router.navigate('activity');
                            break;
                    }
                }
            });
        });
    }
};
