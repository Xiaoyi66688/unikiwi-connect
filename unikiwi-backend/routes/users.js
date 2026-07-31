/*
==============================================
              UniKiwi Connect Backend
                    Week 8
==============================================
用户资料管理路由 - 处理用户资料的获取、更新和统计
User Profile Management Routes - Handle user profile retrieval, updates and statistics
==============================================
*/

// 导入需要的包 / Import required packages
const express = require('express');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

// 创建路由器 / Create router
const router = express.Router();

// Week 8: 获取当前用户完整资料API / Get Current User Complete Profile API
// GET /api/users/profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    // 第一步：获取用户基本信息 / Step 1: Get user basic info
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        message_zh: '用户不存在'
      });
    }
    
    // 第二步：获取用户统计信息 / Step 2: Get user statistics
    const [postsCount, totalLikes, totalComments] = await Promise.all([
      // 用户发帖总数 / Total posts count
      Post.countDocuments({ author: req.user._id, isActive: true }),
      
      // 用户获得的总点赞数 / Total likes received
      Post.aggregate([
        { $match: { author: req.user._id, isActive: true } },
        { $group: { _id: null, totalLikes: { $sum: '$likesCount' } } }
      ]),
      
      // 用户获得的总评论数 / Total comments received
      Post.aggregate([
        { $match: { author: req.user._id, isActive: true } },
        { $group: { _id: null, totalComments: { $sum: '$commentsCount' } } }
      ])
    ]);
    
    // 第三步：获取用户发帖分类统计 / Step 3: Get user posts by category
    const categoryStats = await Post.aggregate([
      { $match: { author: req.user._id, isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // 第四步：获取用户情绪标签统计 / Step 4: Get user emotion tags statistics
    const emotionStats = await Post.aggregate([
      { $match: { author: req.user._id, isActive: true } },
      { $group: { _id: '$emotionTag', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // 第五步：获取最近发帖时间 / Step 5: Get recent post time
    const recentPost = await Post.findOne({ 
      author: req.user._id, 
      isActive: true 
    }).sort({ createdAt: -1 }).select('createdAt');
    
    // 第六步：构建响应数据 / Step 6: Build response data
    const profileData = {
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        about: user.about,
        university: user.university,
        avatar: user.avatar,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      statistics: {
        postsCount: postsCount,
        totalLikes: totalLikes.length > 0 ? totalLikes[0].totalLikes : 0,
        totalComments: totalComments.length > 0 ? totalComments[0].totalComments : 0,
        lastPostDate: recentPost ? recentPost.createdAt : null
      },
      categoryStats: categoryStats,
      emotionStats: emotionStats
    };
    
    console.log('✅ User profile loaded successfully:', user.username);
    
    res.status(200).json({
      success: true,
      message: 'User profile retrieved successfully',
      message_zh: '用户资料获取成功',
      data: profileData
    });
    
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during profile retrieval',
      message_zh: '获取用户资料过程中服务器错误'
    });
  }
});

// Week 8: 更新用户资料API / Update User Profile API
// PUT /api/users/profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { displayName, about, university } = req.body;
    
    // 第一步：数据验证 / Step 1: Data validation
    const updateData = {};
    
    if (displayName !== undefined) {
      if (typeof displayName !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Display name must be a string',
          message_zh: '显示名称必须是字符串'
        });
      }
      
      if (displayName.trim().length > 50) {
        return res.status(400).json({
          success: false,
          message: 'Display name must be less than 50 characters',
          message_zh: '显示名称必须少于50个字符'
        });
      }
      
      updateData.displayName = displayName.trim();
    }
    
    if (about !== undefined) {
      if (typeof about !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'About must be a string',
          message_zh: '个人简介必须是字符串'
        });
      }
      
      if (about.trim().length > 500) {
        return res.status(400).json({
          success: false,
          message: 'About section must be less than 500 characters',
          message_zh: '个人简介必须少于500个字符'
        });
      }
      
      updateData.about = about.trim();
    }
    
    if (university !== undefined) {
      const validUniversities = [
        'University of Auckland',
        'University of Otago', 
        'Victoria University of Wellington',
        'University of Canterbury',
        'Massey University',
        'University of Waikato',
        'Auckland University of Technology',
        'Lincoln University',
        'Other'
      ];
      
      if (!validUniversities.includes(university)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid university selection',
          message_zh: '无效的大学选择'
        });
      }
      
      updateData.university = university;
    }
    
    // 第二步：更新用户信息 / Step 2: Update user information
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        message_zh: '用户不存在'
      });
    }
    
    console.log('✅ User profile updated successfully:', updatedUser.username);
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      message_zh: '资料更新成功',
      data: {
        user: {
          id: updatedUser._id,
          username: updatedUser.username,
          email: updatedUser.email,
          displayName: updatedUser.displayName,
          about: updatedUser.about,
          university: updatedUser.university,
          avatar: updatedUser.avatar,
          updatedAt: updatedUser.updatedAt
        }
      }
    });
    
  } catch (error) {
    console.error('Update user profile error:', error);
    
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
      message: 'Server error during profile update',
      message_zh: '更新资料过程中服务器错误'
    });
  }
});

