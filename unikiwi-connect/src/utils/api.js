/*
==============================================
                   Week 8
              第八周项目内容
==============================================
API工具函数 - 统一管理所有后端API调用
API Utility Functions - Centralized management for all backend API calls
==============================================
*/

// API基础配置 / API Base Configuration
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Week 8: 通用API调用函数 / Generic API call function
const apiCall = async (endpoint, method = 'GET', data = null, requiresAuth = false) => {
  try {
    // 构建完整的URL / Build complete URL
    const url = `${BASE_URL}${endpoint}`;
    
    // 构建请求配置 / Build request configuration
    const options = {
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };
    
    // 如果有数据且不是GET请求，添加到body / Add data to body if present and not GET request
    if (data && method !== 'GET') {
      options.body = JSON.stringify(data);
    }
    
    // 如果需要认证，添加认证头 / Add auth header if required
    if (requiresAuth) {
      const token = localStorage.getItem('authToken');
      if (token) {
        options.headers.Authorization = `Bearer ${token}`;
      } else {
        throw new Error('Authentication required but no token found');
      }
    } else {
      // 即使不要求认证，如果有token也添加上 / Add token even if not required
      const token = localStorage.getItem('authToken');
      if (token) {
        options.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    // 发送请求 / Send request
    console.log(`🌐 API Call: ${method} ${url}`);
    const response = await fetch(url, options);
    
    // 解析JSON响应 / Parse JSON response
    const responseData = await response.json();
    
    // 检查响应状态 / Check response status
    if (!response.ok) {
      console.error(`❌ API Error: ${response.status}`, responseData);
      throw new Error(responseData.message || responseData.message_zh || `HTTP error! status: ${response.status}`);
    }
    
    console.log(`✅ API Success: ${method} ${url}`, responseData);
    return responseData;
    
  } catch (error) {
    console.error(`❌ API Call failed: ${method} ${endpoint}`, error);
    throw error;
  }
};

// Week 8: 认证相关API / Authentication APIs
export const authAPI = {
  register: (username, email, password, displayName, university) => 
    apiCall('/auth/register', 'POST', { username, email, password, displayName, university }),
  login: (email, password) => 
    apiCall('/auth/login', 'POST', { email, password }),
};

// Week 8: 帖子相关API / Posts APIs
export const postsAPI = {
  getPosts: (page = 1, limit = 10, category = 'all', emotionTag = 'all', q = '') => 
    apiCall(`/posts?page=${page}&limit=${limit}&category=${category}&emotionTag=${emotionTag}&q=${q}`),
  getPostDetail: (id) => 
    apiCall(`/posts/${id}`),
  createPost: (postData) => 
    apiCall('/posts', 'POST', postData, true),
  searchPosts: (q, category, emotionTag, page = 1, limit = 10) => 
    apiCall(`/posts/search?q=${q}&category=${category}&emotionTag=${emotionTag}&page=${page}&limit=${limit}`),
};

// Week 8: 评论相关API / Comments API
export const commentsAPI = {
  createComment: (commentData) => 
    apiCall('/comments', 'POST', commentData, true),
  getComments: (postId, page = 1, limit = 10) => 
    apiCall(`/comments/${postId}?page=${page}&limit=${limit}`),
  editComment: (commentId, content) => 
    apiCall(`/comments/${commentId}`, 'PUT', { content }, true),
  deleteComment: (commentId) => 
    apiCall(`/comments/${commentId}`, 'DELETE', null, true),
};

// Week 8: 点赞相关API / Likes API
export const likesAPI = {
  toggleLike: (postId) => 
    apiCall(`/likes/${postId}`, 'POST', null, true),
  getLikeStatus: (postId) => 
    apiCall(`/likes/${postId}/status`, 'GET', null, true),
};

// Week 8: 用户资料相关API / User Profile APIs
export const usersAPI = {
  getProfile: () => 
    apiCall('/users/profile', 'GET', null, true),
  updateProfile: (profileData) => 
    apiCall('/users/profile', 'PUT', profileData, true),
  getUserPosts: (page = 1, limit = 10, category = 'all', sortBy = 'createdAt', sortOrder = 'desc') => 
    apiCall(`/users/posts?page=${page}&limit=${limit}&category=${category}&sortBy=${sortBy}&sortOrder=${sortOrder}`, 'GET', null, true),
  getUserLikedPosts: (page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc') => 
    apiCall(`/users/liked-posts?page=${page}&limit=${limit}&sortBy=${sortBy}&sortOrder=${sortOrder}`, 'GET', null, true),
  getUserComments: (page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc') => 
    apiCall(`/users/comments?page=${page}&limit=${limit}&sortBy=${sortBy}&sortOrder=${sortOrder}`, 'GET', null, true),
  getUserStats: () => 
    apiCall('/users/stats', 'GET', null, true),
};

// Week 8: 导出通用API调用函数 / Export generic API call function
export default apiCall;