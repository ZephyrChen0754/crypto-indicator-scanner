@echo off
chcp 65001 > nul
echo ========================================
echo 🚀 加密货币指标筛选器启动脚本
echo ========================================
echo.

echo 📡 正在启动后端服务器...
start "后端服务器" cmd /k "cd /d %~dp0 && npm run server"

echo ⏳ 等待3秒让后端服务器启动...
timeout /t 3 /nobreak > nul

echo 🌐 正在启动前端应用...
start "前端应用" cmd /k "cd /d %~dp0\frontend && npm start"

echo.
echo ✅ 应用启动完成！
echo.
echo 📍 访问地址:
echo    后端API: http://localhost:5000
echo    前端应用: http://localhost:3000
echo.
echo 💡 提示:
echo    - 如果浏览器没有自动打开，请手动访问 http://localhost:3000
echo    - 后端服务器会在 http://localhost:5000 运行
echo    - 按 Ctrl+C 可以停止服务器
echo.
echo 🔄 如需重新启动，请关闭所有窗口后重新运行此脚本
echo.
pause
