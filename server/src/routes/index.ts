import { Router } from 'express';
import recipeRoutes from './recipeRoutes';
import categoryRoutes from './categoryRoutes';
import tagRoutes from './tagRoutes';
import uploadRoutes from './uploadRoutes';

const router = Router();

router.use('/recipes', recipeRoutes);
router.use('/categories', categoryRoutes);
router.use('/tags', tagRoutes);
router.use('/upload', uploadRoutes);

export default router;
