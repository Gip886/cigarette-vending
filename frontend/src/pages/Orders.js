// 订单管理页面
class OrdersPage {
    constructor() {
        this.orders = [];
        this.filter = 'all';
        this.init();
    }

    async init() {
        await this.loadOrders();
        this.render();
    }

    async loadOrders() {
        try {
            this.orders = await getAllOrders();
            // 按时间倒序排列
            this.orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } catch (error) {
            console.error('加载订单失败:', error);
        }
    }

    render() {
        const content = document.getElementById('pageContent');

        content.innerHTML = `
            <div class="card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3>订单列表 (${this.orders.length})</h3>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn ${this.filter === 'all' ? 'btn-primary' : 'btn-secondary'}" onclick="getOrdersPage()?.setFilter('all')">
                            全部
                        </button>
                        <button class="btn ${this.filter === 'pending' ? 'btn-primary' : 'btn-secondary'}" onclick="getOrdersPage()?.setFilter('pending')">
                            待支付
                        </button>
                        <button class="btn ${this.filter === 'paid' ? 'btn-primary' : 'btn-secondary'}" onclick="getOrdersPage()?.setFilter('paid')">
                            已支付
                        </button>
                        <button class="btn ${this.filter === 'delivered' ? 'btn-primary' : 'btn-secondary'}" onclick="getOrdersPage()?.setFilter('delivered')">
                            已完成
                        </button>
                    </div>
                </div>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>订单号</th>
                                <th>商品</th>
                                <th>金额</th>
                                <th>支付方式</th>
                                <th>状态</th>
                                <th>创建时间</th>
                                <th>操作</th>
                            </tr>
                        </thead>
                        <tbody id="ordersTableBody">
                            ${this.renderTableRows()}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    renderTableRows() {
        const filtered = this.filter === 'all'
            ? this.orders
            : this.orders.filter(o => o.status === this.filter);

        if (filtered.length === 0) {
            return '<tr><td colspan="7" class="empty-state">暂无订单</td></tr>';
        }

        const statusMap = {
            'pending': { text: '待支付', class: 'warning' },
            'paid': { text: '已支付', class: 'info' },
            'delivering': { text: '出货中', class: 'info' },
            'delivered': { text: '已完成', class: 'success' },
            'failed': { text: '失败', class: 'error' },
            'cancelled': { text: '已取消', class: 'error' }
        };

        const paymentMethodMap = {
            'wechat': '微信支付',
            'alipay': '支付宝'
        };

        return filtered.map(order => {
            const items = order.items.map(i => `${i.name} x${i.quantity}`).join(', ');
            const shortId = order.id.substring(0, 8) + '...';
            const status = statusMap[order.status] || { text: order.status, class: 'info' };
            const createdAt = new Date(order.createdAt).toLocaleString('zh-CN');

            return `
                <tr>
                    <td title="${order.id}">${shortId}</td>
                    <td title="${items}">${items.length > 30 ? items.substring(0, 30) + '...' : items}</td>
                    <td>¥${order.totalAmount.toFixed(2)}</td>
                    <td>${paymentMethodMap[order.paymentMethod] || order.paymentMethod}</td>
                    <td><span class="badge ${status.class}">${status.text}</span></td>
                    <td>${createdAt}</td>
                    <td>
                        ${order.status === 'pending' ? `
                            <button class="btn btn-sm btn-danger" onclick="getOrdersPage()?.cancelOrder('${order.id}')">
                                取消
                            </button>
                        ` : '-'}
                    </td>
                </tr>
            `;
        }).join('');
    }

    setFilter(filter) {
        this.filter = filter;
        this.render();
    }

    async cancelOrder(orderId) {
        if (!confirm('确定要取消这个订单吗？')) return;

        try {
            const success = await cancelOrder(orderId);
            if (success) {
                alert('订单已取消');
                await this.loadOrders();
                this.render();
            } else {
                alert('取消订单失败');
            }
        } catch (error) {
            alert('取消订单失败');
        }
    }
}