import { Router } from 'express';
import recipeRoutes from './recipeRoutes';
import categoryRoutes from './categoryRoutes';
import tagRoutes from './tagRoutes';
import uploadRoutes from './uploadRoutes';
import mealPlanRoutes from './mealPlanRoutes';
import importRoutes from './importRoutes';

const router = Router();

router.use('/recipes', recipeRoutes);
router.use('/categories', categoryRoutes);
router.use('/tags', tagRoutes);
router.use('/upload', uploadRoutes);
router.use('/meal-plans', mealPlanRoutes);
router.use('/import', importRoutes);

export default router;
