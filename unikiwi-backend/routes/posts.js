/*
==============================================
              UniKiwi Connect Backend
                    Week 6
==============================================
帖子管理路由 - 处理帖子的创建、获取、更新、删除
Post Management Routes - Handle post creation, retrieval, update, deletion
==============================================
*/

// 导入需要的包 / Import required packages
const express = require('express');
const Post = require('../models/Post');
const User = require('../models/User');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

// 创建路由器 / Create router
const router = express.Router();

// Week 6: 创建帖子API / Create Post API
// POST /api/posts
router.post('/', authenticateToken, async (req, res) => {
  try {
    // 从请求体中获取帖子数据 / Get post data from request body
    const { title, content, category, emotionTag, isAnonymous } = req.body;
    
    // 第一步：验证必填字段 / Step 1: Validate required fields
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required',
        message_zh: '标题和内容为必填项'
      });
    }
    
    // 第二步：验证标题和内容长度 / Step 2: Validate title and content length
    if (title.trim().length > 200) {
      return res.status(400).json({
        success: false,
        message: 'Title must be less than 200 characters',
        message_zh: '标题必须少于200个字符'
      });
    }
    
    if (content.trim().length > 5000) {
      return res.status(400).json({
        success: false,
        message: 'Content must be less than 5000 characters',
        message_zh: '内容必须少于5000个字符'
      });
    }
    
    // 第三步：验证分类 / Step 3: Validate category
    const validCategories = ['general', 'housing', 'visa', 'jobs', 'study', 'social', 'mental-health', 'culture'];
    if (category && !validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category',
        message_zh: '无效的分类'
      });
    }
    
    // 第四步：验证情绪标签 / Step 4: Validate emotion tag
    const validEmotions = ['happy', 'excited', 'confused', 'stressed', 'grateful', 'worried', 'neutral'];
    if (emotionTag && !validEmotions.includes(emotionTag)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid emotion tag',
        message_zh: '无效的情绪标签'
      });
    }
    
    // 第五步：创建新帖子 / Step 5: Create new post
    const newPost = new Post({
      title: title.trim(),
      content: content.trim(),
      author: req.user._id, // 来自认证中间件 / From auth middleware
      category: category || 'general',
      emotionTag: emotionTag || 'neutral',
      isAnonymous: Boolean(isAnonymous)
    });
    
    // 第六步：保存到数据库 / Step 6: Save to database
    const savedPost = await newPost.save();
    
    // 第七步：填充作者信息 / Step 7: Populate author information
    await savedPost.populate('author', 'username displayName avatar university');
    
    // 第八步：返回成功响应 / Step 8: Return success response
    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      message_zh: '帖子创建成功',
      data: {
        post: savedPost
      }
    });
    
  } catch (error) {
    console.error('Create post error:', error);
    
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
      message: 'Server error during post creation',
      message_zh: '创建帖子过程中服务器错误'
    });
  }
});

