import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app';
import sequelize from '../config/database';
import { CategoryModel, TagModel } from '../models';

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await CategoryModel.destroy({ where: {}, force: true });
  await TagModel.destroy({ where: {}, force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Categories API', () => {
  it('POST /api/categories creates a category', async () => {
    const res = await request(app).post('/api/categories').send({ name: 'Dessert' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Dessert');
    expect(res.body.id).toBeDefined();
  });

  it('GET /api/categories lists all categories', async () => {
    await CategoryModel.create({ name: 'Breakfast' });
    await CategoryModel.create({ name: 'Lunch' });

    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('PUT /api/categories/:id updates a category', async () => {
    const cat = await CategoryModel.create({ name: 'Old' });

    const res = await request(app).put(`/api/categories/${cat.id}`).send({ name: 'New' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('New');
  });

  it('DELETE /api/categories/:id deletes a category', async () => {
    const cat = await CategoryModel.create({ name: 'ToDelete' });

    const res = await request(app).delete(`/api/categories/${cat.id}`);
    expect(res.status).toBe(204);
  });
});

describe('Tags API', () => {
  it('POST /api/tags creates a tag', async () => {
    const res = await request(app).post('/api/tags').send({ name: 'spicy' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('spicy');
  });

  it('GET /api/tags lists all tags', async () => {
    await TagModel.create({ name: 'vegan' });
    await TagModel.create({ name: 'gluten-free' });

    const res = await request(app).get('/api/tags');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('PUT /api/tags/:id updates a tag', async () => {
    const tag = await TagModel.create({ name: 'old-tag' });

    const res = await request(app).put(`/api/tags/${tag.id}`).send({ name: 'new-tag' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('new-tag');
  });

  it('DELETE /api/tags/:id deletes a tag', async () => {
    const tag = await TagModel.create({ name: 'remove-me' });

    const res = await request(app).delete(`/api/tags/${tag.id}`);
    expect(res.status).toBe(204);
  });
});
