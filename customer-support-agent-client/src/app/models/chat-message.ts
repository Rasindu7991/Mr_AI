export interface ChatMessage {
    id?: number;
    userId?: number;
    role: string;
    content: string;
    timestamp: Date;
}

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  response: string;
  timestamp: Date;
}