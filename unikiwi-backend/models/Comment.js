/*
==============================================
              评论数据模型
              Comment Data Model
==============================================
定义评论在数据库中的数据结构
Define comment data structure in database
==============================================
*/

const mongoose = require('mongoose');

// 评论数据结构定义 / Comment data structure definition
const commentSchema = new mongoose.Schema({
  // 评论内容 / Comment Content
  content: {
    type: String,
    required: [true, 'Comment content is required'],
    trim: true,
    maxlength: [1000, 'Comment must be less than 1000 characters']
  },
  
  // 评论作者 / Comment Author
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // 所属帖子 / Related Post
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true
  },
  
  // 匿名评论选项 / Anonymous comment option
  isAnonymous: {
    type: Boolean,
    default: false
  },
  
  // 评论状态 / Comment Status
  isActive: {
    type: Boolean,
    default: true
  },
  
  // 点赞数据 / Like Data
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
  
  // 回复功能 (简化版 - 评论的评论) / Reply feature (simplified - comment on comment)
  parentComment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null // null表示这是一级评论，不是回复
  },
  
  // 回复数量 / Replies count
  repliesCount: {
    type: Number,
    default: 0
  }
}, {
  // 自动添加创建时间和更新时间 / Automatically add creation and update timestamps
  timestamps: true
});

// 创建索引以提高查询性能 / Create indexes to improve query performance
commentSchema.index({ post: 1, createdAt: -1 });
commentSchema.index({ author: 1 });
commentSchema.index({ parentComment: 1 });

// 虚拟字段：获取回复 / Virtual field: get replies
commentSchema.virtual('replies', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'parentComment'
});

// 导出评论模型 / Export Comment model
module.exports = mongoose.model('Comment', commentSchema); 