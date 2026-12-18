// 部署合约后，把复制到的合约地址填到这里
const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

// 与 contracts/Forum.sol 对应的合约 ABI
const CONTRACT_ABI = [
  {
    "type": "function",
    "name": "createPost",
    "stateMutability": "nonpayable",
    "inputs": [
      { "name": "title", "type": "string" },
      { "name": "content", "type": "string" }
    ],
    "outputs": [{ "name": "postId", "type": "uint256" }]
  },
  {
    "type": "function",
    "name": "addComment",
    "stateMutability": "nonpayable",
    "inputs": [
      { "name": "postId", "type": "uint256" },
      { "name": "content", "type": "string" }
    ],
    "outputs": [{ "name": "commentId", "type": "uint256" }]
  },
  {
    "type": "function",
    "name": "vote",
    "stateMutability": "nonpayable",
    "inputs": [
      { "name": "targetType", "type": "uint8" },
      { "name": "targetId", "type": "uint256" },
      { "name": "choice", "type": "uint8" }
    ],
    "outputs": []
  },
  {
    "type": "function",
    "name": "getPost",
    "stateMutability": "view",
    "inputs": [{ "name": "postId", "type": "uint256" }],
    "outputs": [
      {
        "name": "",
        "type": "tuple",
        "components": [
          { "name": "postId", "type": "uint256" },
          { "name": "title", "type": "string" },
          { "name": "content", "type": "string" },
          { "name": "author", "type": "address" },
          { "name": "createdAt", "type": "uint256" },
          { "name": "upCount", "type": "uint256" },
          { "name": "downCount", "type": "uint256" }
        ]
      }
    ]
  },
  {
    "type": "function",
    "name": "getPostList",
    "stateMutability": "view",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "tuple[]",
        "components": [
          { "name": "postId", "type": "uint256" },
          { "name": "title", "type": "string" },
          { "name": "content", "type": "string" },
          { "name": "author", "type": "address" },
          { "name": "createdAt", "type": "uint256" },
          { "name": "upCount", "type": "uint256" },
          { "name": "downCount", "type": "uint256" }
        ]
      }
    ]
  },
  {
    "type": "function",
    "name": "getComments",
    "stateMutability": "view",
    "inputs": [{ "name": "postId", "type": "uint256" }],
    "outputs": [
      {
        "name": "",
        "type": "tuple[]",
        "components": [
          { "name": "commentId", "type": "uint256" },
          { "name": "postId", "type": "uint256" },
          { "name": "content", "type": "string" },
          { "name": "author", "type": "address" },
          { "name": "createdAt", "type": "uint256" },
          { "name": "upCount", "type": "uint256" },
          { "name": "downCount", "type": "uint256" }
        ]
      }
    ]
  },
  {
    "type": "function",
    "name": "getComment",
    "stateMutability": "view",
    "inputs": [{ "name": "commentId", "type": "uint256" }],
    "outputs": [
      {
        "name": "",
        "type": "tuple",
        "components": [
          { "name": "commentId", "type": "uint256" },
          { "name": "postId", "type": "uint256" },
          { "name": "content", "type": "string" },
          { "name": "author", "type": "address" },
          { "name": "createdAt", "type": "uint256" },
          { "name": "upCount", "type": "uint256" },
          { "name": "downCount", "type": "uint256" }
        ]
      }
    ]
  },
  {
    "type": "function",
    "name": "getVote",
    "stateMutability": "view",
    "inputs": [
      { "name": "targetType", "type": "uint8" },
      { "name": "targetId", "type": "uint256" },
      { "name": "voter", "type": "address" }
    ],
    "outputs": [{ "name": "", "type": "uint8" }]
  },
  {
    "type": "function",
    "name": "postCount",
    "stateMutability": "view",
    "inputs": [],
    "outputs": [{ "name": "", "type": "uint256" }]
  },
  {
    "type": "function",
    "name": "commentCount",
    "stateMutability": "view",
    "inputs": [],
    "outputs": [{ "name": "", "type": "uint256" }]
  }
];
