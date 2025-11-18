export interface User {
  app_ids: never[];
  avatar_url: string | null;
  created_at: string;
  display_name: string;
  email: string;
  id: string;
  is_deleted: number;
  last_login_at: string | null;
  role: string;
  status: boolean;
  updated_at: string;
}
