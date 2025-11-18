import React, { useState, useEffect } from 'react';
import { Modal, Menu, Form, Input, Button, Upload, Avatar, Space, message } from 'antd';
import { UserOutlined, UploadOutlined, LockOutlined } from '@ant-design/icons';
import { getUserById, updateUser, uploadAvatar, changePassword } from '../api/service'; // 导入 getUserById 和 updateUser 函数
import { useUserStore } from '../store/userStore'; // 导入 useUserStore

interface UserSettingsModalProps {
  isVisible: boolean;
  onClose: () => void;
}

const UserSettingsModal: React.FC<UserSettingsModalProps> = ({ isVisible, onClose }) => {
  const [currentKey, setCurrentKey] = useState('personalInfo');
  const [personalInfoForm] = Form.useForm();
  const [resetPasswordForm] = Form.useForm();
  const { user: currentUser, login: loginUser, token } = useUserStore(); // 从 Zustand 获取当前登录用户
  const [loading, setLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(currentUser?.avatar_url || undefined); // 新增状态来管理头像URL

  // 确保在 currentUser 变化时更新 avatarUrl
  useEffect(() => {
    setAvatarUrl(currentUser?.avatar_url || undefined);
  }, [currentUser?.avatar_url]);

  useEffect(() => {
    if (isVisible && currentUser?.id) {
      const fetchUserInfo = async () => {
        setLoading(true);
        try {
          const response = await getUserById(currentUser.id);
          if (response.code === 200) {
            personalInfoForm.setFieldsValue({
              nickname: response.data.display_name,
              email: response.data.email,
              avatar_url: "http://localhost:3000/" + response.data.avatar_url,
            });
          } else {
            message.error(response.message || '获取用户数据失败！');
          }
        } catch (error) {
          console.error("Failed to fetch user info:", error);
          message.error('获取用户数据失败！');
        } finally {
          setLoading(false);
        }
      };
      fetchUserInfo();
    }
  }, [isVisible, currentUser?.id, personalInfoForm]);

  const handleMenuClick = (e: any) => {
    setCurrentKey(e.key);
  };

  const beforeUpload = (file: any) => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isJpgOrPng) {
      message.error('您只能上传 JPG/PNG 文件！');
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('图片必须小于 2MB！');
    }
    return isJpgOrPng && isLt2M;
  };

  const handleCustomUpload = async (options: any) => {
    const { file, onSuccess, onError } = options;
    if (!currentUser?.id) {
      message.error('用户ID不存在，无法上传头像！');
      onError('User ID not found');
      return;
    }

    try {
      const response = await uploadAvatar(currentUser.id, file);
      if (response.code === 200) {
        onSuccess(response.data, file);
        // const newAvatarUrl ="http://localhost:3000/" + response.data.avatar_url;
        // setAvatarUrl(newAvatarUrl);
      } else {
        onError(new Error(response.message || '上传失败'));
        message.error(response.message || '文件上传失败。');
      }
    } catch (error: any) {
      onError(error);
      message.error('文件上传失败！');
      console.error("Failed to upload avatar:", error);
    }
  };

  const handleChange = async (info: any) => {
    console.log("info===========",info);
    if (info.file.status === 'uploading') {
      setLoading(true);
      return;
    }
    if (info.file.status === 'done') {
      // Get this url from response in real world.
      const response = info.file.response; // customRequest 的 onSuccess 会将 response 放在这里
      if (response && response.avatar_url) { // 注意这里是 response.avatar_url，而不是 response.data.url
        const newAvatarUrl = response.avatar_url;

        setAvatarUrl(newAvatarUrl);
        message.success(`${info.file.name} 文件上传成功。`);
        // 更新 Zustand store 中的用户信息
        if (currentUser && token) {
          const updatedUser = { ...currentUser, avatar_url: newAvatarUrl };
          loginUser(token, updatedUser);
        }
      } else {
        message.error(`${info.file.name} 文件上传失败。`);
      }
      setLoading(false);
    }
    if (info.file.status === 'error') {
      setLoading(false);
      message.error(`${info.file.name} 文件上传失败。`);
    }
  };

  const handlePersonalInfoSubmit = async (values: any) => {
    if (!currentUser?.id) {
      message.error('用户ID不存在，无法更新个人信息！');
      return;
    }

    setLoading(true);
    try {
      const response = await updateUser(currentUser.id, {
        display_name: values.nickname,
        email: values.email,
      });

      if (response.code === 200) {
        message.success(response.message || '个人信息保存成功！');
        // 更新 Zustand store 中的用户信息
        const updatedUser = { ...currentUser, display_name: values.nickname, email: values.email };
        loginUser(token!, updatedUser);
        onClose();
      } else {
        message.error(response.message || '个人信息保存失败！');
      }
    } catch (error) {
      console.error("Failed to update personal info:", error);
      message.error('个人信息保存失败！');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (values: any) => {
    setLoading(true);
    try {
      const response = await changePassword({
        newPassword: values.newPassword,
      });

      if (response.code === 200) {
        message.success(response.message || '密码重置成功！');
        resetPasswordForm.resetFields(); // 重置表单
        onClose();
      } else {
        message.error(response.message || '密码重置失败！');
      }
    } catch (error) {
      console.error("Failed to reset password:", error);
      message.error('密码重置失败！');
    } finally {
      setLoading(false);
    }
  };

  const menu = (
    <Menu
      selectedKeys={[currentKey]}
      onClick={handleMenuClick}
      style={{ width: 180, height: '100%' }}
      items={[
        {
          key: 'personalInfo',
          icon: <UserOutlined />,
          label: '个人信息',
        },
        {
          key: 'resetPassword',
          icon: <LockOutlined />,
          label: '重置密码',
        },
      ]}
    />
  );

  const personalInfoPanel = (
    <div style={{ flex: 1, paddingLeft: 24 }}>
      <h2 className="text-xl font-bold mb-4">个人信息</h2>
      <Form
        form={personalInfoForm}
        layout="vertical"
        name="personal_info_form"
        onFinish={handlePersonalInfoSubmit}
        // initialValues={{ nickname: '18359024772' }} // 示例数据，将被 API 数据覆盖
      >
        <Form.Item label="头像" name="avatar_url">
          <Space>
            <Avatar size={64} src={avatarUrl} icon={<UserOutlined />} />
            <Upload
              name="avatar"
              // listType="picture-card"
              className="avatar-uploader"
              showUploadList={false}
              // action={currentUser?.id ? `/api/users/${currentUser.id}/avatar` : undefined} // 替换为实际的头像上传接口
              customRequest={handleCustomUpload}
              beforeUpload={beforeUpload}
              onChange={handleChange}
            >
              <Button icon={<UploadOutlined />}>更换头像</Button>
            </Upload>
          </Space>
        </Form.Item>
        <Form.Item
          name="nickname"
          label="昵称"
          rules={[{ required: true, message: '请输入昵称！' }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          name="email"
          label="邮箱"
          rules={[{ required: true, message: '请输入邮箱！' }, { type: 'email', message: '请输入有效的邮箱地址！' }]}
        >
          <Input />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">
            保存
          </Button>
        </Form.Item>
      </Form>
    </div>
  );

  const resetPasswordPanel = (
    <div style={{ flex: 1, paddingLeft: 24 }}>
      <h2 className="text-xl font-bold mb-4">重置密码</h2>
      <Form
        form={resetPasswordForm}
        layout="vertical"
        name="reset_password_form"
        onFinish={handleResetPasswordSubmit}
      >
        <Form.Item
          name="newPassword"
          label="新密码"
          rules={[{ required: true, message: '请输入新密码！' }]}
          hasFeedback
        >
          <Input.Password />
        </Form.Item>
        <Form.Item
          name="confirmPassword"
          label="确认新密码"
          dependencies={['newPassword']}
          hasFeedback
          rules={[
            { required: true, message: '请确认新密码！' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('两次输入的密码不一致！'));
              },
            }),
          ]}
        >
          <Input.Password />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">
            重置密码
          </Button>
        </Form.Item>
      </Form>
    </div>
  );

  return (
    <Modal
      title="用户设置"
      open={isVisible}
      onCancel={onClose}
      footer={null} // 不显示默认的 footer 按钮
      width={800} // 设置弹窗宽度
      confirmLoading={loading}
    >
      <div style={{ display: 'flex', height: 400 }}>
        {menu}
        {currentKey === 'personalInfo' ? personalInfoPanel : resetPasswordPanel}
      </div>
    </Modal>
  );
};

export default UserSettingsModal;
