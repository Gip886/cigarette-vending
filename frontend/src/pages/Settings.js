// 系统设置页面
class SettingsPage {
    constructor() {
        this.settings = {
            // 系统设置
            system: {
                storeName: '香烟自动售卖机',
                autoRestock: false,
                lowStockAlert: 30,
                orderTimeout: 300
            },
            // 支付设置
            payment: {
                wechatEnabled: true,
                alipayEnabled: true,
                wechatAppId: '',
                alipayAppId: ''
            },
            // 硬件设置
            hardware: {
                motorSpeed: 500,
                deliveryTimeout: 30,
                autoReturn: true
            },
            // 显示设置
            display: {
                language: 'zh-CN',
                theme: 'dark',
                autoRefresh: true,
                refreshInterval: 30
            }
        };
        this.systemInfo = null;
        this.uptimeInterval = null;
        this.init();
    }

    async init() {
        await this.loadSettings();
        await this.loadSystemInfo();
        this.render();
    }

    async loadSettings() {
        try {
            // 从localStorage加载设置
            const saved = localStorage.getItem('systemSettings');
            if (saved) {
                this.settings = { ...this.settings, ...JSON.parse(saved) };
            }
        } catch (error) {
            console.error('加载设置失败:', error);
        }
    }

    async loadSystemInfo() {
        try {
            const response = await fetch('http://localhost:3000/api/system');
            const result = await response.json();
            if (result.success) {
                this.systemInfo = result.data;
                this.updateUptimeDisplay();
            }
        } catch (error) {
            console.error('加载系统信息失败:', error);
        }
    }

    saveSettings() {
        localStorage.setItem('systemSettings', JSON.stringify(this.settings));
    }

