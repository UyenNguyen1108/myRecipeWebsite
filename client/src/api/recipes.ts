import apiClient from './client';
import type { Recipe, CreateRecipeInput, UpdateRecipeInput, RecipeListParams, PaginatedResponse } from '@recipe-management/shared';

export const recipesApi = {
  list: (params?: RecipeListParams) =>
    apiClient.get<PaginatedResponse<Recipe>>('/recipes', { params }).then(r => r.data),

  get: (id: string) =>
    apiClient.get<Recipe>(`/recipes/${id}`).then(r => r.data),

  create: (input: CreateRecipeInput) =>
    apiClient.post<Recipe>('/recipes', input).then(r => r.data),

  update: (id: string, input: UpdateRecipeInput) =>
    apiClient.put<Recipe>(`/recipes/${id}`, input).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/recipes/${id}`),
};
