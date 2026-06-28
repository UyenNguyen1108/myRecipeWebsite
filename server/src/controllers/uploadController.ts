import { Request, Response, NextFunction } from 'express';
import upload from '../utils/upload';

export function uploadImage(req: Request, res: Response, next: NextFunction) {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    res.json({ url: `/uploads/${req.file.filename}` });
  });
}
