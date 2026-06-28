import apiClient from './client';
import type { Category } from '@recipe-management/shared';

export const categoriesApi = {
  list: () => apiClient.get<Category[]>('/categories').then(r => r.data),
  create: (name: string) => apiClient.post<Category>('/categories', { name }).then(r => r.data),
  update: (id: string, name: string) => apiClient.put<Category>(`/categories/${id}`, { name }).then(r => r.data),
  delete: (id: string) => apiClient.delete(`/categories/${id}`),
};
