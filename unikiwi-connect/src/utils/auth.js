/*
==============================================
                    Week 7
              第七周项目内容
==============================================
认证工具函数 - 管理用户登录状态和JWT令牌
Authentication Utilities - Manage user login state and JWT tokens
==============================================
*/

// Week 7: JWT令牌管理 / JWT Token Management

// 保存认证令牌到本地存储 / Save auth token to local storage
export const saveAuthToken = (token) => {
  try {
    localStorage.setItem('authToken', token);
    console.log('✅ Auth token saved');
  } catch (error) {
    console.error('❌ Failed to save auth token:', error);
  }
};

// 获取认证令牌 / Get auth token
export const getAuthToken = () => {
  try {
    return localStorage.getItem('authToken');
  } catch (error) {
    console.error('❌ Failed to get auth token:', error);
    return null;
  }
};

// 删除认证令牌 / Remove auth token
export const removeAuthToken = () => {
  try {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    console.log('✅ Auth token removed');
  } catch (error) {
    console.error('❌ Failed to remove auth token:', error);
  }
};

// Week 7: 用户信息管理 / User Information Management

// 保存当前用户信息 / Save current user info
export const saveCurrentUser = (user) => {
  try {
    localStorage.setItem('currentUser', JSON.stringify(user));
    console.log('✅ User info saved:', user.username);
  } catch (error) {
    console.error('❌ Failed to save user info:', error);
  }
};

// 获取当前用户信息 / Get current user info
export const getCurrentUser = () => {
  try {
    const userString = localStorage.getItem('currentUser');
    return userString ? JSON.parse(userString) : null;
  } catch (error) {
    console.error('❌ Failed to get user info:', error);
    return null;
  }
};

// Week 7: 认证状态检查 / Authentication Status Check

// 检查用户是否已登录 / Check if user is logged in
export const isAuthenticated = () => {
  const token = getAuthToken();
  const user = getCurrentUser();
  return !!(token && user);
};

// 检查令牌是否过期 / Check if token is expired
export const isTokenExpired = () => {
  const token = getAuthToken();
  if (!token) return true;
  
  try {
    // 解析JWT令牌的payload部分 / Parse JWT token payload
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    
    // 检查是否过期 / Check if expired
    return payload.exp < currentTime;
  } catch (error) {
    console.error('❌ Failed to parse token:', error);
    return true;
  }
};

// Week 7: 认证操作 / Authentication Actions

// 用户登录成功后的处理 / Handle successful login
export const handleLoginSuccess = (loginResponse) => {
  try {
    const { token, user } = loginResponse.data;
    
    // 保存令牌和用户信息 / Save token and user info
    saveAuthToken(token);
    saveCurrentUser(user);
    
    console.log('✅ Login successful for user:', user.username);
    
    // Week 8: 触发登录状态变化事件，通知其他组件更新
    // Week 8: Trigger login state change event to notify other components
    window.dispatchEvent(new CustomEvent('authStateChange', {
      detail: { isAuthenticated: true, user: user }
    }));
    
    return true;
  } catch (error) {
    console.error('❌ Failed to handle login success:', error);
    return false;
  }
};

// 用户登出 / User logout
export const handleLogout = () => {
  try {
    // 清除所有认证数据 / Clear all auth data
    removeAuthToken();
    
    console.log('✅ User logged out');
    
    // Week 8: 触发登出状态变化事件，通知其他组件更新
    // Week 8: Trigger logout state change event to notify other components
    window.dispatchEvent(new CustomEvent('authStateChange', {
      detail: { isAuthenticated: false, user: null }
    }));
    
    // 可选：重定向到首页 / Optional: redirect to home
    window.location.href = '/';
  } catch (error) {
    console.error('❌ Failed to logout:', error);
  }
};

// Week 7: 自动登录检查 / Auto Login Check

// 应用启动时检查登录状态 / Check login status on app start
export const checkAuthOnStartup = () => {
  try {
    const isLoggedIn = isAuthenticated();
    const tokenExpired = isTokenExpired();
    
    if (isLoggedIn && !tokenExpired) {
      console.log('✅ User is logged in');
      return true;
    } else if (tokenExpired) {
      console.log('⚠️ Token expired, logging out');
      handleLogout();
      return false;
    } else {
      console.log('ℹ️ User not logged in');
      return false;
    }
  } catch (error) {
    console.error('❌ Failed to check auth on startup:', error);
    return false;
  }
};
