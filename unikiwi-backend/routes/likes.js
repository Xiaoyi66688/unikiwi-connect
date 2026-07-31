/*
==============================================
                   Week 8
              第八周项目内容
==============================================
Likes API Routes - 点赞系统API路由
Post like/unlike functionality
帖子点赞/取消点赞功能
==============================================
*/

const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { protect } = require('../middleware/auth');

// Week 8: 点赞/取消点赞帖子API / Like/Unlike Post API
// POST /api/likes/:postId
router.post('/:postId', protect, async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;
    
    // 查找帖子 / Find post
    const post = await Post.findById(postId);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
        message_zh: '帖子不存在'
      });
    }
    
    // 检查用户是否已经点赞 / Check if user already liked
    const alreadyLiked = post.likes.some(like => {
      // 兼容三种数据格式： / Compatible with three data formats:
      // 1. 新格式 {user: ObjectId, createdAt: Date, _id: ObjectId}
      // 2. 旧格式直接存储ID {_id: ObjectId, createdAt: Date}  
      // 3. 直接ObjectId
      const likeUserId = like.user || like._id || like;
      return likeUserId.toString() === userId.toString();
    });
    
    if (alreadyLiked) {
      // 取消点赞 / Unlike
      post.likes = post.likes.filter(like => {
        const likeUserId = like.user || like._id || like;
        return likeUserId.toString() !== userId.toString();
      });
      post.likesCount = Math.max(0, post.likesCount - 1);
      
      await post.save();
      
      console.log('✅ Post unliked successfully:', postId);
      
      res.json({
        success: true,
        message: 'Post unliked successfully',
        message_zh: '取消点赞成功',
        data: {
          liked: false,
          likesCount: post.likesCount
        }
      });
      
    } else {
      // 点赞 / Like
      post.likes.push({
        user: userId,
        createdAt: new Date()
      });
      post.likesCount = post.likesCount + 1;
      
      await post.save();
      
      console.log('✅ Post liked successfully:', postId);
      
      res.json({
        success: true,
        message: 'Post liked successfully',
        message_zh: '点赞成功',
        data: {
          liked: true,
          likesCount: post.likesCount
        }
      });
    }
    
  } catch (error) {
    console.error('Like/unlike post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during like operation',
      message_zh: '点赞操作过程中服务器错误'
    });
  }
});

// Week 8: 获取帖子点赞状态API / Get Post Like Status API
// GET /api/likes/:postId/status
router.get('/:postId/status', protect, async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;
    
    // 查找帖子 / Find post
    const post = await Post.findById(postId);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
        message_zh: '帖子不存在'
      });
    }
    
    // 检查用户是否点赞 / Check if user liked
    const liked = post.likes.includes(userId);
    
    res.json({
      success: true,
      data: {
        liked: liked,
        likesCount: post.likesCount
      }
    });
    
  } catch (error) {
    console.error('Get like status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while getting like status',
      message_zh: '获取点赞状态时服务器错误'
    });
  }
});

module.exports = router;
