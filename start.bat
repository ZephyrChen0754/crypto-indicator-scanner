@echo off
echo 启动加密货币指标筛选器...
echo.

echo 正在启动后端服务器...
start "后端服务器" cmd /k "npm run server"

echo 等待3秒后启动前端...
timeout /t 3 /nobreak > nul

echo 正在启动前端应用...
start "前端应用" cmd /k "npm run client"

echo.
echo 应用启动完成！
echo 后端服务器: http://localhost:5000
echo 前端应用: http://localhost:3000
echo.
echo 按任意键退出...
pause > nul
