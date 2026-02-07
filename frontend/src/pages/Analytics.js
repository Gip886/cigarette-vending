// 数据分析页面
class AnalyticsPage {
    constructor() {
        this.topProducts = [];
        this.revenueTrend = [];
        this.categoryStats = [];
        this.init();
    }

    async init() {
        await this.loadData();
        this.render();
    }

    async loadData() {
        try {
            const [topProducts, revenueTrend, categoryStats] = await Promise.all([
                getTopProducts(10),
                getRevenueTrend(7),
                getCategoryStats()
            ]);

            this.topProducts = topProducts;
            this.revenueTrend = revenueTrend;
            this.categoryStats = categoryStats;
        } catch (error) {
            console.error('加载分析数据失败:', error);
        }
    }

    render() {
        const content = document.getElementById('pageContent');

        content.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="label">今日收入</div>
                    <div class="value">¥${this.getTodayRevenue()}</div>
                </div>
                <div class="stat-card">
                    <div class="label">近7日收入</div>
                    <div class="value">¥${this.getWeekRevenue()}</div>
                </div>
                <div class="stat-card">
                    <div class="label">最畅销商品</div>
                    <div class="value" style="font-size: 20px;">${this.topProducts[0]?.name || '-'}</div>
                    <div class="trend">销量 ${this.topProducts[0]?.count || 0}</div>
                </div>
            </div>

            <div class="card">
                <h3>近7日收入趋势</h3>
                <div class="chart-container" id="revenueChart">
                    ${this.renderRevenueChart()}
                </div>
            </div>

            <div class="stats-grid">
                <div class="card">
                    <h3>热销商品 TOP 10</h3>
                    ${this.renderTopProducts()}
                </div>
                <div class="card">
                    <h3>分类销售占比</h3>
                    ${this.renderCategoryStats()}
                </div>
            </div>
        `;
    }

    getTodayRevenue() {
        const today = new Date().toISOString().split('T')[0];
        const todayData = this.revenueTrend.find(d => d.date === today);
        return (todayData?.revenue || 0).toFixed(2);
    }

    getWeekRevenue() {
        return this.revenueTrend.reduce((sum, d) => sum + d.revenue, 0).toFixed(2);
    }

    renderRevenueChart() {
        if (this.revenueTrend.length === 0) {
            return '<div class="empty-state">暂无数据</div>';
        }

        const maxValue = Math.max(...this.revenueTrend.map(d => d.revenue), 1);

        return this.revenueTrend.map(d => {
            const height = maxValue > 0 ? (d.revenue / maxValue * 100) : 0;
            const date = new Date(d.date).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });

            return `
                <div class="chart-bar" style="height: ${Math.max(height, 5)}%;">
                    <span class="value">¥${d.revenue}</span>
                    <span class="label">${date}</span>
                </div>
            `;
        }).join('');
    }

    renderTopProducts() {
        if (this.topProducts.length === 0) {
            return '<div class="empty-state">暂无数据</div>';
        }

        const maxCount = Math.max(...this.topProducts.map(p => p.count), 1);

        return this.topProducts.map((product, index) => {
            const width = (product.count / maxCount * 100);

            return `
                <div style="display: flex; align-items: center; padding: 12px 0; border-bottom: 1px solid #0f3460;">
                    <span style="width: 30px; color: #888; font-size: 14px;">${index + 1}</span>
                    <span style="flex: 1;">${product.name}</span>
                    <div style="width: 100px; margin-right: 15px;">
                        <div style="background: #0f3460; height: 8px; border-radius: 4px; overflow: hidden;">
                            <div style="background: #e94560; width: ${width}%; height: 100%;"></div>
                        </div>
                    </div>
                    <span style="color: #e94560; font-weight: 600;">${product.count}条</span>
                </div>
            `;
        }).join('');
    }

    renderCategoryStats() {
        if (this.categoryStats.length === 0) {
            return '<div class="empty-state">暂无数据</div>';
        }

        return this.categoryStats.map(cat => {
            return `
                <div style="padding: 15px 0; border-bottom: 1px solid #0f3460;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span>${cat.name}</span>
                        <span>¥${cat.revenue} (${cat.percentage}%)</span>
                    </div>
                    <div style="background: #0f3460; height: 10px; border-radius: 5px; overflow: hidden;">
                        <div style="background: linear-gradient(90deg, #e94560, #ff6b8a); width: ${cat.percentage}%; height: 100%;"></div>
                    </div>
                </div>
            `;
        }).join('');
    }
}