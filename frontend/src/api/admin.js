// 管理后台API
const API_BASE = 'http://localhost:3000/api';

// 获取所有订单
async function getAllOrders() {
    const response = await fetch(`${API_BASE}/orders`);
    const result = await response.json();
    return result.success ? result.data : [];
}

// 获取今日订单
async function getTodayOrders() {
    const response = await fetch(`${API_BASE}/orders/today`);
    const result = await response.json();
    return result.success ? result.data : [];
}

// 获取订单统计
async function getOrderStats() {
    const response = await fetch(`${API_BASE}/orders/stats`);
    const result = await response.json();
    return result.success ? result.data : null;
}

// 取消订单
async function cancelOrder(orderId) {
    const response = await fetch(`${API_BASE}/orders/${orderId}/cancel`, {
        method: 'PATCH'
    });
    const result = await response.json();
    return result.success;
}

// 获取热销商品
async function getTopProducts(limit = 10) {
    const response = await fetch(`${API_BASE}/analytics/top-products?limit=${limit}`);
    const result = await response.json();
    return result.success ? result.data : [];
}

// 获取收入趋势
async function getRevenueTrend(days = 7) {
    const response = await fetch(`${API_BASE}/analytics/revenue-trend?days=${days}`);
    const result = await response.json();
    return result.success ? result.data : [];
}

// 获取分类销售占比
async function getCategoryStats() {
    const response = await fetch(`${API_BASE}/analytics/category-stats`);
    const result = await response.json();
    return result.success ? result.data : [];
}

// 更新商品库存
async function updateProductStock(productId, stock) {
    const response = await fetch(`${API_BASE}/products/${productId}/stock`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: stock })
    });
    const result = await response.json();
    return result.success ? result.data : null;
}

// 导出订单
async function exportOrders(startDate, endDate) {
    const response = await fetch(`${API_BASE}/orders/export/${startDate}/${endDate}`);
    const result = await response.json();
    return result.success ? result.data : [];
}