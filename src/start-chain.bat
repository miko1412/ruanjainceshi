@echo off
cd /d %~dp0
REM 启动本地 Ganache 链（固定助记词，重启后账号与私钥不变）
ganache --server.host 127.0.0.1 --server.port 8545 --chain.chainId 1337 --wallet.totalAccounts 10 --wallet.defaultBalance 1000 --wallet.mnemonic "test test test test test test test test test test test junk"
