/*
==============================================
                   Week 8
              第八周项目内容
==============================================
Comments API Routes - 评论系统API路由
Comment creation, listing, and management
评论创建、列表和管理功能
==============================================
*/

const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const { protect } = require('../middleware/auth');

// Week 8: 创建评论API / Create Comment API
// POST /api/comments
router.post('/', protect, async (req, res) => {
  try {
    const { content, post, isAnonymous = false } = req.body;
    
    // 数据验证 / Data validation
    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Comment content is required',
        message_zh: '评论内容不能为空'
      });
    }
    
    if (!post) {
      return res.status(400).json({
        success: false,
        message: 'Post ID is required',
        message_zh: '帖子ID不能为空'
      });
    }
    
    // 检查帖子是否存在 / Check if post exists
    const targetPost = await Post.findById(post);
    if (!targetPost) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
        message_zh: '帖子不存在'
      });
    }
    
    // 创建评论 / Create comment
    const comment = new Comment({
      content: content.trim(),
      author: req.user._id,
      post: post,
      isAnonymous: isAnonymous
    });
    
    await comment.save();
    
    // 更新帖子的评论数 / Update post comments count
    await Post.findByIdAndUpdate(post, {
      $inc: { commentsCount: 1 }
    });
    
    // 填充作者信息 / Populate author info
    await comment.populate('author', 'username displayName');
    
    console.log('✅ Comment created successfully:', comment._id);
    
    res.status(201).json({
      success: true,
      message: 'Comment created successfully',
      message_zh: '评论发表成功',
      data: {
        comment: comment
      }
    });
    
  } catch (error) {
    console.error('Create comment error:', error);
    
    // 处理验证错误 / Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        message_zh: '数据验证错误',
        errors: errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error during comment creation',
      message_zh: '创建评论过程中服务器错误'
    });
  }
});

// Week 8: 获取帖子评论列表API / Get Post Comments API
// GET /api/comments/:postId
router.get('/:postId', async (req, res) => {
  try {
    const { postId } = req.params;
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    // 检查帖子是否存在 / Check if post exists
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
        message_zh: '帖子不存在'
      });
    }
    
    // 计算跳过的文档数 / Calculate documents to skip
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // 构建排序对象 / Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    // 查询评论 / Query comments
    const comments = await Comment.find({ 
      post: postId, 
      isActive: true 
    })
      .populate('author', 'username displayName')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    
    // 获取总评论数 / Get total comments count
    const totalComments = await Comment.countDocuments({ 
      post: postId, 
      isActive: true 
    });
    
    // 计算分页信息 / Calculate pagination info
    const totalPages = Math.ceil(totalComments / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;
    
    console.log(`✅ Comments loaded for post ${postId}:`, comments.length, 'comments');
    
    res.json({
      success: true,
      data: {
        comments: comments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: totalPages,
          totalComments: totalComments,
          hasNextPage: hasNextPage,
          hasPrevPage: hasPrevPage,
          limit: parseInt(limit)
        }
      }
    });
    
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching comments',
      message_zh: '获取评论时服务器错误'
    });
  }
});

// Week 8: 编辑评论API / Edit Comment API
// PUT /api/comments/:commentId
router.put('/:commentId', protect, async (req, res) => {
  try {
    const { commentId } = req.params;
    const { content } = req.body;
    
    // 数据验证 / Data validation
    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Comment content is required',
        message_zh: '评论内容不能为空'
      });
    }
    
    if (content.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Comment content is too long (max 1000 characters)',
        message_zh: '评论内容过长（最多1000字符）'
      });
    }
    
    // 查找评论 / Find comment
    const comment = await Comment.findById(commentId);
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
        message_zh: '评论不存在'
      });
    }
    
    // 检查权限 - 只有评论作者可以编辑 / Check permission - only author can edit
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own comments',
        message_zh: '您只能编辑自己的评论'
      });
    }
    
    // 检查评论是否已被删除 / Check if comment is deleted
    if (!comment.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
        message_zh: '评论不存在'
      });
    }
    
    // 更新评论内容 / Update comment content
    comment.content = content.trim();
    comment.updatedAt = new Date();
    await comment.save();
    
    // 填充作者信息 / Populate author info
    await comment.populate('author', 'username displayName');
    
    console.log('✅ Comment edited successfully:', commentId);
    
    res.json({
      success: true,
      message: 'Comment updated successfully',
      message_zh: '评论更新成功',
      data: {
        comment: comment
      }
    });
    
  } catch (error) {
    console.error('Edit comment error:', error);
    
    // 处理验证错误 / Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        message_zh: '数据验证错误',
        errors: errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error during comment editing',
      message_zh: '编辑评论过程中服务器错误'
    });
  }
});

// Week 8: 删除评论API / Delete Comment API
// DELETE /api/comments/:commentId
router.delete('/:commentId', protect, async (req, res) => {
  try {
    const { commentId } = req.params;
    
    // 查找评论 / Find comment
    const comment = await Comment.findById(commentId);
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
        message_zh: '评论不存在'
      });
    }
    
    // 检查权限 - 只有评论作者可以删除 / Check permission - only author can delete
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own comments',
        message_zh: '您只能删除自己的评论'
      });
    }
    
    // 软删除评论 / Soft delete comment
    comment.isActive = false;
    await comment.save();
    
    // 更新帖子的评论数 / Update post comments count
    await Post.findByIdAndUpdate(comment.post, {
      $inc: { commentsCount: -1 }
    });
    
    console.log('✅ Comment deleted successfully:', commentId);
    
    res.json({
      success: true,
      message: 'Comment deleted successfully',
      message_zh: '评论删除成功'
    });
    
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during comment deletion',
      message_zh: '删除评论过程中服务器错误'
    });
  }
});

module.exports = router;
