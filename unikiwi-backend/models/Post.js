/*
==============================================
              帖子数据模型
               Post Data Model
==============================================
定义帖子在数据库中的数据结构
Define post data structure in database
==============================================
*/

const mongoose = require('mongoose');

// 帖子数据结构定义 / Post data structure definition
const postSchema = new mongoose.Schema({
  // 帖子基本信息 / Basic Post Information
  title: {
    type: String,
    required: [true, 'Post title is required'],
    trim: true,
    maxlength: [200, 'Title must be less than 200 characters']
  },
  
  content: {
    type: String,
    required: [true, 'Post content is required'],
    maxlength: [5000, 'Content must be less than 5000 characters']
  },
  
  // 作者信息 / Author Information
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // 匿名发帖选项 / Anonymous posting option
  isAnonymous: {
    type: Boolean,
    default: false
  },
  
  // 帖子分类 / Post Categories (基于前端已有的分类)
  category: {
    type: String,
    required: true,
    enum: [
      'general',
      'housing', 
      'visa',
      'jobs',
      'study',
      'social',
      'mental-health',
      'culture'
    ],
    default: 'general'
  },
  
  // 情绪标签 / Emotion Tags (基于前端已有的情绪)
  emotionTag: {
    type: String,
    enum: [
      'happy',
      'excited', 
      'confused',
      'stressed',
      'grateful',
      'worried',
      'neutral'
    ],
    default: 'neutral'
  },
  
  // 帖子状态 / Post Status
  isActive: {
    type: Boolean,
    default: true
  },
  
  // 互动数据 / Interaction Data
  likes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  likesCount: {
    type: Number,
    default: 0
  },
  
  commentsCount: {
    type: Number,
    default: 0
  },
  
  // 浏览次数 / View count
  views: {
    type: Number,
    default: 0
  }
}, {
  // 自动添加创建时间和更新时间 / Automatically add creation and update timestamps
  timestamps: true
});

// 创建索引以提高查询性能 / Create indexes to improve query performance
postSchema.index({ author: 1 });
postSchema.index({ category: 1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ likesCount: -1 });

// 虚拟字段：获取评论 / Virtual field: get comments
postSchema.virtual('comments', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'post'
});

// 导出帖子模型 / Export Post model
module.exports = mongoose.model('Post', postSchema); 