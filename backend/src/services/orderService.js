const { v4: uuidv4 } = require('uuid');
const fs = require('fs').promises;
const path = require('path');

class OrderService {
    constructor() {
        this.ordersFile = path.join(__dirname, '../data/orders.json');
        this.orders = [];
        this.loadOrders();
    }

    // 加载订单数据
    async loadOrders() {
        try {
            const data = await fs.readFile(this.ordersFile, 'utf8');
            this.orders = JSON.parse(data);
        } catch (error) {
            this.orders = [];
        }
    }

    // 保存订单数据
    async saveOrders() {
        try {
            await fs.writeFile(this.ordersFile, JSON.stringify(this.orders, null, 2));
        } catch (error) {
            console.error('保存订单失败:', error);
        }
    }

    // 创建订单
    async createOrder({ items, totalAmount, paymentMethod, status = 'pending' }) {
        const order = {
            id: uuidv4(),
            items,
            totalAmount,
            paymentMethod,
            status,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.orders.push(order);
        await this.saveOrders();

        return order;
    }

    // 获取订单
    async getOrderById(orderId) {
        return this.orders.find(order => order.id === orderId);
    }

    // 更新订单状态
    async updateOrderStatus(orderId, status) {
        const order = this.orders.find(o => o.id === orderId);
        if (order) {
            order.status = status;
            order.updatedAt = new Date().toISOString();

            if (status === 'paid') {
                order.paidAt = new Date().toISOString();
            }

            await this.saveOrders();
            return order;
        }
        throw new Error('订单不存在');
    }

    // 获取出货状态
    async getDeliveryStatus(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) {
            throw new Error('订单不存在');
        }

        return {
            orderId: order.id,
            status: order.deliveryStatus || 'pending',
            deliveredAt: order.deliveredAt || null
        };
    }

    // 更新出货状态
    async updateDeliveryStatus(orderId, status) {
        const order = this.orders.find(o => o.id === orderId);
        if (order) {
            order.deliveryStatus = status;
            order.updatedAt = new Date().toISOString();

            if (status === 'delivered') {
                order.deliveredAt = new Date().toISOString();
            }

            await this.saveOrders();
            return order;
        }
        throw new Error('订单不存在');
    }

    // 获取所有订单
    async getAllOrders() {
        return this.orders;
    }

    // 获取今日订单
    async getTodayOrders() {
        const today = new Date().toDateString();
        return this.orders.filter(order => {
            return new Date(order.createdAt).toDateString() === today;
        });
    }

    // 获取订单统计
    async getOrderStats() {
        const stats = {
            total: this.orders.length,
            pending: 0,
            paid: 0,
            delivered: 0,
            failed: 0,
            totalRevenue: 0
        };

        this.orders.forEach(order => {
            switch (order.status) {
                case 'pending':
                    stats.pending++;
                    break;
                case 'paid':
                    stats.paid++;
                    stats.totalRevenue += order.totalAmount;
                    break;
                case 'delivered':
                    stats.delivered++;
                    stats.totalRevenue += order.totalAmount;
                    break;
                case 'failed':
                    stats.failed++;
                    break;
            }
        });

        return stats;
    }
}

module.exports = new OrderService();