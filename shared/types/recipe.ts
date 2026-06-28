export interface Recipe {
  id: string;
  title: string;
  description: string | null;
  servings: number | null;
  prepTime: number | null;
  cookTime: number | null;
  imageUrl: string | null;
  sourceUrl: string | null;
  createdAt: string;
  updatedAt: string;
  ingredients: Ingredient[];
  steps: Step[];
  categories: Category[];
  tags: Tag[];
}

export interface Ingredient {
  id: string;
  recipeId: string;
  name: string;
  quantity: number | null;
  unit: string | null;
  orderIndex: number;
}

export interface Step {
  id: string;
  recipeId: string;
  instruction: string;
  orderIndex: number;
}

export interface Category {
  id: string;
  name: string;
}

export interface Tag {
  id: string;
  name: string;
}

export interface CreateRecipeInput {
  title: string;
  description?: string;
  servings?: number;
  prepTime?: number;
  cookTime?: number;
  imageUrl?: string;
  sourceUrl?: string;
  ingredients: { name: string; quantity?: number; unit?: string; orderIndex: number }[];
  steps: { instruction: string; orderIndex: number }[];
  categoryIds?: string[];
  tagIds?: string[];
}

export interface UpdateRecipeInput extends Partial<CreateRecipeInput> {}

export interface ImportedRecipe {
  title: string;
  description?: string;
  servings?: number;
  prepTime?: number;
  cookTime?: number;
  imageUrl?: string;
  sourceUrl?: string;
  ingredients: { name: string; quantity?: number; unit?: string }[];
  steps: { instruction: string }[];
}

export interface RecipeListParams {
  search?: string;
  categoryId?: string;
  tagId?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
