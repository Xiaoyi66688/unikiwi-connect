/*
==============================================
                    Week 5
              第五周项目内容
==============================================
Register Page - 注册页面，连接后端API
Registration page with backend API integration
更新注册页面以连接Week 5开发的用户认证API
==============================================
*/

// Register.js
// 注册页面组件，提供用户注册表单并连接后端API
// Register page component, provides user registration form and connects to backend API
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Register.css';

function Register() {
  const navigate = useNavigate();
  
  // 状态管理：存储用户输入的注册信息
  // State management: store registration information entered by user
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    displayName: '',
    university: 'University of Auckland'
  });

  // Week 5: 新增状态管理 / New state management
  const [loading, setLoading] = useState(false); // 加载状态 / Loading state
  const [message, setMessage] = useState(''); // 成功/错误消息 / Success/error message
  const [messageType, setMessageType] = useState(''); // 消息类型 / Message type

  // 处理输入框变化的函数
  // Function to handle input field changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // 清除之前的消息 / Clear previous messages
    setMessage('');
  };

  // Week 5: 处理表单提交的函数 - 连接后端API
  // Function to handle form submission - Connect to backend API
  const handleSubmit = async (e) => {
    e.preventDefault(); // 阻止页面刷新 / Prevent page refresh
    
    // 第一步：前端验证
    // Step 1: Frontend validation
    if (formData.password !== formData.confirmPassword) {
      setMessage('密码不匹配！/ Passwords do not match!');
      setMessageType('error');
      return;
    }

    if (formData.password.length < 6) {
      setMessage('密码至少需要6位字符！/ Password must be at least 6 characters!');
      setMessageType('error');
      return;
    }

    // 第二步：准备发送到后端的数据
    // Step 2: Prepare data to send to backend
    const registrationData = {
      username: formData.username.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      displayName: formData.displayName.trim() || formData.username.trim(),
      university: formData.university
    };

    setLoading(true); // 开始加载 / Start loading
    setMessage('正在注册... / Registering...');
    setMessageType('info');

    try {
      // 第三步：调用后端API
      // Step 3: Call backend API
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001/api'}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData)
      });

      const data = await response.json();

      // 第四步：处理响应
      // Step 4: Handle response
      if (data.success) {
        // 注册成功 / Registration successful
        setMessage(`注册成功！欢迎 ${data.data.user.displayName}！/ Registration successful! Welcome ${data.data.user.displayName}!`);
        setMessageType('success');
        
        // 2秒后跳转到登录页面
        // Redirect to login page after 2 seconds
        setTimeout(() => {
          navigate('/login');
        }, 2000);
        
      } else {
        // 注册失败 / Registration failed
        setMessage(data.message_zh ? `${data.message_zh} / ${data.message}` : data.message);
        setMessageType('error');
      }

    } catch (error) {
      // 网络错误处理 / Network error handling
      console.error('Registration error:', error);
      setMessage('网络错误，请检查后端服务器是否运行 / Network error, please check if backend server is running');
      setMessageType('error');
    } finally {
      setLoading(false); // 结束加载 / End loading
    }
  };

  return (
    // 注册页面的主容器
    // Main container for the register page
    <div className="register-container">
      {/* 注册表单卡片 */}
      {/* Registration form card */}
      <div className="register-card">
        <h2>Join UniKiwi Connect</h2>
        <p className="register-subtitle">Connect, Share, Thrive in New Zealand Universities</p>
        
        {/* Week 5: 消息显示区域 / Message display area */}
        {message && (
          <div className={`message ${messageType}`}>
            {message}
          </div>
        )}
        
        {/* 注册表单 */}
        {/* Registration form */}
        <form onSubmit={handleSubmit} className="register-form">
          {/* 用户名输入框 */}
          {/* Username input field */}
          <div className="form-group">
            <label htmlFor="username">Username:</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange} // 处理输入变化 / Handle input changes
              required
              disabled={loading}
            />
          </div>
          
          {/* 邮箱输入框 */}
          {/* Email input field */}
          <div className="form-group">
            <label htmlFor="email">University Email:</label>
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

          {/* Week 5: 显示名称输入框 / Display name input field */}
          <div className="form-group">
            <label htmlFor="displayName">Display Name (Optional):</label>
            <input
              type="text"
              id="displayName"
              name="displayName"
              value={formData.displayName}
              onChange={handleChange}
              placeholder="Your display name (默认使用用户名)"
              disabled={loading}
            />
          </div>

          {/* Week 5: 大学选择 / University selection */}
          <div className="form-group">
            <label htmlFor="university">University:</label>
            <select
              id="university"
              name="university"
              value={formData.university}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="University of Auckland">University of Auckland</option>
              <option value="University of Otago">University of Otago</option>
              <option value="Victoria University of Wellington">Victoria University of Wellington</option>
              <option value="University of Canterbury">University of Canterbury</option>
              <option value="Massey University">Massey University</option>
              <option value="University of Waikato">University of Waikato</option>
              <option value="Auckland University of Technology">Auckland University of Technology</option>
              <option value="Lincoln University">Lincoln University</option>
              <option value="Other">Other</option>
            </select>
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
              minLength="6"
              required
              disabled={loading}
            />
            <small>至少6位字符 / At least 6 characters</small>
          </div>
          
          {/* 确认密码输入框 */}
          {/* Confirm password input field */}
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password:</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
          
          {/* 提交按钮 */}
          {/* Submit button */}
          <button 
            type="submit" 
            className="register-button"
            disabled={loading}
          >
            {loading ? '注册中... / Registering...' : '注册 / Register'}
          </button>
        </form>
        
        {/* 登录链接 */}
        {/* Login link */}
        <p className="login-link">
          Already have an account? <a href="/login">Login here</a>
        </p>
      </div>
    </div>
  );
}

export default Register; 