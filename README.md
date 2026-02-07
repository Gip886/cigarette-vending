# 香烟自动售卖机系统

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-green)
![License](https://img.shields.io/badge/license-MIT-orange)

一个基于平板电脑的香烟自动售卖系统，适用于便利店场景。支持微信/支付宝支付、传送带自动出货、完整的管理后台。

[功能特性](#功能特性) • [快速开始](#快速开始) • [API文档](#api文档) • [硬件说明](#硬件说明)

</div>

## 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                        用户界面层                             │
│                    平板Web应用 (HTML5)                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ 商品浏览  │  │ 购物车    │  │ 支付界面  │  │ 状态显示  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                    HTTP/WebSocket
                              │
┌─────────────────────────────────────────────────────────────┐
│                         本地服务层                            │
│                      Node.js后端服务                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ 订单管理  │  │ 支付处理  │  │ 出货控制  │  │ WebSocket│   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                         串口通信
                              │
┌─────────────────────────────────────────────────────────────┐
│                         硬件控制层                            │
│                      Arduino控制器                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ 电机驱动  │  │ 传感器检测│  │ 位置控制  │  │ 状态反馈  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## 功能特性

### 🛒 顾客前台
| 功能 | 说明 |
|-----|------|
| 分类浏览 | 高档/中档/低档/进口烟分类 |
| 购物车 | 添加/删除/数量调整 |
| 支付方式 | 微信支付、支付宝（支持切换） |
| 实时状态 | WebSocket连接显示出货进度 |
| 订单追踪 | 实时查看订单和出货状态 |

### 🎛️ 管理后台
| 模块 | 功能 |
|-----|------|
| **数据看板** | 订单统计、收入汇总、系统状态 |
| **商品管理** | 添加/编辑/删除商品、图片上传、库存调整、分类筛选 |
| **订单管理** | 订单列表、状态筛选、取消订单、订单详情 |
| **数据分析** | 热销商品、收入趋势、分类销售占比 |
| **系统设置** | 店铺设置、支付开关、硬件参数、显示设置、系统信息 |
| **数据导出** | 导出订单和商品数据为JSON |

## 快速开始

### 环境要求
- Node.js >= 14.0.0
- Arduino IDE（用于上传硬件代码）

### 安装步骤

```bash
# 1. 克隆项目
cd cigarette-vending/backend

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env

# 4. 启动服务
npm start
```

### 访问地址
- **顾客前台**: http://localhost:3000
- **管理后台**: http://localhost:3000/admin.html
- **WebSocket**: ws://localhost:3001

## 目录结构

```
cigarette-vending/
├── frontend/                    # 前端代码
│   ├── index.html              # 顾客前台主页
│   ├── admin.html              # 管理后台页面
│   ├── src/
│   │   ├── styles/             # CSS样式
│   │   │   ├── main.css        # 前台样式
│   │   │   └── admin.css       # 后台样式
│   │   ├── api/                # API接口封装
│   │   ├── components/         # UI组件
│   │   ├── pages/              # 页面逻辑
│   │   │   ├── Dashboard.js    # 数据看板
│   │   │   ├── Products.js     # 商品管理
│   │   │   ├── Orders.js       # 订单管理
│   │   │   ├── Analytics.js    # 数据分析
│   │   │   └── Settings.js     # 系统设置
│   │   └── utils/              # 工具函数
│   └── assets/                 # 静态资源
│       └── products/           # 商品图片
├── backend/                     # 后端代码
│   ├── src/
│   │   ├── controllers/        # 控制器
│   │   ├── routes/             # 路由定义
│   │   ├── services/           # 业务服务
│   │   └── data/               # 数据文件
│   │       ├── products.json   # 商品数据
│   │       └── orders.json     # 订单数据
│   └── .env                    # 环境配置
├── hardware/                    # 硬件相关
│   └── arduino_controller/     # Arduino控制代码
├── docs/                        # 文档
│   └── architecture.md         # 架构设计文档
├── start.sh                     # 快速启动脚本
└── deploy.sh                    # 部署脚本
```

## API文档

### 商品管理
```
POST   /api/products           创建商品
GET    /api/products           获取商品列表
GET    /api/products/:id       获取商品详情
PUT    /api/products/:id       更新商品
DELETE /api/products/:id       删除商品
PUT    /api/products/:id/stock 更新库存
```

### 订单管理
```
GET    /api/orders             获取所有订单
GET    /api/orders/today       获取今日订单
GET    /api/orders/stats       获取订单统计
GET    /api/orders/:id         获取订单详情
PATCH  /api/orders/:id/cancel  取消订单
```

### 支付接口
```
POST   /api/payment/create         创建支付订单
GET    /api/payment/status/:id     查询支付状态
POST   /api/payment/callback/:type 支付回调
```

### 出货接口
```
POST   /api/delivery/notify        通知出货
GET    /api/delivery/status/:id    查询出货状态
POST   /api/delivery/trigger/:id   手动触发出货
```

### 文件上传
```
POST   /api/upload/image      上传单张图片
POST   /api/upload/images     上传多张图片
```

### 系统信息
```
GET    /api/system            获取系统信息
GET    /health                健康检查
```

### 数据分析
```
GET    /api/analytics/top-products     热销商品
GET    /api/analytics/revenue-trend    收入趋势
GET    /api/analytics/hourly-stats     时段销售
GET    /api/analytics/category-stats   分类占比
```

## 硬件说明

### 硬件清单
| 组件 | 规格 | 数量 |
|-----|------|------|
| 主控制器 | Arduino Uno/Mega | 1 |
| 步进电机 | NEMA 17 | 2 |
| 驱动模块 | A4988 | 2 |
| 光电传感器 | 红外避障 | 3 |
| 继电器模块 | 5V | 2 |
| 电源适配器 | 12V | 1 |
| 传送带 | 定制 | 1套 |

### 接线说明
```
A4988 → Arduino
- VDD → 5V
- GND → GND
- STEP → 数字引脚8
- DIR → 数字引脚9
- VMOT → 12V电源正极

光电传感器 → Arduino
- VCC → 5V
- GND → GND
- OUT → 数字引脚2/3/4
```

### 上传代码
```bash
# 使用Arduino IDE打开
hardware/arduino_controller/arduino_controller.ino

# 选择开发板
工具 → 开发板 → Arduino Uno

# 上传
点击 → 上传按钮
```

## 系统设置

### 支付配置
编辑 `backend/.env` 文件：
```bash
# 微信支付
WECHAT_APP_ID=你的AppID
WECHAT_MCH_ID=你的商户号
WECHAT_API_KEY=你的API密钥

# 支付宝
ALIPAY_APP_ID=你的AppID
ALIPAY_PRIVATE_KEY=你的私钥
ALIPAY_PUBLIC_KEY=支付宝公钥
```

### 服务器配置
```bash
PORT=3000              # HTTP端口
WS_PORT=3001           # WebSocket端口
DEBUG=true             # 调试模式
```

## 部署说明

### 使用PM2部署（推荐）
```bash
# 安装PM2
npm install -g pm2

# 启动服务
pm2 start backend/src/app.js --name cigarette-vending

# 开机自启
pm2 startup
pm2 save

# 查看日志
pm2 logs cigarette-vending
```

### 使用部署脚本
```bash
chmod +x deploy.sh
sudo ./deploy.sh
```

## 常见问题

**Q: 图片上传后不显示？**
A: 确保 `frontend/assets/products/` 目录有写入权限

**Q: 硬件无法连接？**
A: 检查串口权限，确保用户在dialout组中：`sudo usermod -a -G dialout $USER`

**Q: 支付回调失败？**
A: 检查服务器是否可从外网访问，支付平台需要能回调你的接口

## 技术栈
- **前端**: HTML5, CSS3, JavaScript, WebSocket
- **后端**: Node.js, Express, Multer
- **硬件**: Arduino, 步进电机, 传感器
- **通信**: 串口通信, HTTP, WebSocket

## 许可证
MIT License - 详见 [LICENSE](LICENSE) 文件

## 更新日志
- **v1.0.0** (2024-02-05)
  - 初始版本发布
  - 完整的售卖机功能
  - 管理后台
  - 图片上传
  - 数据分析