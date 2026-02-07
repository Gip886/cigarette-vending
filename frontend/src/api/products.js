// 商品数据
const products = [
    {
        id: 1,
        name: '中华(硬)',
        category: 'premium',
        price: 45.00,
        stock: 50,
        image: 'assets/zhonghua-hard.jpg',
        description: '经典硬盒中华'
    },
    {
        id: 2,
        name: '中华(软)',
        category: 'premium',
        price: 65.00,
        stock: 30,
        image: 'assets/zhonghua-soft.jpg',
        description: '经典软盒中华'
    },
    {
        id: 3,
        name: '芙蓉王(硬)',
        category: 'medium',
        price: 25.00,
        stock: 100,
        image: 'assets/furongwang.jpg',
        description: '芙蓉王硬盒'
    },
    {
        id: 4,
        name: '玉溪(软)',
        category: 'medium',
        price: 23.00,
        stock: 80,
        image: 'assets/yuxi.jpg',
        description: '玉溪软盒'
    },
    {
        id: 5,
        name: '红塔山(硬)',
        category: 'low',
        price: 15.00,
        stock: 150,
        image: 'assets/hongtashan.jpg',
        description: '红塔山硬盒'
    },
    {
        id: 6,
        name: '万宝路(红)',
        category: 'imported',
        price: 22.00,
        stock: 60,
        image: 'assets/marlboro.jpg',
        description: '万宝路红盒'
    },
    {
        id: 7,
        name: '利群(软)',
        category: 'medium',
        price: 20.00,
        stock: 90,
        image: 'assets/liqun.jpg',
        description: '利群软盒'
    },
    {
        id: 8,
        name: '黄鹤楼(硬)',
        category: 'premium',
        price: 35.00,
        stock: 40,
        image: 'assets/huanghelou.jpg',
        description: '黄鹤楼硬盒'
    }
];

// 获取商品列表
function getProducts(category = 'all') {
    if (category === 'all') {
        return products;
    }
    return products.filter(product => product.category === category);
}

// 根据ID获取商品
function getProductById(id) {
    return products.find(product => product.id === id);
}

// 更新库存
function updateStock(productId, quantity) {
    const product = getProductById(productId);
    if (product && product.stock >= quantity) {
        product.stock -= quantity;
        return true;
    }
    return false;
}