import React from 'react';
import { useTheme } from '../theme/ThemeContext';
import { SunOutlined, MoonOutlined } from '@ant-design/icons';
import { Button } from 'antd';


const ThemeSwitcher: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      onClick={toggleTheme}
      // className="p-2 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
      style={{
        outline:"none",
        color: theme === 'dark' ? '#fff' : '#000',
        background: theme === 'dark' ? '#001529' : '#ffffff',
      }}
    >
      {theme === 'light' ? <MoonOutlined /> : <SunOutlined />}
    </Button>
  );
};

export default ThemeSwitcher;
