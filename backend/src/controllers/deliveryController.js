const DeliveryService = require('../services/deliveryService');
const OrderService = require('../services/orderService');
const WebSocketService = require('../services/websocket');

class DeliveryController {
    // 通知出货
    async notifyDelivery(req, res) {
        try {
            const { orderId } = req.body;

            // 验证订单
            const order = await OrderService.getOrderById(orderId);
            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: '订单不存在'
                });
            }

            // 处理出货
            const deliveryResult = await DeliveryService.processDelivery(orderId);

            // 通知前端
            WebSocketService.broadcast({
                type: 'delivery_update',
                orderId: orderId,
                status: deliveryResult.status,
                message: deliveryResult.message
            });

            res.json({
                success: true,
                data: deliveryResult
            });

        } catch (error) {
            console.error('通知出货失败:', error);
            res.status(500).json({
                success: false,
                message: '通知出货失败'
            });
        }
    }

    // 查询出货状态
    async getDeliveryStatus(req, res) {
        try {
            const { orderId } = req.params;

            const status = await DeliveryService.getDeliveryStatus(orderId);

            res.json({
                success: true,
                data: status
            });

        } catch (error) {
            console.error('查询出货状态失败:', error);
            res.status(500).json({
                success: false,
                message: '查询出货状态失败'
            });
        }
    }

    // 手动触发出货（调试用）
    async triggerDelivery(req, res) {
        try {
            const { productId } = req.params;

            const result = await DeliveryService.deliverProduct(productId);

            res.json({
                success: true,
                data: result
            });

        } catch (error) {
            console.error('手动出货失败:', error);
            res.status(500).json({
                success: false,
                message: '手动出货失败'
            });
        }
    }
}

module.exports = new DeliveryController();