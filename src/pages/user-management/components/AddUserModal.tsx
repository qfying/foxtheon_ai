import React from 'react';
import { Modal, Form, Input, Select, message } from 'antd';
import { createUser, updateUser } from '../../../api/service'; // 导入 createUser 和 updateUser 函数
import type { CreateUserPayload, UpdateUserPayload } from '@/types/data/api'; // 导入 CreateUserPayload 和 UpdateUserPayload 类型
import { useUserStore } from '@/store/userStore';

const { Option } = Select;

interface AppOption {
  id: number;
  name: string;
}

interface AddUserModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSubmit: (values: any) => void; // 更名为 onSubmit
  mode: 'add' | 'edit'; // 新增 mode prop
  initialValues?: any; // 新增 initialValues prop
  apps: AppOption[]; // 传入应用列表
}

const AddUserModal: React.FC<AddUserModalProps> = ({ isVisible, onClose, onSubmit, mode, initialValues, apps }) => {
  const [form] = Form.useForm();
  const { user, setUser } = useUserStore();

  console.log("user===========AddUserModal", user);

  // console.log("initialValues===========",initialValues); // 移除调试日志
  
  

  React.useEffect(() => {
    if (isVisible && mode === 'edit' && initialValues) {
      // 编辑模式下，需要将 initialValues 映射到表单字段
      form.setFieldsValue({
        ...initialValues,
        display_name: initialValues.name, // 映射 name 到 display_name
        status: !!initialValues.status, // 将 0/1 转换为 false/true
        app_ids: initialValues.app_ids || [], // 设置 app_ids
      });
    } else if (isVisible && mode === 'add') {
      form.resetFields();
    }
  }, [isVisible, mode, initialValues, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const { name, email, password, role, status, app_ids } = values;

      let payload: CreateUserPayload;

      if (mode === 'add') {
        // 客户端哈希密码
        // const encoder = new TextEncoder();
        // const dataBuffer = encoder.encode(password);
        // const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
        // const hashedPassword = Array.from(new Uint8Array(hashBuffer))
        //   .map(b => b.toString(16).padStart(2, '0'))
        //   .join('');

        payload = {
          display_name: name,
          email,
          password_hash: password,
          role,
          status: status ,
          app_ids: app_ids || [], // 添加 app_ids
        };

        const response = await createUser(payload);
        if (response.code === 201) {
          message.success(response.message || '用户添加成功！');
          onSubmit(response.data); // 传递新用户数据给父组件
          onClose();
          form.resetFields();
        } else {
          message.error(response.message || '添加用户失败！');
        }
      } else if (mode === 'edit') {
        // 编辑用户逻辑
        const updatePayload: UpdateUserPayload = {
          display_name: name,
          email,
          role,
          status: status,
          app_ids: app_ids || [], // 添加 app_ids
        };
        

        const response = await updateUser(initialValues.id, updatePayload);
        if (response.code === 200) {
          message.success(response.message || '用户更新成功！');
          onSubmit({ ...initialValues, ...values, name: values.name, display_name: values.name }); // 传递更新后的数据给父组件
          onClose();

          if (response.data && user?.id === response.data.id ){
            
            setUser(response.data);
          }


        } else {
          message.error(response.message || '更新用户失败！');
        }
      }
    } catch (info) {
      console.log('Validate Failed:', info);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title={mode === 'add' ? "新增用户" : "编辑用户"}
      open={isVisible}
      onOk={handleOk}
      onCancel={handleCancel}
      okText={mode === 'add' ? "创建" : "保存"}
      cancelText="取消"
      destroyOnClose
    >
      <Form form={form} layout="vertical" name="add_user_form">
        {mode === 'edit' && (
          <Form.Item name="id" hidden>
            <Input />
          </Form.Item>
        )}
        <Form.Item
          name="name" // 映射到 display_name
          label="名称"
          rules={[{ required: true, message: '请输入用户名称！' }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          name="email"
          label="邮箱"
          rules={[
            { required: true, message: '请输入邮箱！' },
            { type: 'email', message: '请输入有效的邮箱地址！' },
          ]}
        >
          <Input />
        </Form.Item>
        {mode === 'add' && (
          <Form.Item
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码！' }]}
            hasFeedback
          >
            <Input.Password />
          </Form.Item>
        )}
        <Form.Item
          name="app_ids"
          label="应用配置"
          rules={[{ required: false, message: '请选择应用！' }]}
        >
          <Select
            mode="multiple"
            placeholder="请选择应用"
            style={{ width: '100%' }}
            optionFilterProp="children"
            filterOption={(input, option: any) => {
              return option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0;
            }
            }
          >
            {apps.map((app) => (
              <Option key={app.id} value={app.id}>
                {app.name}
              </Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item
          name="role"
          label="角色"
          rules={[{ required: true, message: '请选择用户角色！' }]}
        >
          <Select placeholder="请选择角色">
            <Option value="super_admin">超级管理员</Option>
            <Option value="admin">管理员</Option>
            <Option value="user">普通用户</Option>
          </Select>
        </Form.Item>
        <Form.Item
          name="status"
          label="状态"
          rules={[{ required: true, message: '请选择用户状态！' }]}
        >
          <Select placeholder="请选择状态">
            <Option value={true}>启用</Option>
            <Option value={false}>禁用</Option>
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default AddUserModal;
