/*
==============================================
              UniKiwi Connect Backend
                    Week 5
==============================================
用户认证路由 - 处理用户注册和登录
User Authentication Routes - Handle user registration and login
==============================================
*/

// 导入需要的包 / Import required packages
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 创建路由器 / Create router
const router = express.Router();

// Week 5: 用户注册API / User Registration API
// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    // 从请求体中获取用户数据 / Get user data from request body
    const { username, email, password, displayName, university } = req.body;
    
    // 第一步：验证必填字段 / Step 1: Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username, email, and password are required',
        message_zh: '用户名、邮箱和密码为必填项'
      });
    }
    
    // 第二步：检查用户是否已存在 / Step 2: Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email: email }, { username: username }] 
    });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email or username already exists',
        message_zh: '该邮箱或用户名已被注册'
      });
    }
    
    // 第三步：密码长度验证 / Step 3: Password length validation
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
        message_zh: '密码至少需要6位字符'
      });
    }
    
    // 第四步：加密密码 / Step 4: Hash password
    const saltRounds = 12; // 加密强度 / Encryption strength
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // 第五步：创建新用户 / Step 5: Create new user
    const newUser = new User({
      username: username.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      displayName: displayName ? displayName.trim() : username.trim(),
      university: university || 'Other'
    });
    
    // 第六步：保存到数据库 / Step 6: Save to database
    const savedUser = await newUser.save();
    
    // 第七步：移除密码字段并返回成功响应 / Step 7: Remove password field and return success response
    const userResponse = {
      id: savedUser._id,
      username: savedUser.username,
      email: savedUser.email,
      displayName: savedUser.displayName,
      university: savedUser.university,
      avatar: savedUser.avatar,
      createdAt: savedUser.createdAt
    };
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      message_zh: '用户注册成功',
      data: {
        user: userResponse
      }
    });
    
  } catch (error) {
    // 错误处理 / Error handling
    console.error('Registration error:', error);
    
    // 处理MongoDB重复键错误 / Handle MongoDB duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email or username already exists',
        message_zh: '邮箱或用户名已存在'
      });
    }
    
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
    
    // 通用服务器错误 / General server error
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      message_zh: '注册过程中服务器错误'
    });
  }
});

// Week 6: 用户登录API (完善版) / User Login API (Complete version)
// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    // 从请求体中获取登录数据 / Get login data from request body
    const { email, password } = req.body;
    
    // 第一步：验证必填字段 / Step 1: Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
        message_zh: '邮箱和密码为必填项'
      });
    }
    
    // 第二步：查找用户 / Step 2: Find user
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        message_zh: '邮箱或密码错误'
      });
    }
    
    // 第三步：验证密码 / Step 3: Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        message_zh: '邮箱或密码错误'
      });
    }
    
    // 第四步：检查用户状态 / Step 4: Check user status
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is inactive',
        message_zh: '账户已停用'
      });
    }
    
    // 第五步：生成JWT令牌 / Step 5: Generate JWT token
    const token = jwt.sign(
      { 
        userId: user._id,
        username: user.username,
        email: user.email
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' } // 7天过期 / Expires in 7 days
    );
    
    // 第六步：返回成功响应 / Step 6: Return success response
    const userResponse = {
      id: user._id,
      username: user.username,
      email: user.email,
      displayName: user.displayName,
      university: user.university,
      avatar: user.avatar,
      createdAt: user.createdAt
    };
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      message_zh: '登录成功',
      data: {
        user: userResponse,
        token: token,
        expiresIn: '7d'
      }
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      message_zh: '登录过程中服务器错误'
    });
  }
});

// 导出路由器 / Export router
module.exports = router; 