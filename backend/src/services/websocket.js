const WebSocket = require('ws');

class WebSocketService {
    constructor() {
        this.wss = null;
        this.clients = new Set();
    }

    // 初始化WebSocket服务器
    initialize(port) {
        this.wss = new WebSocket.Server({ port });

        this.wss.on('connection', (ws) => {
            console.log('新的WebSocket连接');
            this.clients.add(ws);

            // 发送欢迎消息
            ws.send(JSON.stringify({
                type: 'welcome',
                message: '连接成功'
            }));

            // 处理消息
            ws.on('message', (data) => {
                this.handleMessage(ws, data);
            });

            // 处理断开连接
            ws.on('close', () => {
                console.log('WebSocket连接断开');
                this.clients.delete(ws);
            });

            // 处理错误
            ws.on('error', (error) => {
                console.error('WebSocket错误:', error);
                this.clients.delete(ws);
            });
        });

        console.log(`WebSocket服务器运行在端口 ${port}`);
    }

    // 处理消息
    handleMessage(ws, data) {
        try {
            const message = JSON.parse(data);
            console.log('收到消息:', message);

            switch (message.type) {
                case 'ping':
                    ws.send(JSON.stringify({ type: 'pong' }));
                    break;

                case 'subscribe_order':
                    // 订阅订单状态更新
                    ws.orderId = message.orderId;
                    ws.send(JSON.stringify({
                        type: 'subscribed',
                        orderId: message.orderId
                    }));
                    break;
            }

        } catch (error) {
            console.error('处理消息错误:', error);
        }
    }

    // 广播消息给所有客户端
    broadcast(message) {
        const data = JSON.stringify(message);
        this.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(data);
            }
        });
    }

    // 发送消息给特定客户端
    sendToClient(client, message) {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(message));
        }
    }

    // 发送消息给订阅特定订单的客户端
    sendToOrderSubscribers(orderId, message) {
        this.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN && client.orderId === orderId) {
                client.send(JSON.stringify(message));
            }
        });
    }

    // 获取连接数
    getConnectionCount() {
        return this.clients.size;
    }
}

module.exports = new WebSocketService();