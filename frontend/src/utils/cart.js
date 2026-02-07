// 购物车管理
class Cart {
    constructor() {
        this.items = this.loadFromStorage();
    }

    // 从本地存储加载
    loadFromStorage() {
        const saved = localStorage.getItem('cart');
        return saved ? JSON.parse(saved) : [];
    }

    // 保存到本地存储
    saveToStorage() {
        localStorage.setItem('cart', JSON.stringify(this.items));
    }

    // 添加商品
    addItem(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product.id);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                ...product,
                quantity: quantity
            });
        }

        this.saveToStorage();
        this.updateUI();
    }

    // 移除商品
    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveToStorage();
        this.updateUI();
    }

    // 更新数量
    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            if (quantity <= 0) {
                this.removeItem(productId);
            } else {
                item.quantity = quantity;
                this.saveToStorage();
            }
        }
        this.updateUI();
    }

    // 获取总价
    getTotal() {
        return this.items.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0);
    }

    // 获取商品总数
    getItemCount() {
        return this.items.reduce((count, item) => count + item.quantity, 0);
    }

    // 清空购物车
    clear() {
        this.items = [];
        this.saveToStorage();
        this.updateUI();
    }

    // 更新UI
    updateUI() {
        // 更新购物车数量显示
        const cartCount = document.getElementById('cartCount');
        const cartBadge = document.getElementById('cartBadge');
        const count = this.getItemCount();

        if (cartCount) cartCount.textContent = count;
        if (cartBadge) cartBadge.textContent = count;

        // 更新总价
        const totalPrice = document.getElementById('totalPrice');
        if (totalPrice) {
            totalPrice.textContent = this.getTotal().toFixed(2);
        }

        // 更新购物车列表
        this.renderCartItems();
    }

    // 渲染购物车项目
    renderCartItems() {
        const cartItems = document.getElementById('cartItems');
        if (!cartItems) return;

        if (this.items.length === 0) {
            cartItems.innerHTML = '<p style="text-align: center; color: #999;">购物车是空的</p>';
            return;
        }

        cartItems.innerHTML = this.items.map(item => `
            <div class="cart-item">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">
                </div>
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">¥${item.price.toFixed(2)}</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="cart.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="cart.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
            </div>
        `).join('');
    }
}

// 创建购物车实例
const cart = new Cart();