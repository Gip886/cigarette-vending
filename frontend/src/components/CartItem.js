// 购物车项目组件
class CartItem {
    constructor(item, onRemove, onUpdateQuantity) {
        this.item = item;
        this.onRemove = onRemove;
        this.onUpdateQuantity = onUpdateQuantity;
    }

    render() {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="cart-item-image">
                <img src="${this.item.image}" alt="${this.item.name}"
                     style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;"
                     onerror="this.parentElement.style.background='#f0f0f0'; this.parentElement.innerHTML='${this.item.name.substring(0,2)}';">
            </div>
            <div class="cart-item-info">
                <div class="cart-item-name">${this.item.name}</div>
                <div class="cart-item-price">¥${this.item.price.toFixed(2)}</div>
            </div>
            <div class="cart-item-quantity">
                <button class="quantity-btn minus" data-id="${this.item.id}">-</button>
                <span class="quantity">${this.item.quantity}</span>
                <button class="quantity-btn plus" data-id="${this.item.id}">+</button>
                <button class="remove-btn" data-id="${this.item.id}" style="color: #e74c3c;">×</button>
            </div>
        `;

        // 绑定事件
        div.querySelector('.minus').addEventListener('click', () => {
            if (this.item.quantity > 1) {
                this.onUpdateQuantity(this.item.id, this.item.quantity - 1);
            } else {
                this.onRemove(this.item.id);
            }
        });

        div.querySelector('.plus').addEventListener('click', () => {
            this.onUpdateQuantity(this.item.id, this.item.quantity + 1);
        });

        div.querySelector('.remove-btn').addEventListener('click', () => {
            this.onRemove(this.item.id);
        });

        return div;
    }
}