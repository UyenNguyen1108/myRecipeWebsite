import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface MealPlanAttributes {
  id: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  recipeId: string;
}

interface MealPlanCreationAttributes extends Optional<MealPlanAttributes, 'id'> {}

class MealPlanModel extends Model<MealPlanAttributes, MealPlanCreationAttributes> implements MealPlanAttributes {
  declare id: string;
  declare date: string;
  declare mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  declare recipeId: string;

  // Association declaration (populated by Sequelize when using include)
  declare recipe?: { id: string; title: string };
}

MealPlanModel.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    mealType: { type: DataTypes.ENUM('breakfast', 'lunch', 'dinner', 'snack'), allowNull: false },
    recipeId: { type: DataTypes.UUID, allowNull: false },
  },
  { sequelize, tableName: 'meal_plans', timestamps: false }
);

export default MealPlanModel;
