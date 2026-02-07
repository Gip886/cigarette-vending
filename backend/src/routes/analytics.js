const express = require('express');
const router = express.Router();
const analytics = require('../utils/analytics');

// 获取热销商品
router.get('/top-products', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const topProducts = await analytics.getTopProducts();
        res.json({
            success: true,
            data: topProducts.slice(0, limit)
        });
    } catch (error) {
        console.error('获取热销商品失败:', error);
        res.status(500).json({ success: false, message: '获取热销商品失败' });
    }
});

// 获取收入趋势
router.get('/revenue-trend', async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 7;
        const trend = await analytics.getRevenueTrend(days);
        res.json({
            success: true,
            data: trend
        });
    } catch (error) {
        console.error('获取收入趋势失败:', error);
        res.status(500).json({ success: false, message: '获取收入趋势失败' });
    }
});

// 获取时段销售数据
router.get('/hourly-stats', async (req, res) => {
    try {
        const stats = await analytics.getHourlyStats();
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('获取时段销售数据失败:', error);
        res.status(500).json({ success: false, message: '获取时段销售数据失败' });
    }
});

// 获取分类销售占比
router.get('/category-stats', async (req, res) => {
    try {
        const stats = await analytics.getCategoryStats();
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('获取分类销售占比失败:', error);
        res.status(500).json({ success: false, message: '获取分类销售占比失败' });
    }
});

module.exports = router;