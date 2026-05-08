// public/js/components/modal.js
// Modal component - mở/đóng modal, backdrop click, escape key

const Modal = {
    /**
     * Mở modal theo ID
     */
    open(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        // Focus trap
        setTimeout(() => {
            const firstFocusable = modal.querySelector('input, select, button:not(.modal-backdrop)');
            if (firstFocusable) firstFocusable.focus();
        }, 100);
    },

    /**
     * Đóng modal theo ID
     */
    close(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    },

    /**
     * Đóng tất cả modal đang mở
     */
    closeAll() {
        document.querySelectorAll('.modal:not(.hidden)').forEach(m => {
            m.classList.add('hidden');
        });
        document.body.style.overflow = '';
    }
};

// ---- Event Listeners ----
document.addEventListener('DOMContentLoaded', () => {
    // Đóng modal khi click backdrop
    document.addEventListener('click', (e) => {
        const backdrop = e.target.closest('.modal-backdrop');
        if (backdrop) {
            const modalId = backdrop.dataset.modal;
            if (modalId) Modal.close(modalId);
        }
    });

    // Đóng modal khi click btn-close-modal
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-modal]');
        if (btn && !btn.classList.contains('modal-backdrop')) {
            const modalId = btn.dataset.modal;
            if (modalId && document.getElementById(modalId)) {
                Modal.close(modalId);
            }
        }
    });

    // Đóng modal khi nhấn Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') Modal.closeAll();
    });
});
