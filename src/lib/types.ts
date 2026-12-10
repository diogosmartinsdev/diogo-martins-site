export interface Project {
  id: number;
  title: string;
  description: string;
  stack: string;
  url: string;
  created_at: string;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  category: string;
  created_at: string;
}

export interface Message {
  id: number;
  name: string;
  email: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface Stats {
  views: number;
  projects: number;
  posts: number;
  messages: number;
}
