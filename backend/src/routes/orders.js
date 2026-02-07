const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// 获取所有订单
router.get('/', orderController.getAllOrders);

// 获取今日订单
router.get('/today', orderController.getTodayOrders);

// 获取订单统计
router.get('/stats', orderController.getOrderStats);

// 获取单个订单
router.get('/:id', orderController.getOrderById);

// 取消订单
router.patch('/:id/cancel', orderController.cancelOrder);

// 导出订单
router.get('/export/:startDate/:endDate', orderController.exportOrders);

module.exports = router;