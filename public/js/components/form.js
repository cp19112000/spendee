// public/js/components/form.js
// Các helper cho forms: validation, format tiền tệ, ngày tháng, reset form

/**
 * Format số thành tiền tệ
 */
function formatCurrency(amount) {
    if (amount === null || amount === undefined) return '0 ₫';
    const num = parseFloat(amount) || 0;
    const absNum = Math.abs(num);
    const sign = num < 0 ? '-' : '';

    const currency = localStorage.getItem('spendee_currency') || 'VND';
    const symbol = localStorage.getItem('spendee_currency_symbol') || '₫';

    const decimals = currency !== 'VND' ? 2 : 0;

    let formatted = '';

    if (absNum >= 1e9) {
        formatted = (absNum / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
    } else if (absNum >= 1e6) {
        formatted = (absNum / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    } else if (absNum >= 1e3) {
        formatted = (absNum / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    } else {
        formatted = absNum.toLocaleString('vi-VN', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        });
    }

    return sign + formatted + ' ' + symbol;
}

/**
 * Format ngày từ ISO string, Date object
 */
function formatDate(dateInput) {
    if (!dateInput) return '';
    const d = new Date(dateInput);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/**
 * Format ngày tương đối (hôm nay, hôm qua, ...)
 */
function formatRelativeDate(dateInput) {
    const d   = new Date(dateInput);
    const now = new Date();
    const diffDays = Math.round((now - d) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Hôm nay';
    if (diffDays === 1) return 'Hôm qua';
    if (diffDays === 2) return '2 ngày trước';
    return formatDate(d);
}

/**
 * Format 'YYYY-MM' thành 'Tháng M/YYYY'
 */
function formatMonthDisplay(ym) {
    if (!ym) return '';
    const [y, m] = ym.split('-');
    return `Tháng ${parseInt(m)}/${y}`;
}

/**
 * Lấy ngày hôm nay dạng 'YYYY-MM-DD' cho input[type=date]
 */
function getTodayISO() {
    return new Date().toISOString().split('T')[0];
}

/**
 * Validate form và highlight lỗi
 */
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;
    const inputs = form.querySelectorAll('[required]');
    let valid = true;
    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.style.borderColor = 'var(--danger)';
            valid = false;
            input.addEventListener('input', () => {
                input.style.borderColor = '';
            }, { once: true });
        }
    });
    return valid;
}

/**
 * Reset form về trạng thái ban đầu
 */
function resetForm(formId) {
    const form = document.getElementById(formId);
    if (form) {
        form.reset();
        // Clear validation states
        form.querySelectorAll('.form-control').forEach(el => {
            el.style.borderColor = '';
        });
    }
}

/**
 * Populate select options
 * @param {string} selectId
 * @param {Array} items - [{ value, label }]
 * @param {string} placeholder
 */
function populateSelect(selectId, items, placeholder = '-- Chọn --') {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    sel.innerHTML = `<option value="">${placeholder}</option>`;
    items.forEach(item => {
        const opt = document.createElement('option');
        opt.value       = item.value;
        opt.textContent = item.label;
        sel.appendChild(opt);
    });
}

/**
 * Set loading state cho button
 */
function setButtonLoading(btnId, isLoading, originalText) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    if (isLoading) {
        btn.classList.add('loading');
        btn.disabled = true;
        btn._originalText = btn.textContent;
        btn.textContent = 'Đang xử lý...';
    } else {
        btn.classList.remove('loading');
        btn.disabled = false;
        btn.textContent = originalText || btn._originalText || 'Lưu';
    }
}

/**
 * Parse số tiền từ input, giữ nguyên số thập phân
 * - "10.5"  → 10.5
 * - "10,5"  → 10.5  (hỗ trợ dấu phẩy châu Âu)
 * - "1.500" → 1500  (dấu chấm phân cách nghìn VN)
 */
function parseAmount(str) {
    if (str === null || str === undefined || str === '') return 0;

    let cleaned = String(str).replace(/[^0-9.,-]/g, '');

    const dotCount   = (cleaned.match(/\./g) || []).length;
    const commaCount = (cleaned.match(/,/g) || []).length;

    if (dotCount === 1 && commaCount === 0) {
        return Math.round(parseFloat(cleaned) * 100) / 100 || 0;
    }

    cleaned = cleaned.replace(/,/g, '');
    cleaned = cleaned.replace(/\./g, '');

    return parseInt(cleaned, 10) || 0;
}
