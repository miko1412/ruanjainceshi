@echo off
cd /d %~dp0
REM 编译并部署合约到本地链，自动回填 frontend/config.js
node deploy.js
pause