    render() {
        const content = document.getElementById('pageContent');

        content.innerHTML = `
            <div class="stats-grid" style="grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 0;">
                <!-- 系统设置 -->
                <div class="card">
                    <h3>⚙️ 系统设置</h3>
                    <div class="form-group" style="margin-top: 20px;">
                        <label class="form-label">店铺名称</label>
                        <input type="text" class="form-input" id="storeName" value="${this.settings.system.storeName}">
                    </div>
                    <div class="stats-grid" style="grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 0;">
                        <div class="form-group">
                            <label class="form-label">低库存预警值</label>
                            <input type="number" class="form-input" id="lowStockAlert" value="${this.settings.system.lowStockAlert}" min="0">
                        </div>
                        <div class="form-group">
                            <label class="form-label">订单超时时间(秒)</label>
                            <input type="number" class="form-input" id="orderTimeout" value="${this.settings.system.orderTimeout}" min="60">
                        </div>
                    </div>
                    <div class="form-group">
                        <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                            <input type="checkbox" id="autoRestock" ${this.settings.system.autoRestock ? 'checked' : ''}>
                            <span>启用自动补货提醒</span>
                        </label>
                    </div>
                </div>

                <!-- 支付设置 -->
                <div class="card">
                    <h3>💳 支付设置</h3>
                    <div style="margin-top: 20px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px 0; border-bottom: 1px solid #0f3460;">
                            <div>
                                <strong>微信支付</strong>
                                <div style="font-size: 12px; color: #888;">${this.settings.payment.wechatAppId ? '已配置' : '未配置'}</div>
                            </div>
                            <label class="switch">
                                <input type="checkbox" id="wechatEnabled" ${this.settings.payment.wechatEnabled ? 'checked' : ''}>
                                <span class="slider"></span>
                            </label>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px 0;">
                            <div>
                                <strong>支付宝</strong>
                                <div style="font-size: 12px; color: #888;">${this.settings.payment.alipayAppId ? '已配置' : '未配置'}</div>
                            </div>
                            <label class="switch">
                                <input type="checkbox" id="alipayEnabled" ${this.settings.payment.alipayEnabled ? 'checked' : ''}>
                                <span class="slider"></span>
                            </label>
                        </div>
                    </div>
                </div>

                <!-- 硬件设置 -->
                <div class="card">
                    <h3>🔧 硬件设置</h3>
                    <div class="form-group" style="margin-top: 20px;">
                        <label class="form-label">电机速度 (步/秒)</label>
                        <input type="range" id="motorSpeed" min="100" max="1000" value="${this.settings.hardware.motorSpeed}" style="width: 100%;">
                        <div style="display: flex; justify-content: space-between; font-size: 12px; color: #888; margin-top: 5px;">
                            <span>慢</span>
                            <span id="motorSpeedValue">${this.settings.hardware.motorSpeed}</span>
                            <span>快</span>
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">出货超时时间 (秒)</label>
                        <input type="number" class="form-input" id="deliveryTimeout" value="${this.settings.hardware.deliveryTimeout}" min="10">
                    </div>
                    <div class="form-group">
                        <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                            <input type="checkbox" id="autoReturn" ${this.settings.hardware.autoReturn ? 'checked' : ''}>
                            <span>出货后自动返回原点</span>
                        </label>
                    </div>
                    <div style="padding: 15px; background: #0f3460; border-radius: 8px; margin-top: 15px;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <span>硬件状态</span>
                            <span class="badge ${this.getHardwareStatus().class}">${this.getHardwareStatus().text}</span>
                        </div>
                    </div>
                </div>

                <!-- 显示设置 -->
                <div class="card">
                    <h3>🎨 显示设置</h3>
                    <div class="form-group" style="margin-top: 20px;">
                        <label class="form-label">语言</label>
                        <select class="form-select" id="language">
                            <option value="zh-CN" ${this.settings.display.language === 'zh-CN' ? 'selected' : ''}>简体中文</option>
                            <option value="zh-TW" ${this.settings.display.language === 'zh-TW' ? 'selected' : ''}>繁體中文</option>
                            <option value="en" ${this.settings.display.language === 'en' ? 'selected' : ''}>English</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">主题</label>
                        <select class="form-select" id="theme">
                            <option value="dark" ${this.settings.display.theme === 'dark' ? 'selected' : ''}>深色</option>
                            <option value="light" ${this.settings.display.theme === 'light' ? 'selected' : ''}>浅色</option>
                            <option value="auto" ${this.settings.display.theme === 'auto' ? 'selected' : ''}>跟随系统</option>
                        </select>
                    </div>
                    <div class="stats-grid" style="grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 0;">
                        <div class="form-group">
                            <label class="form-label">刷新间隔 (秒)</label>
                            <input type="number" class="form-input" id="refreshInterval" value="${this.settings.display.refreshInterval}" min="5" max="300">
                        </div>
                        <div class="form-group" style="display: flex; align-items: flex-end;">
                            <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                                <input type="checkbox" id="autoRefresh" ${this.settings.display.autoRefresh ? 'checked' : ''}>
                                <span>自动刷新</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 底部操作按钮 -->
            <div class="card" style="margin-top: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h4>操作</h4>
                        <p style="color: #888; font-size: 14px; margin-top: 5px;">系统维护和数据管理</p>
                    </div>
                    <div style="display: flex; gap: 15px;">
                        <button class="btn btn-secondary" onclick="getSettingsPage()?.exportData()">
                            📤 导出数据
                        </button>
                        <button class="btn btn-secondary" onclick="getSettingsPage()?.testHardware()">
                            🔍 测试硬件
                        </button>
                        <button class="btn btn-primary" onclick="getSettingsPage()?.saveAllSettings()">
                            💾 保存设置
                        </button>
                    </div>
                </div>
            </div>

            <!-- 系统信息 -->
            <div class="card" style="margin-top: 20px;">
                <h4>📋 系统信息</h4>
                <div style="margin-top: 15px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px;">
                    <div>
                        <div style="color: #888; font-size: 12px;">版本</div>
                        <div style="font-weight: 600;" id="systemVersion">${this.systemInfo?.version || 'v1.0.0'}</div>
                    </div>
                    <div>
                        <div style="color: #888; font-size: 12px;">运行时间</div>
                        <div style="font-weight: 600;" id="uptime">计算中...</div>
                    </div>
                    <div>
                        <div style="color: #888; font-size: 12px;">Node版本</div>
                        <div style="font-weight: 600;" id="nodeVersion">${this.systemInfo?.platform?.nodeVersion || '-'}</div>
                    </div>
                </div>
                <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #0f3460; display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px;">
                    <div>
                        <div style="color: #888; font-size: 12px;">操作系统</div>
                        <div style="font-weight: 600;" id="osPlatform">${this.systemInfo?.platform?.os || '-'}</div>
                    </div>
                    <div>
                        <div style="color: #888; font-size: 12px;">CPU核心</div>
                        <div style="font-weight: 600;" id="cpuCores">${this.systemInfo?.cpu?.cores || '-'} 核</div>
                    </div>
                    <div>
                        <div style="color: #888; font-size: 12px;">内存使用</div>
                        <div style="font-weight: 600;" id="memoryUsed">${this.systemInfo?.memory?.used || '-'}</div>
                    </div>
                    <div>
                        <div style="color: #888; font-size: 12px;">IP地址</div>
                        <div style="font-weight: 600;" id="ipAddress">${this.getIpAddress() || '-'}</div>
                    </div>
                </div>
            </div>
        `;

        // 绑定事件
        this.bindEvents();
        this.startUptimeRefresh();
    }

