@echo off
chcp 65001 > nul
echo ========================================
echo 🌐 一键部署到互联网
echo ========================================
echo.

echo 📋 部署前检查清单：
echo.
echo 1. 确保已注册 GitHub 账号
echo 2. 确保已注册 Vercel 账号
echo 3. 确保网络连接正常
echo.
echo 准备好开始部署了吗？
echo.
pause

echo.
echo 🚀 开始部署流程...
echo.

echo 第一步：打开 GitHub 创建仓库
echo 请访问：https://github.com/new
echo 仓库名：crypto-indicator-scanner
echo 选择：Public
echo 创建完成后按任意键继续...
pause

echo.
echo 第二步：上传代码到 GitHub
echo.
echo 正在初始化 Git 仓库...
git init
git add .
git commit -m "Initial commit: 加密货币指标筛选器"
git branch -M main

echo.
echo 请输入您的 GitHub 用户名：
set /p github_username=
echo.
echo 正在添加远程仓库...
git remote add origin https://github.com/%github_username%/crypto-indicator-scanner.git
git push -u origin main

echo.
echo 第三步：部署到 Vercel
echo 请访问：https://vercel.com/new
echo 选择刚创建的 GitHub 仓库
echo 配置部署参数后点击 Deploy
echo.
echo 部署完成后，您就可以通过网址访问应用了！
echo.
echo 🎉 恭喜！您的应用已经部署到互联网！
echo.
echo 💡 提示：
echo - 部署时间通常 2-5 分钟
echo - 成功后您会得到一个网址
echo - 任何人都可以通过该网址使用您的应用
echo.
pause
