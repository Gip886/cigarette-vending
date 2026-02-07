// 管理后台主应用
class AdminApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.pageInstances = {};  // 存储页面实例
        this.pages = {
            'dashboard': DashboardPage,
            'products': ProductsPage,
            'orders': OrdersPage,
            'analytics': AnalyticsPage,
            'settings': SettingsPage
        };
        this.init();
    }

    init() {
        this.initEventListeners();
        this.loadPage('dashboard');
    }

    initEventListeners() {
        // 侧边栏导航
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.currentTarget.dataset.page;
                this.navigate(page);
            });
        });

        // 监听hash变化
        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.slice(1) || 'dashboard';
            this.loadPage(hash);
        });
    }

    navigate(page) {
        window.location.hash = page;
    }

    loadPage(pageName) {
        if (!this.pages[pageName]) {
            console.error('页面不存在:', pageName);
            return;
        }

        this.currentPage = pageName;

        // 更新导航状态
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.page === pageName) {
                item.classList.add('active');
            }
        });

        // 更新标题
        const titles = {
            'dashboard': '数据看板',
            'products': '商品管理',
            'orders': '订单管理',
            'analytics': '数据分析',
            'settings': '系统设置'
        };
        document.getElementById('pageTitle').textContent = titles[pageName] || pageName;

        // 加载页面
        const PageClass = this.pages[pageName];
        if (PageClass) {
            const pageInstance = new PageClass();
            this.pageInstances[pageName] = pageInstance;  // 保存实例
        } else {
            document.getElementById('pageContent').innerHTML = `
                <div class="card">
                    <h3>${titles[pageName]}</h3>
                    <p style="color: #888; margin-top: 20px;">该功能正在开发中...</p>
                </div>
            `;
        }
    }
}

// 创建应用实例
const adminApp = new AdminApp();

// 全局暴露（用于HTML中的onclick）
window.adminApp = adminApp;

// 提供访问页面实例的方法
window.getProductsPage = () => adminApp.pageInstances['products'];
window.getOrdersPage = () => adminApp.pageInstances['orders'];
window.getSettingsPage = () => adminApp.pageInstances['settings'];