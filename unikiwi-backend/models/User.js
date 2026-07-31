/*
==============================================
              用户数据模型
               User Data Model
==============================================
定义用户在数据库中的数据结构
Define user data structure in database
==============================================
*/

const mongoose = require('mongoose');

// 用户数据结构定义 / User data structure definition
const userSchema = new mongoose.Schema({
  // 基本信息 / Basic Information
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [30, 'Username must be less than 30 characters']
  },
  
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  
  // 密码 (加密存储) / Password (encrypted storage)
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  
  // 个人资料 / Profile Information
  displayName: {
    type: String,
    trim: true,
    maxlength: [50, 'Display name must be less than 50 characters']
  },
  
  about: {
    type: String,
    maxlength: [500, 'About section must be less than 500 characters']
  },
  
  university: {
    type: String,
    enum: [
      'University of Auckland',
      'University of Otago', 
      'Victoria University of Wellington',
      'University of Canterbury',
      'Massey University',
      'University of Waikato',
      'Auckland University of Technology',
      'Lincoln University',
      'Other'
    ]
  },
  
  // 用户状态 / User Status
  isActive: {
    type: Boolean,
    default: true
  },
  
  // 头像 (存储用户名首字母或图片URL) / Avatar (store username initials or image URL)
  avatar: {
    type: String,
    default: function() {
      return this.username ? this.username.charAt(0).toUpperCase() : 'U';
    }
  }
}, {
  // 自动添加创建时间和更新时间 / Automatically add creation and update timestamps
  timestamps: true
});

// 创建索引以提高查询性能 / Create indexes to improve query performance
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });

// 导出用户模型 / Export User model
module.exports = mongoose.model('User', userSchema); 