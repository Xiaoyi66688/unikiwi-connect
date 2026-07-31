/*
==============================================
                   Week 8
              第八周项目内容
==============================================
Profile Page - 个人主页
User profile page with personal information and post history
用户个人资料页面，包含个人信息和发帖历史
==============================================
*/

// Profile.js
// 个人主页组件，显示用户信息和发帖历史
// Profile page component, displays user info and post history
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { postsAPI, usersAPI } from '../utils/api';
import { isAuthenticated, getCurrentUser, handleLogout } from '../utils/auth';
import i18n from '../utils/i18n';
import './Profile.css';

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentLanguage, setCurrentLanguage] = useState(i18n.getCurrentLanguage());
  
  // Week 8: 编辑功能状态 / Edit functionality states
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({
    displayName: '',
    about: '',
    university: ''
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editMessage, setEditMessage] = useState('');
  const [editMessageType, setEditMessageType] = useState('');
  
  // Week 8: 统计信息状态 / Statistics states
  const [statistics, setStatistics] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  
  // Week 8: 标签页状态 / Tab states
  const [activeTab, setActiveTab] = useState('posts'); // 'posts', 'likes', 'comments'
  const [likedPosts, setLikedPosts] = useState([]);
  const [userComments, setUserComments] = useState([]);
  const [tabLoading, setTabLoading] = useState(false);
  const [tabError, setTabError] = useState(null);

  // Week 8: 获取用户完整资料 / Fetch user complete profile
  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      console.log('👤 Fetching user profile...');
      
      const response = await usersAPI.getProfile();
      
      if (response.success) {
        const userData = response.data.user;
        const userStats = response.data.statistics;
        
        setUser(userData);
        setStatistics(userStats);
        
        // 设置编辑表单的初始值 / Set initial values for edit form
        setEditFormData({
          displayName: userData.displayName || '',
          about: userData.about || '',
          university: userData.university || 'Other'
        });
        
        console.log('✅ User profile loaded successfully:', userData.username);
      } else {
        setError(response.message || (currentLanguage === 'zh' ? '加载用户资料失败' : 'Failed to load user profile'));
      }
    } catch (err) {
      console.error('❌ Error loading user profile:', err);
      setError(currentLanguage === 'zh' ? '网络错误，无法加载用户资料' : 'Network error, unable to load user profile');
    } finally {
      setLoading(false);
    }
  };

  // 检查登录状态并获取用户资料
  // Check login status and fetch user profile
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }
    
    fetchUserProfile();
  }, [navigate, currentLanguage]); // eslint-disable-line react-hooks/exhaustive-deps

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

  // Week 8: 获取用户帖子列表 / Fetch user posts list
  const fetchUserPosts = async () => {
    try {
      console.log('📝 Fetching user posts...');
      
      const response = await usersAPI.getUserPosts(1, 20);
      
      if (response.success) {
        setUserPosts(response.data.posts);
        console.log('✅ User posts loaded:', response.data.posts.length, 'posts');
      } else {
        console.error('❌ Failed to load user posts:', response.message);
        // 不设置错误状态，因为帖子加载失败不应该影响整个页面
      }
    } catch (err) {
      console.error('❌ Error loading user posts:', err);
      // 静默处理帖子加载错误
    }
  };

  // Week 8: 获取用户点赞的帖子 / Fetch user liked posts
  const fetchUserLikedPosts = async () => {
    try {
      setTabLoading(true);
      setTabError(null);
      console.log('❤️ Fetching user liked posts...');
      
      const response = await usersAPI.getUserLikedPosts(1, 20);
      
      if (response.success) {
        setLikedPosts(response.data.posts);
        console.log('✅ User liked posts loaded:', response.data.posts.length, 'posts');
      } else {
        setTabError(response.message || (currentLanguage === 'zh' ? '加载点赞帖子失败' : 'Failed to load liked posts'));
      }
    } catch (err) {
      console.error('❌ Error loading user liked posts:', err);
      setTabError(currentLanguage === 'zh' ? '网络错误' : 'Network error');
    } finally {
      setTabLoading(false);
    }
  };

  // Week 8: 获取用户评论 / Fetch user comments
  const fetchUserComments = async () => {
    try {
      setTabLoading(true);
      setTabError(null);
      console.log('💬 Fetching user comments...');
      
      const response = await usersAPI.getUserComments(1, 20);
      
      if (response.success) {
        setUserComments(response.data.comments);
        console.log('✅ User comments loaded:', response.data.comments.length, 'comments');
      } else {
        setTabError(response.message || (currentLanguage === 'zh' ? '加载用户评论失败' : 'Failed to load user comments'));
      }
    } catch (err) {
      console.error('❌ Error loading user comments:', err);
      setTabError(currentLanguage === 'zh' ? '网络错误' : 'Network error');
    } finally {
      setTabLoading(false);
    }
  };

  // Week 8: 处理标签页切换 / Handle tab switching
  const handleTabSwitch = (tabName) => {
    if (tabName === activeTab) return;
    
    setActiveTab(tabName);
    setTabError(null);
    
    // 根据标签页加载对应数据 / Load corresponding data based on tab
    switch (tabName) {
      case 'posts':
        if (userPosts.length === 0) {
          fetchUserPosts();
        }
        break;
      case 'likes':
        if (likedPosts.length === 0) {
          fetchUserLikedPosts();
        }
        break;
      case 'comments':
        if (userComments.length === 0) {
          fetchUserComments();
        }
        break;
      default:
        break;
    }
  };

  // 当用户数据加载完成后获取帖子
  // Fetch posts after user data is loaded
  useEffect(() => {
    if (user) {
      fetchUserPosts();
    }
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  // 格式化时间显示
  // Format time display
  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffInMinutes = Math.floor((now - postDate) / (1000 * 60));
    
    if (diffInMinutes < 1) {
      return currentLanguage === 'zh' ? '刚刚' : 'just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} ${currentLanguage === 'zh' ? '分钟前' : 'minutes ago'}`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} ${currentLanguage === 'zh' ? '小时前' : 'hours ago'}`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days} ${currentLanguage === 'zh' ? '天前' : 'days ago'}`;
    }
  };

  // Week 8: 处理编辑表单变化 / Handle edit form changes
  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // 清除之前的消息 / Clear previous messages
    setEditMessage('');
  };

  // Week 8: 开始编辑 / Start editing
  const startEditing = () => {
    setIsEditing(true);
    setEditMessage('');
  };

  // Week 8: 取消编辑 / Cancel editing
  const cancelEditing = () => {
    setIsEditing(false);
    setEditMessage('');
    // 重置表单数据 / Reset form data
    setEditFormData({
      displayName: user.displayName || '',
      about: user.about || '',
      university: user.university || 'Other'
    });
  };

  // Week 8: 保存编辑 / Save editing
  const saveProfile = async (e) => {
    e.preventDefault();
    
    if (editLoading) return;

    try {
      setEditLoading(true);
      setEditMessage(currentLanguage === 'zh' ? '正在保存...' : 'Saving...');
      setEditMessageType('info');
      
      console.log('💾 Saving profile changes:', editFormData);
      
      const response = await usersAPI.updateProfile(editFormData);
      
      if (response.success) {
        // 更新本地用户数据 / Update local user data
        setUser(prev => ({
          ...prev,
          ...response.data.user
        }));
        
        setIsEditing(false);
        setEditMessage(currentLanguage === 'zh' ? '资料更新成功！' : 'Profile updated successfully!');
        setEditMessageType('success');
        
        // 3秒后清除成功消息 / Clear success message after 3 seconds
        setTimeout(() => {
          setEditMessage('');
        }, 3000);
        
        console.log('✅ Profile updated successfully');
      } else {
        setEditMessage(response.message || (currentLanguage === 'zh' ? '更新失败' : 'Update failed'));
        setEditMessageType('error');
      }
    } catch (err) {
      console.error('❌ Error updating profile:', err);
      setEditMessage(currentLanguage === 'zh' ? '网络错误' : 'Network error');
      setEditMessageType('error');
    } finally {
      setEditLoading(false);
    }
  };

  // 处理退出登录
  // Handle logout
  const handleLogoutClick = () => {
    handleLogout();
    navigate('/');
  };

  if (!user) {
    return (
      <div className="profile-container">
        <div className="loading-message">
          <p>🔄 {currentLanguage === 'zh' ? '正在加载...' : 'Loading...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      {/* 个人信息卡片 / User info card */}
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            {user.displayName ? user.displayName.charAt(0).toUpperCase() : user.username.charAt(0).toUpperCase()}
          </div>
          <div className="profile-info">
            <h1 className="profile-name">{user.displayName || user.username}</h1>
            <p className="profile-email">{user.email}</p>
            {user.university && (
              <p className="profile-university">🎓 {user.university}</p>
            )}
          </div>
        </div>
        
        {/* Week 8: 个人简介显示 / About section display */}
        {!isEditing && user.about && (
          <div className="profile-about">
            <p>{user.about}</p>
          </div>
        )}
        
        {/* Week 8: 编辑表单 / Edit form */}
        {isEditing && (
          <div className="profile-edit-form">
            <form onSubmit={saveProfile}>
              <div className="form-group">
                <label htmlFor="displayName">
                  {currentLanguage === 'zh' ? '显示名称' : 'Display Name'}:
                </label>
                <input
                  type="text"
                  id="displayName"
                  name="displayName"
                  value={editFormData.displayName}
                  onChange={handleEditFormChange}
                  placeholder={currentLanguage === 'zh' ? '输入您的显示名称' : 'Enter your display name'}
                  maxLength="50"
                  disabled={editLoading}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="about">
                  {currentLanguage === 'zh' ? '个人简介' : 'About'}:
                </label>
                <textarea
                  id="about"
                  name="about"
                  value={editFormData.about}
                  onChange={handleEditFormChange}
                  placeholder={currentLanguage === 'zh' ? '介绍一下自己吧...' : 'Tell us about yourself...'}
                  maxLength="500"
                  rows="3"
                  disabled={editLoading}
                />
                <small className="char-count">
                  {editFormData.about.length}/500
                </small>
              </div>
              
              <div className="form-group">
                <label htmlFor="university">
                  {currentLanguage === 'zh' ? '所在大学' : 'University'}:
                </label>
                <select
                  id="university"
                  name="university"
                  value={editFormData.university}
                  onChange={handleEditFormChange}
                  disabled={editLoading}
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
            </form>
          </div>
        )}
        
        {/* Week 8: 编辑消息显示 / Edit message display */}
        {editMessage && (
          <div className={`edit-message ${editMessageType}`}>
            {editMessage}
          </div>
        )}
        
        {/* Week 8: 增强的统计信息 - 可点击 / Enhanced statistics - Clickable */}
        <div className="profile-stats">
          <div 
            className={`stat-item clickable ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => handleTabSwitch('posts')}
          >
            <span className="stat-number">{statistics?.postsCount || userPosts.length}</span>
            <span className="stat-label">
              {currentLanguage === 'zh' ? '帖子' : 'Posts'}
            </span>
          </div>
          
          {statistics && (
            <>
              <div 
                className={`stat-item clickable ${activeTab === 'likes' ? 'active' : ''}`}
                onClick={() => handleTabSwitch('likes')}
              >
                <span className="stat-number">{statistics.totalLikes || 0}</span>
                <span className="stat-label">
                  {currentLanguage === 'zh' ? '点赞' : 'Likes'}
                </span>
              </div>
              
              <div 
                className={`stat-item clickable ${activeTab === 'comments' ? 'active' : ''}`}
                onClick={() => handleTabSwitch('comments')}
              >
                <span className="stat-number">{statistics.totalComments || 0}</span>
                <span className="stat-label">
                  {currentLanguage === 'zh' ? '评论' : 'Comments'}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Week 8: 操作按钮 / Action buttons */}
        <div className="profile-actions">
          {!isEditing ? (
            <>
              <button onClick={startEditing} className="edit-profile-btn">
                ✏️ {currentLanguage === 'zh' ? '编辑资料' : 'Edit Profile'}
              </button>
              <button onClick={handleLogoutClick} className="logout-btn">
                🚪 {currentLanguage === 'zh' ? '退出登录' : 'Logout'}
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={saveProfile} 
                className="save-btn"
                disabled={editLoading}
              >
                {editLoading ? '💾' : '✅'} {currentLanguage === 'zh' ? (editLoading ? '保存中...' : '保存') : (editLoading ? 'Saving...' : 'Save')}
              </button>
              <button 
                onClick={cancelEditing} 
                className="cancel-btn"
                disabled={editLoading}
              >
                ❌ {currentLanguage === 'zh' ? '取消' : 'Cancel'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Week 8: 标签页内容区域 / Tab content area */}
      <div className="user-activity-section">
        <h2>
          {activeTab === 'posts' && (currentLanguage === 'zh' ? '我的帖子' : 'My Posts')}
          {activeTab === 'likes' && (currentLanguage === 'zh' ? '我点赞的帖子' : 'Liked Posts')}
          {activeTab === 'comments' && (currentLanguage === 'zh' ? '收到的评论' : 'Received Comments')}
        </h2>
        
        {/* 标签页加载状态 / Tab loading state */}
        {tabLoading && (
          <div className="loading-message">
            <p>🔄 {currentLanguage === 'zh' ? '正在加载...' : 'Loading...'}</p>
          </div>
        )}
        
        {/* 标签页错误状态 / Tab error state */}
        {tabError && (
          <div className="error-message">
            <p>❌ {tabError}</p>
          </div>
        )}
        
        {/* 标签页内容 / Tab content */}
        {!tabLoading && !tabError && (
          <>
            {/* 帖子标签页 / Posts tab */}
            {activeTab === 'posts' && (
              <>
                {userPosts.length > 0 ? (
                  <div className="posts-grid">
                    {userPosts.map(post => (
                      <div key={post._id} className="post-card">
                        <div className="post-header">
                          <span className="post-category">{post.category}</span>
                          <span className="emotion-tag">{post.emotionTag}</span>
                        </div>
                        <h3 className="post-title">
                          <Link to={`/post/${post._id}`}>{post.title}</Link>
                        </h3>
                        <p className="post-preview">
                          {post.content.length > 100 
                            ? `${post.content.substring(0, 100)}...` 
                            : post.content
                          }
                        </p>
                        <div className="post-footer">
                          <div className="post-meta">
                            <span className="post-time">{formatTimeAgo(post.createdAt)}</span>
                          </div>
                          <div className="post-stats">
                            <span className="comment-count">💬 {post.commentsCount || 0}</span>
                            <span className="like-count">❤️ {post.likesCount || 0}</span>
                            <span className="view-count">👁️ {post.views || 0}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="no-content-message">
                    <p>📝 {currentLanguage === 'zh' ? '您还没有发布过帖子' : 'You haven\'t posted anything yet'}</p>
                    <Link to="/create-post" className="create-post-btn">
                      {currentLanguage === 'zh' ? '发布第一篇帖子' : 'Create Your First Post'}
                    </Link>
                  </div>
                )}
              </>
            )}
            
            {/* 点赞标签页 / Likes tab */}
            {activeTab === 'likes' && (
              <>
                {likedPosts.length > 0 ? (
                  <div className="posts-grid">
                    {likedPosts.map(post => (
                      <div key={post._id} className="post-card liked-post">
                        <div className="post-header">
                          <span className="post-category">{post.category}</span>
                          <span className="emotion-tag">{post.emotionTag}</span>
                          {post.likedAt && (
                            <span className="liked-time">
                              ❤️ {formatTimeAgo(post.likedAt)}
                            </span>
                          )}
                        </div>
                        <h3 className="post-title">
                          <Link to={`/post/${post._id}`}>{post.title}</Link>
                        </h3>
                        <p className="post-preview">
                          {post.content.length > 100 
                            ? `${post.content.substring(0, 100)}...` 
                            : post.content
                          }
                        </p>
                        <div className="post-footer">
                          <div className="post-meta">
                            <span className="post-author">
                              {currentLanguage === 'zh' ? '作者' : 'By'}: {post.author?.displayName || post.author?.username}
                            </span>
                            <span className="post-time">{formatTimeAgo(post.createdAt)}</span>
                          </div>
                          <div className="post-stats">
                            <span className="comment-count">💬 {post.commentsCount || 0}</span>
                            <span className="like-count">❤️ {post.likesCount || 0}</span>
                            <span className="view-count">👁️ {post.views || 0}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="no-content-message">
                    <p>❤️ {currentLanguage === 'zh' ? '您还没有点赞过任何帖子' : 'You haven\'t liked any posts yet'}</p>
                    <Link to="/" className="browse-posts-btn">
                      {currentLanguage === 'zh' ? '去首页看看' : 'Browse Posts'}
                    </Link>
                  </div>
                )}
              </>
            )}
            
            {/* 评论标签页 / Comments tab */}
            {activeTab === 'comments' && (
              <>
                {userComments.length > 0 ? (
                  <div className="comments-list">
                    {userComments.map(comment => {
                      const currentUser = getCurrentUser();
                      const isOwnComment = currentUser && comment.author && 
                                         (comment.author._id === currentUser._id || comment.author._id === currentUser.id);
                      
                      return (
                        <div key={comment._id} className={`comment-card received-comment ${isOwnComment ? 'own-comment' : ''}`}>
                          <div className="comment-header">
                            <div className="comment-author-info">
                              <span className={`comment-author-name ${isOwnComment ? 'own-author' : ''}`}>
                                {isOwnComment && (currentLanguage === 'zh' ? '你' : 'You')} 
                                {!isOwnComment && (comment.author?.displayName || comment.author?.username || (currentLanguage === 'zh' ? '匿名用户' : 'Anonymous'))}
                                {isOwnComment && (currentLanguage === 'zh' ? ' (自己的评论)' : ' (Your comment)')}
                              </span>
                              <span className="comment-time">{formatTimeAgo(comment.createdAt)}</span>
                            </div>
                            {comment.post && (
                              <Link to={`/post/${comment.post._id}`} className="comment-post-link">
                                <span className="comment-post-title">
                                  {isOwnComment 
                                    ? (currentLanguage === 'zh' ? '你评论了自己的帖子' : 'You commented on your post')
                                    : (currentLanguage === 'zh' ? '评论了你的帖子' : 'Commented on')
                                  }: {comment.post.title}
                                </span>
                                <span className="comment-post-category">{comment.post.category}</span>
                              </Link>
                            )}
                          </div>
                          <div className="comment-content">
                            <p>{comment.content}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="no-content-message">
                    <p>💬 {currentLanguage === 'zh' ? '您的帖子还没有收到任何评论' : 'Your posts haven\'t received any comments yet'}</p>
                    <Link to="/create-post" className="create-post-btn">
                      {currentLanguage === 'zh' ? '发布帖子吸引评论' : 'Create a Post to Get Comments'}
                    </Link>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Profile;