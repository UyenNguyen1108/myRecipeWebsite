import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mealPlansApi } from '../api/mealPlans';
import type { CreateMealPlanInput, UpdateMealPlanInput } from '@recipe-management/shared';

export function useMealPlans(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['mealPlans', startDate, endDate],
    queryFn: () => mealPlansApi.list(startDate, endDate),
    enabled: !!startDate && !!endDate,
  });
}

export function useCreateMealPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMealPlanInput) => mealPlansApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mealPlans'] }),
  });
}

export function useUpdateMealPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMealPlanInput }) =>
      mealPlansApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mealPlans'] }),
  });
}

export function useDeleteMealPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => mealPlansApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mealPlans'] }),
  });
}

export function useShoppingList(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['shoppingList', startDate, endDate],
    queryFn: () => mealPlansApi.shoppingList(startDate, endDate),
    enabled: !!startDate && !!endDate,
  });
}
