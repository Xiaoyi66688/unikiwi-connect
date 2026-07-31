/*
==============================================
              UniKiwi Connect Backend
                    Week 5
==============================================
服务器主文件 - 设置Express服务器、数据库连接和API路由
Main server file - Set up Express server, database connection and API routes
==============================================
*/

// 导入需要的包 / Import required packages
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database');

// Week 8: 导入路由 / Import routes
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const commentRoutes = require('./routes/comments');
const likeRoutes = require('./routes/likes');
const userRoutes = require('./routes/users');

// 加载环境变量 / Load environment variables
dotenv.config();

// 创建Express应用 / Create Express app
const app = express();

// 设置端口号 / Set port number (避免5000端口冲突)
const PORT = process.env.PORT || 3001;

// 连接数据库 / Connect to database
connectDB();

// 中间件设置 / Middleware setup
// CORS配置 - 支持开发和生产环境 / CORS configuration - support dev and production
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions)); // 允许前端访问后端 / Allow frontend to access backend
app.use(express.json()); // 解析JSON数据 / Parse JSON data

// Week 6: API路由设置 / API Routes setup
app.use('/api/auth', authRoutes); // 认证相关路由 / Authentication routes
app.use('/api/posts', postRoutes); // 帖子相关路由 / Posts routes
app.use('/api/comments', commentRoutes); // 评论相关路由 / Comments routes
app.use('/api/likes', likeRoutes); // 点赞相关路由 / Likes routes
app.use('/api/users', userRoutes); // 用户资料相关路由 / User profile routes

// 基础测试路由 / Basic test route
app.get('/', (req, res) => {
  res.json({ 
    message: 'UniKiwi Connect Backend is running! 🎉',
    status: 'success',
    timestamp: new Date().toISOString(),
    database: 'MongoDB connection configured',
    week: 'Week 5 - User Authentication System'
  });
});

// 测试API路由 / Test API route
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'API is working! 👍',
    data: {
      project: 'UniKiwi Connect',
      week: 'Week 5',
      status: 'User Authentication APIs Ready',
      database: 'MongoDB ready for user registration'
    }
  });
});

// 数据库状态检查路由 / Database status check route
app.get('/api/db-status', (req, res) => {
  const mongoose = require('mongoose');
  const dbStatus = mongoose.connection.readyState;
  
  let status;
  switch (dbStatus) {
    case 0: status = 'disconnected'; break;
    case 1: status = 'connected'; break;
    case 2: status = 'connecting'; break;
    case 3: status = 'disconnecting'; break;
    default: status = 'unknown';
  }
  
  res.json({
    message: 'Database status check',
    status: status,
    readyState: dbStatus,
    database: process.env.MONGODB_URI ? 'Configured' : 'Not configured',
    week: 'Week 5 - Ready for user data'
  });
});

// 启动服务器 / Start server
app.listen(PORT, () => {
  console.log(`✅ Server is running on port ${PORT}`);
  console.log(`🌐 Visit: http://localhost:${PORT}`);
  console.log(`🧪 Test API: http://localhost:${PORT}/api/test`);
  console.log(`📊 DB Status: http://localhost:${PORT}/api/db-status`);
  console.log(`👤 Week 6 - User Registration: http://localhost:${PORT}/api/auth/register`);
  console.log(`👤 Week 6 - User Login: http://localhost:${PORT}/api/auth/login`);
  console.log(`📝 Week 6 - Create Post: http://localhost:${PORT}/api/posts`);
  console.log(`📋 Week 6 - Get Posts: http://localhost:${PORT}/api/posts`);
});
