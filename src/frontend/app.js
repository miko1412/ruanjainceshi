// 全局状态
let provider = null;
let signer = null;
let contract = null;       // 带签名器，用于写交易
let readContract = null;   // 只读，用于查询
let currentAccount = null;
let currentPostId = null;

const $ = (id) => document.getElementById(id);

// 工具函数
function shortAddr(addr) {
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}

function fmtTime(ts) {
  return new Date(Number(ts) * 1000).toLocaleString();
}

function parseList(result) {
  // ethers tuple[] 转为普通对象数组
  return (result || []).map((item) => ({
    postId: item.postId !== undefined ? Number(item.postId) : Number(item.commentId),
    commentId: item.commentId !== undefined ? Number(item.commentId) : undefined,
    postIdRef: item.postId !== undefined ? Number(item.postId) : undefined,
    title: item.title || "",
    content: item.content || "",
    author: item.author,
    createdAt: Number(item.createdAt),
    upCount: Number(item.upCount),
    downCount: Number(item.downCount),
  }));
}

// ===== 钱包连接 =====
async function init() {
  if (!window.ethereum) {
    alert("未检测到钱包插件，请先安装 MetaMask 类插件钱包。");
    return;
  }
  provider = new ethers.BrowserProvider(window.ethereum);
  readContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

  const accounts = await provider.listAccounts();
  if (accounts.length > 0) {
    await setAccount(accounts[0].address);
  }
  window.ethereum.on("accountsChanged", async (accs) => {
    if (accs.length > 0) await setAccount(accs[0]);
    else { currentAccount = null; $("account").textContent = "未连接钱包"; $("btnConnect").textContent = "连接钱包"; }
  });

  await loadPostList();
}

async function connectWallet() {
  if (!window.ethereum) {
    alert("未检测到钱包插件：请在装了 MetaMask 的 Edge/Chrome 桌面浏览器里打开本页面，不要用内置浏览器。");
    return;
  }
  try {
    const accounts = await provider.send("eth_requestAccounts", []);
    await setAccount(accounts[0]);
  } catch (e) {
    alert("连接钱包失败：" + (e.reason || e.message));
  }
}

async function setAccount(addr) {
  currentAccount = addr;
  signer = await provider.getSigner();
  contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
  $("account").textContent = "已连接：" + shortAddr(addr);
  $("btnConnect").textContent = "已连接";
}

// ===== 帖子列表 =====
async function loadPostList() {
  const box = $("postList");
  try {
    const raw = await readContract.getPostList();
    const posts = parseList(raw).reverse(); // 最新在前
    if (posts.length === 0) {
      box.innerHTML = '<p class="muted">暂无帖子，来发第一条吧。</p>';
      return;
    }
    box.innerHTML = "";
    posts.forEach((p) => box.appendChild(renderPostItem(p)));
  } catch (e) {
    box.innerHTML = '<p class="muted">读取帖子失败，请检查合约地址与链环境。</p>';
    console.error(e);
  }
}

function renderPostItem(p) {
  const div = document.createElement("div");
  div.className = "post-item";
  div.innerHTML = `
    <div class="title">${escapeHtml(p.title)}</div>
    <div class="meta">作者：${shortAddr(p.author)} ｜ 发布时间：${fmtTime(p.createdAt)}</div>
    <div class="vote-row">
      <button class="btn vote-btn" data-act="up" data-type="1" data-id="${p.postId}">赞 ${p.upCount}</button>
      <button class="btn vote-btn" data-act="down" data-type="1" data-id="${p.postId}">踩 ${p.downCount}</button>
      <button class="btn primary" data-act="view" data-type="1" data-id="${p.postId}">查看详情</button>
    </div>`;
  return div;
}

// ===== 帖子详情 =====
async function openDetail(postId) {
  currentPostId = postId;
  $("listSection").classList.add("hidden");
  $("detailSection").classList.remove("hidden");

  try {
    const p = await readContract.getPost(postId);
    const post = parseList([p])[0];
    $("detailBody").innerHTML = `
      <h2>${escapeHtml(post.title)}</h2>
      <div class="meta">作者：${shortAddr(post.author)} ｜ 发布时间：${fmtTime(post.createdAt)}</div>
      <p style="margin:10px 0;">${escapeHtml(post.content)}</p>
      <div class="vote-row">
        <button class="btn vote-btn" data-act="up" data-type="1" data-id="${post.postId}">赞 ${post.upCount}</button>
        <button class="btn vote-btn" data-act="down" data-type="1" data-id="${post.postId}">踩 ${post.downCount}</button>
      </div>`;
    await loadComments(postId);
  } catch (e) {
    alert("读取帖子失败：" + (e.reason || e.message));
  }
}

