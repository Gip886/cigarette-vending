// 商品管理页面
class ProductsPage {
    constructor() {
        this.products = [];
        this.categories = {
            'premium': '高档烟',
            'medium': '中档烟',
            'low': '低档烟',
            'imported': '进口烟'
        };
        this.init();
    }

    async init() {
        await this.loadProducts();
        this.render();
    }

    async loadProducts() {
        try {
            const response = await fetch('http://localhost:3000/api/products');
            const result = await response.json();
            this.products = result.success ? result.data : [];
        } catch (error) {
            console.error('加载商品失败:', error);
        }
    }

    render() {
        const content = document.getElementById('pageContent');

        content.innerHTML = `
            <div class="card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 15px;">
                    <h3>商品列表 (${this.products.length})</h3>
                    <div style="display: flex; gap: 15px;">
                        <div class="search-box" style="margin-bottom: 0;">
                            <input type="text" class="search-input" placeholder="搜索商品..." id="productSearch">
                        </div>
                        <select class="form-select" id="categoryFilter" style="width: 120px;">
                            <option value="all">全部分类</option>
                            <option value="premium">高档烟</option>
                            <option value="medium">中档烟</option>
                            <option value="low">低档烟</option>
                            <option value="imported">进口烟</option>
                        </select>
                        <button class="btn btn-primary" onclick="getProductsPage()?.showAddModal()">
                            + 添加商品
                        </button>
                    </div>
                </div>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>图片</th>
                                <th>ID</th>
                                <th>商品名称</th>
                                <th>品牌</th>
                                <th>分类</th>
                                <th>价格</th>
                                <th>库存</th>
                                <th>焦油</th>
                                <th>状态</th>
                                <th>操作</th>
                            </tr>
                        </thead>
                        <tbody id="productsTableBody">
                            ${this.renderTableRows()}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- 添加/编辑商品模态框 -->
            <div class="modal" id="productModal">
                <div class="modal-content" style="max-width: 600px;">
                    <div class="modal-header">
                        <h3 class="modal-title" id="modalTitle">添加商品</h3>
                        <button class="modal-close" onclick="getProductsPage()?.closeModal()">×</button>
                    </div>
                    <div class="modal-body">
                        <form id="productForm">
                            <input type="hidden" id="productId">
                            <div class="stats-grid" style="grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 0;">
                                <div class="form-group">
                                    <label class="form-label">商品名称 *</label>
                                    <input type="text" class="form-input" id="productName" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">品牌</label>
                                    <input type="text" class="form-input" id="productBrand">
                                </div>
                            </div>
                            <div class="stats-grid" style="grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 0;">
                                <div class="form-group">
                                    <label class="form-label">分类 *</label>
                                    <select class="form-select" id="productCategory" required>
                                        <option value="">请选择</option>
                                        <option value="premium">高档烟</option>
                                        <option value="medium">中档烟</option>
                                        <option value="low">低档烟</option>
                                        <option value="imported">进口烟</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">价格 (元) *</label>
                                    <input type="number" class="form-input" id="productPrice" step="0.01" min="0" required>
                                </div>
                            </div>
                            <div class="stats-grid" style="grid-template-columns: 1fr 1fr 1fr; gap: 15px; margin-bottom: 0;">
                                <div class="form-group">
                                    <label class="form-label">库存 *</label>
                                    <input type="number" class="form-input" id="productStock" min="0" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">焦油量 (mg)</label>
                                    <input type="number" class="form-input" id="productTar" min="0">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">尼古丁 (mg)</label>
                                    <input type="number" class="form-input" id="productNicotine" step="0.1" min="0">
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">一氧化碳 (mg)</label>
                                <input type="number" class="form-input" id="productSmoke" min="0">
                            </div>
                            <div class="form-group">
                                <label class="form-label">商品图片</label>
                                <div style="display: flex; gap: 15px; align-items: flex-start;">
                                    <div style="flex: 1;">
                                        <input type="text" class="form-input" id="productImage" placeholder="assets/product-image.jpg" style="margin-bottom: 10px;">
                                        <div style="display: flex; gap: 10px;">
                                            <input type="file" id="imageUpload" accept="image/*" style="display: none;">
                                            <button type="button" class="btn btn-sm btn-secondary" onclick="document.getElementById('imageUpload').click()">
                                                📁 选择图片
                                            </button>
                                            <button type="button" class="btn btn-sm btn-primary" onclick="getProductsPage()?.uploadImage()" id="uploadBtn" style="display: none;">
                                                ⬆️ 上传
                                            </button>
                                        </div>
                                    </div>
                                    <div id="imagePreview" style="width: 80px; height: 80px; background: #0f3460; border-radius: 8px; display: flex; align-items: center; justify-content: center; overflow: hidden;">
                                        <span style="color: #888; font-size: 12px;">预览</span>
                                    </div>
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">商品描述</label>
                                <textarea class="form-textarea" id="productDescription"></textarea>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="getProductsPage()?.closeModal()">取消</button>
                        <button class="btn btn-primary" onclick="getProductsPage()?.saveProduct()">保存</button>
                    </div>
                </div>
            </div>

            <!-- 库存调整模态框 -->
            <div class="modal" id="stockModal">
                <div class="modal-content" style="max-width: 400px;">
                    <div class="modal-header">
                        <h3 class="modal-title">调整库存</h3>
                        <button class="modal-close" onclick="getProductsPage()?.closeStockModal()">×</button>
                    </div>
                    <div class="modal-body">
                        <div class="form-group">
                            <label class="form-label">商品</label>
                            <div id="stockProductName" style="padding: 10px; background: #0f3460; border-radius: 6px;"></div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">当前库存</label>
                            <div id="stockCurrent" style="padding: 10px; background: #0f3460; border-radius: 6px;"></div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">调整方式</label>
                            <select class="form-select" id="stockType">
                                <option value="set">设置为</option>
                                <option value="add">增加</option>
                                <option value="reduce">减少</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">数量</label>
                            <input type="number" class="form-input" id="stockAmount" min="0" value="1">
                        </div>
                        <div class="form-group">
                            <label class="form-label">调整后库存</label>
                            <div id="stockNew" style="padding: 10px; background: #0f3460; border-radius: 6px; color: #e94560; font-weight: 600;"></div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="getProductsPage()?.closeStockModal()">取消</button>
                        <button class="btn btn-primary" onclick="getProductsPage()?.confirmStock()">确认</button>
                    </div>
                </div>
            </div>
        `;

        // 绑定搜索事件
        const searchInput = document.getElementById('productSearch');
        searchInput.addEventListener('input', (e) => {
            this.filterProducts();
        });

        // 绑定分类筛选事件
        const categoryFilter = document.getElementById('categoryFilter');
        categoryFilter.addEventListener('change', () => {
            this.filterProducts();
        });

        // 绑定库存调整预览事件
        const stockType = document.getElementById('stockType');
        const stockAmount = document.getElementById('stockAmount');
        const updatePreview = () => this.updateStockPreview();
        stockType.addEventListener('change', updatePreview);
        stockAmount.addEventListener('input', updatePreview);

        // 绑定图片选择事件
        const imageUpload = document.getElementById('imageUpload');
        imageUpload.addEventListener('change', (e) => {
            this.handleImageSelect(e);
        });
    }

