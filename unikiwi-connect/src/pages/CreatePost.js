/*
==============================================
                    Week 7
              第七周项目内容
==============================================
Create Post Page - 发帖页面，连接真实后端API
Create post page with real backend API integration
发帖页面连接真实后端API，实现帖子发布功能
==============================================
*/

// CreatePost.js
// 发帖页面组件，连接后端API实现真实的帖子发布
// Create post page component, connects to backend API for real post creation
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsAPI } from '../utils/api';
import { isAuthenticated, getAuthToken } from '../utils/auth';
import './CreatePost.css';

function CreatePost() {
  // useNavigate 用于页面跳转
  // useNavigate is used for page navigation
  const navigate = useNavigate();

  // Week 7: 状态管理 - 表单数据和提交状态
  // Week 7: State management - Form data and submission state
  const [postData, setPostData] = useState({
    title: '',
    content: '',
    category: 'general',
    isAnonymous: false,
    emotionTag: 'neutral'
  });
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success', 'error', 'info'
  
  // 检查用户登录状态
  // Check user authentication status
  useEffect(() => {
    if (!isAuthenticated()) {
      setMessage('请先登录才能发帖 / Please login first to create a post');
      setMessageType('error');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    }
  }, [navigate]);

  // 帖子分类选项 - 针对新西兰国际学生的需求
  // Post category options - tailored for New Zealand international students
  const categories = [
    { value: 'general', label: 'General Discussion' },
    { value: 'housing', label: 'Housing & Accommodation' },
    { value: 'visa', label: 'Visa & Immigration' },
    { value: 'jobs', label: 'Part-time Jobs' },
    { value: 'study', label: 'Study & Academic' },
    { value: 'social', label: 'Social & Events' },
    { value: 'mental-health', label: 'Mental Health & Support' },
    { value: 'culture', label: 'Culture & Lifestyle' }
  ];

  // 情绪标签选项 - 帮助用户表达心情状态
  // Emotion tag options - help users express their mood
  const emotionTags = [
    { value: 'happy', label: '😊 Happy', color: '#4CAF50' },
    { value: 'excited', label: '🎉 Excited', color: '#FF9800' },
    { value: 'neutral', label: '😐 Neutral', color: '#9E9E9E' },
    { value: 'confused', label: '😕 Confused', color: '#2196F3' },
    { value: 'stressed', label: '😰 Stressed', color: '#F44336' },
    { value: 'lonely', label: '😔 Lonely', color: '#9C27B0' },
    { value: 'grateful', label: '🙏 Grateful', color: '#8BC34A' }
  ];

  // 处理表单输入变化
  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPostData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Week 7: 处理表单提交 - 连接真实后端API
  // Week 7: Handle form submission - connect to real backend API
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 第一步：表单验证
    // Step 1: Form validation
    if (!postData.title.trim() || !postData.content.trim()) {
      setMessage('请填写标题和内容！/ Please fill in both title and content!');
      setMessageType('error');
      return;
    }

    if (postData.title.trim().length < 5) {
      setMessage('标题至少需要5个字符！/ Title must be at least 5 characters!');
      setMessageType('error');
      return;
    }

    if (postData.content.trim().length < 10) {
      setMessage('内容至少需要10个字符！/ Content must be at least 10 characters!');
      setMessageType('error');
      return;
    }

    setLoading(true);
    setMessage('正在发布帖子... / Publishing post...');
    setMessageType('info');

    try {
      // 第二步：调用后端API
      // Step 2: Call backend API
      console.log('📝 Creating new post:', postData);
      
      const response = await postsAPI.createPost(postData, getAuthToken());
      
      // 第三步：处理响应
      // Step 3: Handle response
      if (response.success) {
        setMessage('帖子发布成功！即将跳转... / Post published successfully! Redirecting...');
        setMessageType('success');
        
        // 2秒后跳转到首页
        // Redirect to homepage after 2 seconds
        setTimeout(() => {
          navigate('/');
        }, 2000);
      } else {
        setMessage(response.message || '发布失败，请重试 / Failed to publish, please try again');
        setMessageType('error');
      }
    } catch (error) {
      console.error('❌ Error creating post:', error);
      setMessage('网络错误，请检查后端服务器是否运行 / Network error, please check if backend server is running');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  // 取消发帖，返回首页
  // Cancel post creation, return to homepage
  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel? Your content will be lost.')) {
      navigate('/');
    }
  };

  return (
    <div className="create-post-container">
      <div className="create-post-card">
        {/* 页面标题 Page title */}
        <div className="create-post-header">
          <h1>Create New Post</h1>
          <p className="subtitle">Share your experience with the UniKiwi Connect community</p>
        </div>

        {/* Week 7: 消息显示区域 / Message display area */}
        {message && (
          <div className={`message ${messageType}`}>
            {message}
          </div>
        )}

        {/* 发帖表单 Post creation form */}
        <form onSubmit={handleSubmit} className="create-post-form">
          
          {/* 帖子标题输入 Post title input */}
          <div className="form-group">
            <label htmlFor="title">Post Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={postData.title}
              onChange={handleInputChange}
              placeholder="What would you like to share or ask about?"
              maxLength="100"
              required
            />
            <small className="char-count">{postData.title.length}/100 characters</small>
          </div>

          {/* 帖子分类选择 Post category selection */}
          <div className="form-group">
            <label htmlFor="category">Category *</label>
            <select
              id="category"
              name="category"
              value={postData.category}
              onChange={handleInputChange}
              required
            >
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* 情绪标签选择 Emotion tag selection */}
          <div className="form-group">
            <label>How are you feeling? (Emotion Tag)</label>
            <div className="emotion-tags">
              {emotionTags.map(emotion => (
                <label key={emotion.value} className="emotion-option">
                  <input
                    type="radio"
                    name="emotionTag"
                    value={emotion.value}
                    checked={postData.emotionTag === emotion.value}
                    onChange={handleInputChange}
                  />
                  <span 
                    className="emotion-label"
                    style={{ borderColor: emotion.color }}
                  >
                    {emotion.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* 帖子内容输入 Post content input */}
          <div className="form-group">
            <label htmlFor="content">Post Content *</label>
            <textarea
              id="content"
              name="content"
              value={postData.content}
              onChange={handleInputChange}
              placeholder="Share your thoughts, experiences, questions, or advice..."
              rows="8"
              maxLength="2000"
              required
            ></textarea>
            <small className="char-count">{postData.content.length}/2000 characters</small>
          </div>

          {/* 匿名发帖选项 Anonymous posting option */}
          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isAnonymous"
                checked={postData.isAnonymous}
                onChange={handleInputChange}
              />
              <span className="checkmark"></span>
              Post anonymously (your username won't be shown)
            </label>
          </div>

          {/* Week 7: 提交按钮区域 - 支持加载状态 / Submit button area - with loading state */}
          <div className="form-actions">
            <button 
              type="button" 
              onClick={handleCancel} 
              className="cancel-button"
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="submit-button"
              disabled={loading}
            >
              {loading ? '🔄 Publishing... / 发布中...' : 'Create Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreatePost; 