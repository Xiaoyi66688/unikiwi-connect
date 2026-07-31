/*
==============================================
                    Week 9
              第九周项目内容
==============================================
Search Results Page - 搜索结果页面
Dedicated search results page with prioritized results
专门的搜索结果页面，按优先级显示结果
==============================================
*/

// SearchResults.js
// 搜索结果页面组件，显示搜索到的帖子，按标题匹配和内容匹配分类显示
// Search results page component, displays found posts categorized by title and content matches
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { postsAPI } from '../utils/api';
import i18n from '../utils/i18n';
import './SearchResults.css';

function SearchResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'all';
  
  // 状态管理
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [titleMatches, setTitleMatches] = useState([]);
  const [contentMatches, setContentMatches] = useState([]);
  // eslint-disable-next-line no-unused-vars
  const [currentLanguage, setCurrentLanguage] = useState(i18n.getCurrentLanguage());

  // 分类选项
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

  // 监听语言变化
  useEffect(() => {
    const handleLanguageChange = (newLanguage) => {
      setCurrentLanguage(newLanguage);
    };

    i18n.addListener(handleLanguageChange);
    return () => {
      i18n.removeListener(handleLanguageChange);
    };
  }, []);

  // 搜索帖子
  useEffect(() => {
    const searchPosts = async () => {
      if (!query.trim()) {
        navigate('/');
        return;
      }

      try {
        setLoading(true);
        setError(null);
        console.log('🔍 Searching posts with query:', query, 'category:', category);
        
        // 获取所有帖子进行搜索
        const response = await postsAPI.getPosts(1, 100); // 获取更多帖子用于搜索
        
        if (response.success) {
          const allPosts = response.data.posts;
          const searchTerm = query.toLowerCase().trim();
          
          // 按分类筛选
          let filteredPosts = allPosts;
          if (category && category !== 'all') {
            filteredPosts = allPosts.filter(post => post.category === category);
          }
          
          // 分类搜索结果：标题匹配优先
          const titleMatchedPosts = [];
          const contentMatchedPosts = [];
          
          filteredPosts.forEach(post => {
            const titleMatch = post.title.toLowerCase().includes(searchTerm);
            const contentMatch = post.content.toLowerCase().includes(searchTerm);
            
            if (titleMatch) {
              titleMatchedPosts.push(post);
            } else if (contentMatch) {
              contentMatchedPosts.push(post);
            }
          });
          
          setTitleMatches(titleMatchedPosts);
          setContentMatches(contentMatchedPosts);
          
          console.log(`✅ Search completed: ${titleMatchedPosts.length} title matches, ${contentMatchedPosts.length} content matches`);
        } else {
          setError(response.message || 'Failed to search posts');
        }
      } catch (err) {
        setError('Network error, unable to search posts');
        console.error('❌ Search error:', err);
      } finally {
        setLoading(false);
      }
    };

    searchPosts();
  }, [query, category, navigate]);

  // 格式化时间
  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffInSeconds = Math.floor((now - postDate) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  // 高亮搜索关键词
  const highlightText = (text, searchTerm) => {
    if (!searchTerm.trim()) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? 
        <mark key={index} className="highlight">{part}</mark> : 
        part
    );
  };

  // 渲染帖子卡片
  const renderPostCard = (post) => (
    <div key={post._id} className="search-post-card">
      <div className="post-header">
        <span className="post-category">{post.category}</span>
        <span className="emotion-tag">{post.emotionTag}</span>
      </div>
      <h3 className="post-title">
        <Link to={`/post/${post._id}`}>
          {highlightText(post.title, query)}
        </Link>
      </h3>
      <p className="post-preview">
        {highlightText(
          post.content.length > 200 
            ? `${post.content.substring(0, 200)}...` 
            : post.content,
          query
        )}
      </p>
      <div className="post-footer">
        <div className="post-meta">
          <span className="post-author">
            By {post.isAnonymous ? 'Anonymous' : (post.author?.displayName || post.author?.username || 'Unknown')}
          </span>
          <span className="post-time">{formatTimeAgo(post.createdAt)}</span>
        </div>
        <div className="post-stats">
          <span className="comment-count">{post.commentsCount || 0} comments</span>
          <span className="like-count">❤️ {post.likesCount || 0}</span>
          <span className="view-count">👁️ {post.views || 0}</span>
        </div>
      </div>
    </div>
  );

  const totalResults = titleMatches.length + contentMatches.length;

  return (
    <div className="search-results-container">
      {/* 搜索结果头部 */}
      <div className="search-header">
        <div className="search-info">
          <h1>Search Results</h1>
          <p className="search-query">
            Searching for: <strong>"{query}"</strong>
            {category !== 'all' && (
              <span className="search-category">
                {' '}in {categories.find(c => c.value === category)?.label}
              </span>
            )}
          </p>
          <p className="results-count">
            {loading ? (
              '🔄 Searching...'
            ) : totalResults === 0 ? (
              '❌ No posts found'
            ) : (
              `📊 Found ${totalResults} post${totalResults !== 1 ? 's' : ''}`
            )}
          </p>
        </div>
        
        <div className="search-actions">
          <button 
            onClick={() => navigate('/')} 
            className="back-button"
          >
            ← Back to Home
          </button>
        </div>
      </div>

      {/* 加载状态 */}
      {loading && (
        <div className="loading-message">
          <p>🔄 Searching posts...</p>
        </div>
      )}

      {/* 错误状态 */}
      {error && (
        <div className="error-message">
          <p>❌ {error}</p>
          <button onClick={() => window.location.reload()} className="retry-btn">
            🔄 Try Again
          </button>
        </div>
      )}

      {/* 搜索结果 */}
      {!loading && !error && (
        <div className="search-results">
          {/* 标题匹配结果 */}
          {titleMatches.length > 0 && (
            <div className="results-section">
              <h2 className="section-title">
                📝 Posts with matching titles ({titleMatches.length})
              </h2>
              <div className="posts-grid">
                {titleMatches.map(renderPostCard)}
              </div>
            </div>
          )}

          {/* 内容匹配结果 */}
          {contentMatches.length > 0 && (
            <div className="results-section">
              <h2 className="section-title">
                📄 Posts with matching content ({contentMatches.length})
              </h2>
              <div className="posts-grid">
                {contentMatches.map(renderPostCard)}
              </div>
            </div>
          )}

          {/* 无结果提示 */}
          {totalResults === 0 && (
            <div className="no-results">
              <h2>🔍 No posts found</h2>
              <p>Try different keywords or check your spelling.</p>
              <div className="search-suggestions">
                <p>Suggestions:</p>
                <ul>
                  <li>Use more general terms</li>
                  <li>Try different category filters</li>
                  <li>Check for typos in your search</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchResults;
