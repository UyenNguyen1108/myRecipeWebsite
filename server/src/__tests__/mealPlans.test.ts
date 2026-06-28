import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app';
import sequelize from '../config/database';
import { RecipeModel, IngredientModel, MealPlanModel } from '../models';

let recipe1Id: string;
let recipe2Id: string;

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await MealPlanModel.destroy({ where: {}, force: true });
  await RecipeModel.destroy({ where: {}, force: true });

  const r1 = await RecipeModel.create({ title: 'Pancakes' });
  await IngredientModel.create({ recipeId: r1.id, name: 'Flour', quantity: 200, unit: 'g', orderIndex: 0 });
  await IngredientModel.create({ recipeId: r1.id, name: 'Eggs', quantity: 2, unit: 'pcs', orderIndex: 1 });
  recipe1Id = r1.id;

  const r2 = await RecipeModel.create({ title: 'Omelette' });
  await IngredientModel.create({ recipeId: r2.id, name: 'Eggs', quantity: 3, unit: 'pcs', orderIndex: 0 });
  await IngredientModel.create({ recipeId: r2.id, name: 'Cheese', quantity: 50, unit: 'g', orderIndex: 1 });
  recipe2Id = r2.id;
});

afterAll(async () => {
  await sequelize.close();
});

describe('Meal Plans CRUD', () => {
  it('POST /api/meal-plans creates a meal plan', async () => {
    const res = await request(app).post('/api/meal-plans').send({
      date: '2026-07-01',
      mealType: 'breakfast',
      recipeId: recipe1Id,
    });

    expect(res.status).toBe(201);
    expect(res.body.mealType).toBe('breakfast');
    expect(res.body.recipe).toBeDefined();
    expect(res.body.recipe.title).toBe('Pancakes');
  });

  it('GET /api/meal-plans returns plans for date range', async () => {
    await MealPlanModel.create({ date: '2026-07-01', mealType: 'breakfast', recipeId: recipe1Id });
    await MealPlanModel.create({ date: '2026-07-02', mealType: 'dinner', recipeId: recipe2Id });
    await MealPlanModel.create({ date: '2026-07-10', mealType: 'lunch', recipeId: recipe1Id });

    const res = await request(app).get('/api/meal-plans?startDate=2026-07-01&endDate=2026-07-07');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('DELETE /api/meal-plans/:id deletes a plan', async () => {
    const plan = await MealPlanModel.create({ date: '2026-07-01', mealType: 'lunch', recipeId: recipe1Id });

    const res = await request(app).delete(`/api/meal-plans/${plan.id}`);
    expect(res.status).toBe(204);
  });
});

describe('Shopping List', () => {
  it('GET /api/meal-plans/shopping-list aggregates ingredients', async () => {
    await MealPlanModel.create({ date: '2026-07-01', mealType: 'breakfast', recipeId: recipe1Id });
    await MealPlanModel.create({ date: '2026-07-02', mealType: 'breakfast', recipeId: recipe2Id });

    const res = await request(app).get('/api/meal-plans/shopping-list?startDate=2026-07-01&endDate=2026-07-07');

    expect(res.status).toBe(200);

    const eggs = res.body.find((item: any) => item.name === 'Eggs');
    expect(eggs).toBeDefined();
    expect(eggs.totalQuantity).toBe(5);
    expect(eggs.unit).toBe('pcs');
    expect(eggs.recipes).toContain('Pancakes');
    expect(eggs.recipes).toContain('Omelette');

    const flour = res.body.find((item: any) => item.name === 'Flour');
    expect(flour).toBeDefined();
    expect(flour.totalQuantity).toBe(200);
  });
});
