import { Request, Response } from 'express';
import { parseFromUrl, parseFromText } from '../services/importService';

export async function importFromUrl(req: Request, res: Response) {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  try {
    const recipe = await parseFromUrl(url);
    res.json(recipe);
  } catch (err: any) {
    res.status(422).json({ error: `Failed to import from URL: ${err.message}` });
  }
}

export async function importFromText(req: Request, res: Response) {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Text is required' });

  const recipe = parseFromText(text);
  res.json(recipe);
}
