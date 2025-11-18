import React, { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { getAppDetails } from '@/api/service';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Avatar, message } from 'antd';
import useIsPc from '@/hooks/useIsPc';
import { CopyOutlined } from '@ant-design/icons';


interface ChatItem {
    id: string;
    create_time: string;
    user_content: string;
    response: string;
}

const SharePage: React.FC = () => {
    const location = useLocation();
    const [chatList, setChatList] = useState<any>();
    const [appDetails, setAppDetails] = useState<any>(null);
    const isPc = useIsPc();

    console.log("location", location);
    const { app_id, conversationId } = useParams();
    console.log("app_id", app_id, "conversationId", conversationId);

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text).then(() => {
            message.success('已复制');
        }).catch(err => {
            console.error('Failed to copy: ', err);
        });
    };

    useEffect(() => {
        if (app_id && conversationId) {
            const fetchAppDetails = async () => {
                try {
                    const response = await getAppDetails(app_id);
                    if (response.code === 200) {
                        setAppDetails(response.data);
                        fetchChatHistory(response.data.agent_id, conversationId, response.data.access_key, response.data.workspace_id);

                    } else {
                        console.error("Error fetching app details:", response.message);
                    }
                } catch (error) {
                    console.error("Error fetching app details:", error);
                }
            };
            fetchAppDetails();
        }
    }, [app_id]);




    const fetchChatHistory = async (agent_id: string, conversation_id: string, access_key: string, workspace_id: string) => {
        try {
            const response = await fetch(`https://ai-api.betteryeah.com/v1/oapi/agent/chat/history?robot_id=${agent_id}&conversation_id=${conversation_id}`, {
                headers: {
                    'Access-Key': access_key,
                    'Workspace-Id': workspace_id,
                },
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            console.log('Chat History:', data);
            setChatList(data.data);
        } catch (error) {
            console.error('Error fetching chat history:', error);
        }
    };



    return (
        <div className='w-full h-full p-4' style={{ background: "linear-gradient(318deg, rgb(242, 230, 255) 0%, rgb(234, 228, 255) 24%, rgb(227, 228, 255) 53%, rgb(244, 251, 255) 100%), linear-gradient(139deg, rgb(100, 229, 255) 0%, rgb(62, 175, 255) 14%, rgb(107, 78, 255) 49%, rgb(159, 50, 255) 94%)" }}>
            <div className='w-full h-full overflow-y-auto' style={{ background: "white", borderRadius: '10px' }}>
                <div style={{ width: isPc ? '70%' : '100%', margin: '0 auto' }}>
                    {appDetails && (
                        <div className='flex items-center justify-center py-4  border-gray-200'>
                            <Avatar src={appDetails.icon_url} className='mr-2' />
                            <h2 className='text-lg font-semibold'>{appDetails.name}</h2>
                        </div>
                    )}
                    <div className='p-4 overflow-y-auto' style={{ maxHeight: 'calc(100% - 60px)' }}>
                        {chatList?.data_list?.length === 0 && (

                            <div className='flex flex-col mb-2'>
                                <div className='flex items-center'>
                                    <Avatar src={appDetails?.icon_url} className='mr-2' />
                                    <span style={{ color: '#8d8d99', fontSize: '14px' }}>{appDetails.name}</span>
                                    <span style={{ marginLeft: '10px', color: '#8d8d99', fontSize: '12px' }}>{new Date().toLocaleTimeString()}</span>
                                </div>
                                <div>
                                    <div className='pt-3 pb-3 rounded-lg relative max-w-fit markdown-content'>
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{"你好!请问有什么可以帮您的吗?"}</ReactMarkdown>
                                        <div style={{
                                            position: 'absolute',
                                            right: '0',
                                        }} className='ui-text-[#8d8d99] ui-text-[9px]/[24px] ui-h-[24px] ui-ml-auto'>由AI生成</div>
                                    </div>

                                </div>
                            </div>
                        )}
                        {chatList?.data_list?.length > 0 && chatList?.data_list?.map((item: ChatItem) => (
                            <div key={item.id} className='mb-4'>
                                {/* User's message */}
                                <div className='flex flex-col items-end justify-end mb-2'>
                                    <div style={{ marginLeft: '10px', color: '#8d8d99', fontSize: '12px' }}>{new Date(item.create_time).toLocaleTimeString()}</div>
                                    <div className='flex justify-end items-end'>
                                        <CopyOutlined onClick={() => handleCopy(item.user_content)} style={{ color: '#8d8d99', fontSize: '12px', marginRight: '10px' }} />
                                        <div className='text-black text-[14px] p-3 rounded-lg mt-2 markdown-content' style={{ backgroundColor: '#7b61ff1f' }}>
                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.user_content}</ReactMarkdown>
                                        </div>
                                    </div>

                                </div>
                                {/* AI's response */}
                                <div className='flex flex-col mb-2'>
                                    <div className='flex items-center'>
                                        <Avatar src={appDetails?.icon_url} className='mr-2' />
                                        <span style={{ color: '#8d8d99', fontSize: '14px' }}>{appDetails.name}</span>
                                        <span style={{ marginLeft: '10px', color: '#8d8d99', fontSize: '12px' }}>{new Date(item.create_time).toLocaleTimeString()}</span>
                                    </div>
                                    <div>
                                        <div className='pt-3 pb-3 rounded-lg relative max-w-fit markdown-content'>
                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.response}</ReactMarkdown>
                                            <div className='flex items-center mt-2'>
                                                <CopyOutlined onClick={() => handleCopy(item.response)} style={{ color: '#8d8d99', fontSize: '12px' }} />
                                                <div style={{
                                                    position: 'absolute',
                                                    right: '0',
                                                }} className='ui-text-[#8d8d99] ui-text-[9px]/[24px] ui-h-[24px] ui-ml-auto'>由AI生成</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                </div>

            </div>
        </div>
    );
};

export default SharePage;
