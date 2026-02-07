const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// 获取所有商品
router.get('/', productController.getAllProducts);

// 获取单个商品
router.get('/:id', productController.getProductById);

// 创建商品
router.post('/', productController.createProduct);

// 更新商品
router.put('/:id', productController.updateProduct);

// 删除商品
router.delete('/:id', productController.deleteProduct);

// 更新库存
router.put('/:id/stock', productController.updateStock);

module.exports = router;