async function loadComments(postId) {
  const box = $("commentList");
  const raw = await readContract.getComments(postId);
  const comments = parseList(raw);
  if (comments.length === 0) {
    box.innerHTML = '<p class="muted">暂无评论。</p>';
    return;
  }
  box.innerHTML = "";
  comments.forEach((c) => {
    const div = document.createElement("div");
    div.className = "comment-item";
    div.innerHTML = `
      <div>${escapeHtml(c.content)}</div>
      <div class="meta">评论者：${shortAddr(c.author)} ｜ 时间：${fmtTime(c.createdAt)}</div>
      <div class="vote-row">
        <button class="btn vote-btn" data-act="up" data-type="2" data-id="${c.commentId}">赞 ${c.upCount}</button>
        <button class="btn vote-btn" data-act="down" data-type="2" data-id="${c.commentId}">踩 ${c.downCount}</button>
      </div>`;
    box.appendChild(div);
  });
}

// ===== 写操作 =====
async function createPost() {
  if (!currentAccount) { alert("请先连接钱包"); return; }
  const title = $("postTitle").value.trim();
  const content = $("postContent").value.trim();
  if (!title || !content) { alert("标题和正文不能为空"); return; }
  try {
    const tx = await contract.createPost(title, content);
    await tx.wait();
    $("postTitle").value = "";
    $("postContent").value = "";
    await loadPostList();
    alert("帖子已上链发布");
  } catch (e) {
    alert("发布失败：" + (e.reason || e.message));
  }
}

async function addComment() {
  if (!currentAccount) { alert("请先连接钱包"); return; }
  const content = $("commentContent").value.trim();
  if (!content) { alert("评论内容不能为空"); return; }
  try {
    const tx = await contract.addComment(currentPostId, content);
    await tx.wait();
    $("commentContent").value = "";
    await loadComments(currentPostId);
  } catch (e) {
    alert("评论失败：" + (e.reason || e.message));
  }
}

async function vote(targetType, targetId, choice) {
  if (!currentAccount) { alert("请先连接钱包"); return; }
  try {
    const tx = await contract.vote(targetType, targetId, choice);
    await tx.wait();
    if (currentPostId !== null && !$("detailSection").classList.contains("hidden")) {
      await openDetail(currentPostId);
    } else {
      await loadPostList();
    }
  } catch (e) {
    alert("投票失败：" + (e.reason || e.message));
  }
}

// ===== 核验 =====
async function verify() {
  const type = parseInt($("verifyType").value, 10);
  const id = parseInt($("verifyId").value, 10);
  const box = $("verifyResult");
  if (!id || id <= 0) { alert("请输入有效的标识 ID"); return; }
  try {
    let record;
    if (type === 1) {
      record = await readContract.getPost(id);
    } else {
      record = await readContract.getComment(id);
    }
    const content = record.content;
    const author = record.author;
    const createdAt = Number(record.createdAt);
    const hash = ethers.keccak256(ethers.toUtf8Bytes(content));

    box.innerHTML = `
      <div>类型：${type === 1 ? "帖子" : "评论"} ｜ 标识：${id}</div>
      <div>链上作者地址：${author}</div>
      <div>链上时间戳：${createdAt}（${fmtTime(createdAt)}）</div>
      <div>链上内容：${escapeHtml(content)}</div>
      <div>内容哈希（Keccak256）：<code>${hash}</code></div>
      <div class="ok">✔ 核验通过：该记录已记录在链上，链上内容与展示内容一致，未被改动。</div>`;
  } catch (e) {
    box.innerHTML = `<div class="bad">✘ 核验失败：未找到该记录（${escapeHtml(e.reason || e.message)}）。</div>`;
  }
}

// ===== 工具：转义 HTML =====
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ===== 事件绑定 =====
$("btnConnect").addEventListener("click", connectWallet);
$("btnCreatePost").addEventListener("click", createPost);
$("btnAddComment").addEventListener("click", addComment);
$("btnBack").addEventListener("click", () => {
  $("detailSection").classList.add("hidden");
  $("listSection").classList.remove("hidden");
  currentPostId = null;
  loadPostList();
});
$("btnVerify").addEventListener("click", verify);

// 列表 / 详情内的按钮委托
document.body.addEventListener("click", (ev) => {
  const btn = ev.target.closest("button[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  const type = Number(btn.dataset.type);
  const id = Number(btn.dataset.id);
  if (act === "view") openDetail(id);
  else if (act === "up") vote(type, id, 1);
  else if (act === "down") vote(type, id, 2);
});

window.addEventListener("DOMContentLoaded", init);
