import React, { useState, useEffect } from 'react';
import { Table, Input, Button, Space, Spin, message, Switch, Modal } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import useIsPc from '@/hooks/useIsPc'; // 导入 useIsPc Hook
import AddAppModal from './components/AddAppModal';
import { deleteApp, updateApp } from '@/api/service'; // 导入 deleteApp 和 updateApp 方法

interface AppData {
  id?: number;
  name: string;
  icon_url: string;
  agent_id: string;
  access_key: string;
  workspace_id: string;
  conversation_list_enabled: boolean;
  clear_conversation_enabled: boolean;
  upload_file_enabled: boolean;
  voice_enabled: boolean;
}

const ApplicationManagement: React.FC = () => {
  // 定义状态
  const isPc = useIsPc(); // 使用 useIsPc Hook
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchName, setSearchName] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingApp, setEditingApp] = useState<AppData | null>(null);

  // Table 列定义
  const columns = [
    {
      title: '应用名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '更新时间',
      dataIndex: 'updated_at',
      key: 'updated_at',
    },
    {
      title: '用户列表',
      dataIndex: 'conversation_list_enabled',
      key: 'conversation_list_enabled',
      render: (conversation_list_enabled: boolean, record: AppData) => (
        <Switch
          checked={conversation_list_enabled}
          checkedChildren="启用"
          unCheckedChildren="禁用"
          onChange={(checked) => handleSwitchChange(record.id, 'conversation_list_enabled', checked)}
        />
      ),
    },
    {
      title: '清空会话',
      dataIndex: 'clear_conversation_enabled',
      key: 'clear_conversation_enabled',
      render: (clear_conversation_enabled: boolean, record: AppData) => (
        <Switch
          checked={clear_conversation_enabled}
          checkedChildren="启用"
          unCheckedChildren="禁用"
          onChange={(checked) => handleSwitchChange(record.id, 'clear_conversation_enabled', checked)}
        />
      ),
    },
    {
      title: '上传文件',
      dataIndex: 'upload_file_enabled',
      key: 'upload_file_enabled',
      render: (upload_file_enabled: boolean, record: AppData) => (
        <Switch
          checked={upload_file_enabled}
          checkedChildren="启用"
          unCheckedChildren="禁用"
          onChange={(checked) => handleSwitchChange(record.id, 'upload_file_enabled', checked)}
        />
      ),
    },
    {
      title: '语言输入',
      dataIndex: 'voice_enabled',
      key: 'voice_enabled',
      render: (voice_enabled: boolean, record: AppData) => (
        <Switch
          checked={voice_enabled}
          checkedChildren="启用"
          unCheckedChildren="禁用"
          onChange={(checked) => handleSwitchChange(record.id, 'voice_enabled', checked)}
        />
      ),
    },

    {
      title: '操作',
      key: 'actions',
      render: (_text: any, record: AppData) => (
        <Space size="middle">
          <Button
            type="link"
            onClick={() => {
              setEditingApp(record);
              setIsModalVisible(true);
            }}
          >
            编辑
          </Button>
          <Button type="link" danger onClick={() => handleDeleteApp(record.id as number)}>删除</Button>
        </Space>
      ),
    },
  ];

  // 获取应用列表数据
  const fetchApps = async (page: number, limit: number, name: string) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (name) {
        queryParams.append('name', name);
      }
      queryParams.append('page', page.toString());
      queryParams.append('limit', limit.toString());

      // 假设您的接口路径是 /api/apps
      const response = await fetch(`/api/apps?${queryParams.toString()}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (result.code === 200) {
        setApps(result.data.apps);
        setPagination({
          ...pagination,
          current: result.data.pagination.currentPage,
          pageSize: result.data.pagination.limit,
          total: result.data.pagination.totalCount,
        });
      } else {
        message.error(result.message || '获取应用列表失败');
      }
    } catch (error) {
      console.error('Failed to fetch apps:', error);
      message.error('获取应用列表出错');
    } finally {
      setLoading(false);
    }
  };

  const handleTableChange = (paginationConfig: any) => {
    setPagination((prev) => ({
      ...prev,
      current: paginationConfig.current,
      pageSize: paginationConfig.pageSize,
    }));
  };

  const handleDeleteApp = async (id: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除此应用吗？删除后将无法恢复！',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          const result = await deleteApp(id.toString());
          if (result.code === 200) {
            message.success('应用删除成功！');
            fetchApps(pagination.current, pagination.pageSize, searchName);
          } else {
            message.error(result.message || '应用删除失败！');
          }
        } catch (error) {
          console.error('Error deleting app:', error);
          message.error('删除应用出错！');
        }
      },
    });
  };

  const handleSwitchChange = async (appId: number | undefined, field: keyof AppData, checked: boolean) => {
    if (!appId) {
      message.error('应用 ID 不存在，无法更新。');
      return;
    }
    try {
      const updatedData = { [field]: checked };
      const result = await updateApp(appId.toString(), updatedData);
      if (result.code === 200) {
        message.success('应用设置更新成功！');
        fetchApps(pagination.current, pagination.pageSize, searchName);
      } else {
        message.error(result.message || '应用设置更新失败！');
      }
    } catch (error) {
      console.error('Error updating app setting:', error);
      message.error('更新应用设置出错！');
    }
  };

  // 组件加载和分页/搜索参数变化时调用
  useEffect(() => {
    fetchApps(pagination.current, pagination.pageSize, searchName);
  }, [pagination.current, pagination.pageSize, searchName]);

  return (
    <div style={{ padding: '20px', background: 'white', minHeight: '360px' }}>
      <div className="text-[18px] font-bold mb-4 text-gray-900 dark:text-gray-100">应用管理</div>

      {/* 搜索框和新增按钮 */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Input
          placeholder="按应用名称搜索"
          allowClear
          suffix={<SearchOutlined />}
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          style={{ width: isPc ? 300 : '100%' }}
        />
        <Button type="primary" onClick={() => { setIsModalVisible(true); setEditingApp(null); }}>新增应用</Button>
      </div>

      {/* 应用列表 Table */}
      <Spin spinning={loading}>
        <Table
          columns={columns}
          dataSource={apps}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: (total) => `总共 ${total} 条`,
          }}
          onChange={handleTableChange}
          scroll={{ x: true }}
        />

      </Spin>

      {/* 新增应用弹窗 */}
      <AddAppModal
        visible={isModalVisible}
        onClose={() => {
          setIsModalVisible(false);
          setEditingApp(null);
        }}
        onSuccess={() => fetchApps(pagination.current, pagination.pageSize, searchName)}
        initialData={editingApp}
      />

    </div>
  );
};


export default ApplicationManagement;