    // 处理图片选择
    handleImageSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        // 显示上传按钮
        document.getElementById('uploadBtn').style.display = 'inline-block';

        // 预览图片
        const reader = new FileReader();
        reader.onload = (e) => {
            const preview = document.getElementById('imagePreview');
            preview.innerHTML = `<img src="${e.target.result}" style="width: 100%; height: 100%; object-fit: cover;">`;
        };
        reader.readAsDataURL(file);

        // 保存文件引用
        this.selectedFile = file;
    }

    // 上传图片
    async uploadImage() {
        if (!this.selectedFile) return;

        const uploadBtn = document.getElementById('uploadBtn');
        uploadBtn.disabled = true;
        uploadBtn.textContent = '上传中...';

        try {
            const formData = new FormData();
            formData.append('image', this.selectedFile);

            const response = await fetch('http://localhost:3000/api/upload/image', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                // 更新图片URL输入框
                document.getElementById('productImage').value = result.data.url;
                alert('图片上传成功');

                // 隐藏上传按钮
                uploadBtn.style.display = 'none';
            } else {
                alert(result.message || '上传失败');
            }
        } catch (error) {
            console.error('上传失败:', error);
            alert('上传失败');
        } finally {
            uploadBtn.disabled = false;
            uploadBtn.textContent = '⬆️ 上传';
        }
    }

    renderTableRows(products = this.products) {
        if (products.length === 0) {
            return '<tr><td colspan="10" class="empty-state">暂无商品</td></tr>';
        }

        return products.map(product => `
            <tr>
                <td>
                    <div style="width: 50px; height: 35px; background: #0f3460; border-radius: 4px; overflow: hidden;">
                        <img src="${product.image || 'assets/product-placeholder.svg'}"
                             style="width: 100%; height: 100%; object-fit: cover;"
                             onerror="this.style.display='none'; this.parentElement.innerHTML='<span style=\\'color:#888;font-size:10px\\'>无</span>'">
                    </div>
                </td>
                <td>${product.id}</td>
                <td><strong>${product.name}</strong></td>
                <td>${product.brand || '-'}</td>
                <td><span class="badge info">${this.categories[product.category] || product.category}</span></td>
                <td style="color: #e94560; font-weight: 600;">¥${product.price.toFixed(2)}</td>
                <td>
                    <span class="badge ${this.getStockBadge(product.stock)}">${product.stock}</span>
                </td>
                <td>${product.tar || '-'}</td>
                <td>
                    ${product.stock <= 0 ? '<span class="badge error">缺货</span>' :
                      product.stock < 30 ? '<span class="badge warning">库存低</span>' :
                      '<span class="badge success">正常</span>'}
                </td>
                <td>
                    <div style="display: flex; gap: 8px;">
                        <button class="btn btn-sm btn-secondary" onclick="getProductsPage()?.editProduct(${product.id})">编辑</button>
                        <button class="btn btn-sm btn-secondary" onclick="getProductsPage()?.showStockModal(${product.id})">库存</button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    getStockBadge(stock) {
        if (stock <= 0) return 'error';
        if (stock < 30) return 'warning';
        return 'success';
    }

    filterProducts() {
        const keyword = document.getElementById('productSearch').value.toLowerCase();
        const category = document.getElementById('categoryFilter').value;

        const filtered = this.products.filter(p => {
            const matchKeyword = !keyword ||
                p.name.toLowerCase().includes(keyword) ||
                (p.brand && p.brand.toLowerCase().includes(keyword));
            const matchCategory = category === 'all' || p.category === category;
            return matchKeyword && matchCategory;
        });

        document.getElementById('productsTableBody').innerHTML = this.renderTableRows(filtered);
    }

    // 显示添加商品模态框
    showAddModal() {
        document.getElementById('modalTitle').textContent = '添加商品';
        document.getElementById('productForm').reset();
        document.getElementById('productId').value = '';

        // 重置图片预览
        const preview = document.getElementById('imagePreview');
        preview.innerHTML = '<span style="color: #888; font-size: 12px;">预览</span>';
        document.getElementById('uploadBtn').style.display = 'none';
        this.selectedFile = null;

        document.getElementById('productModal').classList.add('show');
    }

    // 编辑商品
    editProduct(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        document.getElementById('modalTitle').textContent = '编辑商品';
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productBrand').value = product.brand || '';
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productStock').value = product.stock;
        document.getElementById('productTar').value = product.tar || '';
        document.getElementById('productNicotine').value = product.nicotine || '';
        document.getElementById('productSmoke').value = product.smoke || '';
        document.getElementById('productImage').value = product.image || '';
        document.getElementById('productDescription').value = product.description || '';

        // 显示图片预览
        const preview = document.getElementById('imagePreview');
        if (product.image) {
            preview.innerHTML = `<img src="${product.image}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.parentElement.innerHTML='<span style=\\'color: #888; font-size: 12px;\\'>无图片</span>'">`;
        } else {
            preview.innerHTML = '<span style="color: #888; font-size: 12px;">预览</span>';
        }

        // 隐藏上传按钮
        document.getElementById('uploadBtn').style.display = 'none';

        document.getElementById('productModal').classList.add('show');
    }

    // 保存商品
    async saveProduct() {
        const id = document.getElementById('productId').value;
        const data = {
            name: document.getElementById('productName').value,
            brand: document.getElementById('productBrand').value,
            category: document.getElementById('productCategory').value,
            price: parseFloat(document.getElementById('productPrice').value),
            stock: parseInt(document.getElementById('productStock').value),
            tar: parseInt(document.getElementById('productTar').value) || 0,
            nicotine: parseFloat(document.getElementById('productNicotine').value) || 0,
            smoke: parseInt(document.getElementById('productSmoke').value) || 0,
            image: document.getElementById('productImage').value || 'assets/product-placeholder.svg',
            description: document.getElementById('productDescription').value
        };

        // 验证
        if (!data.name || !data.category || isNaN(data.price) || isNaN(data.stock)) {
            alert('请填写必填项');
            return;
        }

        try {
            if (id) {
                // 更新
                await this.updateProduct(parseInt(id), data);
            } else {
                // 添加
                await this.addProduct(data);
            }
            this.closeModal();
            await this.loadProducts();
            this.render();
            alert(id ? '商品已更新' : '商品已添加');
        } catch (error) {
            alert('操作失败: ' + error.message);
        }
    }

    // 添加商品
    async addProduct(data) {
        const response = await fetch('http://localhost:3000/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (!result.success) {
            throw new Error(result.message || '添加失败');
        }

        return result.data;
    }

    // 更新商品
    async updateProduct(id, data) {
        const response = await fetch(`http://localhost:3000/api/products/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (!result.success) {
            throw new Error(result.message || '更新失败');
        }

        return result.data;
    }

    // 关闭模态框
    closeModal() {
        document.getElementById('productModal').classList.remove('show');
    }

    // 显示库存调整模态框
    showStockModal(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        this.currentStockProduct = product;
        document.getElementById('stockProductName').textContent = product.name;
        document.getElementById('stockCurrent').textContent = product.stock;
        document.getElementById('stockType').value = 'set';
        document.getElementById('stockAmount').value = 1;
        this.updateStockPreview();

        document.getElementById('stockModal').classList.add('show');
    }

    // 更新库存预览
    updateStockPreview() {
        if (!this.currentStockProduct) return;
        const type = document.getElementById('stockType').value;
        const amount = parseInt(document.getElementById('stockAmount').value) || 0;
        let newStock = this.currentStockProduct.stock;

        switch (type) {
            case 'set': newStock = amount; break;
            case 'add': newStock += amount; break;
            case 'reduce': newStock = Math.max(0, newStock - amount); break;
        }

        document.getElementById('stockNew').textContent = newStock;
    }

    // 确认库存调整
    async confirmStock() {
        if (!this.currentStockProduct) return;

        const type = document.getElementById('stockType').value;
        const amount = parseInt(document.getElementById('stockAmount').value) || 0;
        let newStock = this.currentStockProduct.stock;

        switch (type) {
            case 'set': newStock = amount; break;
            case 'add': newStock += amount; break;
            case 'reduce': newStock = Math.max(0, newStock - amount); break;
        }

        try {
            await updateProductStock(this.currentStockProduct.id, newStock);
            this.currentStockProduct.stock = newStock;
            this.closeStockModal();
            this.render();
            alert('库存已更新');
        } catch (error) {
            alert('库存更新失败');
        }
    }

    // 关闭库存模态框
    closeStockModal() {
        document.getElementById('stockModal').classList.remove('show');
        this.currentStockProduct = null;
    }
}