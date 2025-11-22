#!/bin/bash

echo "匿名投票社交应用 - 快速部署脚本"
echo "================================"

# 检查Node.js是否已安装
if ! command -v node &> /dev/null; then
    echo "错误: Node.js 未安装，请先安装 Node.js LTS 版本"
    echo "下载地址: https://nodejs.org"
    exit 1
fi

# 检查npm是否已安装
if ! command -v npm &> /dev/null; then
    echo "错误: npm 未安装，请先安装 Node.js LTS 版本"
    echo "下载地址: https://nodejs.org"
    exit 1
fi

echo "Node.js 和 npm 已检测到"

# 安装Expo CLI
echo "正在安装 Expo CLI..."
npm install -g @expo/cli

# 安装项目依赖
echo "正在安装项目依赖..."
npm install

echo ""
echo "安装完成！"
echo ""
echo "要启动应用，请运行: npx expo start"
echo ""
echo "然后使用手机上的 Expo Go 应用扫描终端中显示的二维码"
echo ""
echo "Expo Go 下载地址:"
echo "  - iOS: https://apps.apple.com/app/expo-go/id982107779"
echo "  - Android: https://play.google.com/store/apps/details?id=host.exp.exponent"
echo ""