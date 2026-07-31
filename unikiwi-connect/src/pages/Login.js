/*
==============================================
                    Week 7
              第七周项目内容
==============================================
Login Page - 登录页面，连接真实后端API
Login page with real backend API integration
更新登录页面以连接Week 6开发的认证API
==============================================
*/

// Login.js
// 登录页面组件，连接真实的后端认证API
// Login page component, connects to real backend authentication API
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/api';
import { handleLoginSuccess } from '../utils/auth';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  
  // 状态管理：存储用户输入和UI状态
  // State management: store user input and UI state
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  
  // Week 7: 新增状态管理 / New state management
  const [loading, setLoading] = useState(false); // 加载状态 / Loading state
  const [message, setMessage] = useState(''); // 成功/错误消息 / Success/error message
  const [messageType, setMessageType] = useState(''); // 消息类型 / Message type

  // 处理输入框变化 / Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // 清除之前的消息 / Clear previous messages
    setMessage('');
  };

  // Week 7: 处理表单提交 - 连接真实API / Handle form submission - Connect to real API
  const handleSubmit = async (e) => {
    e.preventDefault(); // 阻止页面刷新 / Prevent page refresh
    
    // 第一步：前端验证 / Step 1: Frontend validation
    if (!formData.email || !formData.password) {
      setMessage('请填写邮箱和密码 / Please enter email and password');
      setMessageType('error');
      return;
    }

    setLoading(true); // 开始加载 / Start loading
    setMessage('正在登录... / Logging in...');
    setMessageType('info');

    try {
      // 第二步：调用登录API / Step 2: Call login API
      console.log('🔐 Attempting login for:', formData.email);
      const response = await authAPI.login(formData.email, formData.password);
      
      // 第三步：处理登录成功 / Step 3: Handle login success
      if (response.success) {
        const success = handleLoginSuccess(response);
        
        if (success) {
          setMessage(`登录成功！欢迎回来 ${response.data.user.displayName}！/ Login successful! Welcome back ${response.data.user.displayName}!`);
          setMessageType('success');
          
          // Week 8: 减少跳转延迟，让用户更快看到状态变化
          // Week 8: Reduce redirect delay for faster user experience
          setTimeout(() => {
            navigate('/');
          }, 1000); // 从2秒减少到1秒
        } else {
          setMessage('登录数据处理失败 / Failed to process login data');
          setMessageType('error');
        }
      }
      
    } catch (error) {
      // 第四步：处理登录失败 / Step 4: Handle login failure
      console.error('❌ Login failed:', error);
      
      if (error.message.includes('Invalid email or password') || error.message.includes('邮箱或密码错误')) {
        setMessage('邮箱或密码错误，请重试 / Invalid email or password, please try again');
      } else if (error.message.includes('Account is inactive') || error.message.includes('账户已停用')) {
        setMessage('账户已停用，请联系管理员 / Account is inactive, please contact administrator');
      } else {
        setMessage('登录失败，请检查网络连接 / Login failed, please check network connection');
      }
      setMessageType('error');
      
    } finally {
      setLoading(false); // 结束加载 / End loading
    }
  };

  return (
    // 登录页面的主容器
    // Main container for the login page
    <div className="login-container">
      {/* 登录表单卡片 */}
      {/* Login form card */}
      <div className="login-card">
        <h2>Welcome Back to UniKiwi Connect</h2>
        <p className="login-subtitle">Connect with your university community</p>
        
        {/* Week 7: 消息显示区域 / Message display area */}
        {message && (
          <div className={`message ${messageType}`}>
            {message}
          </div>
        )}
        
        {/* 登录表单 */}
        {/* Login form */}
        <form onSubmit={handleSubmit} className="login-form">
          {/* 邮箱输入框 */}
          {/* Email input field */}
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your.email@university.ac.nz"
              required
              disabled={loading}
            />
          </div>
          
          {/* 密码输入框 */}
          {/* Password input field */}
          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
          
          {/* 登录按钮 */}
          {/* Login button */}
          <button 
            type="submit" 
            className="login-button"
            disabled={loading}
          >
            {loading ? '登录中... / Logging in...' : '登录 / Login'}
          </button>
        </form>
        
        {/* 注册链接 */}
        {/* Register link */}
        <p className="register-link">
          New to UniKiwi Connect? <a href="/register">Join our community</a>
        </p>
      </div>
    </div>
  );
}

export default Login; 