// Week 8: 获取用户帖子列表API / Get User Posts List API
// GET /api/users/posts
router.get('/posts', authenticateToken, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      category = 'all',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;
    
    // 构建查询条件 / Build query conditions
    const query = { 
      author: req.user._id, 
      isActive: true 
    };
    
    if (category && category !== 'all') {
      query.category = category;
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
      .lean();
    
    // 获取总数用于分页 / Get total count for pagination
    const totalPosts = await Post.countDocuments(query);
    const totalPages = Math.ceil(totalPosts / parseInt(limit));
    
    console.log(`✅ User posts loaded: ${posts.length} posts for user ${req.user.username}`);
    
    res.status(200).json({
      success: true,
      message: 'User posts retrieved successfully',
      message_zh: '用户帖子获取成功',
      data: {
        posts: posts,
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
    console.error('Get user posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during posts retrieval',
      message_zh: '获取用户帖子过程中服务器错误'
    });
  }
});

// Week 8: 获取用户点赞的帖子API / Get User Liked Posts API
// GET /api/users/liked-posts
router.get('/liked-posts', authenticateToken, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;
    
    // 计算跳过的文档数 / Calculate documents to skip
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // 构建排序对象 / Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    // 查找用户点赞的帖子 / Find posts liked by user
    const likedPosts = await Post.find({
      'likes.user': req.user._id,
      isActive: true
    })
      .populate('author', 'username displayName avatar university')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();
    
    // 获取总数用于分页 / Get total count for pagination
    const totalPosts = await Post.countDocuments({
      'likes.user': req.user._id,
      isActive: true
    });
    
    const totalPages = Math.ceil(totalPosts / parseInt(limit));
    
    // 为每个帖子添加点赞时间 / Add like time for each post
    const postsWithLikeTime = likedPosts.map(post => {
      const userLike = post.likes.find(like => 
        (like.user && like.user.toString() === req.user._id.toString()) ||
        (like._id && like._id.toString() === req.user._id.toString())
      );
      
      return {
        ...post,
        likedAt: userLike ? userLike.createdAt : null
      };
    });
    
    console.log(`✅ User liked posts loaded: ${likedPosts.length} posts for user ${req.user.username}`);
    
    res.status(200).json({
      success: true,
      message: 'User liked posts retrieved successfully',
      message_zh: '用户点赞帖子获取成功',
      data: {
        posts: postsWithLikeTime,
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
    console.error('Get user liked posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during liked posts retrieval',
      message_zh: '获取用户点赞帖子过程中服务器错误'
    });
  }
});

// Week 8: 获取用户收到的评论API / Get Comments Received by User API
// GET /api/users/comments
router.get('/comments', authenticateToken, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;
    
    // 计算跳过的文档数 / Calculate documents to skip
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // 构建排序对象 / Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    // 第一步：获取用户的所有帖子ID / Step 1: Get all user's post IDs
    const userPosts = await Post.find({ 
      author: req.user._id, 
      isActive: true 
    }).select('_id').lean();
    
    const userPostIds = userPosts.map(post => post._id);
    
    // 第二步：查找这些帖子收到的评论 / Step 2: Find comments on these posts
    // 包括自己的评论，因为统计数据也包括自己评论自己的帖子 / Include own comments, as statistics also include comments on own posts
    const receivedComments = await Comment.find({
      post: { $in: userPostIds },
      isActive: true
    })
      .populate('author', 'username displayName avatar')
      .populate('post', 'title category emotionTag createdAt')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();
    
    // 获取总数用于分页 / Get total count for pagination
    const totalComments = await Comment.countDocuments({
      post: { $in: userPostIds },
      isActive: true
    });
    
    const totalPages = Math.ceil(totalComments / parseInt(limit));
    
    console.log(`✅ User received comments loaded: ${receivedComments.length} comments for user ${req.user.username}`);
    
    res.status(200).json({
      success: true,
      message: 'User received comments retrieved successfully',
      message_zh: '用户收到的评论获取成功',
      data: {
        comments: receivedComments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: totalPages,
          totalComments: totalComments,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
    
  } catch (error) {
    console.error('Get user received comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during comments retrieval',
      message_zh: '获取用户收到的评论过程中服务器错误'
    });
  }
});

// Week 8: 获取用户详细统计API / Get User Detailed Statistics API
// GET /api/users/stats
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    // 获取详细统计信息 / Get detailed statistics
    const [
      postsStats,
      likesStats,
      commentsStats,
      recentActivity
    ] = await Promise.all([
      // 帖子统计 / Posts statistics
      Post.aggregate([
        { $match: { author: req.user._id, isActive: true } },
        {
          $group: {
            _id: null,
            totalPosts: { $sum: 1 },
            totalViews: { $sum: '$views' },
            avgViews: { $avg: '$views' }
          }
        }
      ]),
      
      // 点赞统计 / Likes statistics
      Post.aggregate([
        { $match: { author: req.user._id, isActive: true } },
        {
          $group: {
            _id: null,
            totalLikes: { $sum: '$likesCount' },
            avgLikes: { $avg: '$likesCount' }
          }
        }
      ]),
      
      // 评论统计 / Comments statistics
      Post.aggregate([
        { $match: { author: req.user._id, isActive: true } },
        {
          $group: {
            _id: null,
            totalComments: { $sum: '$commentsCount' },
            avgComments: { $avg: '$commentsCount' }
          }
        }
      ]),
      
      // 最近7天活动 / Recent 7 days activity
      Post.find({
        author: req.user._id,
        isActive: true,
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      }).sort({ createdAt: -1 }).limit(10)
    ]);
    
    // 构建统计响应 / Build statistics response
    const statistics = {
      posts: postsStats.length > 0 ? postsStats[0] : {
        totalPosts: 0,
        totalViews: 0,
        avgViews: 0
      },
      likes: likesStats.length > 0 ? likesStats[0] : {
        totalLikes: 0,
        avgLikes: 0
      },
      comments: commentsStats.length > 0 ? commentsStats[0] : {
        totalComments: 0,
        avgComments: 0
      },
      recentActivity: recentActivity
    };
    
    res.status(200).json({
      success: true,
      message: 'User statistics retrieved successfully',
      message_zh: '用户统计信息获取成功',
      data: statistics
    });
    
  } catch (error) {
    console.error('Get user statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during statistics retrieval',
      message_zh: '获取统计信息过程中服务器错误'
    });
  }
});

// 导出路由器 / Export router
module.exports = router;
