// 主页面逻辑
class MainPage {
    constructor() {
        this.currentCategory = 'all';
        this.products = [];
        this.ws = null;
        this.init();
    }

    // 初始化
    init() {
        this.initWebSocket();
        this.initEventListeners();
        this.loadProducts();
    }

    // 初始化WebSocket连接
    initWebSocket() {
        try {
            this.ws = new WebSocket('ws://localhost:3001');

            this.ws.onopen = () => {
                console.log('WebSocket连接成功');
                this.showNotification('连接成功', 'success');
            };

            this.ws.onmessage = (event) => {
                const message = JSON.parse(event.data);
                this.handleWebSocketMessage(message);
            };

            this.ws.onclose = () => {
                console.log('WebSocket连接断开');
                this.showNotification('连接断开，正在重连...', 'warning');
                // 5秒后重连
                setTimeout(() => this.initWebSocket(), 5000);
            };

            this.ws.onerror = (error) => {
                console.error('WebSocket错误:', error);
                this.showNotification('连接错误', 'error');
            };

        } catch (error) {
            console.error('WebSocket初始化失败:', error);
        }
    }

    // 处理WebSocket消息
    handleWebSocketMessage(message) {
        switch (message.type) {
            case 'delivery_start':
                this.showNotification('开始出货，请稍候...', 'info');
                break;

            case 'delivery_complete':
                this.showNotification('出货成功！请取走商品', 'success');
                // 清空购物车
                if (cart.items.length > 0) {
                    cart.clear();
                    this.closeCart();
                }
                break;

            case 'delivery_error':
                this.showNotification(`出货失败: ${message.error}`, 'error');
                break;

            case 'delivery_update':
                this.showNotification(message.message, 'info');
                break;
        }
    }

    // 初始化事件监听器
    initEventListeners() {
        // 分类标签切换
        document.querySelectorAll('.category-tabs .tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchCategory(e.target.dataset.category);
            });
        });

        // 购物车按钮
        const floatingCart = document.getElementById('floatingCart');
        floatingCart.addEventListener('click', () => {
            this.openCart();
        });

        // 关闭购物车
        document.getElementById('closeCart').addEventListener('click', () => {
            this.closeCart();
        });

        // 结算按钮
        document.getElementById('checkoutBtn').addEventListener('click', () => {
            this.checkout();
        });

        // 关闭支付模态框
        document.getElementById('closePayment').addEventListener('click', () => {
            this.closePaymentModal();
        });

        // 支付方式选择
        document.getElementById('wechatPay').addEventListener('click', () => {
            this.selectPayment('wechat');
        });

        document.getElementById('alipay').addEventListener('click', () => {
            this.selectPayment('alipay');
        });

        // 点击模态框外部关闭
        document.getElementById('paymentModal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                this.closePaymentModal();
            }
        });
    }

    // 加载商品
    loadProducts() {
        this.products = getProducts(this.currentCategory);
        this.renderProducts();
    }

    // 切换分类
    switchCategory(category) {
        this.currentCategory = category;

        // 更新标签状态
        document.querySelectorAll('.category-tabs .tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`.tab[data-category="${category}"]`).classList.add('active');

        // 重新加载商品
        this.loadProducts();
    }

    // 渲染商品列表
    renderProducts() {
        const productGrid = document.getElementById('productGrid');
        productGrid.innerHTML = '';

        this.products.forEach(product => {
            const card = new ProductCard(product);
            productGrid.appendChild(card.render());
        });
    }

    // 打开购物车
    openCart() {
        const cartSidebar = document.getElementById('cartSidebar');
        cartSidebar.classList.add('open');
    }

    // 关闭购物车
    closeCart() {
        const cartSidebar = document.getElementById('cartSidebar');
        cartSidebar.classList.remove('open');
    }

    // 结算
    async checkout() {
        if (cart.items.length === 0) {
            this.showNotification('购物车是空的', 'warning');
            return;
        }

        // 检查库存
        const outOfStockItems = cart.items.filter(item => item.stock <= 0);
        if (outOfStockItems.length > 0) {
            this.showNotification('有商品缺货，请清理购物车', 'error');
            return;
        }

        // 打开支付模态框
        this.openPaymentModal();
    }

    // 打开支付模态框
    openPaymentModal() {
        const modal = document.getElementById('paymentModal');
        modal.classList.add('show');
    }

    // 关闭支付模态框
    closePaymentModal() {
        const modal = document.getElementById('paymentModal');
        modal.classList.remove('show');
    }

    // 选择支付方式
    async selectPayment(method) {
        try {
            this.showNotification('正在创建支付订单...', 'info');

            // 准备订单数据
            const orderData = {
                items: cart.items.map(item => ({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity
                })),
                totalAmount: cart.getTotal(),
                paymentMethod: method
            };

            // 创建支付订单
            const paymentResult = await createPayment(orderData);

            if (paymentResult.success) {
                // 显示支付二维码
                this.showPaymentQR(paymentResult.data, method);

                // 开始轮询支付状态
                this.pollPaymentStatus(paymentResult.data.orderId);
            } else {
                this.showNotification('创建支付订单失败', 'error');
            }

        } catch (error) {
            console.error('支付错误:', error);
            this.showNotification('支付失败，请重试', 'error');
        }
    }

    // 显示支付二维码
    showPaymentQR(paymentData, method) {
        // 更新模态框内容
        const modalContent = document.querySelector('#paymentModal .modal-content');
        modalContent.innerHTML = `
            <div class="payment-qr">
                <h3>请使用${method === 'wechat' ? '微信' : '支付宝'}扫码支付</h3>
                <div class="qr-code">
                    <img src="${paymentData.qrCode}" alt="支付二维码" style="width: 250px; height: 250px;">
                </div>
                <div class="payment-info">
                    <p>订单号: ${paymentData.orderId}</p>
                    <p>金额: ¥${cart.getTotal().toFixed(2)}</p>
                </div>
                <button class="cancel-payment" onclick="mainPage.closePaymentModal()">取消支付</button>
            </div>
        `;
    }

    // 轮询支付状态
    async pollPaymentStatus(orderId) {
        const maxAttempts = 60; // 最多轮询60次（5分钟）
        let attempts = 0;

        const poll = async () => {
            if (attempts >= maxAttempts) {
                this.showNotification('支付超时，请重试', 'error');
                this.closePaymentModal();
                return;
            }

            try {
                const status = await checkPaymentStatus(orderId);

                if (status.success && status.data.status === 'paid') {
                    this.showNotification('支付成功！', 'success');
                    this.closePaymentModal();

                    // 通知后端准备出货
                    await notifyDelivery(orderId);
                } else {
                    attempts++;
                    setTimeout(poll, 5000); // 5秒后再次查询
                }

            } catch (error) {
                console.error('查询支付状态错误:', error);
                attempts++;
                setTimeout(poll, 5000);
            }
        };

        poll();
    }

    // 显示通知
    showNotification(message, type = 'info') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        // 添加样式
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '15px 30px',
            borderRadius: '25px',
            color: 'white',
            fontSize: '16px',
            fontWeight: '500',
            zIndex: '3000',
            transition: 'all 0.3s ease',
            boxShadow: '0 3px 15px rgba(0,0,0,0.2)'
        });

        // 设置背景色
        const colors = {
            success: '#2ecc71',
            error: '#e74c3c',
            warning: '#f39c12',
            info: '#3498db'
        };
        notification.style.backgroundColor = colors[type] || colors.info;

        // 添加到页面
        document.body.appendChild(notification);

        // 3秒后自动消失
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// 创建主页面实例
const mainPage = new MainPage();