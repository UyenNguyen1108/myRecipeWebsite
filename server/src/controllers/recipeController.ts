import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { RecipeModel, IngredientModel, StepModel, CategoryModel, TagModel } from '../models';
import sequelize from '../config/database';

const recipeIncludes = [
  { model: IngredientModel, as: 'ingredients', separate: true, order: [['orderIndex', 'ASC']] },
  { model: StepModel, as: 'steps', separate: true, order: [['orderIndex', 'ASC']] },
  { model: CategoryModel, as: 'categories', through: { attributes: [] } },
  { model: TagModel, as: 'tags', through: { attributes: [] } },
];

export async function listRecipes(req: Request, res: Response) {
  const { search, categoryId, tagId } = req.query;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 12;
  const offset = (page - 1) * limit;

  const where: any = {};
  if (search) {
    where.title = { [Op.iLike]: `%${search}%` };
  }

  const include: any[] = [
    { model: CategoryModel, as: 'categories', through: { attributes: [] } },
    { model: TagModel, as: 'tags', through: { attributes: [] } },
  ];

  if (categoryId) {
    include[0].where = { id: categoryId };
    include[0].required = true;
  }

  if (tagId) {
    include[1].where = { id: tagId };
    include[1].required = true;
  }

  const { rows, count } = await RecipeModel.findAndCountAll({
    where,
    include,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    distinct: true,
  });

  res.json({
    data: rows,
    total: count,
    page,
    limit,
    totalPages: Math.ceil(count / limit),
  });
}

export async function getRecipe(req: Request, res: Response) {
  const recipe = await RecipeModel.findByPk(req.params.id, { include: recipeIncludes });

  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  res.json(recipe);
}

export async function createRecipe(req: Request, res: Response) {
  const { ingredients, steps, categoryIds, tagIds, ...recipeData } = req.body;

  const transaction = await sequelize.transaction();
  try {
    const recipe = await RecipeModel.create(recipeData, { transaction });

    if (ingredients?.length) {
      await IngredientModel.bulkCreate(
        ingredients.map((i: any) => ({ ...i, recipeId: recipe.id })),
        { transaction }
      );
    }

    if (steps?.length) {
      await StepModel.bulkCreate(
        steps.map((s: any) => ({ ...s, recipeId: recipe.id })),
        { transaction }
      );
    }

    if (categoryIds?.length) {
      await (recipe as any).setCategories(categoryIds, { transaction });
    }

    if (tagIds?.length) {
      await (recipe as any).setTags(tagIds, { transaction });
    }

    await transaction.commit();

    const full = await RecipeModel.findByPk(recipe.id, { include: recipeIncludes });
    if (!full) {
      return res.status(500).json({ error: 'Failed to fetch created recipe' });
    }
    res.status(201).json(full);
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

export async function updateRecipe(req: Request, res: Response) {
  const recipe = await RecipeModel.findByPk(req.params.id);
  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  const { ingredients, steps, categoryIds, tagIds, ...recipeData } = req.body;

  const transaction = await sequelize.transaction();
  try {
    await recipe.update(recipeData, { transaction });

    if (ingredients) {
      await IngredientModel.destroy({ where: { recipeId: recipe.id }, transaction });
      await IngredientModel.bulkCreate(
        ingredients.map((i: any) => ({ ...i, recipeId: recipe.id })),
        { transaction }
      );
    }

    if (steps) {
      await StepModel.destroy({ where: { recipeId: recipe.id }, transaction });
      await StepModel.bulkCreate(
        steps.map((s: any) => ({ ...s, recipeId: recipe.id })),
        { transaction }
      );
    }

    if (categoryIds) {
      await (recipe as any).setCategories(categoryIds, { transaction });
    }

    if (tagIds) {
      await (recipe as any).setTags(tagIds, { transaction });
    }

    await transaction.commit();

    const full = await RecipeModel.findByPk(recipe.id, { include: recipeIncludes });
    if (!full) {
      return res.status(500).json({ error: 'Failed to fetch updated recipe' });
    }
    res.json(full);
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

export async function deleteRecipe(req: Request, res: Response) {
  const recipe = await RecipeModel.findByPk(req.params.id);
  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  await recipe.destroy();
  res.status(204).send();
}
