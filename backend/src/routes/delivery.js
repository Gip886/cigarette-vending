const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/deliveryController');

// 通知出货
router.post('/notify', deliveryController.notifyDelivery);

// 查询出货状态
router.get('/status/:orderId', deliveryController.getDeliveryStatus);

// 手动触发出货（调试用）
router.post('/trigger/:productId', deliveryController.triggerDelivery);

module.exports = router;