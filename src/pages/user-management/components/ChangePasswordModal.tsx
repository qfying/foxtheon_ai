import React from 'react';
import { Modal, Form, Input, message } from 'antd';
import { changePassword } from '@/api/service';

interface ChangePasswordModalProps {
  isVisible: boolean;
  onClose: () => void;
  userId: string | null;
  onSubmit: (userId: string, newPassword: string) => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ isVisible, onClose, userId, onSubmit }) => {
  const [form] = Form.useForm();

  React.useEffect(() => {
    if (!isVisible) {
      form.resetFields();
    }
  }, [isVisible, form]);

  const handleOk = () => {
    form.validateFields().then((values) => {
      if (userId) {
        onSubmit(userId, values.newPassword);
        changePassword({ newPassword: values.newPassword })
          .then(() => {
            message.success('密码修改成功！');
            onClose();
          })
          .catch((error) => {
            message.error(`密码修改失败: ${error.message}`);
          });
      }
    }).catch((info) => {
      console.log('Validate Failed:', info);
    });
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <Modal
      title="修改密码"
      open={isVisible}
      onOk={handleOk}
      onCancel={handleCancel}
      okText="保存"
      cancelText="取消"
      destroyOnHidden
    >
      <Form form={form} layout="vertical" name="change_password_form">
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
      </Form>
    </Modal>
  );
};

export default ChangePasswordModal;
