import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { MealPlanModel, RecipeModel } from '../models';
import { generateShoppingList } from '../services/shoppingListService';

export async function listMealPlans(req: Request, res: Response) {
  const { startDate, endDate } = req.query;

  const where: any = {};
  if (startDate && endDate) {
    where.date = { [Op.between]: [startDate, endDate] };
  }

  const plans = await MealPlanModel.findAll({
    where,
    include: [{ model: RecipeModel, as: 'recipe' }],
    order: [['date', 'ASC'], ['mealType', 'ASC']],
  });

  res.json(plans);
}

export async function createMealPlan(req: Request, res: Response) {
  const plan = await MealPlanModel.create(req.body);

  const full = await MealPlanModel.findByPk(plan.id, {
    include: [{ model: RecipeModel, as: 'recipe' }],
  });

  res.status(201).json(full);
}

export async function updateMealPlan(req: Request, res: Response) {
  const plan = await MealPlanModel.findByPk(req.params.id);
  if (!plan) return res.status(404).json({ error: 'Meal plan not found' });

  await plan.update(req.body);

  const full = await MealPlanModel.findByPk(plan.id, {
    include: [{ model: RecipeModel, as: 'recipe' }],
  });

  res.json(full);
}

export async function deleteMealPlan(req: Request, res: Response) {
  const plan = await MealPlanModel.findByPk(req.params.id);
  if (!plan) return res.status(404).json({ error: 'Meal plan not found' });

  await plan.destroy();
  res.status(204).send();
}

export async function getShoppingList(req: Request, res: Response) {
  const { startDate, endDate } = req.query;

  if (!startDate || !endDate) {
    return res.status(400).json({ error: 'startDate and endDate are required' });
  }

  const items = await generateShoppingList(startDate as string, endDate as string);
  res.json(items);
}
