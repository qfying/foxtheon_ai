import { useUserStore } from '@/store/userStore';

interface RequestOptions extends RequestInit {
  baseURL?: string;
  token?: string;
  body?: any; // 将 BodyInit 改为 any
}

async function client<T>(endpoint: string, { body, token, headers: customHeaders, baseURL = '' , ...customConfig }: RequestOptions = {}): Promise<T> {
  const config: RequestInit = {
    method: body ? 'POST' : 'GET',
    ...customConfig,
    headers: {
      ...customHeaders,
    },
  };

  const storedToken = useUserStore.getState().token;
  const finalToken = token || storedToken;

  if (body instanceof FormData) {
    // 如果是 FormData，不要设置 Content-Type，浏览器会自动设置
    config.body = body;
  } else if (body) {
    config.headers = { 'Content-Type': 'application/json', ...config.headers };
    config.body = JSON.stringify(body);
  }

  if (finalToken) {
    config.headers = { ...config.headers, Authorization: `Bearer ${finalToken}` };
  }

  let url = `${baseURL}${endpoint}`;
  if (baseURL === '') {
    url = endpoint; // 如果没有baseURL，直接使用endpoint
  }

  return fetch(url, config).then(async (response) => {
    if (response.status === 401) {
      // 可以处理token过期或未授权的情况
      // 例如，跳转到登录页
      // window.location.assign('/login');
      return Promise.reject({ message: '请重新登录' });
    }
    const data = await response.json();
    if (response.ok) {
      return data;
    } else {
      return Promise.reject(data);
    }
  });
}

export { client };
