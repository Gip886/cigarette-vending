// 支付相关API
const API_BASE = 'http://localhost:3000/api';

// 创建支付订单
async function createPayment(orderData) {
    try {
        const response = await fetch(`${API_BASE}/payment/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(orderData)
        });

        if (!response.ok) {
            throw new Error('创建支付订单失败');
        }

        return await response.json();
    } catch (error) {
        console.error('支付错误:', error);
        throw error;
    }
}

// 检查支付状态
async function checkPaymentStatus(orderId) {
    try {
        const response = await fetch(`${API_BASE}/payment/status/${orderId}`);

        if (!response.ok) {
            throw new Error('查询支付状态失败');
        }

        return await response.json();
    } catch (error) {
        console.error('查询状态错误:', error);
        throw error;
    }
}

// 通知出货
async function notifyDelivery(orderId) {
    try {
        const response = await fetch(`${API_BASE}/delivery/notify`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ orderId })
        });

        if (!response.ok) {
            throw new Error('通知出货失败');
        }

        return await response.json();
    } catch (error) {
        console.error('通知出货错误:', error);
        throw error;
    }
}