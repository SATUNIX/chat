import { Role } from './hooks/useAuth';

export type Conversation = {
  id: string;
  title: string;
  archived: boolean;
  model: string;
  createdAt: string;
  updatedAt: string;
};

export type Message = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  model: string;
  createdAt: string;
};

export type User = {
  id: string;
  username: string;
  role: Role;
};
