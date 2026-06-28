import { Request, Response } from 'express';
import { CategoryModel } from '../models';

export async function listCategories(_req: Request, res: Response) {
  const categories = await CategoryModel.findAll({ order: [['name', 'ASC']] });
  res.json(categories);
}

export async function createCategory(req: Request, res: Response) {
  const category = await CategoryModel.create({ name: req.body.name });
  res.status(201).json(category);
}

export async function updateCategory(req: Request, res: Response) {
  const category = await CategoryModel.findByPk(req.params.id);
  if (!category) return res.status(404).json({ error: 'Category not found' });

  await category.update({ name: req.body.name });
  res.json(category);
}

export async function deleteCategory(req: Request, res: Response) {
  const category = await CategoryModel.findByPk(req.params.id);
  if (!category) return res.status(404).json({ error: 'Category not found' });

  await category.destroy();
  res.status(204).send();
}