// Week 6: 获取帖子列表API / Get Posts List API
// GET /api/posts
router.get('/', optionalAuth, async (req, res) => {
  try {
    // 获取查询参数 / Get query parameters
    const { 
      page = 1, 
      limit = 10, 
      category, 
      emotionTag, 
      sortBy = 'createdAt', 
      sortOrder = 'desc' 
    } = req.query;
    
    // 构建查询条件 / Build query conditions
    const query = { isActive: true };
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (emotionTag && emotionTag !== 'all') {
      query.emotionTag = emotionTag;
    }
    
    // 计算跳过的文档数 / Calculate documents to skip
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // 构建排序对象 / Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    // 执行查询 / Execute query
    const posts = await Post.find(query)
      .populate('author', 'username displayName avatar university')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean(); // 使用lean()提高性能 / Use lean() for better performance
    
    // 获取总数用于分页 / Get total count for pagination
    const totalPosts = await Post.countDocuments(query);
    const totalPages = Math.ceil(totalPosts / parseInt(limit));
    
    // 处理匿名帖子 / Handle anonymous posts
    const processedPosts = posts.map(post => {
      if (post.isAnonymous) {
        post.author = {
          _id: post.author._id,
          username: 'Anonymous',
          displayName: 'Anonymous User',
          avatar: 'A',
          university: 'Hidden'
        };
      }
      return post;
    });
    
    res.status(200).json({
      success: true,
      message: 'Posts retrieved successfully',
      message_zh: '帖子获取成功',
      data: {
        posts: processedPosts,
        pagination: {
          currentPage: parseInt(page),
          totalPages: totalPages,
          totalPosts: totalPosts,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
    
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during posts retrieval',
      message_zh: '获取帖子过程中服务器错误'
    });
  }
});

// Week 6: 搜索帖子API / Search Posts API
// GET /api/posts/search?q=keyword
router.get('/search', optionalAuth, async (req, res) => {
  try {
    const { 
      q, 
      category, 
      emotionTag, 
      page = 1, 
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;
    
    // 构建搜索查询 / Build search query
    const query = { isActive: true };
    
    // 关键词搜索 / Keyword search
    if (q && q.trim()) {
      query.$or = [
        { title: { $regex: q.trim(), $options: 'i' } },
        { content: { $regex: q.trim(), $options: 'i' } }
      ];
    }
    
    // 分类筛选 / Category filter
    if (category && category !== 'all') {
      query.category = category;
    }
    
    // 情绪标签筛选 / Emotion tag filter
    if (emotionTag && emotionTag !== 'all') {
      query.emotionTag = emotionTag;
    }
    
    // 分页计算 / Pagination calculation
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // 排序设置 / Sort settings
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    // 执行搜索 / Execute search
    const posts = await Post.find(query)
      .populate('author', 'username displayName avatar university')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();
    
    // 获取总数 / Get total count
    const totalPosts = await Post.countDocuments(query);
    const totalPages = Math.ceil(totalPosts / parseInt(limit));
    
    // 处理匿名帖子 / Handle anonymous posts
    const processedPosts = posts.map(post => {
      if (post.isAnonymous) {
        post.author = {
          _id: post.author._id,
          username: 'Anonymous',
          displayName: 'Anonymous User',
          avatar: 'A',
          university: 'Hidden'
        };
      }
      return post;
    });
    
    res.status(200).json({
      success: true,
      message: 'Search completed successfully',
      message_zh: '搜索完成',
      data: {
        posts: processedPosts,
        searchQuery: q,
        filters: {
          category: category || 'all',
          emotionTag: emotionTag || 'all'
        },
        pagination: {
          currentPage: parseInt(page),
          totalPages: totalPages,
          totalPosts: totalPosts,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
    
  } catch (error) {
    console.error('Search posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during search',
      message_zh: '搜索过程中服务器错误'
    });
  }
});

// Week 6: 获取单个帖子详情API / Get Single Post Detail API
// GET /api/posts/:id
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    // 第一步：验证ID格式 / Step 1: Validate ID format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID format',
        message_zh: '无效的帖子ID格式'
      });
    }
    
    // 第二步：查找帖子 / Step 2: Find post
    const post = await Post.findOne({ _id: id, isActive: true })
      .populate('author', 'username displayName avatar university createdAt')
      .lean();
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
        message_zh: '帖子未找到'
      });
    }
    
    // 第三步：增加浏览次数 / Step 3: Increment view count
    await Post.findByIdAndUpdate(id, { $inc: { views: 1 } });
    post.views += 1; // 更新本地对象 / Update local object
    
    // 第四步：处理匿名帖子 / Step 4: Handle anonymous posts
    if (post.isAnonymous) {
      post.author = {
        _id: post.author._id,
        username: 'Anonymous',
        displayName: 'Anonymous User',
        avatar: 'A',
        university: 'Hidden',
        createdAt: post.author.createdAt
      };
    }
    
    // 第五步：获取评论（简化版，完整版在评论系统中实现） / Step 5: Get comments (simplified version, full version in comment system)
    const Comment = require('../models/Comment');
    const comments = await Comment.find({ post: id, isActive: true })
      .populate('author', 'username displayName avatar')
      .sort({ createdAt: -1 })
      .limit(10) // 限制显示最新10条评论 / Limit to latest 10 comments
      .lean();
    
    // 处理匿名评论 / Handle anonymous comments
    const processedComments = comments.map(comment => {
      if (comment.isAnonymous) {
        comment.author = {
          _id: comment.author._id,
          username: 'Anonymous',
          displayName: 'Anonymous User',
          avatar: 'A'
        };
      }
      return comment;
    });
    
    // 第六步：检查当前用户是否点赞了这个帖子 / Step 6: Check if current user liked this post
    let isLikedByUser = false;
    if (req.user && post.likes) {
      isLikedByUser = post.likes.some(like => {
        // 兼容三种数据格式： / Compatible with three data formats:
        // 1. 新格式 {user: ObjectId, createdAt: Date, _id: ObjectId}
        // 2. 旧格式直接存储ID {_id: ObjectId, createdAt: Date}  
        // 3. 直接ObjectId
        const likeUserId = like.user || like._id || like;
        return likeUserId.toString() === req.user._id.toString();
      });
    }
    
    // 第七步：返回成功响应 / Step 7: Return success response
    res.status(200).json({
      success: true,
      message: 'Post retrieved successfully',
      message_zh: '帖子获取成功',
      data: {
        post: {
          ...post,
          isLikedByUser: isLikedByUser,
          commentsPreview: processedComments,
          totalComments: post.commentsCount
        }
      }
    });
    
  } catch (error) {
    console.error('Get post detail error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID',
        message_zh: '无效的帖子ID'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error during post retrieval',
      message_zh: '获取帖子详情过程中服务器错误'
    });
  }
});

// 导出路由器 / Export router
module.exports = router;
