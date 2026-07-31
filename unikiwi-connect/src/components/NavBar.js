/*
==============================================
                   Week 7
             第七周项目内容
==============================================
Navigation Bar Component - 导航栏组件，支持登录状态切换
Create the main navigation structure with login state management
创建支持登录状态管理的导航结构
==============================================
*/

// NavBar.js
// 网站导航栏组件，支持登录状态切换和语言切换
// Website navigation bar component with login state toggle and language switching
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isAuthenticated, getCurrentUser, handleLogout } from '../utils/auth';
import i18n from '../utils/i18n';
import './NavBar.css';

function NavBar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(i18n.getCurrentLanguage());

  // 检查登录状态和获取用户信息
  // Check login status and get user information
  useEffect(() => {
    if (isAuthenticated()) {
      setUser(getCurrentUser());
    } else {
      setUser(null);
    }
  }, []);

  // Week 8: 监听认证状态变化事件
  // Week 8: Listen for authentication state changes
  useEffect(() => {
    const handleAuthStateChange = (event) => {
      const { isAuthenticated: authState, user: userData } = event.detail;
      console.log('🔄 NavBar: Auth state changed:', authState, userData);
      
      if (authState && userData) {
        setUser(userData);
      } else {
        setUser(null);
        setShowUserMenu(false); // 关闭用户菜单
      }
    };

    window.addEventListener('authStateChange', handleAuthStateChange);
    
    return () => {
      window.removeEventListener('authStateChange', handleAuthStateChange);
    };
  }, []);

  // 监听语言变化
  // Listen for language changes
  useEffect(() => {
    const handleLanguageChange = (newLanguage) => {
      setCurrentLanguage(newLanguage);
    };

    i18n.addListener(handleLanguageChange);
    
    return () => {
      i18n.removeListener(handleLanguageChange);
    };
  }, []);

  // 处理退出登录
  // Handle logout
  const handleLogoutClick = () => {
    handleLogout();
    setUser(null);
    setShowUserMenu(false);
    navigate('/');
  };

  // 切换用户菜单显示
  // Toggle user menu display
  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  // 处理语言切换
  // Handle language switching
  const handleLanguageSwitch = () => {
    const newLanguage = currentLanguage === 'en' ? 'zh' : 'en';
    i18n.setLanguage(newLanguage);
  };

  return (
    // 导航栏的主容器
    // Main container for the navigation bar
    <nav className="navbar">
      <div className="navbar-container">
        {/* 网站Logo和品牌名称，点击可回到首页 */}
        {/* Website Logo and brand name, click to return to homepage */}
        <Link to="/" className="navbar-logo">
          UniKiwi Connect
        </Link>
        
        {/* 导航链接区域，包含所有主要页面的链接 */}
        {/* Navigation links area, contains links to all major pages */}
        <div className="navbar-links">
          {/* 首页链接 / Home page link */}
          <Link to="/" className="navbar-link">{i18n.t('nav.home')}</Link>
          
          {/* 只有登录用户才能看到发帖按钮 / Only logged-in users can see create post button */}
          {user && (
            <Link to="/create-post" className="navbar-link create-post-btn">{i18n.t('nav.createPost')}</Link>
          )}
          
          {/* 语言切换按钮 / Language switch button */}
          <button 
            onClick={handleLanguageSwitch} 
            className="navbar-link language-btn"
            title={currentLanguage === 'en' ? 'Switch to Chinese' : '切换到英文'}
          >
            🌐 {i18n.t('nav.language')}
          </button>
          
          {/* 根据登录状态显示不同的按钮 / Show different buttons based on login status */}
          {user ? (
            // 已登录：显示用户头像和下拉菜单 / Logged in: show user avatar and dropdown menu
            <div className="user-menu-container">
              <div className="user-avatar" onClick={toggleUserMenu}>
                <div className="avatar-circle">
                  {user.displayName ? user.displayName.charAt(0).toUpperCase() : user.username.charAt(0).toUpperCase()}
                </div>
                <span className="user-name">{user.displayName || user.username}</span>
                <span className="dropdown-arrow">▼</span>
              </div>
              
              {/* 用户下拉菜单 / User dropdown menu */}
              {showUserMenu && (
                <div className="user-dropdown">
                  <Link to="/profile" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                    👤 {i18n.t('nav.profile')}
                  </Link>
                  <button className="dropdown-item logout-btn" onClick={handleLogoutClick}>
                    🚪 {i18n.t('nav.logout')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            // 未登录：显示登录和注册按钮 / Not logged in: show login and register buttons
            <>
              <Link to="/login" className="navbar-link">{i18n.t('nav.login')}</Link>
              <Link to="/register" className="navbar-link">{i18n.t('nav.register')}</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default NavBar; 