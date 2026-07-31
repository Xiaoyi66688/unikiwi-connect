/*
==============================================
                    Week 7
              第七周项目内容
==============================================
Post Detail Page - 帖子详情页面，连接真实后端数据
Post detail page with real backend data integration
帖子详情页连接真实后端数据，显示实际帖子内容
==============================================
*/

// Post.js
// 帖子详情页面组件，从后端获取和显示真实帖子数据
// Post detail page component, fetches and displays real post data from backend
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { postsAPI, commentsAPI, likesAPI } from '../utils/api';
import { isAuthenticated, getCurrentUser } from '../utils/auth';
import i18n from '../utils/i18n';
import './Post.css';

function Post() {
  // Week 7: 路由和状态管理
  // Week 7: Routing and state management
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(i18n.getCurrentLanguage());
  
  // Week 8: 评论相关状态 / Comment-related states
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState(null);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingContent, setEditingContent] = useState('');
  const [editingSubmitting, setEditingSubmitting] = useState(false);
  
  // Week 8: 点赞相关状态 / Like-related states
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);

  // 检查登录状态
  // Check login status
  useEffect(() => {
    setIsLoggedIn(isAuthenticated());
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

  // 获取帖子详情数据
  // Fetch post detail data
  useEffect(() => {
    const fetchPost = async () => {
      if (!id) {
        setError('无效的帖子ID / Invalid post ID');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log('📄 Fetching post detail for ID:', id);
        
        const response = await postsAPI.getPostDetail(id);
        
        if (response.success) {
          setPost(response.data.post);
          setLikesCount(response.data.post.likesCount || 0);
          
          // Week 8: 直接使用帖子数据中的点赞状态，无需单独API调用
          // Week 8: Use like status from post data directly, no separate API call needed
          if (isAuthenticated() && response.data.post.isLikedByUser !== undefined) {
            setLiked(response.data.post.isLikedByUser);
            console.log('✅ Like status from post data:', response.data.post.isLikedByUser);
          } else {
            setLiked(false);
          }
          
          console.log('✅ Post detail loaded successfully:', response.data.post);
          
          // 获取评论列表
          // Fetch comments list
          fetchComments(id).catch(err => {
            console.warn('⚠️ Failed to fetch comments, but continuing:', err);
            // 即使获取评论失败，也不影响页面显示
          });
        } else {
          setError(response.message || (currentLanguage === 'zh' ? '帖子不存在' : 'Post not found'));
          console.error('❌ Failed to load post:', response.message);
        }
      } catch (err) {
        console.error('❌ Network error loading post:', err);
        console.error('❌ Error details:', err.message, err.stack);
        setError(`网络错误，无法加载帖子 / Network error, unable to load post: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, currentLanguage]); // eslint-disable-line react-hooks/exhaustive-deps

  // Week 8: 获取评论列表
  // Week 8: Fetch comments list
  const fetchComments = async (postId) => {
    try {
      setCommentsLoading(true);
      setCommentsError(null);
      console.log('💬 Fetching comments for post:', postId);
      
      const response = await commentsAPI.getComments(postId);
      
      if (response.success) {
        setComments(response.data.comments);
        console.log('✅ Comments loaded successfully:', response.data.comments.length, 'comments');
      } else {
        setCommentsError(response.message || 'Failed to load comments');
        console.error('❌ Failed to load comments:', response.message);
      }
    } catch (err) {
      setCommentsError(currentLanguage === 'zh' ? '加载评论失败' : 'Failed to load comments');
      console.error('❌ Error loading comments:', err);
    } finally {
      setCommentsLoading(false);
    }
  };

  // Week 8: 移除了单独的fetchLikeStatus函数
  // Week 8: Removed separate fetchLikeStatus function
  // 现在直接从帖子详情API响应中获取点赞状态
  // Now get like status directly from post detail API response

  // Week 8: 处理点赞/取消点赞
  // Week 8: Handle like/unlike
  const handleLikeToggle = async () => {
    if (!isLoggedIn) {
      alert(currentLanguage === 'zh' ? '请先登录才能点赞' : 'Please login first to like');
      navigate('/login');
      return;
    }

    if (likeLoading) return;

    try {
      setLikeLoading(true);
      console.log('❤️ Toggling like for post:', id);
      
      const response = await likesAPI.toggleLike(id);
      
      if (response.success) {
        setLiked(response.data.liked);
        setLikesCount(response.data.likesCount);
        console.log('✅ Like toggled successfully:', response.data.liked ? 'liked' : 'unliked');
      } else {
        alert(response.message || (currentLanguage === 'zh' ? '操作失败' : 'Operation failed'));
      }
    } catch (err) {
      console.error('❌ Error toggling like:', err);
      alert(currentLanguage === 'zh' ? '网络错误' : 'Network error');
    } finally {
      setLikeLoading(false);
    }
  };

  // 格式化时间显示
  // Format time display
  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffInMinutes = Math.floor((now - postDate) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
  };

  // Week 8: 处理添加新评论
  // Week 8: Handle adding new comments
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      alert(currentLanguage === 'zh' ? '请先登录才能发表评论' : 'Please login first to comment');
      navigate('/login');
      return;
    }
    
    if (!newComment.trim()) {
      alert(currentLanguage === 'zh' ? '请输入评论内容' : 'Please enter comment content');
      return;
    }

    if (commentSubmitting) return;

    try {
      setCommentSubmitting(true);
      console.log('💬 Submitting comment:', newComment);
      
      const response = await commentsAPI.createComment({
        content: newComment.trim(),
        post: id,
        isAnonymous: false
      });
      
      if (response.success) {
        // 添加新评论到列表顶部
        setComments(prevComments => [response.data.comment, ...prevComments]);
        setNewComment('');
        
        // 更新帖子评论数
        setPost(prevPost => ({
          ...prevPost,
          commentsCount: (prevPost.commentsCount || 0) + 1
        }));
        
        console.log('✅ Comment submitted successfully');
      } else {
        alert(response.message || (currentLanguage === 'zh' ? '评论发表失败' : 'Failed to post comment'));
      }
    } catch (err) {
      console.error('❌ Error submitting comment:', err);
      alert(currentLanguage === 'zh' ? '网络错误' : 'Network error');
    } finally {
      setCommentSubmitting(false);
    }
  };

  // Week 8: 开始编辑评论
  // Week 8: Start editing comment
  const startEditComment = (comment) => {
    setEditingCommentId(comment._id);
    setEditingContent(comment.content);
  };

  // Week 8: 取消编辑评论
  // Week 8: Cancel editing comment
  const cancelEditComment = () => {
    setEditingCommentId(null);
    setEditingContent('');
  };

  // Week 8: 保存编辑的评论
  // Week 8: Save edited comment
  const saveEditComment = async () => {
    if (!editingContent.trim()) {
      alert(currentLanguage === 'zh' ? '请输入评论内容' : 'Please enter comment content');
      return;
    }

    if (editingSubmitting) return;

    try {
      setEditingSubmitting(true);
      console.log('✏️ Editing comment:', editingCommentId);
      
      const response = await commentsAPI.editComment(editingCommentId, editingContent.trim());
      
      if (response.success) {
        // 更新评论列表中的评论
        setComments(prevComments => 
          prevComments.map(comment => 
            comment._id === editingCommentId 
              ? { ...comment, content: editingContent.trim(), updatedAt: new Date() }
              : comment
          )
        );
        
        // 重置编辑状态
        setEditingCommentId(null);
        setEditingContent('');
        
        console.log('✅ Comment edited successfully');
        
        // 显示成功消息
        alert(currentLanguage === 'zh' ? '评论更新成功' : 'Comment updated successfully');
      } else {
        alert(response.message || (currentLanguage === 'zh' ? '编辑评论失败' : 'Failed to edit comment'));
      }
    } catch (err) {
      console.error('❌ Error editing comment:', err);
      alert(currentLanguage === 'zh' ? '网络错误' : 'Network error');
    } finally {
      setEditingSubmitting(false);
    }
  };

  // Week 8: 删除评论
  // Week 8: Delete comment
  const deleteComment = async (commentId) => {
    if (!window.confirm(currentLanguage === 'zh' ? '确定要删除这条评论吗？' : 'Are you sure you want to delete this comment?')) {
      return;
    }

    try {
      console.log('🗑️ Deleting comment:', commentId);
      
      const response = await commentsAPI.deleteComment(commentId);
      
      if (response.success) {
        // 从评论列表中移除被删除的评论
        setComments(prevComments => prevComments.filter(comment => comment._id !== commentId));
        
        // 更新帖子评论数
        setPost(prevPost => ({
          ...prevPost,
          commentsCount: Math.max((prevPost.commentsCount || 0) - 1, 0)
        }));
        
        console.log('✅ Comment deleted successfully');
        
        // 显示成功消息
        alert(currentLanguage === 'zh' ? '评论删除成功' : 'Comment deleted successfully');
      } else {
        alert(response.message || (currentLanguage === 'zh' ? '删除评论失败' : 'Failed to delete comment'));
      }
    } catch (err) {
      console.error('❌ Error deleting comment:', err);
      alert(currentLanguage === 'zh' ? '网络错误' : 'Network error');
    }
  };

  // Week 8: 检查是否是评论作者
  // Week 8: Check if user is comment author
  const isCommentAuthor = (comment) => {
    const currentUser = getCurrentUser();
    return currentUser && comment.author && 
           (comment.author._id === currentUser._id || comment.author._id === currentUser.id);
  };

  // Week 7: 条件渲染 - 加载、错误、成功状态
  // Week 7: Conditional rendering - loading, error, success states
  if (loading) {
    return (
      <div className="post-container">
        <div className="loading-message">
          <p>🔄 Loading post... / 正在加载帖子...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="post-container">
        <div className="error-message">
          <p>❌ {error}</p>
          <button onClick={() => navigate('/')} className="back-home-btn">
            🏠 Back to Home / 返回首页
          </button>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="post-container">
        <div className="error-message">
          <p>📝 Post not found / 帖子未找到</p>
          <button onClick={() => navigate('/')} className="back-home-btn">
            🏠 Back to Home / 返回首页
          </button>
        </div>
      </div>
    );
  }

  return (
    // Week 7: 帖子详情页面 - 真实数据显示
    // Week 7: Post detail page - real data display
    <div className="post-container">
      {/* 返回按钮 / Back button */}
      <div className="post-header">
        <button onClick={() => navigate('/')} className="back-btn">
          ← Back to Home / 返回首页
        </button>
      </div>

      {/* 帖子内容区域 / Post content area */}
      <div className="post-content">
        {/* 帖子分类和情感标签 / Post category and emotion tag */}
        <div className="post-tags">
          <span className="post-category">{post.category}</span>
          <span className="emotion-tag">{post.emotionTag}</span>
        </div>

        {/* 帖子标题 / Post title */}
        <h1 className="post-title">{post.title}</h1>
        
        {/* 帖子元信息 / Post metadata */}
        <div className="post-meta">
          <span className="post-author">
            By {post.isAnonymous ? 'Anonymous' : (post.author?.displayName || post.author?.username || 'Unknown')}
          </span>
          <span className="post-time">{formatTimeAgo(post.createdAt)}</span>
        </div>

        {/* Week 8: 帖子统计信息和点赞按钮 / Post statistics and like button */}
        <div className="post-stats">
          <span className="view-count">👁️ {likesCount} {currentLanguage === 'zh' ? '点赞' : 'likes'}</span>
          <span className="comment-count">💬 {post.commentsCount || 0} {currentLanguage === 'zh' ? '评论' : 'comments'}</span>
          <span className="view-count">👁️ {post.views || 0} {currentLanguage === 'zh' ? '浏览' : 'views'}</span>
        </div>
        
        {/* Week 8: 点赞按钮 / Like button */}
        {isLoggedIn && (
          <div className="post-actions">
            <button 
              onClick={handleLikeToggle}
              className={`like-btn ${liked ? 'liked' : ''}`}
              disabled={likeLoading}
            >
              {likeLoading ? '🔄' : (liked ? '❤️' : '🤍')} 
              {currentLanguage === 'zh' ? (liked ? '已点赞' : '点赞') : (liked ? 'Liked' : 'Like')}
            </button>
          </div>
        )}
        
        {/* 帖子正文内容 / Post main content */}
        <div className="post-body">
          <p>{post.content}</p>
        </div>
      </div>

      {/* Week 8: 评论区域 / Comments section */}
      <div className="comments-section">
        <h3>{currentLanguage === 'zh' ? '评论' : 'Comments'} ({post.commentsCount || 0})</h3>
        
        {/* 添加新评论的表单（仅登录用户可见）/ Form to add new comments (visible to logged-in users only) */}
        {isLoggedIn ? (
          <div className="add-comment">
            <h4>{currentLanguage === 'zh' ? '发表评论' : 'Add a Comment'}</h4>
            <form onSubmit={handleAddComment}>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={currentLanguage === 'zh' ? '分享您的想法...' : 'Share your thoughts...'}
                rows="3"
                required
                disabled={commentSubmitting}
              />
              <button type="submit" className="comment-submit-btn" disabled={commentSubmitting}>
                {commentSubmitting ? '🔄' : '💬'} {currentLanguage === 'zh' ? (commentSubmitting ? '发表中...' : '发表评论') : (commentSubmitting ? 'Posting...' : 'Post Comment')}
              </button>
            </form>
          </div>
        ) : (
          <div className="login-prompt">
            <p>{currentLanguage === 'zh' ? '请先登录才能发表评论' : 'Please login first to comment'}</p>
            <button onClick={() => navigate('/login')} className="login-btn">
              {currentLanguage === 'zh' ? '登录' : 'Login'}
            </button>
          </div>
        )}

        {/* Week 8: 评论列表 / Comments list */}
        <div className="comments-list">
          {commentsLoading && (
            <div className="loading-message">
              <p>🔄 {currentLanguage === 'zh' ? '正在加载评论...' : 'Loading comments...'}</p>
            </div>
          )}
          
          {commentsError && (
            <div className="error-message">
              <p>❌ {commentsError}</p>
            </div>
          )}
          
          {!commentsLoading && !commentsError && (
            <>
              {comments.length > 0 ? (
                comments.map(comment => (
                  <div key={comment._id} className="comment-item">
                    <div className="comment-header">
                      <span className="comment-author">
                        {comment.isAnonymous ? (currentLanguage === 'zh' ? '匿名用户' : 'Anonymous') : (comment.author?.displayName || comment.author?.username || (currentLanguage === 'zh' ? '未知用户' : 'Unknown User'))}
                      </span>
                      <span className="comment-time">{formatTimeAgo(comment.createdAt)}</span>
                      
                      {/* Week 8: 评论操作按钮（仅作者可见） / Comment action buttons (only visible to author) */}
                      {isLoggedIn && isCommentAuthor(comment) && (
                        <div className="comment-actions">
                          {editingCommentId === comment._id ? (
                            <>
                              <button 
                                onClick={saveEditComment}
                                disabled={editingSubmitting}
                                className="comment-save-btn"
                              >
                                {editingSubmitting ? '💾' : '✅'} {currentLanguage === 'zh' ? '保存' : 'Save'}
                              </button>
                              <button 
                                onClick={cancelEditComment}
                                disabled={editingSubmitting}
                                className="comment-cancel-btn"
                              >
                                ❌ {currentLanguage === 'zh' ? '取消' : 'Cancel'}
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                onClick={() => startEditComment(comment)}
                                className="comment-edit-btn"
                              >
                                ✏️ {currentLanguage === 'zh' ? '编辑' : 'Edit'}
                              </button>
                              <button 
                                onClick={() => deleteComment(comment._id)}
                                className="comment-delete-btn"
                              >
                                🗑️ {currentLanguage === 'zh' ? '删除' : 'Delete'}
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <div className="comment-content">
                      {editingCommentId === comment._id ? (
                        // 编辑模式 / Edit mode
                        <textarea
                          value={editingContent}
                          onChange={(e) => setEditingContent(e.target.value)}
                          className="comment-edit-textarea"
                          rows="3"
                          disabled={editingSubmitting}
                          placeholder={currentLanguage === 'zh' ? '编辑您的评论...' : 'Edit your comment...'}
                        />
                      ) : (
                        // 显示模式 / Display mode
                        <p>{comment.content}</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-comments-message">
                  <p>📝 {currentLanguage === 'zh' ? '还没有评论，成为第一个评论的人吧！' : 'No comments yet. Be the first to comment!'}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Post; 