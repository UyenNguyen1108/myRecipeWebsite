import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app';
import sequelize from '../config/database';
import { RecipeModel, IngredientModel, StepModel, CategoryModel, TagModel } from '../models';

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await RecipeModel.destroy({ where: {}, force: true });
  await CategoryModel.destroy({ where: {}, force: true });
  await TagModel.destroy({ where: {}, force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('POST /api/recipes', () => {
  it('creates a recipe with ingredients, steps, categories, and tags', async () => {
    const category = await CategoryModel.create({ name: 'Dinner' });
    const tag = await TagModel.create({ name: 'easy' });

    const res = await request(app)
      .post('/api/recipes')
      .send({
        title: 'Spaghetti Carbonara',
        description: 'Classic Italian pasta',
        servings: 4,
        prepTime: 10,
        cookTime: 20,
        ingredients: [
          { name: 'Spaghetti', quantity: 400, unit: 'g', orderIndex: 0 },
          { name: 'Eggs', quantity: 4, unit: 'pcs', orderIndex: 1 },
        ],
        steps: [
          { instruction: 'Boil pasta', orderIndex: 0 },
          { instruction: 'Mix eggs with cheese', orderIndex: 1 },
        ],
        categoryIds: [category.id],
        tagIds: [tag.id],
      });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Spaghetti Carbonara');
    expect(res.body.ingredients).toHaveLength(2);
    expect(res.body.steps).toHaveLength(2);
    expect(res.body.categories).toHaveLength(1);
    expect(res.body.tags).toHaveLength(1);
  });
});

describe('GET /api/recipes', () => {
  it('returns paginated recipes', async () => {
    await RecipeModel.create({ title: 'Recipe A' });
    await RecipeModel.create({ title: 'Recipe B' });

    const res = await request(app).get('/api/recipes?page=1&limit=10');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.total).toBe(2);
    expect(res.body.page).toBe(1);
  });

  it('searches by title', async () => {
    await RecipeModel.create({ title: 'Chicken Curry' });
    await RecipeModel.create({ title: 'Beef Stew' });

    const res = await request(app).get('/api/recipes?search=chicken');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Chicken Curry');
  });

  it('filters by category', async () => {
    const cat = await CategoryModel.create({ name: 'Soup' });
    const r1 = await RecipeModel.create({ title: 'Tomato Soup' });
    await RecipeModel.create({ title: 'Grilled Cheese' });
    await (r1 as any).addCategory(cat);

    const res = await request(app).get(`/api/recipes?categoryId=${cat.id}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Tomato Soup');
  });
});

describe('GET /api/recipes/:id', () => {
  it('returns a recipe with all associations', async () => {
    const recipe = await RecipeModel.create({ title: 'Full Recipe' });
    await IngredientModel.create({ recipeId: recipe.id, name: 'Salt', orderIndex: 0 });
    await StepModel.create({ recipeId: recipe.id, instruction: 'Season', orderIndex: 0 });

    const res = await request(app).get(`/api/recipes/${recipe.id}`);

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Full Recipe');
    expect(res.body.ingredients).toHaveLength(1);
    expect(res.body.steps).toHaveLength(1);
  });

  it('returns 404 for missing recipe', async () => {
    const res = await request(app).get('/api/recipes/00000000-0000-0000-0000-000000000000');
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/recipes/:id', () => {
  it('updates recipe and replaces ingredients/steps', async () => {
    const recipe = await RecipeModel.create({ title: 'Old Title' });
    await IngredientModel.create({ recipeId: recipe.id, name: 'Old Ingredient', orderIndex: 0 });

    const res = await request(app)
      .put(`/api/recipes/${recipe.id}`)
      .send({
        title: 'New Title',
        ingredients: [{ name: 'New Ingredient', quantity: 1, unit: 'cup', orderIndex: 0 }],
        steps: [{ instruction: 'New step', orderIndex: 0 }],
      });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('New Title');
    expect(res.body.ingredients).toHaveLength(1);
    expect(res.body.ingredients[0].name).toBe('New Ingredient');
  });
});

describe('DELETE /api/recipes/:id', () => {
  it('deletes a recipe', async () => {
    const recipe = await RecipeModel.create({ title: 'To Delete' });

    const res = await request(app).delete(`/api/recipes/${recipe.id}`);
    expect(res.status).toBe(204);

    const found = await RecipeModel.findByPk(recipe.id);
    expect(found).toBeNull();
  });
});
