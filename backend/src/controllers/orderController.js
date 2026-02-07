const OrderService = require('../services/orderService');
const analytics = require('../utils/analytics');

class OrderController {
    // 获取所有订单
    async getAllOrders(req, res) {
        try {
            const orders = await OrderService.getAllOrders();

            res.json({
                success: true,
                data: orders
            });

        } catch (error) {
            console.error('获取订单列表失败:', error);
            res.status(500).json({
                success: false,
                message: '获取订单列表失败'
            });
        }
    }

    // 获取今日订单
    async getTodayOrders(req, res) {
        try {
            const orders = await OrderService.getTodayOrders();

            res.json({
                success: true,
                data: orders
            });

        } catch (error) {
            console.error('获取今日订单失败:', error);
            res.status(500).json({
                success: false,
                message: '获取今日订单失败'
            });
        }
    }

    // 获取订单统计
    async getOrderStats(req, res) {
        try {
            const stats = await OrderService.getOrderStats();

            res.json({
                success: true,
                data: stats
            });

        } catch (error) {
            console.error('获取订单统计失败:', error);
            res.status(500).json({
                success: false,
                message: '获取订单统计失败'
            });
        }
    }

    // 获取单个订单
    async getOrderById(req, res) {
        try {
            const { id } = req.params;
            const order = await OrderService.getOrderById(id);

            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: '订单不存在'
                });
            }

            res.json({
                success: true,
                data: order
            });

        } catch (error) {
            console.error('获取订单详情失败:', error);
            res.status(500).json({
                success: false,
                message: '获取订单详情失败'
            });
        }
    }

    // 取消订单
    async cancelOrder(req, res) {
        try {
            const { id } = req.params;

            const order = await OrderService.getOrderById(id);
            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: '订单不存在'
                });
            }

            // 只能取消未支付的订单
            if (order.status !== 'pending') {
                return res.status(400).json({
                    success: false,
                    message: '只能取消未支付的订单'
                });
            }

            await OrderService.updateOrderStatus(id, 'cancelled');

            res.json({
                success: true,
                message: '订单已取消'
            });

        } catch (error) {
            console.error('取消订单失败:', error);
            res.status(500).json({
                success: false,
                message: '取消订单失败'
            });
        }
    }

    // 导出订单
    async exportOrders(req, res) {
        try {
            const { startDate, endDate } = req.params;

            const orders = await analytics.exportOrders(startDate, endDate);

            res.json({
                success: true,
                data: orders,
                count: orders.length
            });

        } catch (error) {
            console.error('导出订单失败:', error);
            res.status(500).json({
                success: false,
                message: '导出订单失败'
            });
        }
    }
}

module.exports = new OrderController();