#!/bin/bash

# 香烟自动售卖机部署脚本

echo "================================="
echo "香烟自动售卖机系统部署"
echo "================================="

# 设置变量
PROJECT_DIR="$(pwd)"
SERVICE_NAME="cigarette-vending"
SERVICE_FILE="/etc/systemd/system/${SERVICE_NAME}.service"

# 检查root权限
if [ "$EUID" -ne 0 ]; then
    echo "请使用sudo运行此脚本"
    exit 1
fi

# 安装PM2
if ! command -v pm2 &> /dev/null; then
    echo "正在安装PM2..."
    npm install -g pm2
fi

# 安装依赖
echo "正在安装项目依赖..."
cd backend
npm install --production

# 创建PM2配置文件
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: '${SERVICE_NAME}',
    script: 'src/app.js',
    cwd: '${PROJECT_DIR}/backend',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      WS_PORT: 3001
    },
    error_file: '/var/log/${SERVICE_NAME}/error.log',
    out_file: '/var/log/${SERVICE_NAME}/out.log',
    log_file: '/var/log/${SERVICE_NAME}/combined.log',
    time: true
  }]
};
EOF

# 创建日志目录
mkdir -p /var/log/${SERVICE_NAME}

# 设置权限
chown -R $SUDO_USER:$SUDO_USER /var/log/${SERVICE_NAME}

# 启动服务
echo "正在启动服务..."
pm2 start ecosystem.config.js

# 保存PM2配置
pm2 save

# 设置PM2开机自启
pm2 startup | tail -n 1 > /tmp/pm2_startup.sh
chmod +x /tmp/pm2_startup.sh
sudo -u $SUDO_USER /tmp/pm2_startup.sh
rm /tmp/pm2_startup.sh

# 配置防火墙（如果启用）
if command -v ufw &> /dev/null; then
    echo "配置防火墙规则..."
    ufw allow 3000/tcp
    ufw allow 3001/tcp
fi

# 创建nginx配置（可选）
read -p "是否配置nginx反向代理？(y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    apt-get update
    apt-get install -y nginx

    cat > /etc/nginx/sites-available/${SERVICE_NAME} << EOF
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    location /ws {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF

    ln -sf /etc/nginx/sites-available/${SERVICE_NAME} /etc/nginx/sites-enabled/
    rm -f /etc/nginx/sites-enabled/default
    nginx -t && systemctl reload nginx
fi

echo ""
echo "================================="
echo "部署完成！"
echo "================================="
echo "服务状态: pm2 status"
echo "查看日志: pm2 logs ${SERVICE_NAME}"
echo "重启服务: pm2 restart ${SERVICE_NAME}"
echo "停止服务: pm2 stop ${SERVICE_NAME}"
echo ""
echo "访问地址: http://localhost:3000"
echo "WebSocket: ws://localhost:3001"