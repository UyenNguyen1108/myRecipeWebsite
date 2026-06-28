import { Recipe } from './recipe';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealPlan {
  id: string;
  date: string;
  mealType: MealType;
  recipeId: string;
  recipe?: Recipe;
}

export interface CreateMealPlanInput {
  date: string;
  mealType: MealType;
  recipeId: string;
}

export interface UpdateMealPlanInput extends Partial<CreateMealPlanInput> {}

export interface ShoppingListItem {
  name: string;
  totalQuantity: number | null;
  unit: string | null;
  recipes: string[];
}
