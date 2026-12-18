// 编译并部署 Forum 合约到本地 Ganache 节点，回填前端配置
const fs = require('fs');
const path = require('path');
const solc = require('solc');
const { ethers } = require('ethers');

const RPC = 'http://127.0.0.1:8545';
// 固定助记词派生的账号 0 私钥（与 start-chain.bat 中 Ganache 助记词对应，重启后账号不变）
const PRIVATE_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
const solPath = path.join(__dirname, 'contracts', 'Forum.sol');
const configPath = path.join(__dirname, 'frontend', 'config.js');

async function main() {
  const source = fs.readFileSync(solPath, 'utf8');

  const input = {
    language: 'Solidity',
    sources: { 'Forum.sol': { content: source } },
    settings: {
      outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } }
    }
  };

  const compiled = JSON.parse(solc.compile(JSON.stringify(input)));
  if (compiled.errors && compiled.errors.some(e => e.severity === 'error')) {
    console.error('编译失败：');
    compiled.errors.forEach(e => console.error(e.formattedMessage));
    process.exit(1);
  }

  const contract = compiled.contracts['Forum.sol'].Forum;
  const abi = contract.abi;
  const bytecode = contract.evm.bytecode.object;
  console.log('编译通过，合约 ABI 方法数：', abi.length);

  const provider = new ethers.JsonRpcProvider(RPC);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
  console.log('部署账号：', await wallet.getAddress());

  const factory = new ethers.ContractFactory(abi, bytecode, wallet);
  console.log('正在部署合约……');
  const forum = await factory.deploy();
  await forum.waitForDeployment();
  const address = await forum.getAddress();
  console.log('合约部署成功，地址：', address);

  // 简单验证：读取 postCount
  const postCount = await forum.postCount();
  console.log('初始 postCount =', postCount.toString());

  // 回填 config.js
  let config = fs.readFileSync(configPath, 'utf8');
  config = config.replace(/const CONTRACT_ADDRESS = "[^"]*";/, `const CONTRACT_ADDRESS = "${address}";`);
  fs.writeFileSync(configPath, config, 'utf8');
  console.log('已回填 frontend/config.js');
}

main().catch(e => { console.error('部署出错：', e); process.exit(1); });
