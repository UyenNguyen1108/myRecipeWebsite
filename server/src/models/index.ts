import RecipeModel from './Recipe';
import IngredientModel from './Ingredient';
import StepModel from './Step';
import CategoryModel from './Category';
import TagModel from './Tag';
import MealPlanModel from './MealPlan';

RecipeModel.hasMany(IngredientModel, { foreignKey: 'recipeId', as: 'ingredients', onDelete: 'CASCADE' });
IngredientModel.belongsTo(RecipeModel, { foreignKey: 'recipeId' });

RecipeModel.hasMany(StepModel, { foreignKey: 'recipeId', as: 'steps', onDelete: 'CASCADE' });
StepModel.belongsTo(RecipeModel, { foreignKey: 'recipeId' });

RecipeModel.belongsToMany(CategoryModel, { through: 'recipe_categories', foreignKey: 'recipeId', as: 'categories' });
CategoryModel.belongsToMany(RecipeModel, { through: 'recipe_categories', foreignKey: 'categoryId', as: 'recipes' });

RecipeModel.belongsToMany(TagModel, { through: 'recipe_tags', foreignKey: 'recipeId', as: 'tags' });
TagModel.belongsToMany(RecipeModel, { through: 'recipe_tags', foreignKey: 'tagId', as: 'recipes' });

MealPlanModel.belongsTo(RecipeModel, { foreignKey: 'recipeId', as: 'recipe' });
RecipeModel.hasMany(MealPlanModel, { foreignKey: 'recipeId', as: 'mealPlans', onDelete: 'CASCADE' });

export { RecipeModel, IngredientModel, StepModel, CategoryModel, TagModel, MealPlanModel };
