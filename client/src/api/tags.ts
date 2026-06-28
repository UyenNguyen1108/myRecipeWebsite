import apiClient from './client';
import type { Tag } from '@recipe-management/shared';

export const tagsApi = {
  list: () => apiClient.get<Tag[]>('/tags').then(r => r.data),
  create: (name: string) => apiClient.post<Tag>('/tags', { name }).then(r => r.data),
  update: (id: string, name: string) => apiClient.put<Tag>(`/tags/${id}`, { name }).then(r => r.data),
  delete: (id: string) => apiClient.delete(`/tags/${id}`),
};
