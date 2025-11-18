import React from 'react';
import { Dropdown, Menu, Space, Button, Avatar } from 'antd';
import { UserOutlined, LogoutOutlined } from '@ant-design/icons';
import UserSettingsModal from './UserSettingsModal'; // 导入 UserSettingsModal
import { logout } from '../api/service'; // 导入 logout 函数
import { useNavigate } from 'react-router-dom'; // 导入 useNavigate
import { useUserStore } from '../store/userStore'; // 导入 Zustand store
import useIsPc from '@/hooks/useIsPc'; // 导入 useIsPc Hook


interface UserDropdownProps {
  collapsed: boolean;
}

const UserDropdown: React.FC<UserDropdownProps> = ({ collapsed }) => {
  const [isSettingsModalVisible, setIsSettingsModalVisible] = React.useState(false); // 控制用户设置弹窗可见性
  const navigate = useNavigate(); // 获取 navigate 函数
  const { user, logout: storeLogout } = useUserStore(); // 从 Zustand 获取 user 和 logout action
  console.log("user===========",user);
  const isPc = useIsPc(); // 使用 useIsPc Hook
  

  const handleMenuClick = async (e: any) => {
    if (e.key === 'settings') {
      setIsSettingsModalVisible(true);
    } else if (e.key === 'logout') {
      try {
        await logout(); // 调用 API 的 logout
        storeLogout(); // 调用 Zustand store 的 logout action，清除本地 token 和用户状态
        navigate('/login'); // 重定向到登录页
      } catch (error) {
        console.error('Logout failed:', error);
        // 可以显示一个错误消息给用户
      }
    }
  };

  const handleCloseSettingsModal = () => {
    setIsSettingsModalVisible(false);
  };

  const menu = (
    <Menu
      onClick={handleMenuClick}
      items={[
        {
          key: 'settings',
          icon: <UserOutlined />,
          label: '用户设置',
        },
        {
          key: 'logout',
          icon: <LogoutOutlined />,
          label: '退出登录',
        },
      ]}
    />
  );

  return (
    <>
    <Dropdown overlay={menu} trigger={['click']}>
      <Button className="user-dropdown-button" style={{ padding:isPc ? '0 ' : '0px', height: 'auto', border: "none", background: "none" }}>
        <Space>
          <Avatar src={user?.avatar_url} icon={!user?.avatar_url ? <UserOutlined /> : undefined} />
          {!collapsed && isPc && <span className="text-lg font-bold">{user?.display_name || '未登录'}</span>} {/* 显示用户名 */}
        </Space>
      </Button>
    </Dropdown>

    <UserSettingsModal
      isVisible={isSettingsModalVisible}
      onClose={handleCloseSettingsModal}
    />
    </>
  );
};

export default UserDropdown;
