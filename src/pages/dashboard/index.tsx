import React, { useEffect, useState } from 'react';
import { Layout, Menu, Button, theme, ConfigProvider, message } from 'antd';
import { useTheme } from '../../theme/ThemeContext';
import { Link, useLocation } from 'react-router-dom';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  TeamOutlined,
  MessageOutlined,
  ShareAltOutlined,
  AppstoreOutlined,
  RobotOutlined,
} from '@ant-design/icons';
import logo from '@/assets/react.svg';
import UserDropdown from '../../components/UserDropdown'; // 导入 UserDropdown
import useIsPc from '@/hooks/useIsPc'; // 导入 useIsPc Hook
import './style/index.css';
const { Sider, Content, Header, Footer } = Layout; // 导入 Footer
import { useUserStore } from '@/store/userStore';
import { getApps } from '@/api/service';
import logoX from '@/assets/logoX.png';
import logoName from "@/assets/login-logo-small.png"

interface DashboardProps {
  children: React.ReactNode;
} // Added a comment to force file modification







const Dashboard: React.FC<DashboardProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { theme: currentTheme } = useTheme();
  const { token: { colorBgContainer, borderRadiusLG }, } = theme.useToken();
  const isPc = useIsPc(); // 使用 useIsPc Hook
  const location = useLocation(); // 获取当前路由信息
  const [selectedKey, setSelectedKey] = useState('1'); // 默认选中主页
  const [openKeys, setOpenKeys] = useState<string[]>(['6']); // 用于控制菜单的展开/收起
  const { user } = useUserStore();
  const { apps } = useUserStore(); // Access apps from Zustand store
  console.log("user===========dashboard", user, user?.app_ids, apps);

  const baseMenuItems = [
    {
      key: '1',
      icon: <UserOutlined />,
      label: <Link to="/">主页</Link>,
    },
    

  ];

  const adminMenuItems = [
    {
      key: '4',
      icon: <TeamOutlined />,
      label: <Link to="/user-management">用户管理</Link>,
    },
    {
      key: '2',
      icon: <AppstoreOutlined />,
      label: <Link to="/application-management">应用管理</Link>,
    },
  ];

  const appManagementItem = {
    key: '6',
    icon: <RobotOutlined />,
    label: "应用列表",
    children: user?.app_ids?.map((app_id) => {
      const realapp = apps.find(app => app.id === app_id);
      return {
        key: 'app_' + realapp?.id?.toString(),
        icon: <img src={realapp?.icon_url} alt="icon" width={20} height={20} style={{borderRadius: '50%'}}/>,
        label: <Link to={`/user-conversation/${realapp?.id?.toString()}`}>{realapp?.name}</Link>,
      };
    }),
  };

  const menuItems = user?.role === 'user' ? [...baseMenuItems,appManagementItem] : [...baseMenuItems,...adminMenuItems,appManagementItem];
  
  
  useEffect(() => {
    const fetchAppsData = async () => {
      try {
        const response = await getApps();
        if (response.code === 200 && response.data && response.data.apps) {
          useUserStore.getState().setApps(response.data.apps);
        } else {
          message.error(response.message || '获取应用列表失败');
        }
      } catch (error) {
        console.error('Error fetching apps:', error);
        message.error('获取应用列表出错');
      }
    };
    fetchAppsData();
  }, []);


  React.useEffect(() => {
   
    if (location.pathname === '/user-conversation') {
      setSelectedKey('5');

    } else if (location.pathname === '/user-management'){
      setSelectedKey('4');

    } else if (location.pathname === '/application-management'){
      setSelectedKey('2');
    } else if (location.pathname === '/'){
      setSelectedKey('1');
    } else if (location.pathname.startsWith('/user-conversation/')) {
      const appId = location.pathname.split('/').pop();
      setSelectedKey('app_' + appId);
      setOpenKeys(['6']); // Keep the '应用列表' submenu open
    }
  }, [location.pathname]);



  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: document.title,
          url: window.location.href,
        });
        console.log('Content shared successfully');
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback for browsers that do not support the Web Share API
      console.log('Web Share API is not supported in this browser.');
      // Optionally, you can provide a fallback like copying the URL to clipboard
      navigator.clipboard.writeText(window.location.href)
        .then(() => alert('链接已复制到剪贴板'))
        .catch((err) => console.error('Failed to copy: ', err));
    }
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: currentTheme === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
      }}
    >
      <Layout className="flex flex-col h-screen layout-bg" style={{ background: currentTheme === 'dark' ? '#001529' : 'linear-gradient(318deg, rgb(242, 230, 255) 0%, rgb(234, 228, 255) 24%, rgb(227, 228, 255) 53%, rgb(244, 251, 255) 100%), linear-gradient(139deg, rgb(100, 229, 255) 0%, rgb(62, 175, 255) 14%, rgb(107, 78, 255) 49%, rgb(159, 50, 255) 94%)' }}>
        {isPc ? (
          // PC 端布局
          <Sider trigger={null} collapsible collapsed={collapsed} width={240}
            style={{
              // background: currentTheme === 'dark' ? '#001529' : '#ffffff',
              background: "none"
            }}>
            <div className='flex items-center justify-center h-[64px] gap-2 px-4'>
              <img src={logoX} alt="logo" width={30} height={30} />
              {/* logoName */}
              {!collapsed ? <img src={logoName} alt="logo" width={100} height={30} /> : null}
              <Button
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{
                  fontSize: '16px',
                  outline: "none",
                  background: currentTheme === 'dark' ? '#001529' : '#ffffff',
                  position: 'absolute',
                  right: -30,
                  top: 20,
                }}
              />
            </div>

            <Menu
              theme={currentTheme}
              mode="inline"
              selectedKeys={[selectedKey]} // 使用 selectedKey 控制选中状态
              openKeys={openKeys} // 控制菜单的展开/收起
              onOpenChange={setOpenKeys} // 展开/收起事件
              onSelect={({ key }) => setSelectedKey(key)} // 更新 selectedKey
              style={{background:"none"}}
              className='layout-border'
              items={menuItems}
            />
            <div style={{
              position: 'absolute',
              bottom: 0,
              width: '100%',
              padding: '16px',

            }}>
              <UserDropdown collapsed={collapsed} />
            </div>
          </Sider>
        ) : null} {/* 移动端不显示 Sider */}

        <Layout style={{ background: "none" }} className={!isPc ? 'flex flex-col h-full' : ''}> {/* 移动端垂直布局并占满高度 */}
          {!isPc ? ( // 移动端显示顶部的 Header 和底部的 Footer
            <Header className='h-[64px] flex items-center justify-between px-6' style={{ background: 'linear-gradient(318deg, rgb(242, 230, 255) 0%, rgb(234, 228, 255) 24%, rgb(227, 228, 255) 53%, rgb(244, 251, 255) 100%), linear-gradient(139deg, rgb(100, 229, 255) 0%, rgb(62, 175, 255) 14%, rgb(107, 78, 255) 49%, rgb(159, 50, 255) 94%)' }}>
              {/* <Button
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{
                  fontSize: '16px',
                  outline:"none",
                  background: currentTheme === 'dark' ? '#001529' : '#ffffff',
                }}
              />
              <ThemeSwitcher /> */}
              <img src={logoX} alt="logo" width={30} height={30} />
              <div className='flex items-center gap-2'>
                
                {!isPc && selectedKey === '5' && (
                  <Button
                    type="text"
                    icon={<ShareAltOutlined />}
                    style={{ fontSize: '16px', outline: 'none', background: 'none' }}
                    onClick={handleShare}
                  />
                )}
                <UserDropdown collapsed={collapsed} />
              </div>


            </Header>
          ) : null}
          <Content
            style={{
              margin: isPc ? '16px 16px' : "0px 0px",
              padding: isPc ? 24 : "0px 0px",
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
            className="flex-1 overflow-y-auto" // 添加 flex-1 和 overflow-y-auto
          >
            {children}
          </Content>
          {!isPc ? (
            <Footer style={{ textAlign: 'center', background:'linear-gradient(318deg, rgb(242, 230, 255) 0%, rgb(234, 228, 255) 24%, rgb(227, 228, 255) 53%, rgb(244, 251, 255) 100%), linear-gradient(139deg, rgb(100, 229, 255) 0%, rgb(62, 175, 255) 14%, rgb(107, 78, 255) 49%, rgb(159, 50, 255) 94%)', padding: "10px 10px 0px 10px" }}>
              <Menu
                theme={currentTheme}
                mode="horizontal"
                selectedKeys={[selectedKey]} // 使用 selectedKey 控制选中状态
                onSelect={({ key }) => setSelectedKey(key)} // 更新 selectedKey
                style={{ background: "none", display: 'flex', justifyContent: 'space-around', alignItems: 'center', borderTop: 'none' }} // 调整样式
                items={menuItems}
              />
            </Footer>
          ) : null}
        </Layout>
      </Layout>
    </ConfigProvider>
  );
};

export default Dashboard;
