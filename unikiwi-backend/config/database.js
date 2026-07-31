/*
==============================================
              数据库配置文件
            Database Configuration
==============================================
用于连接MongoDB数据库的配置
Configuration for connecting to MongoDB database
==============================================
*/

const mongoose = require('mongoose');

// 数据库连接函数 / Database connection function
const connectDB = async () => {
  try {
    // 连接MongoDB Atlas数据库 / Connect to MongoDB Atlas database
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database Name: ${conn.connection.name}`);
    console.log(`🌐 Connection State: ${conn.connection.readyState === 1 ? 'Connected' : 'Not Connected'}`);
    
  } catch (error) {
    console.error('❌ Error connecting to MongoDB:', error.message);
    console.log('🔧 Server will continue running without database connection');
    console.log('📋 Please check MongoDB Atlas IP whitelist settings');
    // Week 5: 不退出程序，允许服务器继续运行以便测试其他功能
    // Don't exit process, allow server to continue running for testing other features
    // process.exit(1); // 注释掉这行
  }
};

module.exports = connectDB; 