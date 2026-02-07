const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const OrderService = require('./orderService');
const WebSocketService = require('./websocket');

class DeliveryService {
    constructor() {
        this.serialPort = null;
        this.parser = null;
        this.isInitialized = false;
        this.deliveryQueue = [];
        this.isProcessing = false;
    }

    // 初始化串口连接
    async initializeSerial() {
        try {
            // 查找可用的串口
            const ports = await SerialPort.list();
            const arduinoPort = ports.find(port =>
                port.manufacturer?.includes('Arduino') ||
                port.path.includes('tty.usbmodem') ||
                port.path.includes('ttyACM')
            );

            if (!arduinoPort) {
                console.log('未找到Arduino设备，使用模拟模式');
                return;
            }

            // 创建串口连接
            this.serialPort = new SerialPort({
                path: arduinoPort.path,
                baudRate: 9600
            });

            this.parser = this.serialPort.pipe(new ReadlineParser({ delimiter: '\n' }));

            // 监听串口数据
            this.parser.on('data', (data) => {
                this.handleSerialData(data);
            });

            this.serialPort.on('error', (err) => {
                console.error('串口错误:', err);
            });

            this.isInitialized = true;
            console.log('串口初始化成功');

        } catch (error) {
            console.error('串口初始化失败:', error);
        }
    }

    // 处理串口数据
    handleSerialData(data) {
        try {
            const message = data.trim();
            console.log('收到串口数据:', message);

            if (message.startsWith('DELIVERED:')) {
                const productId = parseInt(message.split(':')[1]);
                this.handleDeliveryComplete(productId);
            } else if (message.startsWith('ERROR:')) {
                const error = message.split(':')[1];
                this.handleDeliveryError(error);
            }

        } catch (error) {
            console.error('处理串口数据错误:', error);
        }
    }

    // 处理出货完成
    async handleDeliveryComplete(productId) {
        const currentDelivery = this.deliveryQueue[0];
        if (currentDelivery && currentDelivery.productId === productId) {
            await OrderService.updateDeliveryStatus(currentDelivery.orderId, 'delivered');

            WebSocketService.broadcast({
                type: 'delivery_complete',
                orderId: currentDelivery.orderId,
                productId: productId,
                message: '出货成功'
            });

            this.deliveryQueue.shift();
            this.processNextDelivery();
        }
    }

    // 处理出货错误
    async handleDeliveryError(error) {
        const currentDelivery = this.deliveryQueue[0];
        if (currentDelivery) {
            await OrderService.updateDeliveryStatus(currentDelivery.orderId, 'failed');

            WebSocketService.broadcast({
                type: 'delivery_error',
                orderId: currentDelivery.orderId,
                error: error,
                message: '出货失败'
            });

            this.deliveryQueue.shift();
            this.processNextDelivery();
        }
    }

    // 处理出货
    async processDelivery(orderId) {
        try {
            const order = await OrderService.getOrderById(orderId);
            if (!order) {
                throw new Error('订单不存在');
            }

            // 将出货任务加入队列
            order.items.forEach(item => {
                for (let i = 0; i < item.quantity; i++) {
                    this.deliveryQueue.push({
                        orderId: orderId,
                        productId: item.id,
                        productName: item.name
                    });
                }
            });

            // 更新订单出货状态
            await OrderService.updateDeliveryStatus(orderId, 'delivering');

            // 通知前端开始出货
            WebSocketService.broadcast({
                type: 'delivery_start',
                orderId: orderId,
                message: '开始出货'
            });

            // 处理队列
            if (!this.isProcessing) {
                this.processNextDelivery();
            }

        } catch (error) {
            console.error('处理出货失败:', error);
            throw error;
        }
    }

    // 处理下一个出货任务
    async processNextDelivery() {
        if (this.deliveryQueue.length === 0) {
            this.isProcessing = false;
            return;
        }

        this.isProcessing = true;
        const nextDelivery = this.deliveryQueue[0];

        try {
            await this.deliverProduct(nextDelivery.productId);
        } catch (error) {
            console.error('出货失败:', error);
            this.handleDeliveryError(error.message);
        }
    }

    // 触发出货
    async deliverProduct(productId) {
        try {
            if (this.isInitialized && this.serialPort) {
                // 通过串口发送出货指令
                const command = `DELIVER:${productId}\n`;
                this.serialPort.write(command);
                console.log('发送出货指令:', command);
            } else {
                // 模拟出货
                console.log(`模拟出货产品ID: ${productId}`);
                setTimeout(() => {
                    this.handleDeliveryComplete(productId);
                }, 3000);
            }

        } catch (error) {
            console.error('触发出货失败:', error);
            throw error;
        }
    }

    // 获取出货状态
    async getDeliveryStatus(orderId) {
        const order = await OrderService.getOrderById(orderId);
        if (!order) {
            throw new Error('订单不存在');
        }

        // 检查是否在队列中
        const queuePosition = this.deliveryQueue.findIndex(d => d.orderId === orderId);
        const isInQueue = queuePosition !== -1;

        return {
            orderId: orderId,
            status: order.deliveryStatus || 'pending',
            queuePosition: isInQueue ? queuePosition + 1 : -1,
            isProcessing: this.isProcessing && queuePosition === 0
        };
    }
}

module.exports = new DeliveryService();