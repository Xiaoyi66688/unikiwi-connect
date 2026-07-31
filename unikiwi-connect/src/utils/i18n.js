/*
==============================================
                   Week 7
             第七周项目内容
==============================================
Internationalization (i18n) System - 国际化系统
Language switching functionality for English/Chinese
英文/中文语言切换功能
==============================================
*/

// i18n.js
// 国际化系统，管理英文和中文语言切换
// Internationalization system for English/Chinese language switching

// 语言文本定义 / Language text definitions
const translations = {
  en: {
    // 导航栏 / Navigation
    nav: {
      home: "Home",
      createPost: "Create Post",
      login: "Login",
      register: "Register",
      profile: "Profile",
      logout: "Logout",
      language: "中文"
    },
    
    // 首页 / Home page
    home: {
      title: "Welcome to UniKiwi Connect!",
      subtitle: "Connect, Share, Thrive in New Zealand Universities.",
      description: "Join New Zealand's premier university community platform. Connect with fellow students, share your experiences, and thrive together in your academic journey across Aotearoa.",
      shareExperience: "Share Your Experience",
      joinCommunity: "Join Community",
      signIn: "Sign In",
      recentPosts: "Recent Community Posts",
      createNewPost: "+ Create New Post",
      loading: "Loading posts...",
      networkError: "Network error, unable to load posts",
      retry: "Retry",
      noPosts: "No posts yet. Be the first to share your experience!",
      createFirstPost: "Create First Post",
      viewAllPosts: "View All Posts",
      loadMore: "Load More Posts",
      loadingMore: "Loading more posts...",
      noMorePosts: "No more posts to load",
      comments: "comments",
      likes: "likes",
      views: "views",
      by: "By",
      anonymous: "Anonymous"
    },
    
    // 登录页面 / Login page
    login: {
      title: "Login",
      subtitle: "Welcome back to UniKiwi Connect",
      email: "Email Address",
      password: "Password",
      loginButton: "Login",
      registerLink: "Don't have an account? Register here",
      loginSuccess: "Login successful! Welcome back",
      loginFailed: "Login failed, please try again",
      networkError: "Network error, please check if backend server is running",
      logging: "Logging in...",
      emailRequired: "Please enter your email address!",
      passwordRequired: "Please enter your password!"
    },
    
    // 注册页面 / Register page
    register: {
      title: "Join UniKiwi Connect",
      subtitle: "Create your account to connect with fellow students across New Zealand universities.",
      username: "Username",
      email: "Email Address",
      password: "Password",
      confirmPassword: "Confirm Password",
      displayName: "Display Name (Optional)",
      university: "University",
      selectUniversity: "Select your university",
      registerButton: "Create Account",
      loginLink: "Already have an account? Login here",
      registerSuccess: "Registration successful! Welcome",
      registerFailed: "Registration failed, please try again",
      registering: "Registering...",
      passwordMismatch: "Passwords do not match!",
      passwordTooShort: "Password must be at least 6 characters!",
      networkError: "Network error, please check if backend server is running",
      universities: {
        auckland: "University of Auckland",
        aut: "Auckland University of Technology",
        waikato: "University of Waikato",
        massey: "Massey University",
        victoria: "Victoria University of Wellington",
        canterbury: "University of Canterbury",
        lincoln: "Lincoln University",
        otago: "University of Otago"
      }
    },
    
    // 发帖页面 / Create Post page
    createPost: {
      title: "Create New Post",
      subtitle: "Share your experience with the UniKiwi Connect community",
      loginRequired: "Please login first to create a post",
      postTitle: "Post Title",
      titlePlaceholder: "What would you like to share or ask about?",
      category: "Category",
      content: "Content",
      contentPlaceholder: "Share your thoughts, experiences, or ask questions...",
      emotionTag: "How are you feeling?",
      anonymous: "Post anonymously (your username won't be shown)",
      cancel: "Cancel",
      createPost: "Create Post",
      publishing: "Publishing...",
      publishSuccess: "Post published successfully! Redirecting...",
      publishFailed: "Failed to publish, please try again",
      titleTooShort: "Title must be at least 5 characters!",
      contentTooShort: "Content must be at least 10 characters!",
      fillRequired: "Please fill in both title and content!",
      networkError: "Network error, please check if backend server is running",
      categories: {
        general: "General Discussion",
        housing: "Housing & Accommodation",
        visa: "Visa & Immigration",
        jobs: "Part-time Jobs",
        study: "Study & Academic",
        social: "Social & Events",
        "mental-health": "Mental Health & Support",
        culture: "Culture & Lifestyle"
      },
      emotions: {
        happy: "😊 Happy",
        excited: "🎉 Excited",
        neutral: "😐 Neutral",
        confused: "😕 Confused",
        stressed: "😰 Stressed",
        lonely: "😔 Lonely",
        grateful: "🙏 Grateful"
      }
    },
    
    // 通用 / Common
    common: {
      minutesAgo: "minutes ago",
      hourAgo: "hour ago",
      hoursAgo: "hours ago",
      dayAgo: "day ago",
      daysAgo: "days ago",
      just: "just now"
    },
    
    // Week 8: 帖子详情页 / Post detail page
    post: {
      like: "Like",
      liked: "Liked",
      comments: "Comments",
      addComment: "Add a Comment",
      postComment: "Post Comment",
      posting: "Posting...",
      shareThoughts: "Share your thoughts...",
      loginToComment: "Please login first to comment",
      loginToLike: "Please login first to like",
      noComments: "No comments yet. Be the first to comment!",
      loading: "Loading post...",
      loadingComments: "Loading comments...",
      notFound: "Post not found",
      backToHome: "Back to Home",
      invalidId: "Invalid post ID",
      networkError: "Network error, unable to load post",
      views: "views",
      likes: "likes",
      by: "By",
      anonymous: "Anonymous",
      // Week 8: 评论编辑功能 / Comment editing features
      editComment: "Edit",
      deleteComment: "Delete",
      saveEdit: "Save",
      cancelEdit: "Cancel",
      editingComment: "Editing comment...",
      commentUpdated: "Comment updated successfully",
      commentEditFailed: "Failed to edit comment"
    },
    
    // Week 8: 个人主页 / Profile page
    profile: {
      myPosts: "My Posts",
      posts: "Posts",
      logout: "Logout",
      noPosts: "You haven't posted anything yet",
      createFirstPost: "Create Your First Post",
    }
  },
  
  zh: {
    // 导航栏
    nav: {
      home: "首页",
      createPost: "发帖",
      login: "登录",
      register: "注册",
      profile: "个人主页",
      logout: "退出登录",
      language: "English"
    },
    
    // 首页
    home: {
      title: "欢迎来到UniKiwi Connect！",
      subtitle: "在新西兰大学中连接、分享、成长。",
      description: "加入新西兰首屈一指的大学社区平台。与同学们建立联系，分享您的经历，在新西兰的学术旅程中共同成长。",
      shareExperience: "分享您的经历",
      joinCommunity: "加入社区",
      signIn: "登录",
      recentPosts: "最新社区帖子",
      createNewPost: "+ 发布新帖",
      loading: "正在加载帖子...",
      networkError: "网络错误，无法加载帖子",
      retry: "重试",
      noPosts: "还没有帖子。成为第一个分享经验的人吧！",
      createFirstPost: "发布第一篇帖子",
      viewAllPosts: "查看所有帖子",
      loadMore: "加载更多帖子",
      loadingMore: "正在加载更多帖子...",
      noMorePosts: "没有更多帖子了",
      comments: "评论",
      likes: "点赞",
      views: "浏览",
      by: "作者",
      anonymous: "匿名"
    },
    
    // 登录页面
    login: {
      title: "登录",
      subtitle: "欢迎回到UniKiwi Connect",
      email: "邮箱地址",
      password: "密码",
      loginButton: "登录",
      registerLink: "没有账号？点击注册",
      loginSuccess: "登录成功！欢迎回来",
      loginFailed: "登录失败，请重试",
      networkError: "网络错误，请检查后端服务器是否运行",
      logging: "正在登录...",
      emailRequired: "请输入邮箱地址！",
      passwordRequired: "请输入密码！"
    },
    
    // 注册页面
    register: {
      title: "加入UniKiwi Connect",
      subtitle: "创建您的账户，与新西兰各大学的同学建立联系。",
      username: "用户名",
      email: "邮箱地址",
      password: "密码",
      confirmPassword: "确认密码",
      displayName: "显示名称（可选）",
      university: "大学",
      selectUniversity: "选择您的大学",
      registerButton: "创建账户",
      loginLink: "已有账号？点击登录",
      registerSuccess: "注册成功！欢迎",
      registerFailed: "注册失败，请重试",
      registering: "正在注册...",
      passwordMismatch: "密码不匹配！",
      passwordTooShort: "密码至少需要6位字符！",
      networkError: "网络错误，请检查后端服务器是否运行",
      universities: {
        auckland: "奥克兰大学",
        aut: "奥克兰理工大学",
        waikato: "怀卡托大学",
        massey: "梅西大学",
        victoria: "惠灵顿维多利亚大学",
        canterbury: "坎特伯雷大学",
        lincoln: "林肯大学",
        otago: "奥塔哥大学"
      }
    },
    
    // 发帖页面
    createPost: {
      title: "发布新帖",
      subtitle: "与UniKiwi Connect社区分享您的经历",
      loginRequired: "请先登录才能发帖",
      postTitle: "帖子标题",
      titlePlaceholder: "您想分享或询问什么？",
      category: "分类",
      content: "内容",
      contentPlaceholder: "分享您的想法、经历或提出问题...",
      emotionTag: "您现在的心情如何？",
      anonymous: "匿名发帖（不显示您的用户名）",
      cancel: "取消",
      createPost: "发布帖子",
      publishing: "发布中...",
      publishSuccess: "帖子发布成功！即将跳转...",
      publishFailed: "发布失败，请重试",
      titleTooShort: "标题至少需要5个字符！",
      contentTooShort: "内容至少需要10个字符！",
      fillRequired: "请填写标题和内容！",
      networkError: "网络错误，请检查后端服务器是否运行",
      categories: {
        general: "综合讨论",
        housing: "住房与住宿",
        visa: "签证与移民",
        jobs: "兼职工作",
        study: "学习与学术",
        social: "社交与活动",
        "mental-health": "心理健康与支持",
        culture: "文化与生活"
      },
      emotions: {
        happy: "😊 开心",
        excited: "🎉 兴奋",
        neutral: "😐 平静",
        confused: "😕 困惑",
        stressed: "😰 压力",
        lonely: "😔 孤独",
        grateful: "🙏 感恩"
      }
    },
    
    // 通用
    common: {
      minutesAgo: "分钟前",
      hourAgo: "小时前",
      hoursAgo: "小时前",
      dayAgo: "天前",
      daysAgo: "天前",
      just: "刚刚"
    },
    
    // Week 8: 帖子详情页
    post: {
      like: "点赞",
      liked: "已点赞",
      comments: "评论",
      addComment: "发表评论",
      postComment: "发表评论",
      posting: "发表中...",
      shareThoughts: "分享您的想法...",
      loginToComment: "请先登录才能发表评论",
      loginToLike: "请先登录才能点赞",
      noComments: "还没有评论，成为第一个评论的人吧！",
      loading: "正在加载帖子...",
      loadingComments: "正在加载评论...",
      notFound: "帖子未找到",
      backToHome: "返回首页",
      invalidId: "无效的帖子ID",
      networkError: "网络错误，无法加载帖子",
      views: "浏览",
      likes: "点赞",
      by: "作者",
      anonymous: "匿名",
      // Week 8: 评论编辑功能
      editComment: "编辑",
      deleteComment: "删除",
      saveEdit: "保存",
      cancelEdit: "取消",
      editingComment: "正在编辑评论...",
      commentUpdated: "评论更新成功",
      commentEditFailed: "编辑评论失败"
    },
    
    // Week 8: 个人主页
    profile: {
      myPosts: "我的帖子",
      posts: "帖子",
      logout: "退出登录",
      noPosts: "您还没有发布过帖子",
      createFirstPost: "发布第一篇帖子",
    }
  }
};

