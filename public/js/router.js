// public/js/router.js
// SPA Router - điều hướng 5 tab bottom nav

const Router = {
    currentTab: 'timeline',

    init() {
        // Bottom nav click
        document.querySelectorAll('.nav-item[data-tab]').forEach(btn => {
            btn.addEventListener('click', () => {
                this.navigate(btn.dataset.tab);
            });
        });
    },

    navigate(tabName) {
        if (this.currentTab === tabName) return;

        // Deactivate all tabs
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));

        // Activate target
        document.getElementById(`tab-${tabName}`)?.classList.add('active');
        document.querySelector(`.nav-item[data-tab="${tabName}"]`)?.classList.add('active');

        this.currentTab = tabName;

        // Load data for the tab
        this.onTabChange(tabName);
    },

    onTabChange(tabName) {
        switch (tabName) {
            case 'timeline': TimelineScreen.loadTransactions(); break;
            case 'wallet':   WalletScreen.loadWallets();        break;
            case 'budget':   BudgetScreen.loadBudgets();        break;
            case 'activity': ActivityScreen.loadActivity();      break;
            case 'more':     /* More tab is static */           break;
        }
    }
};
