import { Request, Response } from 'express';
import { TagModel } from '../models';

export async function listTags(_req: Request, res: Response) {
  const tags = await TagModel.findAll({ order: [['name', 'ASC']] });
  res.json(tags);
}

export async function createTag(req: Request, res: Response) {
  const tag = await TagModel.create({ name: req.body.name });
  res.status(201).json(tag);
}

export async function updateTag(req: Request, res: Response) {
  const tag = await TagModel.findByPk(req.params.id);
  if (!tag) return res.status(404).json({ error: 'Tag not found' });

  await tag.update({ name: req.body.name });
  res.json(tag);
}

export async function deleteTag(req: Request, res: Response) {
  const tag = await TagModel.findByPk(req.params.id);
  if (!tag) return res.status(404).json({ error: 'Tag not found' });

  await tag.destroy();
  res.status(204).send();
}
