const PaymentService = require('../services/paymentService');
const OrderService = require('../services/orderService');

class PaymentController {
    // 创建支付订单
    async createPayment(req, res) {
        try {
            const { items, totalAmount, paymentMethod } = req.body;

            // 验证参数
            if (!items || !totalAmount || !paymentMethod) {
                return res.status(400).json({
                    success: false,
                    message: '参数不完整'
                });
            }

            // 创建订单
            const order = await OrderService.createOrder({
                items,
                totalAmount,
                paymentMethod,
                status: 'pending'
            });

            // 创建支付
            const paymentResult = await PaymentService.createPayment({
                orderId: order.id,
                amount: totalAmount,
                method: paymentMethod,
                subject: '香烟购买',
                body: `订单号: ${order.id}`
            });

            res.json({
                success: true,
                data: {
                    orderId: order.id,
                    paymentUrl: paymentResult.paymentUrl,
                    qrCode: paymentResult.qrCode
                }
            });

        } catch (error) {
            console.error('创建支付失败:', error);
            res.status(500).json({
                success: false,
                message: '创建支付失败'
            });
        }
    }

    // 查询支付状态
    async getPaymentStatus(req, res) {
        try {
            const { orderId } = req.params;

            const order = await OrderService.getOrderById(orderId);
            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: '订单不存在'
                });
            }

            // 如果订单已支付，检查出货状态
            let deliveryStatus = null;
            if (order.status === 'paid') {
                deliveryStatus = await OrderService.getDeliveryStatus(orderId);
            }

            res.json({
                success: true,
                data: {
                    orderId: order.id,
                    status: order.status,
                    paymentMethod: order.paymentMethod,
                    totalAmount: order.totalAmount,
                    deliveryStatus
                }
            });

        } catch (error) {
            console.error('查询支付状态失败:', error);
            res.status(500).json({
                success: false,
                message: '查询支付状态失败'
            });
        }
    }

    // 支付回调
    async paymentCallback(req, res) {
        try {
            const { type } = req.params;
            const callbackData = req.body;

            // 验证支付回调
            const isValid = await PaymentService.verifyCallback(type, callbackData);
            if (!isValid) {
                return res.status(400).send('验证失败');
            }

            // 更新订单状态
            const orderId = callbackData.out_trade_no || callbackData.orderId;
            await OrderService.updateOrderStatus(orderId, 'paid');

            // 触发出货
            const DeliveryService = require('../services/deliveryService');
            await DeliveryService.processDelivery(orderId);

            // 返回成功响应
            res.send('success');

        } catch (error) {
            console.error('支付回调处理失败:', error);
            res.status(500).send('error');
        }
    }
}

module.exports = new PaymentController();