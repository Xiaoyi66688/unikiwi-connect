/*
==============================================
              UniKiwi Connect Backend
                    Week 6
==============================================
JWT认证中间件 - 验证用户登录状态
JWT Authentication Middleware - Verify user login status
==============================================
*/

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Week 6: JWT认证中间件 / JWT Authentication Middleware
const authenticateToken = async (req, res, next) => {
  try {
    // 第一步：从请求头获取token / Step 1: Get token from request header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN格式
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required',
        message_zh: '需要访问令牌'
      });
    }
    
    // 第二步：验证token / Step 2: Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 第三步：从数据库获取用户信息 / Step 3: Get user info from database
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
        message_zh: '用户不存在'
      });
    }
    
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User account is inactive',
        message_zh: '用户账户已停用'
      });
    }
    
    // 第四步：将用户信息添加到请求对象 / Step 4: Add user info to request object
    req.user = user;
    next(); // 继续到下一个中间件或路由处理器
    
  } catch (error) {
    console.error('Auth middleware error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
        message_zh: '无效的令牌'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired',
        message_zh: '令牌已过期'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error during authentication',
      message_zh: '认证过程中服务器错误'
    });
  }
};

// Week 6: 可选认证中间件 - 用于获取用户信息但不强制登录
// Optional authentication middleware - Get user info but don't require login
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (user && user.isActive) {
        req.user = user;
      }
    }
    
    // 无论是否有token都继续执行 / Continue regardless of token presence
    next();
    
  } catch (error) {
    // 可选认证失败时不返回错误，只是不设置req.user
    // Don't return error on optional auth failure, just don't set req.user
    next();
  }
};

// Week 8: 导出中间件函数 / Export middleware functions
module.exports = {
  protect: authenticateToken, // 别名，保持向后兼容 / Alias for backward compatibility
  authenticateToken,
  optionalAuth
};

