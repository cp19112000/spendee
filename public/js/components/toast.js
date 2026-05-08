// public/js/components/toast.js
// Toast notification component

const Toast = {
    timer: null,

    /**
     * Hiện toast notification
     * @param {string} msg - Nội dung
     * @param {'success'|'error'|'info'} type - Loại toast
     * @param {number} duration - Thời gian hiện (ms)
     */
    show(msg, type = 'success', duration = 3000) {
        const el  = document.getElementById('toast');
        const txt = document.getElementById('toast-message');

        if (!el || !txt) return;

        // Icon theo loại
        const icons = { success: '✅', error: '❌', info: 'ℹ️' };
        txt.textContent = (icons[type] || '') + ' ' + msg;

        el.className = `show ${type}`;

        // Clear timer cũ
        if (this.timer) clearTimeout(this.timer);

        this.timer = setTimeout(() => {
            el.className = '';
        }, duration);
    },

    success: (msg, d) => Toast.show(msg, 'success', d),
    error:   (msg, d) => Toast.show(msg, 'error',   d),
    info:    (msg, d) => Toast.show(msg, 'info',    d)
};
