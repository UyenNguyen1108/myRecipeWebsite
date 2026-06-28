import { Router } from 'express';
import { listMealPlans, createMealPlan, updateMealPlan, deleteMealPlan, getShoppingList } from '../controllers/mealPlanController';

const router = Router();

router.get('/shopping-list', getShoppingList);
router.get('/', listMealPlans);
router.post('/', createMealPlan);
router.put('/:id', updateMealPlan);
router.delete('/:id', deleteMealPlan);

export default router;
