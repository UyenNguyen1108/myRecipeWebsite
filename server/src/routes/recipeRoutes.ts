import { Router } from 'express';
import { listRecipes, getRecipe, createRecipe, updateRecipe, deleteRecipe } from '../controllers/recipeController';

const router = Router();

router.get('/', listRecipes);
router.get('/:id', getRecipe);
router.post('/', createRecipe);
router.put('/:id', updateRecipe);
router.delete('/:id', deleteRecipe);

export default router;
