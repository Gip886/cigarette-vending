const DeliveryService = require('../services/deliveryService');

// 初始化服务
async function initializeServices() {
    console.log('正在初始化服务...');

    // 初始化串口连接
    await DeliveryService.initializeSerial();

    console.log('服务初始化完成');
}

// 启动初始化
initializeServices().catch(console.error);