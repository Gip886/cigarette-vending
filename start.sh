#!/bin/bash

# 香烟自动售卖机启动脚本

echo "================================="
echo "香烟自动售卖机系统启动中..."
echo "================================="

# 检查Node.js
if ! command -v node &> /dev/null; then
    echo "错误: 未安装Node.js"
    echo "请访问 https://nodejs.org 下载安装"
    exit 1
fi

# 检查npm
if ! command -v npm &> /dev/null; then
    echo "错误: 未安装npm"
    exit 1
fi

# 进入后端目录
cd backend

# 检查依赖
if [ ! -d "node_modules" ]; then
    echo "正在安装依赖..."
    npm install
fi

# 检查环境配置
if [ ! -f ".env" ]; then
    echo "正在创建环境配置..."
    cp .env.example .env
    echo "请编辑 backend/.env 文件配置支付参数"
fi

# 启动服务
echo "正在启动服务..."
npm start