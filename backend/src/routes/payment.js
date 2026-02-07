const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// 创建支付订单
router.post('/create', paymentController.createPayment);

// 查询支付状态
router.get('/status/:orderId', paymentController.getPaymentStatus);

// 支付回调
router.post('/callback/:type', paymentController.paymentCallback);

module.exports = router;