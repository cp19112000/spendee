// public/js/components/chart.js
// Pie Chart wrapper dùng Chart.js

const ChartComponent = {
    instance: null,

    /**
     * Render Pie Chart phân bổ chi tiêu
     * @param {Array} data - Mảng { TenDanhMuc, BieuTuong, MauSac, TongChi, PhanTram }
     */
    render(data) {
        const canvas = document.getElementById('expense-pie-chart');
        const legend = document.getElementById('chart-legend');

        if (!canvas || !data || !data.length) return;

        // Destroy chart cũ nếu có
        if (this.instance) {
            this.instance.destroy();
            this.instance = null;
        }

        const labels = data.map(d => `${d.BieuTuong || '📦'} ${d.TenDanhMuc}`);
        const values = data.map(d => d.TongChi);
        const colors = data.map((d, i) => d.MauSac || this.defaultColors[i % this.defaultColors.length]);

        this.instance = new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels,
                datasets: [{
                    data:            values,
                    backgroundColor: colors.map(c => c + 'CC'), // 80% opacity
                    borderColor:     colors,
                    borderWidth:     2,
                    hoverOffset:     8
                }]
            },
            options: {
                responsive:        true,
                maintainAspectRatio: true,
                cutout:            '60%',
                plugins: {
                    legend: { display: false }, // Dùng custom legend
                    tooltip: {
                        callbacks: {
                            label: ctx => {
                                const phanTram = data[ctx.dataIndex]?.PhanTram || 0;
                                return ` ${formatCurrency(ctx.raw)} (${phanTram}%)`;
                            }
                        },
                        backgroundColor: 'rgba(26,26,46,0.95)',
                        borderColor:      'rgba(255,255,255,0.1)',
                        borderWidth:       1,
                        padding:           12,
                        titleColor:       '#f1f2f6',
                        bodyColor:        '#a4b0be',
                        cornerRadius:      8
                    }
                },
                onClick: (event, elements) => {
                    if (elements.length > 0) {
                        const idx = elements[0].index;
                        Toast.info(`${data[idx].BieuTuong} ${data[idx].TenDanhMuc}: ${formatCurrency(data[idx].TongChi)}`);
                    }
                }
            }
        });

        // Render custom legend
        if (legend) {
            legend.innerHTML = data.slice(0, 8).map((d, i) => `
                <div class="legend-item">
                    <div class="legend-dot" style="background:${colors[i]}"></div>
                    <span class="legend-name">${d.BieuTuong || ''} ${d.TenDanhMuc}</span>
                    <span class="legend-pct">${d.PhanTram}%</span>
                </div>
            `).join('');
        }
    },

    destroy() {
        if (this.instance) {
            this.instance.destroy();
            this.instance = null;
        }
    },

    defaultColors: [
        '#FF6B6B', '#FF9F43', '#4ECDC4', '#45B7D1', '#96CEB4',
        '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F', '#82E0AA'
    ]
};
