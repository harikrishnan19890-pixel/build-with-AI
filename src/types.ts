export type Classification = 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS';

export interface User {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN';
  name: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userEmail: string;
  subject: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

export interface ScanResult {
  id: string;
  target: string;
  type: 'URL' | 'TEXT';
  classification: Classification;
  score: number;
  explanations: string[];
  preview?: string | null;
  timestamp: string;
  date: string;
  time: string;
}
