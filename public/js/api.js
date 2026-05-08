// public/js/api.js
// Wrapper gọi API tập trung - tất cả fetch request đi qua đây

const API_BASE = '/api/v1';

/**
 * Helper function thực hiện fetch với error handling chuẩn
 */
async function apiFetch(url, options = {}) {
    const session = localStorage.getItem('spendee_session');
    let sessionId = null;
    if (session) {
        try { sessionId = JSON.parse(session).MaNguoiDung; } catch (_) {}
    }

    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...(sessionId ? { 'X-Session-Id': sessionId } : {})
        },
        ...options
    };

    try {
        const response = await fetch(API_BASE + url, defaultOptions);

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
            throw new Error('Không thể kết nối đến máy chủ. Vui lòng thử lại sau.');
        }

        const data = await response.json();

        if (response.status === 401 && !url.startsWith('/auth/')) {
            localStorage.removeItem('spendee_session');
            App?.stopDemoSync();
            document.getElementById('app-main')?.classList.add('hidden');
            const loginScreen = document.getElementById('screen-login');
            if (!loginScreen || loginScreen.classList.contains('hidden')) {
                LoginScreen?.show();
            }
            throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
        }

        if (!response.ok || !data.success) {
            throw new Error(data.message || `HTTP ${response.status}`);
        }

        return data;
    } catch (err) {
        console.error(`API Error [${url}]:`, err.message);
        throw err;
    }
}

// ============================================================
// Transactions API
// ============================================================
const TransactionAPI = {
    getAll: (params) => apiFetch('/transactions?' + new URLSearchParams(params)),
    create: (body)   => apiFetch('/transactions', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => apiFetch(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id, maNguoiDung) => apiFetch(`/transactions/${id}`, {
        method: 'DELETE',
        body: JSON.stringify({ maNguoiDung })
    })
};

// ============================================================
// Wallets API
// ============================================================
const WalletAPI = {
    getAll: (maNguoiDung) => apiFetch('/wallets?' + new URLSearchParams({ maNguoiDung })),
    create: (body)        => apiFetch('/wallets', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body)    => apiFetch(`/wallets/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id, maNguoiDung) => apiFetch(`/wallets/${id}`, {
        method: 'DELETE',
        body: JSON.stringify({ maNguoiDung })
    }),
    deleteWithOptions: (id, body) => apiFetch(`/wallets/${id}/with-transactions`, {
        method: 'DELETE',
        body: JSON.stringify(body)
    }),
    linkBank: (body) => apiFetch('/wallets/link-bank', { method: 'POST', body: JSON.stringify(body) })
};

// ============================================================
// Budgets API
// ============================================================
const BudgetAPI = {
    getProgress: (params) => apiFetch('/budgets/progress?' + new URLSearchParams(params)),
    create: (body)        => apiFetch('/budgets', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body)    => apiFetch(`/budgets/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id, maNguoiDung) => apiFetch(`/budgets/${id}`, {
        method: 'DELETE',
        body: JSON.stringify({ maNguoiDung })
    })
};

// ============================================================
// Categories API
// ============================================================
const CategoryAPI = {
    getAll: (maNguoiDung, loaiDanhMuc) => {
        const params = { maNguoiDung };
        if (loaiDanhMuc) params.loaiDanhMuc = loaiDanhMuc;
        return apiFetch('/categories?' + new URLSearchParams(params));
    },
    create: (body)   => apiFetch('/categories', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => apiFetch(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id, maNguoiDung) => apiFetch(`/categories/${id}`, {
        method: 'DELETE',
        body: JSON.stringify({ maNguoiDung })
    })
};

// ============================================================
// Users API
// ============================================================
const UserAPI = {
    getInfo:       (maNguoiDung) => apiFetch(`/users/${maNguoiDung}`),
    upgradePremium:(body)        => apiFetch('/users/premium', { method: 'POST', body: JSON.stringify(body) })
};

// ============================================================
// Auth API
// ============================================================
const AuthAPI = {
    sendOTP:    (body) => apiFetch('/auth/send-otp', { method: 'POST', body: JSON.stringify(body) }),
    verifyOTP:  (body) => apiFetch('/auth/verify-otp', { method: 'POST', body: JSON.stringify(body) }),
    register:   (body) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    logout:     ()     => apiFetch('/auth/logout', { method: 'POST' })
};

// ============================================================
// Activity API
// ============================================================
const ActivityAPI = {
    getStats:         (params)    => apiFetch('/activity/stats?' + new URLSearchParams(params)),
    getNotifications: (maNguoiDung) => apiFetch('/activity/notifications?' + new URLSearchParams({ maNguoiDung })),
    markRead:         (id, maNguoiDung) => apiFetch(`/activity/notifications/${id}/read`, {
        method: 'PUT',
        body: JSON.stringify({ maNguoiDung })
    }),
    markReadAll:      (maNguoiDung) => apiFetch('/activity/notifications/read-all', {
        method: 'PUT',
        body: JSON.stringify({ maNguoiDung })
    })
};
