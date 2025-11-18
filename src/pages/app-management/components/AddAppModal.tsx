import React, { useState, useEffect } from 'react';
import { Avatar, Button, Form, Input, message, Modal, Space, Switch, Upload } from 'antd';
import { UploadOutlined, UserOutlined } from '@ant-design/icons';
import { uploadAppIcon, createApp, updateApp } from '@/api/service';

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

interface AddAppModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: AppData | null;
}

const AddAppModal: React.FC<AddAppModalProps> = ({ visible, onClose, onSuccess, initialData }) => {
  const [form] = Form.useForm();
 
  const [iconUrl, setIconUrl] = useState<string>('');

  useEffect(() => {
    if (visible && initialData) {
      form.setFieldsValue(initialData);
      setIconUrl(initialData.icon_url || '');
    } else {
      form.resetFields();
      setIconUrl('');
    }
  }, [visible, initialData, form]);

  const handleCustomUpload = async (options: any) => {
    console.log("options===========",options);
    const { file, onSuccess, onError } = options;
    try {
      const response = await uploadAppIcon(file);
      if (response.code === 200) {
        onSuccess(response.data.icon_url, file);
        setIconUrl(response.data.icon_url);
        message.success('图标上传成功！');
      } else {
        onError(new Error(response.message || '图标上传失败！'));
        message.error(response.message || '图标上传失败！');
      }
    } catch (error) {
      onError(error);
      message.error('图标上传出错！');
    }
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

  const handleChange = (info: any) => {
    console.log("info===========",info);
  };

  const handleCreateApp = async (values: any) => {
    try {
      let result;
      if (initialData && initialData.id) {
        result = await updateApp(initialData.id.toString(), { ...values, icon_url: iconUrl });
      } else {
        result = await createApp({ ...values, icon_url: iconUrl });
      }

      if (result.code === 200 || result.code === 201) {
        message.success(initialData ? '应用更新成功！' : '应用添加成功！');
        onClose(); // 关闭弹窗
        form.resetFields(); // 重置表单
        setIconUrl('');
        onSuccess(); // 刷新列表
      } else {
        message.error(result.message || (initialData ? '应用更新失败！' : '应用添加失败！'));
      }
    } catch (error) {
      console.error(initialData ? 'Error updating app:' : 'Error adding app:', error);
      message.error(initialData ? '更新应用出错！' : '添加应用出错！');
    }
  };

  

  return (
    <Modal
      title={initialData ? '编辑应用' : '新增应用'}
      open={visible}
      onOk={() => form.submit()}
      onCancel={() => {
        onClose();
        form.resetFields();
        setIconUrl('');
      }}
    >
      <Form
        form={form}
        layout="horizontal"
        name="add_app_form"
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 18 }}
        initialValues={{
          conversation_list_enabled: true,
          upload_file_enabled: false,
          voice_enabled: false,
          clear_conversation_enabled: false,
          icon_url: iconUrl,
        }}
        onFinish={handleCreateApp}
      >
        <Form.Item
          name="name"
          label="应用名称"
          rules={[{ required: true, message: '请输入应用名称!' }]}
        >
          <Input placeholder="应用名称" />
        </Form.Item>
        <Form.Item
          name="icon_url"
          label="图标 (可上传)"
        >
          <Space>
            <Avatar size={34} src={iconUrl} icon={<UserOutlined />} />
            <Upload
              name="avatar"
              className="avatar-uploader"
              showUploadList={false}
              customRequest={handleCustomUpload}
              beforeUpload={beforeUpload}
              onChange={handleChange}
            >
              <Button icon={<UploadOutlined />}>更换图标</Button>
            </Upload>
          </Space>
        </Form.Item>
        <Form.Item
          name="agent_id"
          label="Agent ID"
          rules={[{ required: true, message: '请输入 Agent ID!' }]}
        >
          <Input placeholder="Agent ID" />
        </Form.Item>
        <Form.Item
          name="access_key"
          label="Access Key"
          rules={[{ required: true, message: '请输入 Access Key!' }]}
        >
          <Input placeholder="Access Key" />
        </Form.Item>
        <Form.Item
          name="workspace_id"
          label="Workspace ID"
          rules={[{ required: true, message: '请输入 Workspace ID!' }]}
        >
          <Input placeholder="Workspace ID" />
        </Form.Item>
        <Form.Item
          name="conversation_list_enabled"
          label="用户列表"
          valuePropName="checked"
          style={{ textAlign: 'right' }}
        >
          <Switch checkedChildren="启用" unCheckedChildren="禁用" />
        </Form.Item>
        <Form.Item
          name="clear_conversation_enabled"
          label="清空会话"
          valuePropName="checked"
          style={{ textAlign: 'right' }}
        >
          <Switch checkedChildren="启用" unCheckedChildren="禁用" />
        </Form.Item>
        <Form.Item
          name="upload_file_enabled"
          label="上传文件"
          valuePropName="checked"
          style={{ textAlign: 'right' }}
        >
          <Switch checkedChildren="启用" unCheckedChildren="禁用" />
        </Form.Item>
        <Form.Item
          name="voice_enabled"
          label="语言输入"
          valuePropName="checked"
          style={{ textAlign: 'right' }}
        >
          <Switch checkedChildren="启用" unCheckedChildren="禁用" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default AddAppModal;
