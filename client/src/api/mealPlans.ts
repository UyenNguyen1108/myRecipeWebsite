import apiClient from './client';
import type { MealPlan, CreateMealPlanInput, UpdateMealPlanInput, ShoppingListItem } from '@recipe-management/shared';

export const mealPlansApi = {
  list: (startDate: string, endDate: string) =>
    apiClient.get<MealPlan[]>('/meal-plans', { params: { startDate, endDate } }).then(r => r.data),

  create: (input: CreateMealPlanInput) =>
    apiClient.post<MealPlan>('/meal-plans', input).then(r => r.data),

  update: (id: string, input: UpdateMealPlanInput) =>
    apiClient.put<MealPlan>(`/meal-plans/${id}`, input).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/meal-plans/${id}`),

  shoppingList: (startDate: string, endDate: string) =>
    apiClient.get<ShoppingListItem[]>('/meal-plans/shopping-list', { params: { startDate, endDate } }).then(r => r.data),
};
