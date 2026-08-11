import { api } from '../../../services/api.client';

export const aiService = {
  recommendations: () => api.get('/ai/recommendations'),
  chat: (message: string, sessionId?: string) =>
    api.post('/ai/chat', { message, sessionId }),
  search: (query: string) => api.post('/ai/search', { query }),
};
