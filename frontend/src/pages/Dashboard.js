// 数据看板页面
class DashboardPage {
    constructor() {
        this.stats = null;
        this.init();
    }

    async init() {
        await this.loadData();
        this.render();
    }

    async loadData() {
        try {
            this.stats = await getOrderStats();
        } catch (error) {
            console.error('加载统计数据失败:', error);
        }
    }

    render() {
        const content = document.getElementById('pageContent');

        if (!this.stats) {
            content.innerHTML = '<div class="loading">加载中...</div>';
            return;
        }

        content.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="label">总订单数</div>
                    <div class="value">${this.stats.total || 0}</div>
                    <div class="trend">累计订单</div>
                </div>
                <div class="stat-card">
                    <div class="label">待支付</div>
                    <div class="value">${this.stats.pending || 0}</div>
                    <div class="trend">等待支付</div>
                </div>
                <div class="stat-card">
                    <div class="label">已支付</div>
                    <div class="value">${this.stats.paid || 0}</div>
                    <div class="trend up">已支付订单</div>
                </div>
                <div class="stat-card">
                    <div class="label">已完成</div>
                    <div class="value">${this.stats.delivered || 0}</div>
                    <div class="trend up">已出货订单</div>
                </div>
                <div class="stat-card">
                    <div class="label">总收入</div>
                    <div class="value">¥${((this.stats.totalRevenue || 0)).toFixed(2)}</div>
                    <div class="trend up">累计收入</div>
                </div>
            </div>

            <div class="card">
                <h3>快捷操作</h3>
                <div style="display: flex; gap: 15px; margin-top: 20px;">
                    <button class="btn btn-primary" onclick="adminApp.navigate('products')">商品管理</button>
                    <button class="btn btn-secondary" onclick="adminApp.navigate('orders')">订单管理</button>
                    <button class="btn btn-secondary" onclick="adminApp.navigate('analytics')">数据分析</button>
                </div>
            </div>

            <div class="card">
                <h3>系统状态</h3>
                <div style="margin-top: 20px;">
                    <div style="display: flex; justify-content: space-between; padding: 15px 0; border-bottom: 1px solid #0f3460;">
                        <span>后端服务</span>
                        <span class="badge success">运行中</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 15px 0; border-bottom: 1px solid #0f3460;">
                        <span>WebSocket服务</span>
                        <span class="badge success">运行中</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 15px 0;">
                        <span>硬件连接</span>
                        <span class="badge warning">未连接</span>
                    </div>
                </div>
            </div>
        `;
    }
}