    getIpAddress() {
        if (!this.systemInfo?.network) return '-';
        const ips = Object.values(this.systemInfo.network);
        return ips.length > 0 ? ips[0] : '-';
    }

    updateUptimeDisplay() {
        if (!this.systemInfo?.uptime?.text) return;

        const uptimeEl = document.getElementById('uptime');
        if (uptimeEl) {
            uptimeEl.textContent = this.systemInfo.uptime.text;
        }
    }

    startUptimeRefresh() {
        // 初始显示
        this.updateUptimeDisplay();

        // 每分钟刷新一次
        this.uptimeInterval = setInterval(async () => {
            await this.loadSystemInfo();
        }, 60000);
    }

    // 清理方法
    destroy() {
        if (this.uptimeInterval) {
            clearInterval(this.uptimeInterval);
        }
    }

    bindEvents() {
        // 电机速度滑块
        const motorSpeed = document.getElementById('motorSpeed');
        const motorSpeedValue = document.getElementById('motorSpeedValue');
        motorSpeed.addEventListener('input', (e) => {
            motorSpeedValue.textContent = e.target.value;
        });
    }

    getHardwareStatus() {
        // 模拟检测硬件状态
        return { text: '未连接', class: 'warning' };
    }

    async saveAllSettings() {
        // 收集所有设置
        this.settings.system = {
            storeName: document.getElementById('storeName').value,
            autoRestock: document.getElementById('autoRestock').checked,
            lowStockAlert: parseInt(document.getElementById('lowStockAlert').value),
            orderTimeout: parseInt(document.getElementById('orderTimeout').value)
        };

        this.settings.payment = {
            wechatEnabled: document.getElementById('wechatEnabled').checked,
            alipayEnabled: document.getElementById('alipayEnabled').checked,
            wechatAppId: this.settings.payment.wechatAppId,
            alipayAppId: this.settings.payment.alipayAppId
        };

        this.settings.hardware = {
            motorSpeed: parseInt(document.getElementById('motorSpeed').value),
            deliveryTimeout: parseInt(document.getElementById('deliveryTimeout').value),
            autoReturn: document.getElementById('autoReturn').checked
        };

        this.settings.display = {
            language: document.getElementById('language').value,
            theme: document.getElementById('theme').value,
            autoRefresh: document.getElementById('autoRefresh').checked,
            refreshInterval: parseInt(document.getElementById('refreshInterval').value)
        };

        this.saveSettings();
        alert('设置已保存');
    }

    async exportData() {
        try {
            const [orders, products] = await Promise.all([
                getAllOrders(),
                fetch('http://localhost:3000/api/products').then(r => r.json()).then(r => r.data || [])
            ]);

            const data = {
                exportDate: new Date().toISOString(),
                orders,
                products
            };

            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `cigarette-vending-export-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);

            alert('数据导出成功');
        } catch (error) {
            alert('导出失败: ' + error.message);
        }
    }

    async testHardware() {
        alert('硬件检测功能...\n\n当前状态: 模拟模式\n\n要使用真实硬件，请:\n1. 连接Arduino设备\n2. 上传控制代码\n3. 配置串口');
    }
}