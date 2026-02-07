// 商品卡片组件
class ProductCard {
    constructor(product) {
        this.product = product;
    }

    render() {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-image">
                <img src="${this.product.image}" alt="${this.product.name}"
                     style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;"
                     onerror="this.style.display='none'; this.parentElement.innerHTML='${this.product.name}';">
            </div>
            <div class="product-name">${this.product.name}</div>
            <div class="product-price">¥${this.product.price.toFixed(2)}</div>
            <div class="product-stock">库存: ${this.product.stock}条</div>
            <button class="add-to-cart" ${this.product.stock <= 0 ? 'disabled' : ''}>
                ${this.product.stock <= 0 ? '暂时缺货' : '加入购物车'}
            </button>
        `;

        // 添加点击事件
        const addButton = card.querySelector('.add-to-cart');
        if (addButton && this.product.stock > 0) {
            addButton.addEventListener('click', () => {
                cart.addItem(this.product);
                this.showAddedFeedback();
            });
        }

        return card;
    }

    showAddedFeedback() {
        // 创建反馈提示
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 15px 30px;
            border-radius: 25px;
            z-index: 3000;
            font-size: 16px;
        `;
        toast.textContent = '✓ 已加入购物车';
        document.body.appendChild(toast);

        // 2秒后消失
        setTimeout(() => {
            toast.remove();
        }, 2000);
    }
}