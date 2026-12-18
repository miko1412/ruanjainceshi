@echo off
cd /d %~dp0
REM 一键启动：本地链 + 前端服务
start "Ganache 本地链" "%~dp0start-chain.bat"
start "前端服务" cmd /k "cd /d %~dp0frontend && python -m http.server 8080 --bind 127.0.0.1"
echo 环境已启动：
echo   本地链  http://127.0.0.1:8545  (链 ID 1337)
echo   前端    http://127.0.0.1:8080/index.html
echo 若链是新启动的，请先双击 deploy.bat 部署合约。
pause
