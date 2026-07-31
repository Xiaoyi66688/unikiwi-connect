/*
==============================================
                    Week 7
              第七周项目内容
==============================================
Home Page - 首页，连接真实后端数据
Enhanced homepage with real backend data integration
首页连接真实后端数据，显示实际帖子内容
==============================================
*/

// Home.js
// 首页页面组件，从后端获取和显示真实帖子数据，支持国际化
// Home page component, fetches and displays real post data from backend with i18n support
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { postsAPI } from '../utils/api';
import { isAuthenticated } from '../utils/auth';
import i18n from '../utils/i18n';
import './Home.css';

function Home() {
  const navigate = useNavigate();
  
  // Week 7: 状态管理 - 真实帖子数据
  // Week 7: State management - Real post data
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [currentLanguage, setCurrentLanguage] = useState(i18n.getCurrentLanguage());
  
  // 分页状态管理 / Pagination state management
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const postsPerPage = 6; // 每页显示的帖子数量 / Posts per page
  
  // Week 9: 搜索和筛选状态管理 / Search and filter state management
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filteredPosts, setFilteredPosts] = useState([]);

  // Week 9: 分类选项 - 与CreatePost保持一致
  // Week 9: Category options - consistent with CreatePost
  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'general', label: 'General Discussion' },
    { value: 'housing', label: 'Housing & Accommodation' },
    { value: 'visa', label: 'Visa & Immigration' },
    { value: 'jobs', label: 'Part-time Jobs' },
    { value: 'study', label: 'Study & Academic' },
    { value: 'social', label: 'Social & Events' },
    { value: 'mental-health', label: 'Mental Health & Support' },
    { value: 'culture', label: 'Culture & Lifestyle' }
  ];

  // 检查登录状态
  // Check login status
  useEffect(() => {
    setIsLoggedIn(isAuthenticated());
  }, []);

  // Week 8: 监听认证状态变化事件
  // Week 8: Listen for authentication state changes
  useEffect(() => {
    const handleAuthStateChange = (event) => {
      const { isAuthenticated: authState } = event.detail;
      console.log('🔄 Home: Auth state changed:', authState);
      setIsLoggedIn(authState);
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

  // 获取帖子数据 - 支持分页
  // Fetch posts data - with pagination support
  useEffect(() => {
    const fetchInitialPosts = async () => {
      try {
        setLoading(true);
        console.log('🏠 Fetching initial posts for home page...');
        
        const response = await postsAPI.getPosts(1, postsPerPage);
        
        if (response.success) {
          setPosts(response.data.posts);
          setFilteredPosts(response.data.posts); // Week 9: 初始化筛选帖子
          setCurrentPage(1);
          // 检查是否还有更多帖子
          setHasMore(response.data.posts.length === postsPerPage);
          console.log('✅ Initial posts loaded successfully:', response.data.posts.length, 'posts');
        } else {
          setError(response.message || 'Failed to load posts');
          console.error('❌ Failed to load posts:', response.message);
        }
      } catch (err) {
        setError(currentLanguage === 'zh' ? '网络错误，无法加载帖子' : 'Network error, unable to load posts');
        console.error('❌ Network error loading posts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialPosts();
  }, [currentLanguage]);

  // 格式化时间显示 - 支持国际化
  // Format time display - with i18n support
  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffInMinutes = Math.floor((now - postDate) / (1000 * 60));
    
    if (diffInMinutes < 1) {
      return i18n.t('common.just');
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} ${i18n.t('common.minutesAgo')}`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      if (hours === 1) {
        return `1 ${i18n.t('common.hourAgo')}`;
      } else {
        return `${hours} ${i18n.t('common.hoursAgo')}`;
      }
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      if (days === 1) {
        return `1 ${i18n.t('common.dayAgo')}`;
      } else {
        return `${days} ${i18n.t('common.daysAgo')}`;
      }
    }
  };

  // 加载更多帖子
  // Load more posts
  const loadMorePosts = async () => {
    if (loadingMore || !hasMore) return;

    try {
      setLoadingMore(true);
      console.log('📄 Loading more posts, page:', currentPage + 1);
      
      const response = await postsAPI.getPosts(currentPage + 1, postsPerPage);
      
      if (response.success && response.data.posts.length > 0) {
        const newPostsData = response.data.posts;
        console.log('✅ Received new posts:', newPostsData.length);
        
        // 添加新帖子到现有列表
        setPosts(prevPosts => {
          const updated = [...prevPosts, ...newPostsData];
          console.log('📊 Total posts now:', updated.length);
          return updated;
        });
        
        // 根据当前筛选条件，筛选并添加新帖子到filteredPosts
        let newFilteredPosts = [...newPostsData];
        
        // 按分类筛选
        if (selectedCategory && selectedCategory !== 'all') {
          newFilteredPosts = newFilteredPosts.filter(post => post.category === selectedCategory);
        }
        
        // 按搜索关键词筛选
        if (searchQuery && searchQuery.trim()) {
          const searchTerm = searchQuery.toLowerCase().trim();
          newFilteredPosts = newFilteredPosts.filter(post => {
            const titleMatch = post.title.toLowerCase().includes(searchTerm);
            const contentMatch = post.content.toLowerCase().includes(searchTerm);
            return titleMatch || contentMatch;
          });
        }
        
        // 追加筛选后的新帖子
        setFilteredPosts(prevFiltered => {
          const updated = [...prevFiltered, ...newFilteredPosts];
          console.log('📊 Filtered posts now:', updated.length, '(added', newFilteredPosts.length, 'new)');
          return updated;
        });
        
        setCurrentPage(prevPage => prevPage + 1);
        
        // 检查是否还有更多帖子
        if (response.data.posts.length < postsPerPage) {
          setHasMore(false);
          console.log('📄 No more posts available from server');
        }
        
        console.log('✅ More posts loaded successfully');
      } else {
        // 没有更多帖子了
        setHasMore(false);
        console.log('📄 No more posts to load');
      }
    } catch (err) {
      console.error('❌ Error loading more posts:', err);
      // 不显示错误，只是停止加载更多
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  };

  // Week 9: 搜索和筛选功能
  // Week 9: Search and filter functionality
  const applyFilters = (postsToFilter, query, category) => {
    let filtered = [...postsToFilter];
    
    // 按分类筛选
    if (category && category !== 'all') {
      filtered = filtered.filter(post => post.category === category);
    }
    
    // 按搜索关键词筛选
    if (query && query.trim()) {
      const searchTerm = query.toLowerCase().trim();
      
      filtered = filtered.filter(post => {
        const titleMatch = post.title.toLowerCase().includes(searchTerm);
        const contentMatch = post.content.toLowerCase().includes(searchTerm);
        
        return titleMatch || contentMatch;
      });
    }
    
    setFilteredPosts(filtered);
    console.log(`🔍 Filtered ${filtered.length} posts from ${postsToFilter.length} total`);
  };

  // Week 9: 处理搜索功能 - 跳转到搜索结果页面
  // Week 9: Handle search functionality - navigate to search results page
  const handleSearch = () => {
    if (searchQuery.trim()) {
      const params = new URLSearchParams();
      params.set('q', searchQuery.trim());
      if (selectedCategory !== 'all') {
        params.set('category', selectedCategory);
      }
      navigate(`/search?${params.toString()}`);
    }
  };

  // 处理搜索输入变化 - 实时筛选首页帖子
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    applyFilters(posts, query, selectedCategory);
  };

  // 处理回车键搜索
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // 处理分类筛选变化
  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    applyFilters(posts, searchQuery, category);
  };

  // 清除所有筛选
  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setFilteredPosts(posts);
  };

  return (
    // 首页的主容器
    // Main container for the home page
    <div className="home-container">
      {/* Hero区域 - 主要欢迎内容 */}
      {/* Hero section - main welcome content */}
      <div className="hero-section">
        <h1>{i18n.t('home.title')}</h1>
        <div className="tagline">
          <h2>{i18n.t('home.subtitle')}</h2>
        </div>
        <p className="hero-description">
          {i18n.t('home.description')}
        </p>
        
        {/* Week 7: 动态行动按钮 - 根据登录状态显示 */}
        {/* Week 7: Dynamic action buttons - display based on login status */}
        <div className="hero-actions">
          {isLoggedIn ? (
          <Link to="/create-post" className="cta-button primary">
              {i18n.t('home.shareExperience')}
            </Link>
          ) : (
            <>
              <Link to="/register" className="cta-button primary">
                {i18n.t('home.joinCommunity')}
          </Link>
              <Link to="/login" className="cta-button secondary">
                {i18n.t('home.signIn')}
          </Link>
            </>
          )}
        </div>
      </div>

      {/* Week 9: 紧凑型搜索条 - 支持搜索按钮和回车 */}
      {/* Week 9: Compact search bar - with search button and enter key support */}
      <div className="compact-search-bar">
        <div className="search-container">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search posts... (Press Enter or click Search)"
              value={searchQuery}
              onChange={handleSearchChange}
              onKeyPress={handleKeyPress}
              className="compact-search-input"
            />
          </div>
          
          <select
            value={selectedCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="category-select"
          >
            {categories.map(cat => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
          
          <button 
            className="search-btn" 
            onClick={handleSearch}
            disabled={!searchQuery.trim()}
            title="Search posts"
          >
            Search
          </button>
          
          {(searchQuery || selectedCategory !== 'all') && (
            <button className="clear-btn" onClick={clearFilters} title="Clear filters">
              ✖️
            </button>
          )}
        </div>
        
        {/* 搜索结果统计 - 更紧凑 */}
        {(searchQuery || selectedCategory !== 'all') && (
          <div className="compact-results-info">
            {filteredPosts.length === 0 
              ? '❌ No posts found on this page' 
              : `📊 ${filteredPosts.length} post${filteredPosts.length !== 1 ? 's' : ''} found on this page`
            }
            {searchQuery.trim() && (
              <span className="search-hint">
                • Click "Search" or press Enter for full search results
              </span>
            )}
          </div>
        )}
      </div>

      {/* Week 7: 帖子预览区域 - 真实数据 */}
      {/* Week 7: Post preview area - real data */}
      <div className="posts-section">
        <div className="section-header">
          <h2>{i18n.t('home.recentPosts')}</h2>
          {isLoggedIn && (
            <Link to="/create-post" className="create-post-link">{i18n.t('home.createNewPost')}</Link>
          )}
        </div>
        
        {/* 加载状态 / Loading state */}
        {loading && (
          <div className="loading-message">
            <p>🔄 {i18n.t('home.loading')}</p>
          </div>
        )}
        
        {/* 错误状态 / Error state */}
        {error && (
          <div className="error-message">
            <p>❌ {error}</p>
            <button onClick={() => window.location.reload()} className="retry-btn">
              🔄 {i18n.t('home.retry')}
            </button>
          </div>
        )}
        
        {/* Week 9: 使用筛选后的帖子列表 / Use filtered posts list */}
        {!loading && !error && (
          <>
            {filteredPosts.length > 0 ? (
        <div className="posts-grid">
                {filteredPosts.map(post => (
                  <div key={post._id} className="post-card">
              <div className="post-header">
                <span className="post-category">{post.category}</span>
                <span className="emotion-tag">{post.emotionTag}</span>
              </div>
                    <h3 className="post-title">
                      <Link to={`/post/${post._id}`}>{post.title}</Link>
                    </h3>
                    <p className="post-preview">
                      {post.content.length > 150 
                        ? `${post.content.substring(0, 150)}...` 
                        : post.content
                      }
                    </p>
              <div className="post-footer">
                <div className="post-meta">
                        <span className="post-author">
                          {i18n.t('home.by')} {post.isAnonymous ? i18n.t('home.anonymous') : (post.author?.displayName || post.author?.username || 'Unknown')}
                        </span>
                        <span className="post-time">{formatTimeAgo(post.createdAt)}</span>
                </div>
                <div className="post-stats">
                        <span className="comment-count">{post.commentsCount || 0} {i18n.t('home.comments')}</span>
                        <span className="like-count">❤️ {post.likesCount || 0} {i18n.t('home.likes')}</span>
                        <span className="view-count">👁️ {post.views || 0} {i18n.t('home.views')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
            ) : (
              <div className="no-posts-message">
                <p>📝 {i18n.t('home.noPosts')}</p>
                {isLoggedIn && (
                  <Link to="/create-post" className="cta-button primary">
                    {i18n.t('home.createFirstPost')}
                  </Link>
                )}
              </div>
            )}
            
            {/* Week 9: 加载更多按钮 - 只在没有筛选时显示 / Load more button - only show when not filtering */}
            {filteredPosts.length > 0 && !searchQuery && selectedCategory === 'all' && (
              <div className="load-more-section">
                {hasMore ? (
                  <button 
                    onClick={loadMorePosts} 
                    className="load-more-btn"
                    disabled={loadingMore}
                  >
                    {loadingMore ? (
                      <>🔄 {i18n.t('home.loadingMore')}</>
                    ) : (
                      <>⬇️ {i18n.t('home.loadMore')}</>
                    )}
                  </button>
                ) : (
                  <div className="no-more-posts">
                    📄 {i18n.t('home.noMorePosts')}
                  </div>
                )}
        </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Home; 