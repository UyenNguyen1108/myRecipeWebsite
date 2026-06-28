import { Op } from 'sequelize';
import { MealPlanModel, RecipeModel, IngredientModel } from '../models';
import { ShoppingListItem } from '@recipe-management/shared';

export async function generateShoppingList(startDate: string, endDate: string): Promise<ShoppingListItem[]> {
  const plans = await MealPlanModel.findAll({
    where: {
      date: { [Op.between]: [startDate, endDate] },
    },
    include: [{
      model: RecipeModel,
      as: 'recipe',
      include: [{ model: IngredientModel, as: 'ingredients' }],
    }],
  });

  const aggregated = new Map<string, ShoppingListItem>();

  for (const plan of plans) {
    const recipe = (plan as any).recipe;
    if (!recipe) continue;

    for (const ingredient of recipe.ingredients) {
      const key = `${ingredient.name.toLowerCase()}|${ingredient.unit || ''}`;

      if (aggregated.has(key)) {
        const existing = aggregated.get(key)!;
        if (existing.totalQuantity !== null && ingredient.quantity !== null) {
          existing.totalQuantity = Number(existing.totalQuantity) + Number(ingredient.quantity);
        }
        if (!existing.recipes.includes(recipe.title)) {
          existing.recipes.push(recipe.title);
        }
      } else {
        aggregated.set(key, {
          name: ingredient.name,
          totalQuantity: ingredient.quantity !== null ? Number(ingredient.quantity) : null,
          unit: ingredient.unit,
          recipes: [recipe.title],
        });
      }
    }
  }

  return Array.from(aggregated.values()).sort((a, b) => a.name.localeCompare(b.name));
}
