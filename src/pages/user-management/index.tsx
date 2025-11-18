import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Switch, Modal, message, Tooltip } from 'antd';
import { SearchOutlined, PlusOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import AddUserModal from './components/AddUserModal';
import { Tag } from 'antd';
import ChangePasswordModal from './components/ChangePasswordModal'; // 导入 ChangePasswordModal
import { getUsers, updateUser, deleteUser, getApps } from '../../api/service'; // 导入 getUsers, updateUser, deleteUser, getApps 函数
import type { User as ApiUser } from '../../types/data/user'; // 导入 User 类型，避免命名冲突
import useIsPc from '@/hooks/useIsPc'; // 导入 useIsPc Hook
import { useUserStore } from '@/store/userStore';

const { confirm } = Modal;
// const { Option } = Select; // 移除，因为已移到 AddUserModal

interface User {
  id: string;
  name: string;
  role: string;
  createTime: string;
  status: boolean; // 保持为 status: boolean
  email?: string; // 新增 email 字段
  app_ids?: number[]; // 新增 app_ids 字段
}



const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState({
    totalCount: 0,
    currentPage: 1,
    limit: 10,
    totalPages: 0,
  });
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState<string>('');
  const [isAddModalVisible, setIsAddModalVisible] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<User | null>(null); // 新增状态来管理正在编辑的用户
  const [isChangePasswordModalVisible, setIsChangePasswordModalVisible] = useState<boolean>(false); // 新增状态来控制修改密码弹窗的可见性
  const [changingPasswordUserId, setChangingPasswordUserId] = useState<string | null>(null); // 新增状态来存储正在修改密码的用户ID
  
  // const [form] = Form.useForm(); // 移除，因为已移到 AddUserModal
  const isPc = useIsPc();
  const { apps } = useUserStore(); // Access apps from Zustand store

  const columns = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
      render: (text: string) => (
        <Tooltip title={text}>
          <span className="truncate block" style={{ maxWidth: 130 }}>{text}</span>
        </Tooltip>
      ),
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      width: 200,
      render: (text: string) => (
        <Tooltip title={text}>
          <span className="truncate block" style={{ maxWidth: 180 }}>{text}</span>
        </Tooltip>
      ),
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 100,
    },
    {
      title: '应用配置',
      dataIndex: 'app_ids',
      key: 'app_ids',
      width: 400,
      
      render: (app_ids: number[]) => {
        if (app_ids && app_ids.length > 0) {
          const appNames = app_ids.map(id => apps.find(app => app.id === id)?.name).filter(Boolean);
          return (
            <Space size={[0, 8]} wrap>
              {appNames.map((name, index) => (
                <Tag color="geekblue" key={index}>{name}</Tag>
              ))}
            </Space>
          );
        }
        return '';
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
      render: (text: string) => (
        <Tooltip title={text}>
          <span className="truncate block" style={{ maxWidth: 160 }}>{text}</span>
        </Tooltip>
      ),
    },
    {
      title: isPc ? '账号启/停状态' : '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: boolean, record: User) => (
        <Switch
          checked={status}
          onChange={(checked) => handleToggleAccountStatus(record.id, checked)}
          checkedChildren="启用"
          unCheckedChildren="禁用"
        />
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      render: (_: string, record: User) => (
        <Space size="middle">
          <Button type="link" onClick={() => handleEditUser(record)}>编辑</Button>
          <Button type="link" onClick={() => { setIsChangePasswordModalVisible(true); setChangingPasswordUserId(record.id); }}>修改密码</Button>
          <Button type="link" danger onClick={() => handleDeleteUser(record.id)}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const fetchUsers = async () => {
    const response = await getUsers({
      name: searchText, // 将 searchText 同时作为 name 和 email 参数传递
      // email: searchText,
      page: pagination.currentPage,
      limit: pagination.limit,
    });
    // console.log("Full response from getUsers:", response); // 移除调试日志
    if (response && response.data) {
      const { users: apiUsers, pagination: apiPagination } = response.data; // 解构 users 和 pagination
      const formattedUsers: User[] = apiUsers.map((apiUser: ApiUser) => ({
        id: apiUser.id,
        name: apiUser.display_name || '',
        role: apiUser.role,
        createTime: apiUser.created_at ? new Date(apiUser.created_at).toLocaleString() : '',
        status: apiUser.status, // 直接映射 status 字段
        email: apiUser.email, // 添加 email 字段
        app_ids: apiUser.app_ids || [], // 添加 app_ids 字段
      }));
      setUsers(formattedUsers);
      setPagination(apiPagination); // 使用后端返回的分页信息
    } else {
      console.error("API response or response.data is undefined:", response); // 移除多余的 .users
      setUsers([]); // 清空用户列表
      setPagination(prev => ({ ...prev, totalCount: 0, totalPages: 0 })); // 重置分页
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchText, pagination.currentPage, pagination.limit]); // 依赖项中移除 searchEmail

  

  const onSelectChange = (newSelectedRowKeys: React.Key[]) => {
    setSelectedRowKeys(newSelectedRowKeys);
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
    setPagination((prev) => ({ ...prev, currentPage: 1 })); // 搜索时重置回第一页
  };

  const handleTableChange = (paginationConfig: any) => {
    setPagination((prev) => ({
      ...prev,
      currentPage: paginationConfig.current,
      limit: paginationConfig.pageSize,
    }));
  };

  const handleToggleAccountStatus = async (id: string, checked: boolean) => {
    try {
      const response = await updateUser(id, { status: checked });
      if (response.code === 200) {
        message.success(`用户 ${id} 状态已更新为 ${checked ? '启用' : '禁用'}`);
        fetchUsers(); // 刷新用户列表
      } else {
        message.error(response.message || '更新用户状态失败！');
      }
    } catch (error) {
      console.error("Failed to update user status:", error);
      message.error('更新用户状态失败！');
    }
  };

  const handleDeleteUser = (id: string) => {
    confirm({
      title: '确认删除',
      icon: <ExclamationCircleOutlined />,
      content: `您确定要删除用户 ID 为 ${id} 的用户吗？`,
      onOk: async () => {
        try {
          const response = await deleteUser(id);
          if (response.code === 200) {
            message.success(`用户 ${id} 已删除`);
            fetchUsers(); // 刷新用户列表
          } else {
            message.error(response.message || '删除用户失败！');
          }
        } catch (error) {
          console.error("Failed to delete user:", error);
          message.error('删除用户失败！');
        }
      },
      onCancel() {
        message.info('删除操作已取消');
      },
    });
  };

  const handleBulkDelete = () => {
    confirm({
      title: '确认批量删除',
      icon: <ExclamationCircleOutlined />,
      content: `您确定要删除选中的 ${selectedRowKeys.length} 项用户吗？`,
      onOk: async () => {
        try {
          const deletePromises = selectedRowKeys.map(async (id) => {
            const response = await deleteUser(id as string);
            if (response.code !== 200) {
              throw new Error(response.message || `删除用户 ${id} 失败！`);
            }
          });
          await Promise.all(deletePromises);
          message.success(`已删除 ${selectedRowKeys.length} 项用户`);
          setSelectedRowKeys([]);
          fetchUsers(); // 刷新用户列表
        } catch (error: any) {
          console.error("Failed to bulk delete users:", error);
          message.error(error.message || '批量删除失败！');
        }
      },
      onCancel() {
        message.info('批量删除操作已取消');
      },
    });
  };

  const handleSubmitUser = (values: any) => {
    if (editingUser) {
    
      fetchUsers(); // 重新获取用户列表以更新数据
    } else {
      
      fetchUsers(); // 重新获取用户列表以更新数据
    }
    setIsAddModalVisible(false);
    setEditingUser(null); // 清除编辑状态
  };

  const handleEditUser = (record: User) => {
    setEditingUser(record);
    setIsAddModalVisible(true);
  };

  const handleChangePassword = (userId: string, newPassword: string) => {
    // 在实际应用中，这里会调用API来修改用户密码
    // console.log(`用户 ${userId} 的密码已修改为: ${newPassword}`);
    // message.success(`用户 ${userId} 的密码已修改！`);
    setIsChangePasswordModalVisible(false);
    setChangingPasswordUserId(null);
  };
     
  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };

  

  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
      <h5 className="text-[18px] font-bold mb-4 text-gray-900 dark:text-gray-100">用户管理 ({pagination.totalCount})</h5>
      <div className="mb-4 flex justify-between items-center">
        <Space>
          <Input
            placeholder="搜索名称/邮箱"
            value={searchText}
            onChange={(e) => handleSearch(e.target.value)}
            suffix={<SearchOutlined />}
            style={{ width: isPc ? 300 : '100%' }} // 调整宽度
            allowClear
          />
        </Space>
        <Space>
          {selectedRowKeys.length > 0 && (
            <>
              <span className="text-gray-700 dark:text-gray-300">已选择 {selectedRowKeys.length} 项</span>
              <Button onClick={() => setSelectedRowKeys([])}>取消</Button>
              <Button type="primary" danger onClick={handleBulkDelete} icon={<DeleteOutlined />}>
                批量删除
              </Button>
            </>
          )}
          <Button type="primary" onClick={() => { setIsAddModalVisible(true); setEditingUser(null); }} icon={<PlusOutlined />}>
            新增
          </Button>
        </Space>
      </div>
      <Table
        rowSelection={rowSelection}
        columns={columns as any}
        dataSource={users} // 直接使用 users，因为过滤已在后端完成
        rowKey="id"
        pagination={{
          current: pagination.currentPage,
          pageSize: pagination.limit,
          total: pagination.totalCount,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50'],
          showTotal: (total) => `总共 ${total} 条`,
        }}
        onChange={handleTableChange}
        scroll={{ x: true }}
      />

      <AddUserModal
        isVisible={isAddModalVisible}
        onClose={() => { setIsAddModalVisible(false); setEditingUser(null); }}
        onSubmit={handleSubmitUser}
        mode={editingUser ? 'edit' : 'add'}
        initialValues={editingUser}
        apps={apps}
      />

      <ChangePasswordModal
        isVisible={isChangePasswordModalVisible}
        onClose={() => { setIsChangePasswordModalVisible(false); setChangingPasswordUserId(null); }}
        userId={changingPasswordUserId}
        onSubmit={handleChangePassword}
      />
    </div>
  );
};

export default UserManagement;
