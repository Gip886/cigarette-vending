const OrderService = require('../services/orderService');
const path = require('path');
const fs = require('fs').promises;

class OrderAnalytics {
    // 获取热销商品
    async getTopProducts() {
        try {
            const orders = await OrderService.getAllOrders();
            const productCounts = {};

            // 统计每个商品的销售数量
            orders.forEach(order => {
                if (order.status === 'paid' || order.status === 'delivered') {
                    order.items.forEach(item => {
                        if (!productCounts[item.id]) {
                            productCounts[item.id] = {
                                id: item.id,
                                name: item.name,
                                count: 0,
                                revenue: 0
                            };
                        }
                        productCounts[item.id].count += item.quantity;
                        productCounts[item.id].revenue += item.price * item.quantity;
                    });
                }
            });

            // 排序并返回前10名
            const topProducts = Object.values(productCounts)
                .sort((a, b) => b.count - a.count)
                .slice(0, 10);

            return topProducts;

        } catch (error) {
            console.error('获取热销商品失败:', error);
            return [];
        }
    }

    // 获取收入趋势（最近7天）
    async getRevenueTrend(days = 7) {
        try {
            const orders = await OrderService.getAllOrders();
            const dailyRevenue = {};

            // 初始化最近几天的数据
            for (let i = days - 1; i >= 0; i--) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const dateStr = date.toISOString().split('T')[0];
                dailyRevenue[dateStr] = 0;
            }

            // 统计每天的收入
            orders.forEach(order => {
                if (order.status === 'paid' || order.status === 'delivered') {
                    const dateStr = order.createdAt.split('T')[0];
                    if (dailyRevenue.hasOwnProperty(dateStr)) {
                        dailyRevenue[dateStr] += order.totalAmount;
                    }
                }
            });

            // 转换为数组格式
            const trend = Object.entries(dailyRevenue).map(([date, revenue]) => ({
                date,
                revenue: parseFloat(revenue.toFixed(2))
            }));

            return trend;

        } catch (error) {
            console.error('获取收入趋势失败:', error);
            return [];
        }
    }

    // 获取时段销售数据
    async getHourlyStats() {
        try {
            const orders = await OrderService.getAllOrders();
            const hourlyStats = Array(24).fill(0);

            orders.forEach(order => {
                if (order.status === 'paid' || order.status === 'delivered') {
                    const hour = new Date(order.createdAt).getHours();
                    hourlyStats[hour] += order.totalAmount;
                }
            });

            return hourlyStats.map((revenue, hour) => ({
                hour: `${hour}:00-${hour + 1}:00`,
                revenue: parseFloat(revenue.toFixed(2))
            }));

        } catch (error) {
            console.error('获取时段销售数据失败:', error);
            return [];
        }
    }

    // 获取分类销售占比
    async getCategoryStats() {
        try {
            const orders = await OrderService.getAllOrders();
            const categoryRevenue = {};

            // 加载商品数据获取分类信息
            const productsPath = path.join(__dirname, '../data/products.json');
            const productsData = await fs.readFile(productsPath, 'utf8');
            const products = JSON.parse(productsData);
            const productCategoryMap = {};
            products.forEach(p => {
                productCategoryMap[p.id] = p.category;
            });

            // 统计各分类收入
            orders.forEach(order => {
                if (order.status === 'paid' || order.status === 'delivered') {
                    order.items.forEach(item => {
                        const category = productCategoryMap[item.id] || 'other';
                        if (!categoryRevenue[category]) {
                            categoryRevenue[category] = 0;
                        }
                        categoryRevenue[category] += item.price * item.quantity;
                    });
                }
            });

            // 计算占比
            const total = Object.values(categoryRevenue).reduce((a, b) => a + b, 0);
            const categoryNames = {
                'premium': '高档烟',
                'medium': '中档烟',
                'low': '低档烟',
                'imported': '进口烟'
            };

            return Object.entries(categoryRevenue).map(([category, revenue]) => ({
                category,
                name: categoryNames[category] || category,
                revenue: parseFloat(revenue.toFixed(2)),
                percentage: total > 0 ? parseFloat(((revenue / total) * 100).toFixed(2)) : 0
            })).sort((a, b) => b.revenue - a.revenue);

        } catch (error) {
            console.error('获取分类销售占比失败:', error);
            return [];
        }
    }

    // 导出订单报告
    async exportOrders(startDate, endDate) {
        try {
            const orders = await OrderService.getAllOrders();

            // 筛选日期范围的订单
            const filteredOrders = orders.filter(order => {
                const orderDate = new Date(order.createdAt);
                return orderDate >= new Date(startDate) && orderDate <= new Date(endDate);
            });

            return filteredOrders;

        } catch (error) {
            console.error('导出订单失败:', error);
            return [];
        }
    }
}

module.exports = new OrderAnalytics();