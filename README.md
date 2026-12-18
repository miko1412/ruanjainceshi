# 轻量级去中心化论坛系统（链上社区交流平台）

基于智能合约的 PoC 演示项目：帖子与评论上链存储、不可篡改、可独立核验，支持点赞 / 点踩（可切换、可撤销）。

## 一、目录结构

```
dapp-forum/
├── contracts/
│   └── Forum.sol            # 论坛智能合约（Solidity）
├── frontend/
│   ├── index.html           # 页面结构
│   ├── app.js               # 钱包连接与合约读写交互
│   ├── style.css            # 基础样式
│   └── config.js            # 合约地址与 ABI 配置
└── README.md                # 本说明
```

## 二、环境要求

- 浏览器插件钱包（MetaMask 类）
- 本地开发链：命令行版 Ganache（`npm i -g ganache`），启动后 RPC `http://127.0.0.1:8545`，链 ID `1337`
- Node.js（含本地 `solc`、`ethers`）、Python 3（用于前端静态服务）
- 前端通过本地 HTTP 服务访问，**不要用 `file://` 直接双击打开**（钱包插件无法注入）

## 二·补、一键启动脚本（dapp-forum 目录下）

| 脚本 | 作用 |
|------|------|
| `start-all.bat` | 一键启动本地链 + 前端服务 |
| `start-chain.bat` | 仅启动本地链（固定助记词，重启后账号不变） |
| `start-frontend.bat` | 仅启动前端静态服务（8080 端口） |
| `deploy.bat` | 编译部署合约到本地链，自动回填 `frontend/config.js` |

> 新链启动后，先双击 `deploy.bat` 部署合约，再访问前端。
> 固定助记词派生的演示账号 0：地址 `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`，私钥 `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`，在 MetaMask 中导入此私钥即可。

## 三、部署合约（Remix + Ganache 路径）

1. 启动 Ganache：`ganache`，确认 RPC `http://127.0.0.1:8545`、链 ID `1337`，并记录输出的测试账号地址与私钥。
2. 在浏览器钱包中添加该本地网络，并导入 Ganache 生成的测试账号私钥。
3. 打开 Remix IDE，把 `contracts/Forum.sol` 贴入新建合约文件，编译器选 `0.8.20` 附近版本并编译。
4. 在 Remix 中连接 Ganache 环境（Customize Provider 填 `http://127.0.0.1:8545`），部署 `Forum` 合约。
5. 复制部署后的合约地址，填入 `frontend/config.js` 的 `CONTRACT_ADDRESS`。

> 命令：`ganache --server.host 127.0.0.1 --server.port 8545 --chain.chainId 1337`。本地链重启后账号余额与已部署合约会重置，需重新部署并更新地址。

## 四、运行前端

1. 双击 `start-all.bat`（或先 `start-chain.bat` 再 `start-frontend.bat`）。
2. 浏览器访问 `http://127.0.0.1:8080/index.html`。
3. MetaMask 切到本地网络（RPC `http://127.0.0.1:8545`，链 ID `1337`），导入上面的演示账号私钥，点击「连接钱包」授权。

## 五、功能对照

| 编号 | 功能 | 实现位置 |
|------|------|----------|
| F1 | 钱包地址作为身份标识 | 前端连接钱包，合约以 `msg.sender` 记录作者 |
| F2 | 发布帖子 | `createPost` |
| F3 | 浏览帖子列表 | `getPostList` |
| F4 | 查看帖子详情与评论 | `getPost` / `getComments` |
| F5 | 发表评论 | `addComment` |
| F6 | 内容不可篡改 | 合约不提供正文修改 / 删除接口 |
| F7 | 内容可核验 | `getPost` / `getComment` + 内容哈希比对 |
| F8 | 点赞 / 点踩（可切换、可撤销） | `vote` / `getVote` |

## 六、演示建议流程

1. 连接钱包，浏览预置帖子列表；
2. 发布一条新帖子，等待交易上链后列表刷新；
3. 进入详情，发表一条评论；
4. 对帖子或评论点赞、点踩，再次点击可撤销或切换；
5. 在「内容核验」区输入帖子 / 评论 ID，查看链上作者、时间、内容与哈希，确认记录一致。

## 七、注意事项

- 本地链重启会重置账号余额与已部署合约，需重新部署并更新 `config.js` 中的合约地址。
- 全程使用本地链 / 测试链账号与测试币，不要导入主网私钥。
- 本项目为 PoC：未做高并发优化、生产级权限体系与密钥托管，仅保留基本输入校验。
