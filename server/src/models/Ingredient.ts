import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface IngredientAttributes {
  id: string;
  recipeId: string;
  name: string;
  quantity: number | null;
  unit: string | null;
  orderIndex: number;
}

interface IngredientCreationAttributes extends Optional<IngredientAttributes, 'id' | 'quantity' | 'unit'> {}

class IngredientModel extends Model<IngredientAttributes, IngredientCreationAttributes> implements IngredientAttributes {
  declare id: string;
  declare recipeId: string;
  declare name: string;
  declare quantity: number | null;
  declare unit: string | null;
  declare orderIndex: number;
}

IngredientModel.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    recipeId: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING(255), allowNull: false },
    quantity: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    unit: { type: DataTypes.STRING(50), allowNull: true },
    orderIndex: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  { sequelize, tableName: 'ingredients', timestamps: false }
);

export default IngredientModel;
