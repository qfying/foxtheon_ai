import React, { useEffect } from 'react';
import { Button, Checkbox, Form, Input } from 'antd';
import './style/index.css'; // 导入自定义样式
import { useNavigate } from 'react-router-dom'; // 导入 useNavigate
import { message } from 'antd'; // 导入 message 组件
import { login as loginService } from '../../api/service'; // 导入 loginService 和 getHello
import { useUserStore } from '../../store/userStore'; // 导入 Zustand store
// import logo from '@/assets/logo.png'; // 导入 logo 图片
import logoName from "@/assets/login-logo-small.png"
import loginLogoBig from "@/assets/login-logo-big.png"
import useIsPc from '@/hooks/useIsPc'; // 导入 useIsPc Hook

const Login: React.FC = () => {
  const navigate = useNavigate(); // 获取 navigate 函数
  const loginUser = useUserStore((state) => state.login); // 获取 login action
  const isPc = useIsPc(); // 使用 useIsPc Hook
  const [form] = Form.useForm(); // 获取 Form 实例

  useEffect(() => {
    console.log("开始调用getHello")
    const rememberedUsername = localStorage.getItem('rememberedUsername');
    if (rememberedUsername) {
      form.setFieldsValue({ username: rememberedUsername, remember: true });
    }
  }, []); // 空数组表示只在组件挂载时运行一次

  const onFinish = async (values: any) => {
    console.log('Received values of form: ', values);
    const { username, password, remember } = values;

    // Hash the password using Web Crypto API
    // const encoder = new TextEncoder();
    // const dataBuffer = encoder.encode(password);
    // const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    // const hashedPassword = Array.from(new Uint8Array(hashBuffer))
    //     .map(b => b.toString(16).padStart(2, '0'))
    //     .join('');

    try {
      const data = await loginService({ email: username, password_hash: password });

      if (remember) {
        localStorage.setItem('rememberedUsername', username);
      } else {
        localStorage.removeItem('rememberedUsername');
      }

      message.success(data.message || '登录成功！');
      localStorage.setItem('token', data.data.token); // 从 data.data 中获取 token
      loginUser(data.data.token, data.data.user); // 从 data.data 中获取 token 和 user
      navigate('/'); // 登录成功后跳转到首页
    } catch (error: any) {
      console.error('Login request error:', error);
      message.error(error.message || '网络错误，请稍后再试。');
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div 
      style={{
        height: isPc ? '704px' : '100%',
        width: '1200px',
      }}
      className="flex  bg-white shadow-lg mx-auto relative">
        <div className="absolute top-10 left-10">
          <div className="text-3xl text-black font-bold"><img src={logoName} alt="logo" width={100} height={30} /></div>
        </div>
        {/* 左侧区域 */}
        <div
          id="login-left-panel"
          className="hidden md:flex w-1/2 text-white p-8 flex-col items-start"
          style={{
            backgroundImage: `url(${loginLogoBig})`,
            // backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            // backgroundColor:"#EBF2F8"
            // background:
            //   'linear-gradient(318deg, rgb(242, 230, 255) 0%, rgb(234, 228, 255) 24%, rgb(227, 228, 255) 53%, rgb(244, 251, 255) 100%), linear-gradient(139deg, rgb(100, 229, 255) 0%, rgb(62, 175, 255) 14%, rgb(107, 78, 255) 49%, rgb(159, 50, 255) 94%)',
          }}
        >
          <div className="w-full flex-grow flex flex-col items-center justify-center p-8">
            {/* <h1 className="text-4xl md:text-3xl font-bold text-black  mb-4">
              灵活、易用的企业级AI Agent开发平台
            </h1> */}
            {/* 背景图，此处暂时留空或使用占位符 */}
            {/* <img src={loginLogoBig} alt="BetterYeah"  /> */}
          </div>
        </div>

        {/* 右侧登录表单区域 */}
        <div className="w-full md:w-1/2 p-8 flex flex-col justify-center">
          <div className="w-[80%] max-w-[600px] mx-auto">
            <div className="text-center mb-6">
              
              <h2 className="text-3xl font-bold text-gray-800 mb-2">欢迎登录 狐小智</h2>
              <h1 className="text-2xl md:text-2xl font-bold text-black  mb-4">
                灵活、易用的企业级AI Agent开发平台
              </h1>

            </div>
            <Form
              name="password_login"
              form={form} // 绑定 form 实例
              initialValues={{ remember: true }}
              className="login-form mt-4"
              onFinish={onFinish}
            >
              <Form.Item
                name="username"
                rules={[{ required: true, message: '请输入用户名/手机号!' }]}
              >
                <Input
                  placeholder="用户名/手机号"
                  className="rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                />
              </Form.Item>
              <Form.Item name="password" rules={[{ required: true, message: '请输入密码!' }]}>
                <Input.Password
                  placeholder="请输入密码"
                  className="rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                />
              </Form.Item>
              <Form.Item>
                <Form.Item name="remember" valuePropName="checked" noStyle>
                  <Checkbox>记住我</Checkbox>
                </Form.Item>
                <a className="login-form-forgot float-right text-blue-500" href="">
                  忘记密码
                </a>
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  className="w-full bg-purple-500 rounded-lg hover:bg-purple-600"
                >
                  登录
                </Button>
              </Form.Item>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
