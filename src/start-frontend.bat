@echo off
cd /d %~dp0frontend
REM 启动前端静态服务，浏览器访问 http://127.0.0.1:8080/index.html
python -m http.server 8080 --bind 127.0.0.1
