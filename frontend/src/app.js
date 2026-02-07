// 应用入口
document.addEventListener('DOMContentLoaded', () => {
    // 初始化购物车UI
    cart.updateUI();

    // 添加加载动画
    const productGrid = document.getElementById('productGrid');
    productGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 50px;">
            <div class="loading-spinner" style="
                display: inline-block;
                width: 50px;
                height: 50px;
                border: 3px solid #f3f3f3;
                border-top: 3px solid #667eea;
                border-radius: 50%;
                animation: spin 1s linear infinite;
            "></div>
            <p style="margin-top: 20px; color: #666;">加载中...</p>
        </div>
    `;

    // 添加旋转动画样式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);

    // 延迟一点时间显示加载完成
    setTimeout(() => {
        const loadingElement = productGrid.querySelector('.loading-spinner').parentElement;
        if (loadingElement) {
            loadingElement.style.opacity = '0';
            setTimeout(() => {
                mainPage.renderProducts();
            }, 300);
        }
    }, 1000);
});

// 处理页面可见性变化
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && mainPage.ws && mainPage.ws.readyState !== WebSocket.OPEN) {
        // 页面重新可见时重连WebSocket
        mainPage.initWebSocket();
    }
});

// 处理页面卸载
window.addEventListener('beforeunload', () => {
    // 关闭WebSocket连接
    if (mainPage.ws) {
        mainPage.ws.close();
    }
});