// 语言管理类 / Language management class
class I18n {
  constructor() {
    // 从localStorage获取保存的语言，默认为英文
    // Get saved language from localStorage, default to English
    this.currentLanguage = localStorage.getItem('language') || 'en';
    this.listeners = [];
  }

  // 获取当前语言 / Get current language
  getCurrentLanguage() {
    return this.currentLanguage;
  }

  // 切换语言 / Switch language
  setLanguage(lang) {
    if (lang !== this.currentLanguage && translations[lang]) {
      this.currentLanguage = lang;
      localStorage.setItem('language', lang);
      
      // 通知所有监听器语言已改变 / Notify all listeners that language has changed
      this.listeners.forEach(callback => callback(lang));
    }
  }

  // 添加语言变化监听器 / Add language change listener
  addListener(callback) {
    this.listeners.push(callback);
  }

  // 移除语言变化监听器 / Remove language change listener
  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  // 获取翻译文本 / Get translated text
  t(key) {
    const keys = key.split('.');
    let value = translations[this.currentLanguage];
    
    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k];
      } else {
        // 如果找不到翻译，返回英文版本或key本身
        // If translation not found, return English version or key itself
        console.warn(`Translation missing for key: ${key} in language: ${this.currentLanguage}`);
        let englishValue = translations.en;
        for (const k of keys) {
          if (englishValue && typeof englishValue === 'object') {
            englishValue = englishValue[k];
          } else {
            return key;
          }
        }
        return englishValue || key;
      }
    }
    
    return value || key;
  }
}

// 创建全局i18n实例 / Create global i18n instance
const i18n = new I18n();

export default i18n;
