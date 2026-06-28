import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import sequelize from '../config/database';
import { RecipeModel, IngredientModel, StepModel, CategoryModel, TagModel, MealPlanModel } from '../models';

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Recipe model', () => {
  it('creates a recipe with ingredients and steps', async () => {
    const recipe = await RecipeModel.create({ title: 'Pho Bo' });
    expect(recipe.id).toBeDefined();
    expect(recipe.title).toBe('Pho Bo');

    await IngredientModel.create({ recipeId: recipe.id, name: 'Rice noodles', quantity: 200, unit: 'g', orderIndex: 0 });
    await StepModel.create({ recipeId: recipe.id, instruction: 'Boil broth for 2 hours', orderIndex: 0 });

    const found = await RecipeModel.findByPk(recipe.id, {
      include: [
        { model: IngredientModel, as: 'ingredients' },
        { model: StepModel, as: 'steps' },
      ],
    });

    expect(found!.ingredients).toHaveLength(1);
    expect(found!.ingredients![0].name).toBe('Rice noodles');
    expect(found!.steps).toHaveLength(1);
  });

  it('associates recipes with categories and tags', async () => {
    const recipe = await RecipeModel.create({ title: 'Banh Mi' });
    const category = await CategoryModel.create({ name: 'Vietnamese' });
    const tag = await TagModel.create({ name: 'street-food' });

    await (recipe as any).addCategory(category);
    await (recipe as any).addTag(tag);

    const found = await RecipeModel.findByPk(recipe.id, {
      include: [
        { model: CategoryModel, as: 'categories' },
        { model: TagModel, as: 'tags' },
      ],
    });

    expect(found!.categories).toHaveLength(1);
    expect(found!.categories![0].name).toBe('Vietnamese');
    expect(found!.tags).toHaveLength(1);
    expect(found!.tags![0].name).toBe('street-food');
  });

  it('cascades delete to ingredients and steps', async () => {
    const recipe = await RecipeModel.create({ title: 'To Delete' });
    await IngredientModel.create({ recipeId: recipe.id, name: 'Salt', orderIndex: 0 });
    await StepModel.create({ recipeId: recipe.id, instruction: 'Mix', orderIndex: 0 });

    await recipe.destroy();

    const ingredients = await IngredientModel.findAll({ where: { recipeId: recipe.id } });
    const steps = await StepModel.findAll({ where: { recipeId: recipe.id } });
    expect(ingredients).toHaveLength(0);
    expect(steps).toHaveLength(0);
  });
});

describe('MealPlan model', () => {
  it('creates a meal plan linked to a recipe', async () => {
    const recipe = await RecipeModel.create({ title: 'Meal Plan Recipe' });
    const plan = await MealPlanModel.create({
      date: '2026-07-01',
      mealType: 'dinner',
      recipeId: recipe.id,
    });

    const found = await MealPlanModel.findByPk(plan.id, {
      include: [{ model: RecipeModel, as: 'recipe' }],
    });

    expect(found!.recipe).toBeDefined();
    expect(found!.recipe!.title).toBe('Meal Plan Recipe');
  });
});
