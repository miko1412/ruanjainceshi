// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Forum
 * @notice 轻量级去中心化论坛：帖子与评论上链存储，不可篡改，可独立核验。
 *         投票支持点赞 / 点踩切换与撤销。
 */
contract Forum {

    // 帖子结构体
    struct Post {
        uint256 postId;      // 帖子唯一标识，按发布顺序递增
        string  title;       // 标题
        string  content;     // 正文，上链后不可修改
        address author;      // 发布者链上地址
        uint256 createdAt;  // 链上发布时间戳（区块时间）
        uint256 upCount;     // 点赞数
        uint256 downCount;  // 点踩数
    }

    // 评论结构体
    struct Comment {
        uint256 commentId;  // 评论唯一标识，按发布顺序递增
        uint256 postId;      // 所属帖子标识
        string  content;     // 评论内容，上链后不可修改
        address author;      // 评论者链上地址
        uint256 createdAt;   // 链上发布时间戳（区块时间）
        uint256 upCount;     // 点赞数
        uint256 downCount;   // 点踩数
    }

    // 投票记录
    struct Vote {
        address voter;       // 操作地址
        uint8   targetType;  // 1 帖子，2 评论
        uint256 targetId;    // 帖子或评论标识
        uint8   choice;      // 0 未投票，1 点赞，2 点踩
    }

    uint256 public postCount;
    uint256 public commentCount;

    mapping(uint256 => Post)            private posts;
    mapping(uint256 => Comment)         private comments;
    mapping(uint256 => uint256[])       private commentIdsOf; // postId => 评论 id 列表
    mapping(bytes32 => Vote)            private votes;

    event PostCreated(uint256 indexed postId, address indexed author, string title, uint256 createdAt);
    event CommentAdded(uint256 indexed commentId, uint256 indexed postId, address indexed author, uint256 createdAt);
    event Voted(uint8 targetType, uint256 targetId, address indexed voter, uint8 choice);

    // 投票状态枚举（用常量表示）
    uint8 private constant CHOICE_NONE = 0;
    uint8 private constant CHOICE_UP   = 1;
    uint8 private constant CHOICE_DOWN = 2;
    uint8 private constant TARGET_POST    = 1;
    uint8 private constant TARGET_COMMENT = 2;

    function _voteKey(uint8 targetType, uint256 targetId, address voter)
        private pure returns (bytes32)
    {
        return keccak256(abi.encodePacked(targetType, targetId, voter));
    }

    /**
     * @notice 发布帖子
     * @param title 标题
     * @param content 正文
     * @return postId 新帖子标识
     */
    function createPost(string calldata title, string calldata content)
        external returns (uint256)
    {
        require(bytes(title).length > 0 && bytes(title).length <= 100, "Title is required (<=100 chars)");
        require(bytes(content).length > 0 && bytes(content).length <= 2000, "Content is required (<=2000 chars)");

        postCount++;
        posts[postCount] = Post({
            postId: postCount,
            title: title,
            content: content,
            author: msg.sender,
            createdAt: block.timestamp,
            upCount: 0,
            downCount: 0
        });

        emit PostCreated(postCount, msg.sender, title, block.timestamp);
        return postCount;
    }

    /**
     * @notice 发表评论
     * @param postId 所属帖子标识
     * @param content 评论内容
     * @return commentId 新评论标识
     */
    function addComment(uint256 postId, string calldata content)
        external returns (uint256)
    {
        require(postId > 0 && postId <= postCount, "Post not found");
        require(bytes(content).length > 0 && bytes(content).length <= 1000, "Comment is required (<=1000 chars)");

        commentCount++;
        comments[commentCount] = Comment({
            commentId: commentCount,
            postId: postId,
            content: content,
            author: msg.sender,
            createdAt: block.timestamp,
            upCount: 0,
            downCount: 0
        });
        commentIdsOf[postId].push(commentCount);

        emit CommentAdded(commentCount, postId, msg.sender, block.timestamp);
        return commentCount;
    }

    /**
     * @notice 点赞 / 点踩 / 撤销
     * @param targetType 1 帖子，2 评论
     * @param targetId 帖子或评论标识
     * @param choice 1 点赞，2 点踩；再次点击相同类型视为撤销为 0
     */
    function vote(uint8 targetType, uint256 targetId, uint8 choice) external {
        require(targetType == TARGET_POST || targetType == TARGET_COMMENT, "Invalid target type");
        require(choice == CHOICE_UP || choice == CHOICE_DOWN, "Invalid vote choice");

        if (targetType == TARGET_POST) {
            require(targetId > 0 && targetId <= postCount, "Post not found");
        } else {
            require(targetId > 0 && targetId <= commentCount, "Comment not found");
        }

        bytes32 key = _voteKey(targetType, targetId, msg.sender);
        Vote storage v = votes[key];
        uint8 prev = v.choice;

        // 再次点击当前已选类型 -> 撤销为未投票
        if (prev == choice) {
            choice = CHOICE_NONE;
        }

        // 回退原状态计数
        if (prev == CHOICE_UP)   _decUp(targetType, targetId);
        else if (prev == CHOICE_DOWN) _decDown(targetType, targetId);

        // 计入新状态
        if (choice == CHOICE_UP)   _incUp(targetType, targetId);
        else if (choice == CHOICE_DOWN) _incDown(targetType, targetId);

        v.voter = msg.sender;
        v.targetType = targetType;
        v.targetId = targetId;
        v.choice = choice;

        emit Voted(targetType, targetId, msg.sender, choice);
    }

    function _incUp(uint8 targetType, uint256 targetId) private {
        if (targetType == TARGET_POST) posts[targetId].upCount++;
        else comments[targetId].upCount++;
    }

    function _decUp(uint8 targetType, uint256 targetId) private {
        if (targetType == TARGET_POST) posts[targetId].upCount--;
        else comments[targetId].upCount--;
    }

    function _incDown(uint8 targetType, uint256 targetId) private {
        if (targetType == TARGET_POST) posts[targetId].downCount++;
        else comments[targetId].downCount++;
    }

    function _decDown(uint8 targetType, uint256 targetId) private {
        if (targetType == TARGET_POST) posts[targetId].downCount--;
        else comments[targetId].downCount--;
    }

    // ===== 查询（只读） =====

    /// @notice 读取单个帖子
    function getPost(uint256 postId) external view returns (Post memory) {
        require(postId > 0 && postId <= postCount, "Post not found");
        return posts[postId];
    }

    /// @notice 读取全部帖子列表
    function getPostList() external view returns (Post[] memory) {
        Post[] memory list = new Post[](postCount);
        for (uint256 i = 1; i <= postCount; i++) {
            list[i - 1] = posts[i];
        }
        return list;
    }

    /// @notice 读取单条评论
    function getComment(uint256 commentId) external view returns (Comment memory) {
        require(commentId > 0 && commentId <= commentCount, "Comment not found");
        return comments[commentId];
    }

    /// @notice 读取某帖子下属全部评论
    function getComments(uint256 postId) external view returns (Comment[] memory) {
        uint256[] storage ids = commentIdsOf[postId];
        Comment[] memory list = new Comment[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            list[i] = comments[ids[i]];
        }
        return list;
    }

    /// @notice 查询某地址对某内容的当前投票状态：0 未投，1 赞，2 踩
    function getVote(uint8 targetType, uint256 targetId, address voter)
        external view returns (uint8)
    {
        return votes[_voteKey(targetType, targetId, voter)].choice;
    }
}
