import { Routes, Route } from 'react-router-dom';
import LoginPage from './pages/login';
import HomePage from './pages/home'; // 导入 HomePage 组件
import Dashboard from './pages/dashboard'; // 导入 Dashboard 组件
import UserManagement from './pages/user-management'; // 导入 UserManagement 组件
import UserConversation from './pages/user-conversation'; // 导入 UserConversation 组件
import ApplicationManagement from './pages/app-management'; // 导入 ApplicationManagement 组件
import ProtectedRoute from './router/ProtectedRoute';
import NotFound from './pages/NotFound'; // 导入 NotFound 组件


// import ThemeSwitcher from './components/ThemeSwitcher';

import './App.css';
import SharePage from './pages/sharePage';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} /> {/* 登录页路由 */}
      <Route element={<ProtectedRoute allowedRoles={['super_admin', 'admin', 'user']} />}>
        <Route
          path="/"
          element={
            <Dashboard>
              {/* <ThemeSwitcher /> */}
              <HomePage />
            </Dashboard>
          }
        />{' '}
      </Route>
      {/* 主页路由使用布局 */}
      <Route element={<ProtectedRoute allowedRoles={['super_admin', 'admin']} />}>
        <Route path="/user-management" element={<Dashboard><UserManagement /></Dashboard>} /> {/* 用户管理页路由 */}
      </Route>
      <Route element={<ProtectedRoute allowedRoles={['super_admin', 'admin', 'user']} />}>
        <Route path="/user-conversation/:app_id?/:conversationId?" element={<Dashboard><UserConversation /></Dashboard>} /> {/* 用户对话页路由 */}
      </Route>
      <Route element={<ProtectedRoute allowedRoles={['super_admin','admin']} />}>
        <Route path="/application-management" element={<Dashboard><ApplicationManagement /></Dashboard>} /> {/* 应用管理页路由 */}
      </Route>
      <Route path="*" element={<NotFound />} /> {/* 404 页面路由 */}
      <Route path="/share/:app_id?/:conversationId?" element={<SharePage />} /> {/* 分享页路由 */}
    </Routes>
  );
}

export default App;
