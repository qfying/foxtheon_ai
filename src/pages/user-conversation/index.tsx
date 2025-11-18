import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom'; // 导入 useNavigate 和 useParams
import { Chat as BetterYeahChat } from "@bty/chat-sdk"
import { Button, message } from 'antd'; // 导入 Button 和 message
import "@bty/chat-sdk/dist/es/index.css"
import useIsPc from '@/hooks/useIsPc'; // 导入 useIsPc Hook
import { useUserStore } from '@/store/userStore'; // 导入 useUserStore

const UserConversation: React.FC = () => {
  const navigate = useNavigate();
  const isPc = useIsPc(); // 使用 useIsPc Hook
  // console.log("UserConversation render - routeConversationId:", routeConversationId); // 移除日志
  const { user: currentUser } = useUserStore(); // 获取当前登录用户
  const { apps } = useUserStore(); // Access apps from Zustand store
  console.log("currentUser",currentUser,apps);
  const params = useParams();
  console.log("params",params);
  const { conversationId: routeConversationId } = useParams<{ conversationId?: string }>();
  console.log("routeConversationId",routeConversationId);
  
  


  useEffect(() => {
    
    if(params.app_id){
      let appitem = null;
      appitem = apps.find(app => app.id === Number(params.app_id));
      console.log("appitem=============",appitem); 
      const initializeChat = async () => {
        try {
          let currentConversationId = routeConversationId; // 优先从路由获取
          const AIChat = BetterYeahChat.init({
            root: "chat-container",
            agentId: appitem?.agent_id || "",
            accessKey: appitem?.access_key || "",
            workspaceId: appitem?.workspace_id || "",
            
            user: {
              id: currentUser?.id.toString() || "user-123",
              name: currentUser?.display_name || "root"
            },
            features: {
              conversationList: appitem?.conversation_list_enabled == 1 ? true : false,
              uploadFile: appitem?.upload_file_enabled == 1 ? true : false,
              voice: appitem?.voice_enabled == 1 ? true : false,
              clearConversationEnable: appitem?.clear_conversation_enabled == 1 ? true : false,
            },
            hooks: {
              onConversationIdChange: (newConversationId) => {
                console.log("onConversationIdChange triggered:", newConversationId);
                localStorage.setItem('lastActiveConversationId', newConversationId); // 更新 localStorage
                navigate(`/user-conversation/${appitem?.id}/${newConversationId}`, { replace: true });
              },
            },
          });
  
          const instance = await AIChat.mount({
            conversationId: currentConversationId, // 使用最终确定的会话 ID
          });
  
          console.log("instance", instance);
        } catch (error) {
          console.error("BetterYeah Chat SDK 初始化或挂载失败:", error);
        }
      };
      initializeChat();
    }
    

    
  }, [routeConversationId, navigate]);

  const handleShareConversation = () => {
    let appitem = null;
    if(params.app_id){
      appitem = apps.find(app => app.id === Number(params.app_id));
      console.log("appitem",appitem); 
    }
    const currentConversationId = localStorage.getItem('lastActiveConversationId');
    if (currentConversationId) {
      const shareUrl = `${window.location.origin}/user-conversation/${appitem?.id}/${currentConversationId}`;
      navigator.clipboard.writeText(shareUrl).then(() => {
        message.success('会话链接已复制到剪贴板！');
      }).catch(() => {
        message.error('复制失败，请手动复制。');
      });
    } else {
      message.warning('请先打开一个会话。');
    }
  };

  const handleShareConversation1 = () => {
    let appitem = null;
    if(params.app_id){
      appitem = apps.find(app => app.id === Number(params.app_id));
      console.log("appitem",appitem); 
    }
    const currentConversationId = localStorage.getItem('lastActiveConversationId');
    if (currentConversationId) {
      const shareUrl = `${window.location.origin}/share/${appitem?.id}/${currentConversationId}`;
      navigator.clipboard.writeText(shareUrl).then(() => {
        message.success('会话链接已复制到剪贴板！');
      }).catch(() => {
        message.error('复制失败，请手动复制。');
      });
    } else {
      message.warning('请先打开一个会话。');
    }
  };

  return (
    <div className="flex flex-col h-full p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
      {
        isPc ? (
          <div className="flex justify-end mb-4">
            <Button type="primary" onClick={handleShareConversation1}>分享会话</Button>
          </div>
        ) : null
      }

      {/* 可以在这里添加用户对话相关功能 */}
      <div id="chat-container" className="flex-1 overflow-y-auto"></div>
    </div>
  );
};

export default UserConversation;
