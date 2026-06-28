import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface RecipeAttributes {
  id: string;
  title: string;
  description: string | null;
  servings: number | null;
  prepTime: number | null;
  cookTime: number | null;
  imageUrl: string | null;
  sourceUrl: string | null;
}

interface RecipeCreationAttributes extends Optional<RecipeAttributes, 'id' | 'description' | 'servings' | 'prepTime' | 'cookTime' | 'imageUrl' | 'sourceUrl'> {}

class RecipeModel extends Model<RecipeAttributes, RecipeCreationAttributes> implements RecipeAttributes {
  declare id: string;
  declare title: string;
  declare description: string | null;
  declare servings: number | null;
  declare prepTime: number | null;
  declare cookTime: number | null;
  declare imageUrl: string | null;
  declare sourceUrl: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  // Association declarations (populated by Sequelize when using include)
  declare ingredients?: IngredientModelType[];
  declare steps?: StepModelType[];
  declare categories?: CategoryModelType[];
  declare tags?: TagModelType[];
  declare mealPlans?: MealPlanModelType[];
}

// Type stubs for associations (resolved at runtime via models/index.ts)
type IngredientModelType = { name: string; quantity: number | null; unit: string | null; orderIndex: number };
type StepModelType = { instruction: string; orderIndex: number };
type CategoryModelType = { name: string };
type TagModelType = { name: string };
type MealPlanModelType = { id: string; date: string; mealType: string; recipeId: string };

RecipeModel.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    title: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    servings: { type: DataTypes.INTEGER, allowNull: true },
    prepTime: { type: DataTypes.INTEGER, allowNull: true },
    cookTime: { type: DataTypes.INTEGER, allowNull: true },
    imageUrl: { type: DataTypes.STRING(500), allowNull: true },
    sourceUrl: { type: DataTypes.STRING(500), allowNull: true },
  },
  { sequelize, tableName: 'recipes', timestamps: true }
);

export default RecipeModel;
