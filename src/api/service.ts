import { client } from './client';
import type { LoginResponseData, ApiResponse, LoginPayload, HelloResponse, UserListResponseData, CreateUserPayload, UpdateUserPayload, ChangePasswordPayload } from '@/types/data/api';
import type { User as ApiUser } from '@/types/data/user'; // 导入 User 类型，避免命名冲突

export const login = (data: LoginPayload) => {
  return client<ApiResponse<LoginResponseData>>('/api/auth/login', { body: data });
};

export const getHello = () => {
  return client<ApiResponse<HelloResponse[]>>('/api/test-db');
};

export const logout = () => {
  return client<ApiResponse<null>>('/api/auth/logout', { method: 'POST' });
};

export const getUsers = (params?: { name?: string; email?: string; page?: number; limit?: number }) => {
  let endpoint = '/api/users';
  const queryParams = new URLSearchParams();

  if (params?.name) {
    queryParams.append('name', params.name);
  }
  if (params?.email) {
    queryParams.append('email', params.email);
  }
  if (params?.page) {
    queryParams.append('page', params.page.toString());
  }
  if (params?.limit) {
    queryParams.append('limit', params.limit.toString());
  }

  if (queryParams.toString()) {
    endpoint += `?${queryParams.toString()}`;
  }

  return client<ApiResponse<UserListResponseData>>(endpoint);
};

export const createUser = (data: CreateUserPayload) => {
  return client<ApiResponse<{ userId: number }>>('/api/users/crate', { body: data, method: 'POST' });
};

export const updateUser = (id: string, data: UpdateUserPayload) => {
  return client<ApiResponse<ApiUser>>(`/api/users/${id}`, { body: data, method: 'PUT' });
};

export const deleteUser = (id: string) => {
  return client<ApiResponse<null>>(`/api/users/${id}`, { method: 'DELETE' });
};

export const getUserById = (id: string) => {
  return client<ApiResponse<ApiUser>>(`/api/users/${id}`);
};

export const uploadAvatar = (id: string, file: File) => {
  const formData = new FormData();
  formData.append('avatar', file);
  return client<ApiResponse<{ avatar_url: string }>>(`/api/users/${id}/avatar`, { body: formData, method: 'POST' });
};

export const uploadAppIcon = (file: File) => {
  const formData = new FormData();
  formData.append('icon', file);
  return client<ApiResponse<{ icon_url: string }>>('/api/apps/uploadAppIcon/icon', { body: formData, method: 'POST' });
};

export const createApp = (data: any) => {
  return client<ApiResponse<{ appId: number }>>('/api/apps', { body: data, method: 'POST' });
};

export const updateApp = (id: string, data: any) => {
  return client<ApiResponse<null>>(`/api/apps/${id}`, { body: data, method: 'PUT' });
};

export const deleteApp = (id: string) => {
  return client<ApiResponse<null>>(`/api/apps/${id}`, { method: 'DELETE' });
};

export const getApps = () => {
  return client<ApiResponse<any>>('/api/apps');
};

export const getAppDetails = (id: string) => {
  return client<ApiResponse<any>>(`/api/apps/${id}`);
};

export const changePassword = (data: ChangePasswordPayload) => {
  return client<ApiResponse<null>>('/api/auth/change-password', { body: data, method: 'PATCH' });
};