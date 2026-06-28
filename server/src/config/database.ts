import { Sequelize } from 'sequelize';
import path from 'path';

const isTest = process.env.NODE_ENV === 'test';
const usePostgres = process.env.DB_DIALECT === 'postgres';

const sequelize = usePostgres
  ? new Sequelize({
      dialect: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: isTest ? 'recipe_management_test' : (process.env.DB_NAME || 'recipe_management'),
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      logging: isTest ? false : console.log,
    })
  : new Sequelize({
      dialect: 'sqlite',
      storage: isTest
        ? ':memory:'
        : path.join(__dirname, '..', '..', 'data', 'recipes.sqlite'),
      logging: isTest ? false : console.log,
    });

export default sequelize;
