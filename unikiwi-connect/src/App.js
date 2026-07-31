/*
==============================================
                    Week 3
              第三周项目内容
==============================================
任务：Build all main front-end pages with mock data,
      create post creation page, improve UI design,
      and make front-end logic work independently.

完成前端页面功能完善，创建发帖页面，优化界面设计，
让前端逻辑独立工作。
==============================================
*/

// App.js
// 网站主入口文件，负责设置路由和导航栏，新增发帖页面路由
// Main entry file of the website, responsible for setting up routing and navigation bar, added create post route
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Post from './pages/Post';
import Profile from './pages/Profile';
import CreatePost from './pages/CreatePost';
import SearchResults from './pages/SearchResults';
import './App.css';

function App() {
  return (
    // Router 包装器，让整个应用支持路由功能
    // Router wrapper to enable routing functionality for the entire app
    <Router>
      <div className="App">
        {/* 导航栏组件 - 在所有页面顶部显示 */}
        {/* Navigation bar component - displays at the top of all pages */}
        <NavBar />
        
        {/* 主要内容区域 - 根据URL显示不同页面 */}
        {/* Main content area - displays different pages based on URL */}
        <main className="main-content">
          {/* 路由配置 - 定义URL和页面组件的对应关系 */}
          {/* Route configuration - defines the mapping between URLs and page components */}
          <Routes>
            {/* 首页路由 / Home page route */}
            <Route path="/" element={<Home />} />
            {/* 登录页面路由 / Login page route */}
            <Route path="/login" element={<Login />} />
            {/* 注册页面路由 / Register page route */}
            <Route path="/register" element={<Register />} />
            {/* 发帖页面路由 / Create post page route */}
            <Route path="/create-post" element={<CreatePost />} />
            {/* 搜索结果页面路由 / Search results page route */}
            <Route path="/search" element={<SearchResults />} />
            {/* 帖子详情页面路由，:id是动态参数 / Post detail page route, :id is dynamic parameter */}
            <Route path="/post/:id" element={<Post />} />
            {/* 个人资料页面路由 / Profile page route */}
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
