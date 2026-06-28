import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface StepAttributes {
  id: string;
  recipeId: string;
  instruction: string;
  orderIndex: number;
}

interface StepCreationAttributes extends Optional<StepAttributes, 'id'> {}

class StepModel extends Model<StepAttributes, StepCreationAttributes> implements StepAttributes {
  declare id: string;
  declare recipeId: string;
  declare instruction: string;
  declare orderIndex: number;
}

StepModel.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    recipeId: { type: DataTypes.UUID, allowNull: false },
    instruction: { type: DataTypes.TEXT, allowNull: false },
    orderIndex: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  { sequelize, tableName: 'steps', timestamps: false }
);

export default StepModel;
