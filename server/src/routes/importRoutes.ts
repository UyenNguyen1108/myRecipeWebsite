import { Router } from 'express';
import { importFromUrl, importFromText } from '../controllers/importController';

const router = Router();

router.post('/url', importFromUrl);
router.post('/text', importFromText);

export default router;
