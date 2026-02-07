const fs = require('fs').promises;
const path = require('path');

const productsFilePath = path.join(__dirname, '../data/products.json');
let products = [];

// 加载商品数据
async function loadProducts() {
    try {
        const data = await fs.readFile(productsFilePath, 'utf8');
        products = JSON.parse(data);
    } catch (error) {
        console.error('加载商品数据失败:', error);
        products = [];
    }
}

// 保存商品数据
async function saveProducts() {
    try {
        await fs.writeFile(productsFilePath, JSON.stringify(products, null, 2), 'utf8');
    } catch (error) {
        console.error('保存商品数据失败:', error);
        throw error;
    }
}

// 初始化加载
loadProducts();

class ProductController {
    // 获取所有商品
    async getAllProducts(req, res) {
        try {
            const { category } = req.query;

            let filteredProducts = products;
            if (category && category !== 'all') {
                filteredProducts = products.filter(p => p.category === category);
            }

            res.json({
                success: true,
                data: filteredProducts
            });

        } catch (error) {
            console.error('获取商品列表失败:', error);
            res.status(500).json({
                success: false,
                message: '获取商品列表失败'
            });
        }
    }

    // 获取单个商品
    async getProductById(req, res) {
        try {
            const { id } = req.params;
            const product = products.find(p => p.id === parseInt(id));

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: '商品不存在'
                });
            }

            res.json({
                success: true,
                data: product
            });

        } catch (error) {
            console.error('获取商品详情失败:', error);
            res.status(500).json({
                success: false,
                message: '获取商品详情失败'
            });
        }
    }

    // 创建商品
    async createProduct(req, res) {
        try {
            const newProduct = req.body;

            // 验证必填字段
            if (!newProduct.name || !newProduct.category || !newProduct.price) {
                return res.status(400).json({
                    success: false,
                    message: '请填写必填字段'
                });
            }

            // 生成新ID
            const maxId = products.length > 0 ? Math.max(...products.map(p => p.id)) : 0;
            newProduct.id = maxId + 1;

            // 设置默认值
            newProduct.price = parseFloat(newProduct.price) || 0;
            newProduct.stock = parseInt(newProduct.stock) || 0;
            newProduct.tar = parseInt(newProduct.tar) || 0;
            newProduct.nicotine = parseFloat(newProduct.nicotine) || 0;
            newProduct.smoke = parseInt(newProduct.smoke) || 0;

            // 添加到数组
            products.push(newProduct);

            // 保存到文件
            await saveProducts();

            res.json({
                success: true,
                data: newProduct,
                message: '商品添加成功'
            });

        } catch (error) {
            console.error('创建商品失败:', error);
            res.status(500).json({
                success: false,
                message: '创建商品失败'
            });
        }
    }

    // 更新商品
    async updateProduct(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;

            const index = products.findIndex(p => p.id === parseInt(id));
            if (index === -1) {
                return res.status(404).json({
                    success: false,
                    message: '商品不存在'
                });
            }

            // 更新字段
            products[index] = {
                ...products[index],
                ...updateData,
                id: products[index].id // 保持ID不变
            };

            // 转换数值类型
            products[index].price = parseFloat(products[index].price) || 0;
            products[index].stock = parseInt(products[index].stock) || 0;
            products[index].tar = parseInt(products[index].tar) || 0;
            products[index].nicotine = parseFloat(products[index].nicotine) || 0;
            products[index].smoke = parseInt(products[index].smoke) || 0;

            // 保存到文件
            await saveProducts();

            res.json({
                success: true,
                data: products[index],
                message: '商品更新成功'
            });

        } catch (error) {
            console.error('更新商品失败:', error);
            res.status(500).json({
                success: false,
                message: '更新商品失败'
            });
        }
    }

    // 删除商品
    async deleteProduct(req, res) {
        try {
            const { id } = req.params;

            const index = products.findIndex(p => p.id === parseInt(id));
            if (index === -1) {
                return res.status(404).json({
                    success: false,
                    message: '商品不存在'
                });
            }

            // 删除商品
            products.splice(index, 1);

            // 保存到文件
            await saveProducts();

            res.json({
                success: true,
                message: '商品删除成功'
            });

        } catch (error) {
            console.error('删除商品失败:', error);
            res.status(500).json({
                success: false,
                message: '删除商品失败'
            });
        }
    }

    // 更新库存
    async updateStock(req, res) {
        try {
            const { id } = req.params;
            const { quantity } = req.body;

            const product = products.find(p => p.id === parseInt(id));
            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: '商品不存在'
                });
            }

            product.stock = parseInt(quantity) || 0;

            // 保存到文件
            await saveProducts();

            res.json({
                success: true,
                data: product
            });

        } catch (error) {
            console.error('更新库存失败:', error);
            res.status(500).json({
                success: false,
                message: '更新库存失败'
            });
        }
    }
}

module.exports = new ProductController();