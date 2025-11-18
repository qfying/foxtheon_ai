import type { User } from './user';

export interface LoginResponseData {
  token: string;
  user: User;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface LoginPayload {
  email: string;
  password_hash: string;
}

export interface HelloResponse {
  solution: string | number;
}

export interface UserListResponseData {
  users: User[];
  pagination: {
    totalCount: number;
    currentPage: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateUserPayload {
  display_name: string;
  email: string;
  password_hash: string; // 密码哈希后传输
  role: string;
  status: boolean;
  app_ids?: number[];
}

export interface UpdateUserPayload {
  display_name?: string;
  email?: string;
  password_hash?: string;
  role?: string;
  status?: boolean;
  app_ids?: number[];
}

export interface ChangePasswordPayload {
  newPassword: string;
}

export interface ChatHistoryParams {
  robot_id: string;
  conversation_id: string;
  page_number?: number;
  page_size?: number;
}

export interface ChatHistoryMessage {
  // Assuming message structure, adjust as needed based on actual API response
  id: string;
  sender: string;
  content: string;
  timestamp: number;
}

export interface ChatHistoryResponseData {
  page_number: number;
  page_size: number;
  messages: ChatHistoryMessage[];
  // Assuming totalCount for pagination
  totalCount: number;
}
