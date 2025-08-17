@echo off
chcp 65001 > nul
echo ========================================
echo 🌐 简单部署到互联网
echo ========================================
echo.

echo 🎯 我来帮您完成部署！
echo.

echo 📋 第一步：打开 GitHub 创建仓库
echo 请点击下面的链接：
echo https://github.com/new
echo.
echo 在 GitHub 页面：
echo 1. 仓库名输入：crypto-indicator-scanner
echo 2. 选择：Public
echo 3. 点击：Create repository
echo.
echo 创建完成后，请告诉我您的 GitHub 用户名
echo.
set /p github_username=请输入您的GitHub用户名：

echo.
echo ✅ 好的！您的用户名是：%github_username%
echo.

echo 📤 第二步：上传代码到 GitHub
echo 正在准备代码上传...
echo.

echo 正在初始化 Git 仓库...
git init
git add .
git commit -m "Initial commit: 加密货币指标筛选器"

echo.
echo 正在连接到您的 GitHub 仓库...
git branch -M main
git remote add origin https://github.com/%github_username%/crypto-indicator-scanner.git

echo.
echo 正在上传代码...
git push -u origin main

echo.
echo 🎉 代码上传完成！
echo.

echo 🌐 第三步：部署到 Vercel
echo 请点击下面的链接：
echo https://vercel.com/new
echo.
echo 在 Vercel 页面：
echo 1. 选择：Import Git Repository
echo 2. 找到：crypto-indicator-scanner
echo 3. 点击：Import
echo 4. 等待部署完成
echo.

echo 💡 部署完成后，您会得到一个网址
echo 任何人都可以通过该网址使用您的应用！
echo.
echo 🚀 恭喜！您的应用已经部署到互联网！
echo.
pause
