# Recipe Management Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a personal recipe management website with CRUD, search/filter, meal planning, shopping lists, and recipe import (URL scraping + text paste with images).

**Architecture:** Monorepo with three npm workspace packages — `shared` (TypeScript types), `server` (Express + PostgreSQL via Sequelize), and `client` (React + Ant Design via Vite). Frontend communicates with backend via REST API. Images stored locally in `server/uploads/`.

**Tech Stack:** React 18, TypeScript 5, Ant Design 5, Vite 5, Express 4, Sequelize 6, PostgreSQL, TanStack Query 5, Axios, Cheerio, Multer, Vitest, Supertest

## Global Constraints

- TypeScript strict mode in all packages
- Node.js >= 18
- PostgreSQL >= 14 (must be running locally with a `recipe_management` database created)
- All IDs are UUIDs
- No authentication (single-user personal app)
- Image uploads: max 5MB, JPEG/PNG/WebP only
- API prefix: `/api`

---

### Task 1: Monorepo Scaffolding + Shared Types

**Files:**
- Create: `package.json` (root workspace)
- Create: `shared/package.json`
- Create: `shared/tsconfig.json`
- Create: `shared/types/recipe.ts`
- Create: `shared/types/mealPlan.ts`
- Create: `shared/types/index.ts`
- Create: `server/package.json`
- Create: `server/tsconfig.json`
- Create: `client/package.json`
- Create: `client/tsconfig.json`
- Create: `client/vite.config.ts`
- Create: `client/index.html`
- Create: `.gitignore`

**Interfaces:**
- Consumes: nothing (greenfield)
- Produces: npm workspace structure; shared types `Recipe`, `Ingredient`, `Step`, `Category`, `Tag`, `MealPlan`, `MealType`, `ShoppingListItem`, `CreateRecipeInput`, `UpdateRecipeInput`, `CreateMealPlanInput`, `ImportedRecipe`; all re-exported from `@recipe-management/shared`

- [ ] **Step 1: Create root package.json with workspaces**

```json
{
  "name": "recipe-management",
  "private": true,
  "workspaces": ["shared", "server", "client"],
  "scripts": {
    "dev:server": "npm run dev -w server",
    "dev:client": "npm run dev -w client",
    "build": "npm run build -w shared && npm run build -w server && npm run build -w client",
    "test": "npm run test -w server && npm run test -w client"
  }
}
```

- [ ] **Step 2: Create shared package**

`shared/package.json`:
```json
{
  "name": "@recipe-management/shared",
  "version": "1.0.0",
  "private": true,
  "main": "types/index.ts",
  "types": "types/index.ts",
  "scripts": {
    "build": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.5.0"
  }
}
```

`shared/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "declaration": true,
    "outDir": "dist",
    "rootDir": "types"
  },
  "include": ["types"]
}
```

- [ ] **Step 3: Create shared types — recipe.ts**

`shared/types/recipe.ts`:
```typescript
export interface Recipe {
  id: string;
  title: string;
  description: string | null;
  servings: number | null;
  prepTime: number | null;
  cookTime: number | null;
  imageUrl: string | null;
  sourceUrl: string | null;
  createdAt: string;
  updatedAt: string;
  ingredients: Ingredient[];
  steps: Step[];
  categories: Category[];
  tags: Tag[];
}

export interface Ingredient {
  id: string;
  recipeId: string;
  name: string;
  quantity: number | null;
  unit: string | null;
  orderIndex: number;
}

export interface Step {
  id: string;
  recipeId: string;
  instruction: string;
  orderIndex: number;
}

export interface Category {
  id: string;
  name: string;
}

export interface Tag {
  id: string;
  name: string;
}

export interface CreateRecipeInput {
  title: string;
  description?: string;
  servings?: number;
  prepTime?: number;
  cookTime?: number;
  imageUrl?: string;
  sourceUrl?: string;
  ingredients: { name: string; quantity?: number; unit?: string; orderIndex: number }[];
  steps: { instruction: string; orderIndex: number }[];
  categoryIds?: string[];
  tagIds?: string[];
}

export interface UpdateRecipeInput extends Partial<CreateRecipeInput> {}

export interface ImportedRecipe {
  title: string;
  description?: string;
  servings?: number;
  prepTime?: number;
  cookTime?: number;
  imageUrl?: string;
  sourceUrl?: string;
  ingredients: { name: string; quantity?: number; unit?: string }[];
  steps: { instruction: string }[];
}

export interface RecipeListParams {
  search?: string;
  categoryId?: string;
  tagId?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
```

- [ ] **Step 4: Create shared types — mealPlan.ts**

`shared/types/mealPlan.ts`:
```typescript
import { Recipe } from './recipe';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealPlan {
  id: string;
  date: string;
  mealType: MealType;
  recipeId: string;
  recipe?: Recipe;
}

export interface CreateMealPlanInput {
  date: string;
  mealType: MealType;
  recipeId: string;
}

export interface UpdateMealPlanInput extends Partial<CreateMealPlanInput> {}

export interface ShoppingListItem {
  name: string;
  totalQuantity: number | null;
  unit: string | null;
  recipes: string[];
}
```

- [ ] **Step 5: Create shared index**

`shared/types/index.ts`:
```typescript
export * from './recipe';
export * from './mealPlan';
```

- [ ] **Step 6: Create server package scaffold**

`server/package.json`:
```json
{
  "name": "@recipe-management/server",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@recipe-management/shared": "*",
    "express": "^4.21.0",
    "cors": "^2.8.5",
    "sequelize": "^6.37.0",
    "pg": "^8.13.0",
    "pg-hstore": "^2.3.4",
    "multer": "^1.4.5-lts.1",
    "axios": "^1.7.0",
    "cheerio": "^1.0.0",
    "uuid": "^10.0.0"
  },
  "devDependencies": {
    "typescript": "^5.5.0",
    "tsx": "^4.19.0",
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/multer": "^1.4.12",
    "@types/uuid": "^10.0.0",
    "vitest": "^2.1.0",
    "supertest": "^7.0.0",
    "@types/supertest": "^6.0.2"
  }
}
```

`server/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "outDir": "dist",
    "rootDir": "src",
    "resolveJsonModule": true,
    "declaration": true
  },
  "include": ["src"],
  "references": [{ "path": "../shared" }]
}
```

- [ ] **Step 7: Create client package scaffold**

`client/package.json`:
```json
{
  "name": "@recipe-management/client",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@recipe-management/shared": "*",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.28.0",
    "antd": "^5.22.0",
    "@ant-design/icons": "^5.5.0",
    "axios": "^1.7.0",
    "@tanstack/react-query": "^5.60.0",
    "dayjs": "^1.11.0"
  },
  "devDependencies": {
    "typescript": "^5.5.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "vite": "^5.4.0",
    "vitest": "^2.1.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.6.0",
    "jsdom": "^25.0.0"
  }
}
```

`client/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "jsx": "react-jsx",
    "outDir": "dist",
    "rootDir": "src",
    "resolveJsonModule": true,
    "skipLibCheck": true
  },
  "include": ["src"],
  "references": [{ "path": "../shared" }]
}
```

`client/vite.config.ts`:
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:4000',
      '/uploads': 'http://localhost:4000',
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
});
```

`client/index.html`:
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Recipe Management</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 8: Create .gitignore**

```
node_modules/
dist/
server/uploads/*
!server/uploads/.gitkeep
.env
*.log
```

- [ ] **Step 9: Install dependencies and verify**

Run: `npm install`
Expected: all three workspaces install successfully, no errors.

Run: `npm run build -w shared`
Expected: TypeScript compiles with no errors.

- [ ] **Step 10: Commit**

```bash
git init
git add .
git commit -m "feat: scaffold monorepo with shared types, server, and client packages"
```

---

### Task 2: Server Setup + Database Models

**Files:**
- Create: `server/src/app.ts`
- Create: `server/src/index.ts`
- Create: `server/src/config/database.ts`
- Create: `server/src/models/Recipe.ts`
- Create: `server/src/models/Ingredient.ts`
- Create: `server/src/models/Step.ts`
- Create: `server/src/models/Category.ts`
- Create: `server/src/models/Tag.ts`
- Create: `server/src/models/MealPlan.ts`
- Create: `server/src/models/index.ts`
- Create: `server/uploads/.gitkeep`
- Test: `server/src/__tests__/models.test.ts`

**Interfaces:**
- Consumes: shared types from `@recipe-management/shared`
- Produces: `createApp(): Express` from `server/src/app.ts`; `sequelize` instance from `server/src/config/database.ts`; Sequelize models `RecipeModel`, `IngredientModel`, `StepModel`, `CategoryModel`, `TagModel`, `MealPlanModel` with all associations from `server/src/models/index.ts`

- [ ] **Step 1: Write the database config**

`server/src/config/database.ts`:
```typescript
import { Sequelize } from 'sequelize';

const isTest = process.env.NODE_ENV === 'test';

const sequelize = new Sequelize({
  dialect: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: isTest ? 'recipe_management_test' : (process.env.DB_NAME || 'recipe_management'),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  logging: isTest ? false : console.log,
});

export default sequelize;
```

- [ ] **Step 2: Write all Sequelize models**

`server/src/models/Recipe.ts`:
```typescript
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
}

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
```

`server/src/models/Ingredient.ts`:
```typescript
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
```

`server/src/models/Step.ts`:
```typescript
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
```

`server/src/models/Category.ts`:
```typescript
import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface CategoryAttributes {
  id: string;
  name: string;
}

interface CategoryCreationAttributes extends Optional<CategoryAttributes, 'id'> {}

class CategoryModel extends Model<CategoryAttributes, CategoryCreationAttributes> implements CategoryAttributes {
  declare id: string;
  declare name: string;
}

CategoryModel.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  },
  { sequelize, tableName: 'categories', timestamps: false }
);

export default CategoryModel;
```

`server/src/models/Tag.ts`:
```typescript
import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface TagAttributes {
  id: string;
  name: string;
}

interface TagCreationAttributes extends Optional<TagAttributes, 'id'> {}

class TagModel extends Model<TagAttributes, TagCreationAttributes> implements TagAttributes {
  declare id: string;
  declare name: string;
}

TagModel.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  },
  { sequelize, tableName: 'tags', timestamps: false }
);

export default TagModel;
```

`server/src/models/MealPlan.ts`:
```typescript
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
```

- [ ] **Step 3: Write model index with associations**

`server/src/models/index.ts`:
```typescript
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
```

- [ ] **Step 4: Write Express app setup**

`server/src/app.ts`:
```typescript
import express from 'express';
import cors from 'cors';
import path from 'path';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

export default app;
```

`server/src/index.ts`:
```typescript
import app from './app';
import sequelize from './config/database';
import './models';

const PORT = process.env.PORT || 4000;

async function start() {
  await sequelize.sync();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start();
```

- [ ] **Step 5: Write the failing model test**

`server/src/__tests__/models.test.ts`:
```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import sequelize from '../config/database';
import { RecipeModel, IngredientModel, StepModel, CategoryModel, TagModel, MealPlanModel } from '../models';

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Recipe model', () => {
  it('creates a recipe with ingredients and steps', async () => {
    const recipe = await RecipeModel.create({ title: 'Pho Bo' });
    expect(recipe.id).toBeDefined();
    expect(recipe.title).toBe('Pho Bo');

    await IngredientModel.create({ recipeId: recipe.id, name: 'Rice noodles', quantity: 200, unit: 'g', orderIndex: 0 });
    await StepModel.create({ recipeId: recipe.id, instruction: 'Boil broth for 2 hours', orderIndex: 0 });

    const found = await RecipeModel.findByPk(recipe.id, {
      include: [
        { model: IngredientModel, as: 'ingredients' },
        { model: StepModel, as: 'steps' },
      ],
    });

    expect(found!.ingredients).toHaveLength(1);
    expect(found!.ingredients[0].name).toBe('Rice noodles');
    expect(found!.steps).toHaveLength(1);
  });

  it('associates recipes with categories and tags', async () => {
    const recipe = await RecipeModel.create({ title: 'Banh Mi' });
    const category = await CategoryModel.create({ name: 'Vietnamese' });
    const tag = await TagModel.create({ name: 'street-food' });

    await (recipe as any).addCategory(category);
    await (recipe as any).addTag(tag);

    const found = await RecipeModel.findByPk(recipe.id, {
      include: [
        { model: CategoryModel, as: 'categories' },
        { model: TagModel, as: 'tags' },
      ],
    });

    expect(found!.categories).toHaveLength(1);
    expect(found!.categories[0].name).toBe('Vietnamese');
    expect(found!.tags).toHaveLength(1);
    expect(found!.tags[0].name).toBe('street-food');
  });

  it('cascades delete to ingredients and steps', async () => {
    const recipe = await RecipeModel.create({ title: 'To Delete' });
    await IngredientModel.create({ recipeId: recipe.id, name: 'Salt', orderIndex: 0 });
    await StepModel.create({ recipeId: recipe.id, instruction: 'Mix', orderIndex: 0 });

    await recipe.destroy();

    const ingredients = await IngredientModel.findAll({ where: { recipeId: recipe.id } });
    const steps = await StepModel.findAll({ where: { recipeId: recipe.id } });
    expect(ingredients).toHaveLength(0);
    expect(steps).toHaveLength(0);
  });
});

describe('MealPlan model', () => {
  it('creates a meal plan linked to a recipe', async () => {
    const recipe = await RecipeModel.create({ title: 'Meal Plan Recipe' });
    const plan = await MealPlanModel.create({
      date: '2026-07-01',
      mealType: 'dinner',
      recipeId: recipe.id,
    });

    const found = await MealPlanModel.findByPk(plan.id, {
      include: [{ model: RecipeModel, as: 'recipe' }],
    });

    expect(found!.recipe).toBeDefined();
    expect(found!.recipe!.title).toBe('Meal Plan Recipe');
  });
});
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `cd server && npx vitest run src/__tests__/models.test.ts`

Expected: all 4 tests pass. Requires `recipe_management_test` PostgreSQL database to exist. Create it first if needed:
```bash
psql -U postgres -c "CREATE DATABASE recipe_management_test;"
```

- [ ] **Step 7: Create uploads directory with .gitkeep**

```bash
mkdir -p server/uploads
touch server/uploads/.gitkeep
```

- [ ] **Step 8: Commit**

```bash
git add .
git commit -m "feat: add Express server, Sequelize models with associations, and model tests"
```

---

### Task 3: Recipe CRUD API

**Files:**
- Create: `server/src/controllers/recipeController.ts`
- Create: `server/src/routes/recipeRoutes.ts`
- Create: `server/src/routes/index.ts`
- Modify: `server/src/app.ts` (mount routes)
- Test: `server/src/__tests__/recipes.test.ts`

**Interfaces:**
- Consumes: `RecipeModel`, `IngredientModel`, `StepModel`, `CategoryModel`, `TagModel` from `server/src/models`; `createApp` pattern via `app` from `server/src/app.ts`
- Produces: `GET /api/recipes` (paginated, searchable, filterable), `GET /api/recipes/:id`, `POST /api/recipes`, `PUT /api/recipes/:id`, `DELETE /api/recipes/:id`

- [ ] **Step 1: Write the failing API test**

`server/src/__tests__/recipes.test.ts`:
```typescript
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app';
import sequelize from '../config/database';
import { RecipeModel, IngredientModel, StepModel, CategoryModel, TagModel } from '../models';

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await RecipeModel.destroy({ where: {}, force: true });
  await CategoryModel.destroy({ where: {}, force: true });
  await TagModel.destroy({ where: {}, force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('POST /api/recipes', () => {
  it('creates a recipe with ingredients, steps, categories, and tags', async () => {
    const category = await CategoryModel.create({ name: 'Dinner' });
    const tag = await TagModel.create({ name: 'easy' });

    const res = await request(app)
      .post('/api/recipes')
      .send({
        title: 'Spaghetti Carbonara',
        description: 'Classic Italian pasta',
        servings: 4,
        prepTime: 10,
        cookTime: 20,
        ingredients: [
          { name: 'Spaghetti', quantity: 400, unit: 'g', orderIndex: 0 },
          { name: 'Eggs', quantity: 4, unit: 'pcs', orderIndex: 1 },
        ],
        steps: [
          { instruction: 'Boil pasta', orderIndex: 0 },
          { instruction: 'Mix eggs with cheese', orderIndex: 1 },
        ],
        categoryIds: [category.id],
        tagIds: [tag.id],
      });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Spaghetti Carbonara');
    expect(res.body.ingredients).toHaveLength(2);
    expect(res.body.steps).toHaveLength(2);
    expect(res.body.categories).toHaveLength(1);
    expect(res.body.tags).toHaveLength(1);
  });
});

describe('GET /api/recipes', () => {
  it('returns paginated recipes', async () => {
    await RecipeModel.create({ title: 'Recipe A' });
    await RecipeModel.create({ title: 'Recipe B' });

    const res = await request(app).get('/api/recipes?page=1&limit=10');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.total).toBe(2);
    expect(res.body.page).toBe(1);
  });

  it('searches by title', async () => {
    await RecipeModel.create({ title: 'Chicken Curry' });
    await RecipeModel.create({ title: 'Beef Stew' });

    const res = await request(app).get('/api/recipes?search=chicken');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Chicken Curry');
  });

  it('filters by category', async () => {
    const cat = await CategoryModel.create({ name: 'Soup' });
    const r1 = await RecipeModel.create({ title: 'Tomato Soup' });
    await RecipeModel.create({ title: 'Grilled Cheese' });
    await (r1 as any).addCategory(cat);

    const res = await request(app).get(`/api/recipes?categoryId=${cat.id}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Tomato Soup');
  });
});

describe('GET /api/recipes/:id', () => {
  it('returns a recipe with all associations', async () => {
    const recipe = await RecipeModel.create({ title: 'Full Recipe' });
    await IngredientModel.create({ recipeId: recipe.id, name: 'Salt', orderIndex: 0 });
    await StepModel.create({ recipeId: recipe.id, instruction: 'Season', orderIndex: 0 });

    const res = await request(app).get(`/api/recipes/${recipe.id}`);

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Full Recipe');
    expect(res.body.ingredients).toHaveLength(1);
    expect(res.body.steps).toHaveLength(1);
  });

  it('returns 404 for missing recipe', async () => {
    const res = await request(app).get('/api/recipes/00000000-0000-0000-0000-000000000000');
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/recipes/:id', () => {
  it('updates recipe and replaces ingredients/steps', async () => {
    const recipe = await RecipeModel.create({ title: 'Old Title' });
    await IngredientModel.create({ recipeId: recipe.id, name: 'Old Ingredient', orderIndex: 0 });

    const res = await request(app)
      .put(`/api/recipes/${recipe.id}`)
      .send({
        title: 'New Title',
        ingredients: [{ name: 'New Ingredient', quantity: 1, unit: 'cup', orderIndex: 0 }],
        steps: [{ instruction: 'New step', orderIndex: 0 }],
      });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('New Title');
    expect(res.body.ingredients).toHaveLength(1);
    expect(res.body.ingredients[0].name).toBe('New Ingredient');
  });
});

describe('DELETE /api/recipes/:id', () => {
  it('deletes a recipe', async () => {
    const recipe = await RecipeModel.create({ title: 'To Delete' });

    const res = await request(app).delete(`/api/recipes/${recipe.id}`);
    expect(res.status).toBe(204);

    const found = await RecipeModel.findByPk(recipe.id);
    expect(found).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd server && npx vitest run src/__tests__/recipes.test.ts`
Expected: FAIL — routes don't exist yet, all requests return 404.

- [ ] **Step 3: Implement recipe controller**

`server/src/controllers/recipeController.ts`:
```typescript
import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { RecipeModel, IngredientModel, StepModel, CategoryModel, TagModel } from '../models';
import sequelize from '../config/database';

const recipeIncludes = [
  { model: IngredientModel, as: 'ingredients', separate: true, order: [['orderIndex', 'ASC']] },
  { model: StepModel, as: 'steps', separate: true, order: [['orderIndex', 'ASC']] },
  { model: CategoryModel, as: 'categories', through: { attributes: [] } },
  { model: TagModel, as: 'tags', through: { attributes: [] } },
];

export async function listRecipes(req: Request, res: Response) {
  const { search, categoryId, tagId } = req.query;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 12;
  const offset = (page - 1) * limit;

  const where: any = {};
  if (search) {
    where.title = { [Op.iLike]: `%${search}%` };
  }

  const include: any[] = [
    { model: CategoryModel, as: 'categories', through: { attributes: [] } },
    { model: TagModel, as: 'tags', through: { attributes: [] } },
  ];

  if (categoryId) {
    include[0].where = { id: categoryId };
    include[0].required = true;
  }

  if (tagId) {
    include[1].where = { id: tagId };
    include[1].required = true;
  }

  const { rows, count } = await RecipeModel.findAndCountAll({
    where,
    include,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    distinct: true,
  });

  res.json({
    data: rows,
    total: count,
    page,
    limit,
    totalPages: Math.ceil(count / limit),
  });
}

export async function getRecipe(req: Request, res: Response) {
  const recipe = await RecipeModel.findByPk(req.params.id, { include: recipeIncludes });

  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  res.json(recipe);
}

export async function createRecipe(req: Request, res: Response) {
  const { ingredients, steps, categoryIds, tagIds, ...recipeData } = req.body;

  const transaction = await sequelize.transaction();
  try {
    const recipe = await RecipeModel.create(recipeData, { transaction });

    if (ingredients?.length) {
      await IngredientModel.bulkCreate(
        ingredients.map((i: any) => ({ ...i, recipeId: recipe.id })),
        { transaction }
      );
    }

    if (steps?.length) {
      await StepModel.bulkCreate(
        steps.map((s: any) => ({ ...s, recipeId: recipe.id })),
        { transaction }
      );
    }

    if (categoryIds?.length) {
      await (recipe as any).setCategories(categoryIds, { transaction });
    }

    if (tagIds?.length) {
      await (recipe as any).setTags(tagIds, { transaction });
    }

    await transaction.commit();

    const full = await RecipeModel.findByPk(recipe.id, { include: recipeIncludes });
    res.status(201).json(full);
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

export async function updateRecipe(req: Request, res: Response) {
  const recipe = await RecipeModel.findByPk(req.params.id);
  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  const { ingredients, steps, categoryIds, tagIds, ...recipeData } = req.body;

  const transaction = await sequelize.transaction();
  try {
    await recipe.update(recipeData, { transaction });

    if (ingredients) {
      await IngredientModel.destroy({ where: { recipeId: recipe.id }, transaction });
      await IngredientModel.bulkCreate(
        ingredients.map((i: any) => ({ ...i, recipeId: recipe.id })),
        { transaction }
      );
    }

    if (steps) {
      await StepModel.destroy({ where: { recipeId: recipe.id }, transaction });
      await StepModel.bulkCreate(
        steps.map((s: any) => ({ ...s, recipeId: recipe.id })),
        { transaction }
      );
    }

    if (categoryIds) {
      await (recipe as any).setCategories(categoryIds, { transaction });
    }

    if (tagIds) {
      await (recipe as any).setTags(tagIds, { transaction });
    }

    await transaction.commit();

    const full = await RecipeModel.findByPk(recipe.id, { include: recipeIncludes });
    res.json(full);
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

export async function deleteRecipe(req: Request, res: Response) {
  const recipe = await RecipeModel.findByPk(req.params.id);
  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  await recipe.destroy();
  res.status(204).send();
}
```

- [ ] **Step 4: Create recipe routes and mount them**

`server/src/routes/recipeRoutes.ts`:
```typescript
import { Router } from 'express';
import { listRecipes, getRecipe, createRecipe, updateRecipe, deleteRecipe } from '../controllers/recipeController';

const router = Router();

router.get('/', listRecipes);
router.get('/:id', getRecipe);
router.post('/', createRecipe);
router.put('/:id', updateRecipe);
router.delete('/:id', deleteRecipe);

export default router;
```

`server/src/routes/index.ts`:
```typescript
import { Router } from 'express';
import recipeRoutes from './recipeRoutes';

const router = Router();

router.use('/recipes', recipeRoutes);

export default router;
```

Modify `server/src/app.ts` — add after the existing `app.use` lines:
```typescript
import routes from './routes';

// add after app.use(express.json());
app.use('/api', routes);
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `cd server && npx vitest run src/__tests__/recipes.test.ts`
Expected: all 7 tests pass.

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: add recipe CRUD API with search, filter, and pagination"
```

---

### Task 4: Categories & Tags API

**Files:**
- Create: `server/src/controllers/categoryController.ts`
- Create: `server/src/controllers/tagController.ts`
- Create: `server/src/routes/categoryRoutes.ts`
- Create: `server/src/routes/tagRoutes.ts`
- Modify: `server/src/routes/index.ts` (mount new routes)
- Test: `server/src/__tests__/categories.test.ts`

**Interfaces:**
- Consumes: `CategoryModel`, `TagModel` from `server/src/models`; Express `app` from `server/src/app.ts`
- Produces: `GET/POST/PUT/DELETE /api/categories`; `GET/POST/PUT/DELETE /api/tags`

- [ ] **Step 1: Write the failing test**

`server/src/__tests__/categories.test.ts`:
```typescript
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app';
import sequelize from '../config/database';
import { CategoryModel, TagModel } from '../models';

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await CategoryModel.destroy({ where: {}, force: true });
  await TagModel.destroy({ where: {}, force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Categories API', () => {
  it('POST /api/categories creates a category', async () => {
    const res = await request(app).post('/api/categories').send({ name: 'Dessert' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Dessert');
    expect(res.body.id).toBeDefined();
  });

  it('GET /api/categories lists all categories', async () => {
    await CategoryModel.create({ name: 'Breakfast' });
    await CategoryModel.create({ name: 'Lunch' });

    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('PUT /api/categories/:id updates a category', async () => {
    const cat = await CategoryModel.create({ name: 'Old' });

    const res = await request(app).put(`/api/categories/${cat.id}`).send({ name: 'New' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('New');
  });

  it('DELETE /api/categories/:id deletes a category', async () => {
    const cat = await CategoryModel.create({ name: 'ToDelete' });

    const res = await request(app).delete(`/api/categories/${cat.id}`);
    expect(res.status).toBe(204);
  });
});

describe('Tags API', () => {
  it('POST /api/tags creates a tag', async () => {
    const res = await request(app).post('/api/tags').send({ name: 'spicy' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('spicy');
  });

  it('GET /api/tags lists all tags', async () => {
    await TagModel.create({ name: 'vegan' });
    await TagModel.create({ name: 'gluten-free' });

    const res = await request(app).get('/api/tags');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('PUT /api/tags/:id updates a tag', async () => {
    const tag = await TagModel.create({ name: 'old-tag' });

    const res = await request(app).put(`/api/tags/${tag.id}`).send({ name: 'new-tag' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('new-tag');
  });

  it('DELETE /api/tags/:id deletes a tag', async () => {
    const tag = await TagModel.create({ name: 'remove-me' });

    const res = await request(app).delete(`/api/tags/${tag.id}`);
    expect(res.status).toBe(204);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd server && npx vitest run src/__tests__/categories.test.ts`
Expected: FAIL — routes not mounted.

- [ ] **Step 3: Implement controllers**

`server/src/controllers/categoryController.ts`:
```typescript
import { Request, Response } from 'express';
import { CategoryModel } from '../models';

export async function listCategories(_req: Request, res: Response) {
  const categories = await CategoryModel.findAll({ order: [['name', 'ASC']] });
  res.json(categories);
}

export async function createCategory(req: Request, res: Response) {
  const category = await CategoryModel.create({ name: req.body.name });
  res.status(201).json(category);
}

export async function updateCategory(req: Request, res: Response) {
  const category = await CategoryModel.findByPk(req.params.id);
  if (!category) return res.status(404).json({ error: 'Category not found' });

  await category.update({ name: req.body.name });
  res.json(category);
}

export async function deleteCategory(req: Request, res: Response) {
  const category = await CategoryModel.findByPk(req.params.id);
  if (!category) return res.status(404).json({ error: 'Category not found' });

  await category.destroy();
  res.status(204).send();
}
```

`server/src/controllers/tagController.ts`:
```typescript
import { Request, Response } from 'express';
import { TagModel } from '../models';

export async function listTags(_req: Request, res: Response) {
  const tags = await TagModel.findAll({ order: [['name', 'ASC']] });
  res.json(tags);
}

export async function createTag(req: Request, res: Response) {
  const tag = await TagModel.create({ name: req.body.name });
  res.status(201).json(tag);
}

export async function updateTag(req: Request, res: Response) {
  const tag = await TagModel.findByPk(req.params.id);
  if (!tag) return res.status(404).json({ error: 'Tag not found' });

  await tag.update({ name: req.body.name });
  res.json(tag);
}

export async function deleteTag(req: Request, res: Response) {
  const tag = await TagModel.findByPk(req.params.id);
  if (!tag) return res.status(404).json({ error: 'Tag not found' });

  await tag.destroy();
  res.status(204).send();
}
```

- [ ] **Step 4: Create routes and mount them**

`server/src/routes/categoryRoutes.ts`:
```typescript
import { Router } from 'express';
import { listCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController';

const router = Router();

router.get('/', listCategories);
router.post('/', createCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

export default router;
```

`server/src/routes/tagRoutes.ts`:
```typescript
import { Router } from 'express';
import { listTags, createTag, updateTag, deleteTag } from '../controllers/tagController';

const router = Router();

router.get('/', listTags);
router.post('/', createTag);
router.put('/:id', updateTag);
router.delete('/:id', deleteTag);

export default router;
```

Modify `server/src/routes/index.ts` — add imports and routes:
```typescript
import { Router } from 'express';
import recipeRoutes from './recipeRoutes';
import categoryRoutes from './categoryRoutes';
import tagRoutes from './tagRoutes';

const router = Router();

router.use('/recipes', recipeRoutes);
router.use('/categories', categoryRoutes);
router.use('/tags', tagRoutes);

export default router;
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `cd server && npx vitest run src/__tests__/categories.test.ts`
Expected: all 8 tests pass.

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: add categories and tags CRUD API"
```

---

### Task 5: Image Upload API

**Files:**
- Create: `server/src/utils/upload.ts`
- Create: `server/src/controllers/uploadController.ts`
- Create: `server/src/routes/uploadRoutes.ts`
- Modify: `server/src/routes/index.ts` (mount upload routes)
- Test: `server/src/__tests__/upload.test.ts`

**Interfaces:**
- Consumes: Express `app` from `server/src/app.ts`
- Produces: `POST /api/upload` returns `{ url: string }` with the uploaded file path; Multer middleware `upload` from `server/src/utils/upload.ts`

- [ ] **Step 1: Write the failing test**

`server/src/__tests__/upload.test.ts`:
```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import path from 'path';
import fs from 'fs';
import app from '../app';
import sequelize from '../config/database';

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('POST /api/upload', () => {
  it('uploads an image and returns the URL', async () => {
    const testImagePath = path.join(__dirname, 'test-image.png');
    // Create a minimal valid PNG (1x1 pixel)
    const pngBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );
    fs.writeFileSync(testImagePath, pngBuffer);

    const res = await request(app)
      .post('/api/upload')
      .attach('image', testImagePath);

    expect(res.status).toBe(200);
    expect(res.body.url).toMatch(/^\/uploads\/.+\.png$/);

    fs.unlinkSync(testImagePath);
  });

  it('rejects files over 5MB', async () => {
    const testImagePath = path.join(__dirname, 'large-image.png');
    const largeBuffer = Buffer.alloc(6 * 1024 * 1024);
    fs.writeFileSync(testImagePath, largeBuffer);

    const res = await request(app)
      .post('/api/upload')
      .attach('image', testImagePath);

    expect(res.status).toBe(400);

    fs.unlinkSync(testImagePath);
  });

  it('rejects non-image files', async () => {
    const testFilePath = path.join(__dirname, 'test.txt');
    fs.writeFileSync(testFilePath, 'not an image');

    const res = await request(app)
      .post('/api/upload')
      .attach('image', testFilePath);

    expect(res.status).toBe(400);

    fs.unlinkSync(testFilePath);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd server && npx vitest run src/__tests__/upload.test.ts`
Expected: FAIL — upload route doesn't exist.

- [ ] **Step 3: Implement Multer config and upload controller**

`server/src/utils/upload.ts`:
```typescript
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'uploads'),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
  },
});

const fileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, and WebP images are allowed'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

export default upload;
```

`server/src/controllers/uploadController.ts`:
```typescript
import { Request, Response, NextFunction } from 'express';
import upload from '../utils/upload';

export function uploadImage(req: Request, res: Response, next: NextFunction) {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    res.json({ url: `/uploads/${req.file.filename}` });
  });
}
```

`server/src/routes/uploadRoutes.ts`:
```typescript
import { Router } from 'express';
import { uploadImage } from '../controllers/uploadController';

const router = Router();

router.post('/', uploadImage);

export default router;
```

Modify `server/src/routes/index.ts` — add:
```typescript
import uploadRoutes from './uploadRoutes';

// add after existing router.use lines:
router.use('/upload', uploadRoutes);
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd server && npx vitest run src/__tests__/upload.test.ts`
Expected: all 3 tests pass.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add image upload API with size and format validation"
```

---

### Task 6: Meal Plan & Shopping List API

**Files:**
- Create: `server/src/controllers/mealPlanController.ts`
- Create: `server/src/services/shoppingListService.ts`
- Create: `server/src/routes/mealPlanRoutes.ts`
- Modify: `server/src/routes/index.ts` (mount meal plan routes)
- Test: `server/src/__tests__/mealPlans.test.ts`

**Interfaces:**
- Consumes: `MealPlanModel`, `RecipeModel`, `IngredientModel` from `server/src/models`
- Produces: `GET /api/meal-plans?startDate=&endDate=`, `POST /api/meal-plans`, `PUT /api/meal-plans/:id`, `DELETE /api/meal-plans/:id`, `GET /api/meal-plans/shopping-list?startDate=&endDate=`; `generateShoppingList(startDate: string, endDate: string): Promise<ShoppingListItem[]>` from `server/src/services/shoppingListService.ts`

- [ ] **Step 1: Write the failing test**

`server/src/__tests__/mealPlans.test.ts`:
```typescript
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app';
import sequelize from '../config/database';
import { RecipeModel, IngredientModel, MealPlanModel } from '../models';

let recipe1Id: string;
let recipe2Id: string;

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await MealPlanModel.destroy({ where: {}, force: true });
  await RecipeModel.destroy({ where: {}, force: true });

  const r1 = await RecipeModel.create({ title: 'Pancakes' });
  await IngredientModel.create({ recipeId: r1.id, name: 'Flour', quantity: 200, unit: 'g', orderIndex: 0 });
  await IngredientModel.create({ recipeId: r1.id, name: 'Eggs', quantity: 2, unit: 'pcs', orderIndex: 1 });
  recipe1Id = r1.id;

  const r2 = await RecipeModel.create({ title: 'Omelette' });
  await IngredientModel.create({ recipeId: r2.id, name: 'Eggs', quantity: 3, unit: 'pcs', orderIndex: 0 });
  await IngredientModel.create({ recipeId: r2.id, name: 'Cheese', quantity: 50, unit: 'g', orderIndex: 1 });
  recipe2Id = r2.id;
});

afterAll(async () => {
  await sequelize.close();
});

describe('Meal Plans CRUD', () => {
  it('POST /api/meal-plans creates a meal plan', async () => {
    const res = await request(app).post('/api/meal-plans').send({
      date: '2026-07-01',
      mealType: 'breakfast',
      recipeId: recipe1Id,
    });

    expect(res.status).toBe(201);
    expect(res.body.mealType).toBe('breakfast');
    expect(res.body.recipe).toBeDefined();
    expect(res.body.recipe.title).toBe('Pancakes');
  });

  it('GET /api/meal-plans returns plans for date range', async () => {
    await MealPlanModel.create({ date: '2026-07-01', mealType: 'breakfast', recipeId: recipe1Id });
    await MealPlanModel.create({ date: '2026-07-02', mealType: 'dinner', recipeId: recipe2Id });
    await MealPlanModel.create({ date: '2026-07-10', mealType: 'lunch', recipeId: recipe1Id });

    const res = await request(app).get('/api/meal-plans?startDate=2026-07-01&endDate=2026-07-07');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('DELETE /api/meal-plans/:id deletes a plan', async () => {
    const plan = await MealPlanModel.create({ date: '2026-07-01', mealType: 'lunch', recipeId: recipe1Id });

    const res = await request(app).delete(`/api/meal-plans/${plan.id}`);
    expect(res.status).toBe(204);
  });
});

describe('Shopping List', () => {
  it('GET /api/meal-plans/shopping-list aggregates ingredients', async () => {
    await MealPlanModel.create({ date: '2026-07-01', mealType: 'breakfast', recipeId: recipe1Id });
    await MealPlanModel.create({ date: '2026-07-02', mealType: 'breakfast', recipeId: recipe2Id });

    const res = await request(app).get('/api/meal-plans/shopping-list?startDate=2026-07-01&endDate=2026-07-07');

    expect(res.status).toBe(200);

    const eggs = res.body.find((item: any) => item.name === 'Eggs');
    expect(eggs).toBeDefined();
    expect(eggs.totalQuantity).toBe(5);
    expect(eggs.unit).toBe('pcs');
    expect(eggs.recipes).toContain('Pancakes');
    expect(eggs.recipes).toContain('Omelette');

    const flour = res.body.find((item: any) => item.name === 'Flour');
    expect(flour).toBeDefined();
    expect(flour.totalQuantity).toBe(200);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd server && npx vitest run src/__tests__/mealPlans.test.ts`
Expected: FAIL — routes don't exist.

- [ ] **Step 3: Implement shopping list service**

`server/src/services/shoppingListService.ts`:
```typescript
import { Op } from 'sequelize';
import { MealPlanModel, RecipeModel, IngredientModel } from '../models';
import { ShoppingListItem } from '@recipe-management/shared';

export async function generateShoppingList(startDate: string, endDate: string): Promise<ShoppingListItem[]> {
  const plans = await MealPlanModel.findAll({
    where: {
      date: { [Op.between]: [startDate, endDate] },
    },
    include: [{
      model: RecipeModel,
      as: 'recipe',
      include: [{ model: IngredientModel, as: 'ingredients' }],
    }],
  });

  const aggregated = new Map<string, ShoppingListItem>();

  for (const plan of plans) {
    const recipe = (plan as any).recipe;
    if (!recipe) continue;

    for (const ingredient of recipe.ingredients) {
      const key = `${ingredient.name.toLowerCase()}|${ingredient.unit || ''}`;

      if (aggregated.has(key)) {
        const existing = aggregated.get(key)!;
        if (existing.totalQuantity !== null && ingredient.quantity !== null) {
          existing.totalQuantity = Number(existing.totalQuantity) + Number(ingredient.quantity);
        }
        if (!existing.recipes.includes(recipe.title)) {
          existing.recipes.push(recipe.title);
        }
      } else {
        aggregated.set(key, {
          name: ingredient.name,
          totalQuantity: ingredient.quantity !== null ? Number(ingredient.quantity) : null,
          unit: ingredient.unit,
          recipes: [recipe.title],
        });
      }
    }
  }

  return Array.from(aggregated.values()).sort((a, b) => a.name.localeCompare(b.name));
}
```

- [ ] **Step 4: Implement meal plan controller and routes**

`server/src/controllers/mealPlanController.ts`:
```typescript
import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { MealPlanModel, RecipeModel } from '../models';
import { generateShoppingList } from '../services/shoppingListService';

export async function listMealPlans(req: Request, res: Response) {
  const { startDate, endDate } = req.query;

  const where: any = {};
  if (startDate && endDate) {
    where.date = { [Op.between]: [startDate, endDate] };
  }

  const plans = await MealPlanModel.findAll({
    where,
    include: [{ model: RecipeModel, as: 'recipe' }],
    order: [['date', 'ASC'], ['mealType', 'ASC']],
  });

  res.json(plans);
}

export async function createMealPlan(req: Request, res: Response) {
  const plan = await MealPlanModel.create(req.body);

  const full = await MealPlanModel.findByPk(plan.id, {
    include: [{ model: RecipeModel, as: 'recipe' }],
  });

  res.status(201).json(full);
}

export async function updateMealPlan(req: Request, res: Response) {
  const plan = await MealPlanModel.findByPk(req.params.id);
  if (!plan) return res.status(404).json({ error: 'Meal plan not found' });

  await plan.update(req.body);

  const full = await MealPlanModel.findByPk(plan.id, {
    include: [{ model: RecipeModel, as: 'recipe' }],
  });

  res.json(full);
}

export async function deleteMealPlan(req: Request, res: Response) {
  const plan = await MealPlanModel.findByPk(req.params.id);
  if (!plan) return res.status(404).json({ error: 'Meal plan not found' });

  await plan.destroy();
  res.status(204).send();
}

export async function getShoppingList(req: Request, res: Response) {
  const { startDate, endDate } = req.query;

  if (!startDate || !endDate) {
    return res.status(400).json({ error: 'startDate and endDate are required' });
  }

  const items = await generateShoppingList(startDate as string, endDate as string);
  res.json(items);
}
```

`server/src/routes/mealPlanRoutes.ts`:
```typescript
import { Router } from 'express';
import { listMealPlans, createMealPlan, updateMealPlan, deleteMealPlan, getShoppingList } from '../controllers/mealPlanController';

const router = Router();

router.get('/shopping-list', getShoppingList);
router.get('/', listMealPlans);
router.post('/', createMealPlan);
router.put('/:id', updateMealPlan);
router.delete('/:id', deleteMealPlan);

export default router;
```

Modify `server/src/routes/index.ts` — add:
```typescript
import mealPlanRoutes from './mealPlanRoutes';

router.use('/meal-plans', mealPlanRoutes);
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `cd server && npx vitest run src/__tests__/mealPlans.test.ts`
Expected: all 4 tests pass.

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: add meal plan CRUD API and shopping list aggregation"
```

---

### Task 7: Recipe Import Service

**Files:**
- Create: `server/src/services/importService.ts`
- Create: `server/src/controllers/importController.ts`
- Create: `server/src/routes/importRoutes.ts`
- Modify: `server/src/routes/index.ts` (mount import routes)
- Test: `server/src/__tests__/import.test.ts`

**Interfaces:**
- Consumes: Express `app`; `cheerio` and `axios` packages
- Produces: `POST /api/import/url` returns `ImportedRecipe`; `POST /api/import/text` returns `ImportedRecipe`; `parseFromUrl(url: string): Promise<ImportedRecipe>` and `parseFromText(text: string): ImportedRecipe` from `server/src/services/importService.ts`

- [ ] **Step 1: Write the failing test**

`server/src/__tests__/import.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { parseFromText } from '../services/importService';

describe('parseFromText', () => {
  it('parses a simple recipe text', () => {
    const text = `Garlic Bread

Ingredients:
3 cloves garlic
2 tbsp butter
1 loaf bread

Instructions:
1. Mince the garlic
2. Mix garlic with butter
3. Spread on bread and bake at 180C for 10 minutes`;

    const result = parseFromText(text);

    expect(result.title).toBe('Garlic Bread');
    expect(result.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(result.ingredients[0].name).toContain('garlic');
    expect(result.steps.length).toBeGreaterThanOrEqual(3);
    expect(result.steps[0].instruction).toContain('Mince');
  });

  it('handles text without explicit section headers', () => {
    const text = `Simple Salad

tomatoes
lettuce
olive oil

Chop tomatoes
Toss with lettuce
Drizzle oil`;

    const result = parseFromText(text);

    expect(result.title).toBe('Simple Salad');
    expect(result.ingredients.length).toBeGreaterThan(0);
    expect(result.steps.length).toBeGreaterThan(0);
  });
});

describe('parseJsonLd', () => {
  it('extracts recipe from JSON-LD script tag', async () => {
    const { parseJsonLd } = await import('../services/importService');

    const html = `
      <html><head>
        <script type="application/ld+json">
        {
          "@type": "Recipe",
          "name": "Test Recipe",
          "description": "A test",
          "recipeIngredient": ["1 cup flour", "2 eggs"],
          "recipeInstructions": [
            {"@type": "HowToStep", "text": "Mix flour"},
            {"@type": "HowToStep", "text": "Add eggs"}
          ],
          "recipeYield": "4",
          "prepTime": "PT10M",
          "cookTime": "PT30M"
        }
        </script>
      </head><body></body></html>
    `;

    const result = parseJsonLd(html);

    expect(result).not.toBeNull();
    expect(result!.title).toBe('Test Recipe');
    expect(result!.ingredients).toHaveLength(2);
    expect(result!.steps).toHaveLength(2);
    expect(result!.servings).toBe(4);
    expect(result!.prepTime).toBe(10);
    expect(result!.cookTime).toBe(30);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd server && npx vitest run src/__tests__/import.test.ts`
Expected: FAIL — `importService` doesn't exist.

- [ ] **Step 3: Implement import service**

`server/src/services/importService.ts`:
```typescript
import axios from 'axios';
import * as cheerio from 'cheerio';
import { ImportedRecipe } from '@recipe-management/shared';

export function parseJsonLd(html: string): ImportedRecipe | null {
  const $ = cheerio.load(html);
  const scripts = $('script[type="application/ld+json"]');

  for (let i = 0; i < scripts.length; i++) {
    try {
      let data = JSON.parse($(scripts[i]).html() || '');

      if (Array.isArray(data)) {
        data = data.find((d: any) => d['@type'] === 'Recipe');
      }
      if (data?.['@graph']) {
        data = data['@graph'].find((d: any) => d['@type'] === 'Recipe');
      }
      if (data?.['@type'] !== 'Recipe') continue;

      const ingredients = (data.recipeIngredient || []).map((text: string) => {
        const match = text.match(/^([\d./]+)?\s*(\w+)?\s+(.+)$/);
        if (match) {
          return { name: match[3], quantity: match[1] ? parseFloat(match[1]) : undefined, unit: match[2] };
        }
        return { name: text };
      });

      const steps = (data.recipeInstructions || []).map((step: any) => {
        if (typeof step === 'string') return { instruction: step };
        return { instruction: step.text || step.name || '' };
      });

      return {
        title: data.name || 'Untitled Recipe',
        description: data.description,
        servings: data.recipeYield ? parseInt(data.recipeYield) || undefined : undefined,
        prepTime: parseDuration(data.prepTime),
        cookTime: parseDuration(data.cookTime),
        imageUrl: Array.isArray(data.image) ? data.image[0] : data.image,
        ingredients,
        steps,
      };
    } catch {
      continue;
    }
  }

  return null;
}

function parseDuration(iso: string | undefined): number | undefined {
  if (!iso) return undefined;
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (!match) return undefined;
  return (parseInt(match[1] || '0') * 60) + parseInt(match[2] || '0');
}

export function parseFromText(text: string): ImportedRecipe {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

  const title = lines[0] || 'Untitled Recipe';
  const remaining = lines.slice(1);

  let ingredientLines: string[] = [];
  let stepLines: string[] = [];
  let section: 'unknown' | 'ingredients' | 'steps' = 'unknown';

  for (const line of remaining) {
    const lower = line.toLowerCase();
    if (lower.startsWith('ingredient')) { section = 'ingredients'; continue; }
    if (lower.startsWith('instruction') || lower.startsWith('direction') || lower.startsWith('step') || lower.startsWith('method')) {
      section = 'steps'; continue;
    }

    if (section === 'ingredients') {
      ingredientLines.push(line);
    } else if (section === 'steps') {
      stepLines.push(line);
    } else {
      const hasNumber = /^\d/.test(line);
      const hasQuantity = /\d+\s*(g|ml|cup|tbsp|tsp|oz|lb|kg|pcs|cloves?|loaf|loaves)\b/i.test(line);

      if (hasNumber && !hasQuantity) {
        stepLines.push(line);
      } else {
        ingredientLines.push(line);
      }
    }
  }

  const ingredients = ingredientLines.map((line) => {
    const match = line.match(/^([\d.\/]+)\s+(\S+)\s+(.+)$/);
    if (match) {
      return { name: match[3], quantity: parseFloat(match[1]) || undefined, unit: match[2] };
    }
    return { name: line };
  });

  const steps = stepLines.map((line) => {
    const cleaned = line.replace(/^\d+[\.\)]\s*/, '');
    return { instruction: cleaned };
  });

  return { title, ingredients, steps };
}

export async function parseFromUrl(url: string): Promise<ImportedRecipe> {
  const { data: html } = await axios.get(url, {
    headers: { 'User-Agent': 'RecipeManager/1.0' },
    timeout: 10000,
  });

  const fromJsonLd = parseJsonLd(html);
  if (fromJsonLd) {
    return { ...fromJsonLd, sourceUrl: url };
  }

  const $ = cheerio.load(html);
  const title = $('h1').first().text().trim() || 'Untitled Recipe';

  const ingredients: { name: string }[] = [];
  $('li').each((_, el) => {
    const text = $(el).text().trim();
    if (text.length > 3 && text.length < 200) {
      ingredients.push({ name: text });
    }
  });

  return {
    title,
    ingredients: ingredients.slice(0, 30),
    steps: [],
    sourceUrl: url,
  };
}
```

- [ ] **Step 4: Create import controller and routes**

`server/src/controllers/importController.ts`:
```typescript
import { Request, Response } from 'express';
import { parseFromUrl, parseFromText } from '../services/importService';

export async function importFromUrl(req: Request, res: Response) {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  try {
    const recipe = await parseFromUrl(url);
    res.json(recipe);
  } catch (err: any) {
    res.status(422).json({ error: `Failed to import from URL: ${err.message}` });
  }
}

export async function importFromText(req: Request, res: Response) {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Text is required' });

  const recipe = parseFromText(text);
  res.json(recipe);
}
```

`server/src/routes/importRoutes.ts`:
```typescript
import { Router } from 'express';
import { importFromUrl, importFromText } from '../controllers/importController';

const router = Router();

router.post('/url', importFromUrl);
router.post('/text', importFromText);

export default router;
```

Modify `server/src/routes/index.ts` — add:
```typescript
import importRoutes from './importRoutes';

router.use('/import', importRoutes);
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `cd server && npx vitest run src/__tests__/import.test.ts`
Expected: all 3 tests pass.

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: add recipe import service with URL scraping and text parsing"
```

---

### Task 8: Frontend Shell, Routing & API Client

**Files:**
- Create: `client/src/main.tsx`
- Create: `client/src/App.tsx`
- Create: `client/src/api/client.ts`
- Create: `client/src/api/recipes.ts`
- Create: `client/src/api/categories.ts`
- Create: `client/src/api/tags.ts`
- Create: `client/src/api/mealPlans.ts`
- Create: `client/src/api/import.ts`
- Create: `client/src/api/upload.ts`
- Create: `client/src/components/Layout.tsx`
- Create: `client/src/pages/Dashboard.tsx` (placeholder)
- Create: `client/src/pages/RecipeList.tsx` (placeholder)
- Create: `client/src/pages/RecipeDetail.tsx` (placeholder)
- Create: `client/src/pages/RecipeCreate.tsx` (placeholder)
- Create: `client/src/pages/RecipeEdit.tsx` (placeholder)
- Create: `client/src/pages/ImportRecipe.tsx` (placeholder)
- Create: `client/src/pages/MealPlanner.tsx` (placeholder)
- Create: `client/src/pages/ShoppingListPage.tsx` (placeholder)
- Create: `client/src/pages/Categories.tsx` (placeholder)
- Create: `client/src/test/setup.ts`

**Interfaces:**
- Consumes: shared types from `@recipe-management/shared`
- Produces: `apiClient` Axios instance from `client/src/api/client.ts`; API functions: `recipesApi.list(params)`, `recipesApi.get(id)`, `recipesApi.create(input)`, `recipesApi.update(id, input)`, `recipesApi.delete(id)`; `categoriesApi.list()`, `categoriesApi.create(name)`, `categoriesApi.update(id, name)`, `categoriesApi.delete(id)`; `tagsApi.list()`, `tagsApi.create(name)`, `tagsApi.update(id, name)`, `tagsApi.delete(id)`; `mealPlansApi.list(startDate, endDate)`, `mealPlansApi.create(input)`, `mealPlansApi.update(id, input)`, `mealPlansApi.delete(id)`, `mealPlansApi.shoppingList(startDate, endDate)`; `importApi.fromUrl(url)`, `importApi.fromText(text)`; `uploadApi.upload(file): Promise<{url: string}>`; `<Layout>` component with sidebar navigation; React Router with all page routes

- [ ] **Step 1: Create test setup**

`client/src/test/setup.ts`:
```typescript
import '@testing-library/jest-dom';
```

- [ ] **Step 2: Create Axios API client**

`client/src/api/client.ts`:
```typescript
import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

export default apiClient;
```

- [ ] **Step 3: Create all API modules**

`client/src/api/recipes.ts`:
```typescript
import apiClient from './client';
import { Recipe, CreateRecipeInput, UpdateRecipeInput, RecipeListParams, PaginatedResponse } from '@recipe-management/shared';

export const recipesApi = {
  list: (params?: RecipeListParams) =>
    apiClient.get<PaginatedResponse<Recipe>>('/recipes', { params }).then(r => r.data),

  get: (id: string) =>
    apiClient.get<Recipe>(`/recipes/${id}`).then(r => r.data),

  create: (input: CreateRecipeInput) =>
    apiClient.post<Recipe>('/recipes', input).then(r => r.data),

  update: (id: string, input: UpdateRecipeInput) =>
    apiClient.put<Recipe>(`/recipes/${id}`, input).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/recipes/${id}`),
};
```

`client/src/api/categories.ts`:
```typescript
import apiClient from './client';
import { Category } from '@recipe-management/shared';

export const categoriesApi = {
  list: () => apiClient.get<Category[]>('/categories').then(r => r.data),
  create: (name: string) => apiClient.post<Category>('/categories', { name }).then(r => r.data),
  update: (id: string, name: string) => apiClient.put<Category>(`/categories/${id}`, { name }).then(r => r.data),
  delete: (id: string) => apiClient.delete(`/categories/${id}`),
};
```

`client/src/api/tags.ts`:
```typescript
import apiClient from './client';
import { Tag } from '@recipe-management/shared';

export const tagsApi = {
  list: () => apiClient.get<Tag[]>('/tags').then(r => r.data),
  create: (name: string) => apiClient.post<Tag>('/tags', { name }).then(r => r.data),
  update: (id: string, name: string) => apiClient.put<Tag>(`/tags/${id}`, { name }).then(r => r.data),
  delete: (id: string) => apiClient.delete(`/tags/${id}`),
};
```

`client/src/api/mealPlans.ts`:
```typescript
import apiClient from './client';
import { MealPlan, CreateMealPlanInput, UpdateMealPlanInput, ShoppingListItem } from '@recipe-management/shared';

export const mealPlansApi = {
  list: (startDate: string, endDate: string) =>
    apiClient.get<MealPlan[]>('/meal-plans', { params: { startDate, endDate } }).then(r => r.data),

  create: (input: CreateMealPlanInput) =>
    apiClient.post<MealPlan>('/meal-plans', input).then(r => r.data),

  update: (id: string, input: UpdateMealPlanInput) =>
    apiClient.put<MealPlan>(`/meal-plans/${id}`, input).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/meal-plans/${id}`),

  shoppingList: (startDate: string, endDate: string) =>
    apiClient.get<ShoppingListItem[]>('/meal-plans/shopping-list', { params: { startDate, endDate } }).then(r => r.data),
};
```

`client/src/api/import.ts`:
```typescript
import apiClient from './client';
import { ImportedRecipe } from '@recipe-management/shared';

export const importApi = {
  fromUrl: (url: string) =>
    apiClient.post<ImportedRecipe>('/import/url', { url }).then(r => r.data),

  fromText: (text: string) =>
    apiClient.post<ImportedRecipe>('/import/text', { text }).then(r => r.data),
};
```

`client/src/api/upload.ts`:
```typescript
import apiClient from './client';

export const uploadApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiClient.post<{ url: string }>('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data);
  },
};
```

- [ ] **Step 4: Create Layout component with Ant Design sidebar**

`client/src/components/Layout.tsx`:
```typescript
import { Layout as AntLayout, Menu } from 'antd';
import {
  HomeOutlined,
  BookOutlined,
  ImportOutlined,
  CalendarOutlined,
  ShoppingCartOutlined,
  TagsOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

const { Sider, Content } = AntLayout;

const menuItems = [
  { key: '/', icon: <HomeOutlined />, label: 'Dashboard' },
  { key: '/recipes', icon: <BookOutlined />, label: 'Recipes' },
  { key: '/import', icon: <ImportOutlined />, label: 'Import Recipe' },
  { key: '/meal-plans', icon: <CalendarOutlined />, label: 'Meal Planner' },
  { key: '/meal-plans/shopping-list', icon: <ShoppingCartOutlined />, label: 'Shopping List' },
  { key: '/categories', icon: <TagsOutlined />, label: 'Categories' },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider breakpoint="lg" collapsedWidth="80">
        <div style={{ height: 32, margin: 16, color: '#fff', fontSize: 18, fontWeight: 'bold', textAlign: 'center' }}>
          Recipes
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <AntLayout>
        <Content style={{ margin: 24 }}>
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  );
}
```

- [ ] **Step 5: Create placeholder pages**

Each placeholder page follows this pattern. Create all of these files:

`client/src/pages/Dashboard.tsx`:
```typescript
import { Typography } from 'antd';

export default function Dashboard() {
  return <Typography.Title>Dashboard</Typography.Title>;
}
```

`client/src/pages/RecipeList.tsx`:
```typescript
import { Typography } from 'antd';

export default function RecipeList() {
  return <Typography.Title>Recipes</Typography.Title>;
}
```

`client/src/pages/RecipeDetail.tsx`:
```typescript
import { Typography } from 'antd';

export default function RecipeDetail() {
  return <Typography.Title>Recipe Detail</Typography.Title>;
}
```

`client/src/pages/RecipeCreate.tsx`:
```typescript
import { Typography } from 'antd';

export default function RecipeCreate() {
  return <Typography.Title>Create Recipe</Typography.Title>;
}
```

`client/src/pages/RecipeEdit.tsx`:
```typescript
import { Typography } from 'antd';

export default function RecipeEdit() {
  return <Typography.Title>Edit Recipe</Typography.Title>;
}
```

`client/src/pages/ImportRecipe.tsx`:
```typescript
import { Typography } from 'antd';

export default function ImportRecipe() {
  return <Typography.Title>Import Recipe</Typography.Title>;
}
```

`client/src/pages/MealPlanner.tsx`:
```typescript
import { Typography } from 'antd';

export default function MealPlanner() {
  return <Typography.Title>Meal Planner</Typography.Title>;
}
```

`client/src/pages/ShoppingListPage.tsx`:
```typescript
import { Typography } from 'antd';

export default function ShoppingListPage() {
  return <Typography.Title>Shopping List</Typography.Title>;
}
```

`client/src/pages/Categories.tsx`:
```typescript
import { Typography } from 'antd';

export default function Categories() {
  return <Typography.Title>Categories</Typography.Title>;
}
```

- [ ] **Step 6: Create App with router and main entry**

`client/src/App.tsx`:
```typescript
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider } from 'antd';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import RecipeList from './pages/RecipeList';
import RecipeDetail from './pages/RecipeDetail';
import RecipeCreate from './pages/RecipeCreate';
import RecipeEdit from './pages/RecipeEdit';
import ImportRecipe from './pages/ImportRecipe';
import MealPlanner from './pages/MealPlanner';
import ShoppingListPage from './pages/ShoppingListPage';
import Categories from './pages/Categories';

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/recipes" element={<RecipeList />} />
              <Route path="/recipes/new" element={<RecipeCreate />} />
              <Route path="/recipes/:id" element={<RecipeDetail />} />
              <Route path="/recipes/:id/edit" element={<RecipeEdit />} />
              <Route path="/import" element={<ImportRecipe />} />
              <Route path="/meal-plans" element={<MealPlanner />} />
              <Route path="/meal-plans/shopping-list" element={<ShoppingListPage />} />
              <Route path="/categories" element={<Categories />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ConfigProvider>
    </QueryClientProvider>
  );
}
```

`client/src/main.tsx`:
```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

- [ ] **Step 7: Verify the client builds**

Run: `npm run build -w client`
Expected: TypeScript compiles and Vite builds with no errors.

- [ ] **Step 8: Commit**

```bash
git add .
git commit -m "feat: add frontend shell with Ant Design layout, routing, and API client"
```

---

### Task 9: Recipe List & Detail Pages

**Files:**
- Create: `client/src/components/RecipeCard.tsx`
- Create: `client/src/components/SearchBar.tsx`
- Create: `client/src/hooks/useRecipes.ts`
- Create: `client/src/hooks/useCategories.ts`
- Create: `client/src/hooks/useTags.ts`
- Modify: `client/src/pages/RecipeList.tsx`
- Modify: `client/src/pages/RecipeDetail.tsx`

**Interfaces:**
- Consumes: `recipesApi` from `client/src/api/recipes.ts`; `categoriesApi` from `client/src/api/categories.ts`; `tagsApi` from `client/src/api/tags.ts`; shared types
- Produces: `<RecipeCard recipe={Recipe} />` component; `<SearchBar onSearch={fn} categories={Category[]} tags={Tag[]} />` component; `useRecipes(params)` hook returning `{ data, isLoading }`; `useRecipe(id)` hook; `useCategories()` hook; `useTags()` hook; fully functional `RecipeList` and `RecipeDetail` pages

- [ ] **Step 1: Create TanStack Query hooks**

`client/src/hooks/useRecipes.ts`:
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { recipesApi } from '../api/recipes';
import { RecipeListParams, CreateRecipeInput, UpdateRecipeInput } from '@recipe-management/shared';

export function useRecipes(params?: RecipeListParams) {
  return useQuery({
    queryKey: ['recipes', params],
    queryFn: () => recipesApi.list(params),
  });
}

export function useRecipe(id: string) {
  return useQuery({
    queryKey: ['recipes', id],
    queryFn: () => recipesApi.get(id),
    enabled: !!id,
  });
}

export function useCreateRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateRecipeInput) => recipesApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['recipes'] }),
  });
}

export function useUpdateRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateRecipeInput }) => recipesApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['recipes'] }),
  });
}

export function useDeleteRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => recipesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['recipes'] }),
  });
}
```

`client/src/hooks/useCategories.ts`:
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesApi } from '../api/categories';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.list,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => categoriesApi.create(name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['categories'] }),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => categoriesApi.update(id, name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['categories'] }),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoriesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['categories'] }),
  });
}
```

`client/src/hooks/useTags.ts`:
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tagsApi } from '../api/tags';

export function useTags() {
  return useQuery({
    queryKey: ['tags'],
    queryFn: tagsApi.list,
  });
}

export function useCreateTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => tagsApi.create(name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tags'] }),
  });
}

export function useDeleteTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tagsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tags'] }),
  });
}
```

- [ ] **Step 2: Create RecipeCard component**

`client/src/components/RecipeCard.tsx`:
```typescript
import { Card, Tag, Space } from 'antd';
import { ClockCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Recipe } from '@recipe-management/shared';

interface RecipeCardProps {
  recipe: Recipe;
}

export default function RecipeCard({ recipe }: RecipeCardProps) {
  const navigate = useNavigate();
  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);

  return (
    <Card
      hoverable
      onClick={() => navigate(`/recipes/${recipe.id}`)}
      cover={
        recipe.imageUrl ? (
          <img alt={recipe.title} src={recipe.imageUrl} style={{ height: 200, objectFit: 'cover' }} />
        ) : (
          <div style={{ height: 200, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: 48 }}>
            🍽️
          </div>
        )
      }
    >
      <Card.Meta
        title={recipe.title}
        description={
          <Space direction="vertical" size={4}>
            {totalTime > 0 && (
              <span><ClockCircleOutlined /> {totalTime} min</span>
            )}
            <div>
              {recipe.categories?.map(cat => (
                <Tag key={cat.id} color="blue">{cat.name}</Tag>
              ))}
            </div>
          </Space>
        }
      />
    </Card>
  );
}
```

- [ ] **Step 3: Create SearchBar component**

`client/src/components/SearchBar.tsx`:
```typescript
import { Input, Select, Space } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { Category, Tag } from '@recipe-management/shared';

interface SearchBarProps {
  onSearch: (value: string) => void;
  onCategoryChange: (categoryId: string | undefined) => void;
  onTagChange: (tagId: string | undefined) => void;
  categories: Category[];
  tags: Tag[];
}

export default function SearchBar({ onSearch, onCategoryChange, onTagChange, categories, tags }: SearchBarProps) {
  return (
    <Space wrap style={{ marginBottom: 16, width: '100%' }}>
      <Input.Search
        placeholder="Search recipes..."
        prefix={<SearchOutlined />}
        onSearch={onSearch}
        allowClear
        style={{ width: 300 }}
      />
      <Select
        placeholder="Filter by category"
        allowClear
        style={{ width: 200 }}
        onChange={onCategoryChange}
        options={categories.map(c => ({ value: c.id, label: c.name }))}
      />
      <Select
        placeholder="Filter by tag"
        allowClear
        style={{ width: 200 }}
        onChange={onTagChange}
        options={tags.map(t => ({ value: t.id, label: t.name }))}
      />
    </Space>
  );
}
```

- [ ] **Step 4: Implement RecipeList page**

`client/src/pages/RecipeList.tsx`:
```typescript
import { useState } from 'react';
import { Row, Col, Button, Pagination, Spin, Empty } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useRecipes } from '../hooks/useRecipes';
import { useCategories } from '../hooks/useCategories';
import { useTags } from '../hooks/useTags';
import RecipeCard from '../components/RecipeCard';
import SearchBar from '../components/SearchBar';

export default function RecipeList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [tagId, setTagId] = useState<string | undefined>();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useRecipes({ search: search || undefined, categoryId, tagId, page, limit: 12 });
  const { data: categories } = useCategories();
  const { data: tags } = useTags();

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ margin: 0 }}>Recipes</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/recipes/new')}>
          Add Recipe
        </Button>
      </div>

      <SearchBar
        onSearch={(v) => { setSearch(v); setPage(1); }}
        onCategoryChange={(v) => { setCategoryId(v); setPage(1); }}
        onTagChange={(v) => { setTagId(v); setPage(1); }}
        categories={categories || []}
        tags={tags || []}
      />

      {isLoading ? (
        <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />
      ) : !data?.data.length ? (
        <Empty description="No recipes found" />
      ) : (
        <>
          <Row gutter={[16, 16]}>
            {data.data.map(recipe => (
              <Col key={recipe.id} xs={24} sm={12} md={8} lg={6}>
                <RecipeCard recipe={recipe} />
              </Col>
            ))}
          </Row>
          <Pagination
            current={data.page}
            total={data.total}
            pageSize={data.limit}
            onChange={setPage}
            style={{ marginTop: 24, textAlign: 'center' }}
          />
        </>
      )}
    </div>
  );
}
```

- [ ] **Step 5: Implement RecipeDetail page**

`client/src/pages/RecipeDetail.tsx`:
```typescript
import { useParams, useNavigate } from 'react-router-dom';
import { Typography, Tag, Divider, List, Button, Space, Spin, Popconfirm, message } from 'antd';
import { EditOutlined, DeleteOutlined, ClockCircleOutlined, TeamOutlined } from '@ant-design/icons';
import { useRecipe, useDeleteRecipe } from '../hooks/useRecipes';

export default function RecipeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: recipe, isLoading } = useRecipe(id!);
  const deleteRecipe = useDeleteRecipe();

  if (isLoading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  if (!recipe) return <div>Recipe not found</div>;

  const handleDelete = async () => {
    await deleteRecipe.mutateAsync(recipe.id);
    message.success('Recipe deleted');
    navigate('/recipes');
  };

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Typography.Title>{recipe.title}</Typography.Title>
        <Space>
          <Button icon={<EditOutlined />} onClick={() => navigate(`/recipes/${recipe.id}/edit`)}>Edit</Button>
          <Popconfirm title="Delete this recipe?" onConfirm={handleDelete}>
            <Button danger icon={<DeleteOutlined />}>Delete</Button>
          </Popconfirm>
        </Space>
      </div>

      {recipe.imageUrl && (
        <img src={recipe.imageUrl} alt={recipe.title} style={{ width: '100%', maxHeight: 400, objectFit: 'cover', borderRadius: 8, marginBottom: 16 }} />
      )}

      {recipe.description && <Typography.Paragraph>{recipe.description}</Typography.Paragraph>}

      <Space size="large" style={{ marginBottom: 16 }}>
        {recipe.prepTime && <span><ClockCircleOutlined /> Prep: {recipe.prepTime} min</span>}
        {recipe.cookTime && <span><ClockCircleOutlined /> Cook: {recipe.cookTime} min</span>}
        {recipe.servings && <span><TeamOutlined /> {recipe.servings} servings</span>}
      </Space>

      <div style={{ marginBottom: 16 }}>
        {recipe.categories?.map(cat => <Tag key={cat.id} color="blue">{cat.name}</Tag>)}
        {recipe.tags?.map(tag => <Tag key={tag.id}>{tag.name}</Tag>)}
      </div>

      <Divider orientation="left">Ingredients</Divider>
      <List
        dataSource={recipe.ingredients}
        renderItem={ing => (
          <List.Item>
            {ing.quantity && `${ing.quantity} `}{ing.unit && `${ing.unit} `}{ing.name}
          </List.Item>
        )}
      />

      <Divider orientation="left">Instructions</Divider>
      <List
        dataSource={recipe.steps}
        renderItem={(step, idx) => (
          <List.Item>
            <Typography.Text strong>Step {idx + 1}:</Typography.Text>&nbsp;{step.instruction}
          </List.Item>
        )}
      />

      {recipe.sourceUrl && (
        <>
          <Divider />
          <Typography.Link href={recipe.sourceUrl} target="_blank">Original Source</Typography.Link>
        </>
      )}
    </div>
  );
}
```

- [ ] **Step 6: Verify the client builds**

Run: `npm run build -w client`
Expected: no TypeScript or build errors.

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: add recipe list and detail pages with search, filter, and pagination"
```

---

### Task 10: Recipe Form (Create & Edit)

**Files:**
- Create: `client/src/components/RecipeForm.tsx`
- Modify: `client/src/pages/RecipeCreate.tsx`
- Modify: `client/src/pages/RecipeEdit.tsx`

**Interfaces:**
- Consumes: `useCreateRecipe()`, `useUpdateRecipe()`, `useRecipe(id)` from `client/src/hooks/useRecipes.ts`; `useCategories()` from `client/src/hooks/useCategories.ts`; `useTags()` from `client/src/hooks/useTags.ts`; `uploadApi.upload(file)` from `client/src/api/upload.ts`; shared types
- Produces: `<RecipeForm initialValues? onSubmit={fn} loading={boolean} />` component with dynamic ingredient/step rows, image upload, category/tag selection; fully functional `RecipeCreate` and `RecipeEdit` pages

- [ ] **Step 1: Create RecipeForm component**

`client/src/components/RecipeForm.tsx`:
```typescript
import { useState } from 'react';
import { Form, Input, InputNumber, Button, Space, Upload, Select, message } from 'antd';
import { PlusOutlined, MinusCircleOutlined, UploadOutlined } from '@ant-design/icons';
import { Recipe, CreateRecipeInput } from '@recipe-management/shared';
import { useCategories } from '../hooks/useCategories';
import { useTags } from '../hooks/useTags';
import { uploadApi } from '../api/upload';

interface RecipeFormProps {
  initialValues?: Recipe;
  onSubmit: (values: CreateRecipeInput) => void;
  loading: boolean;
}

export default function RecipeForm({ initialValues, onSubmit, loading }: RecipeFormProps) {
  const [form] = Form.useForm();
  const { data: categories } = useCategories();
  const { data: tags } = useTags();
  const [imageUrl, setImageUrl] = useState<string | undefined>(initialValues?.imageUrl || undefined);

  const handleImageUpload = async (file: File) => {
    try {
      const result = await uploadApi.upload(file);
      setImageUrl(result.url);
      message.success('Image uploaded');
    } catch {
      message.error('Failed to upload image');
    }
    return false;
  };

  const handleFinish = (values: any) => {
    const input: CreateRecipeInput = {
      title: values.title,
      description: values.description,
      servings: values.servings,
      prepTime: values.prepTime,
      cookTime: values.cookTime,
      imageUrl,
      ingredients: (values.ingredients || []).map((ing: any, idx: number) => ({
        name: ing.name,
        quantity: ing.quantity,
        unit: ing.unit,
        orderIndex: idx,
      })),
      steps: (values.steps || []).map((step: any, idx: number) => ({
        instruction: step.instruction,
        orderIndex: idx,
      })),
      categoryIds: values.categoryIds,
      tagIds: values.tagIds,
    };
    onSubmit(input);
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
      initialValues={initialValues ? {
        title: initialValues.title,
        description: initialValues.description,
        servings: initialValues.servings,
        prepTime: initialValues.prepTime,
        cookTime: initialValues.cookTime,
        ingredients: initialValues.ingredients.map(i => ({ name: i.name, quantity: i.quantity, unit: i.unit })),
        steps: initialValues.steps.map(s => ({ instruction: s.instruction })),
        categoryIds: initialValues.categories?.map(c => c.id),
        tagIds: initialValues.tags?.map(t => t.id),
      } : { ingredients: [{}], steps: [{}] }}
      style={{ maxWidth: 700 }}
    >
      <Form.Item name="title" label="Title" rules={[{ required: true, message: 'Title is required' }]}>
        <Input />
      </Form.Item>

      <Form.Item name="description" label="Description">
        <Input.TextArea rows={3} />
      </Form.Item>

      <Space size="large">
        <Form.Item name="servings" label="Servings"><InputNumber min={1} /></Form.Item>
        <Form.Item name="prepTime" label="Prep Time (min)"><InputNumber min={0} /></Form.Item>
        <Form.Item name="cookTime" label="Cook Time (min)"><InputNumber min={0} /></Form.Item>
      </Space>

      <Form.Item label="Image">
        <Space direction="vertical">
          {imageUrl && <img src={imageUrl} alt="Recipe" style={{ maxWidth: 300, borderRadius: 8 }} />}
          <Upload beforeUpload={handleImageUpload} showUploadList={false} accept="image/jpeg,image/png,image/webp">
            <Button icon={<UploadOutlined />}>{imageUrl ? 'Change Image' : 'Upload Image'}</Button>
          </Upload>
        </Space>
      </Form.Item>

      <Form.Item name="categoryIds" label="Categories">
        <Select mode="multiple" placeholder="Select categories" options={categories?.map(c => ({ value: c.id, label: c.name }))} />
      </Form.Item>

      <Form.Item name="tagIds" label="Tags">
        <Select mode="multiple" placeholder="Select tags" options={tags?.map(t => ({ value: t.id, label: t.name }))} />
      </Form.Item>

      <Form.List name="ingredients">
        {(fields, { add, remove }) => (
          <>
            <label style={{ fontWeight: 600 }}>Ingredients</label>
            {fields.map(({ key, name }) => (
              <Space key={key} align="start" style={{ display: 'flex', marginBottom: 8 }}>
                <Form.Item name={[name, 'quantity']} noStyle><InputNumber placeholder="Qty" style={{ width: 80 }} /></Form.Item>
                <Form.Item name={[name, 'unit']} noStyle><Input placeholder="Unit" style={{ width: 80 }} /></Form.Item>
                <Form.Item name={[name, 'name']} noStyle rules={[{ required: true, message: 'Name required' }]}>
                  <Input placeholder="Ingredient name" style={{ width: 250 }} />
                </Form.Item>
                <MinusCircleOutlined onClick={() => remove(name)} />
              </Space>
            ))}
            <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />} style={{ marginBottom: 16 }}>
              Add Ingredient
            </Button>
          </>
        )}
      </Form.List>

      <Form.List name="steps">
        {(fields, { add, remove }) => (
          <>
            <label style={{ fontWeight: 600 }}>Instructions</label>
            {fields.map(({ key, name }, idx) => (
              <Space key={key} align="start" style={{ display: 'flex', marginBottom: 8 }}>
                <span style={{ lineHeight: '32px' }}>Step {idx + 1}</span>
                <Form.Item name={[name, 'instruction']} noStyle rules={[{ required: true, message: 'Instruction required' }]}>
                  <Input.TextArea placeholder="Describe this step..." rows={2} style={{ width: 450 }} />
                </Form.Item>
                <MinusCircleOutlined onClick={() => remove(name)} />
              </Space>
            ))}
            <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />} style={{ marginBottom: 24 }}>
              Add Step
            </Button>
          </>
        )}
      </Form.List>

      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} size="large">
          {initialValues ? 'Update Recipe' : 'Create Recipe'}
        </Button>
      </Form.Item>
    </Form>
  );
}
```

- [ ] **Step 2: Implement RecipeCreate page**

`client/src/pages/RecipeCreate.tsx`:
```typescript
import { Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import RecipeForm from '../components/RecipeForm';
import { useCreateRecipe } from '../hooks/useRecipes';

export default function RecipeCreate() {
  const navigate = useNavigate();
  const createRecipe = useCreateRecipe();

  return (
    <div>
      <Typography.Title>Create Recipe</Typography.Title>
      <RecipeForm
        loading={createRecipe.isPending}
        onSubmit={async (values) => {
          const recipe = await createRecipe.mutateAsync(values);
          message.success('Recipe created!');
          navigate(`/recipes/${recipe.id}`);
        }}
      />
    </div>
  );
}
```

- [ ] **Step 3: Implement RecipeEdit page**

`client/src/pages/RecipeEdit.tsx`:
```typescript
import { Typography, Spin, message } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import RecipeForm from '../components/RecipeForm';
import { useRecipe, useUpdateRecipe } from '../hooks/useRecipes';

export default function RecipeEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: recipe, isLoading } = useRecipe(id!);
  const updateRecipe = useUpdateRecipe();

  if (isLoading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  if (!recipe) return <div>Recipe not found</div>;

  return (
    <div>
      <Typography.Title>Edit Recipe</Typography.Title>
      <RecipeForm
        initialValues={recipe}
        loading={updateRecipe.isPending}
        onSubmit={async (values) => {
          await updateRecipe.mutateAsync({ id: recipe.id, input: values });
          message.success('Recipe updated!');
          navigate(`/recipes/${recipe.id}`);
        }}
      />
    </div>
  );
}
```

- [ ] **Step 4: Verify the client builds**

Run: `npm run build -w client`
Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add recipe form with dynamic ingredients/steps, image upload, and create/edit pages"
```

---

### Task 11: Categories Management Page

**Files:**
- Modify: `client/src/pages/Categories.tsx`

**Interfaces:**
- Consumes: `useCategories()`, `useCreateCategory()`, `useUpdateCategory()`, `useDeleteCategory()` from `client/src/hooks/useCategories.ts`; `useTags()`, `useCreateTag()`, `useDeleteTag()` from `client/src/hooks/useTags.ts`
- Produces: fully functional Categories page with inline add/edit/delete for both categories and tags

- [ ] **Step 1: Implement Categories page**

`client/src/pages/Categories.tsx`:
```typescript
import { useState } from 'react';
import { Typography, Table, Button, Input, Space, Popconfirm, message, Tabs } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../hooks/useCategories';
import { useTags, useCreateTag, useDeleteTag } from '../hooks/useTags';

export default function Categories() {
  const { data: categories, isLoading: catLoading } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const { data: tags, isLoading: tagLoading } = useTags();
  const createTag = useCreateTag();
  const deleteTag = useDeleteTag();

  const [newCatName, setNewCatName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [newTagName, setNewTagName] = useState('');

  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    await createCategory.mutateAsync(newCatName.trim());
    setNewCatName('');
    message.success('Category added');
  };

  const handleUpdateCategory = async (id: string) => {
    if (!editingName.trim()) return;
    await updateCategory.mutateAsync({ id, name: editingName.trim() });
    setEditingId(null);
    message.success('Category updated');
  };

  const handleDeleteCategory = async (id: string) => {
    await deleteCategory.mutateAsync(id);
    message.success('Category deleted');
  };

  const handleAddTag = async () => {
    if (!newTagName.trim()) return;
    await createTag.mutateAsync(newTagName.trim());
    setNewTagName('');
    message.success('Tag added');
  };

  const handleDeleteTag = async (id: string) => {
    await deleteTag.mutateAsync(id);
    message.success('Tag deleted');
  };

  const categoryColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      render: (name: string, record: any) =>
        editingId === record.id ? (
          <Input value={editingName} onChange={e => setEditingName(e.target.value)} onPressEnter={() => handleUpdateCategory(record.id)} style={{ width: 200 }} />
        ) : name,
    },
    {
      title: 'Actions',
      width: 150,
      render: (_: any, record: any) =>
        editingId === record.id ? (
          <Space>
            <Button icon={<CheckOutlined />} size="small" onClick={() => handleUpdateCategory(record.id)} />
            <Button icon={<CloseOutlined />} size="small" onClick={() => setEditingId(null)} />
          </Space>
        ) : (
          <Space>
            <Button icon={<EditOutlined />} size="small" onClick={() => { setEditingId(record.id); setEditingName(record.name); }} />
            <Popconfirm title="Delete?" onConfirm={() => handleDeleteCategory(record.id)}>
              <Button icon={<DeleteOutlined />} size="small" danger />
            </Popconfirm>
          </Space>
        ),
    },
  ];

  const tagColumns = [
    { title: 'Name', dataIndex: 'name' },
    {
      title: 'Actions',
      width: 100,
      render: (_: any, record: any) => (
        <Popconfirm title="Delete?" onConfirm={() => handleDeleteTag(record.id)}>
          <Button icon={<DeleteOutlined />} size="small" danger />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <Typography.Title>Categories & Tags</Typography.Title>
      <Tabs items={[
        {
          key: 'categories',
          label: 'Categories',
          children: (
            <>
              <Space style={{ marginBottom: 16 }}>
                <Input placeholder="New category name" value={newCatName} onChange={e => setNewCatName(e.target.value)} onPressEnter={handleAddCategory} />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddCategory}>Add</Button>
              </Space>
              <Table columns={categoryColumns} dataSource={categories} rowKey="id" loading={catLoading} pagination={false} />
            </>
          ),
        },
        {
          key: 'tags',
          label: 'Tags',
          children: (
            <>
              <Space style={{ marginBottom: 16 }}>
                <Input placeholder="New tag name" value={newTagName} onChange={e => setNewTagName(e.target.value)} onPressEnter={handleAddTag} />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddTag}>Add</Button>
              </Space>
              <Table columns={tagColumns} dataSource={tags} rowKey="id" loading={tagLoading} pagination={false} />
            </>
          ),
        },
      ]} />
    </div>
  );
}
```

- [ ] **Step 2: Verify the client builds**

Run: `npm run build -w client`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "feat: add categories and tags management page"
```

---

### Task 12: Import Recipe Page

**Files:**
- Create: `client/src/components/ImportPreview.tsx`
- Modify: `client/src/pages/ImportRecipe.tsx`

**Interfaces:**
- Consumes: `importApi.fromUrl(url)`, `importApi.fromText(text)` from `client/src/api/import.ts`; `uploadApi.upload(file)` from `client/src/api/upload.ts`; `useCreateRecipe()` from `client/src/hooks/useRecipes.ts`; shared types
- Produces: `<ImportPreview recipe={ImportedRecipe} onSave={fn} onCancel={fn} />` component; fully functional Import page with URL/text tabs and image upload

- [ ] **Step 1: Create ImportPreview component**

`client/src/components/ImportPreview.tsx`:
```typescript
import { Form, Input, InputNumber, Button, Space, List, Typography, Upload, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { ImportedRecipe, CreateRecipeInput } from '@recipe-management/shared';
import { uploadApi } from '../api/upload';
import { useCategories } from '../hooks/useCategories';
import { useTags } from '../hooks/useTags';
import { Select } from 'antd';

interface ImportPreviewProps {
  recipe: ImportedRecipe;
  onSave: (input: CreateRecipeInput) => void;
  onCancel: () => void;
  loading: boolean;
}

export default function ImportPreview({ recipe, onSave, onCancel, loading }: ImportPreviewProps) {
  const [form] = Form.useForm();
  const [imageUrl, setImageUrl] = useState<string | undefined>(recipe.imageUrl);
  const { data: categories } = useCategories();
  const { data: tags } = useTags();

  const handleImageUpload = async (file: File) => {
    try {
      const result = await uploadApi.upload(file);
      setImageUrl(result.url);
      message.success('Image uploaded');
    } catch {
      message.error('Failed to upload image');
    }
    return false;
  };

  const handleFinish = (values: any) => {
    const input: CreateRecipeInput = {
      title: values.title,
      description: values.description,
      servings: values.servings,
      prepTime: values.prepTime,
      cookTime: values.cookTime,
      imageUrl,
      sourceUrl: recipe.sourceUrl,
      ingredients: recipe.ingredients.map((ing, idx) => ({
        name: ing.name,
        quantity: ing.quantity,
        unit: ing.unit,
        orderIndex: idx,
      })),
      steps: recipe.steps.map((step, idx) => ({
        instruction: step.instruction,
        orderIndex: idx,
      })),
      categoryIds: values.categoryIds,
      tagIds: values.tagIds,
    };
    onSave(input);
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
      initialValues={{
        title: recipe.title,
        description: recipe.description,
        servings: recipe.servings,
        prepTime: recipe.prepTime,
        cookTime: recipe.cookTime,
      }}
      style={{ maxWidth: 700 }}
    >
      <Typography.Title level={4}>Review Imported Recipe</Typography.Title>

      <Form.Item name="title" label="Title" rules={[{ required: true }]}>
        <Input />
      </Form.Item>

      <Form.Item name="description" label="Description">
        <Input.TextArea rows={3} />
      </Form.Item>

      <Space size="large">
        <Form.Item name="servings" label="Servings"><InputNumber min={1} /></Form.Item>
        <Form.Item name="prepTime" label="Prep (min)"><InputNumber min={0} /></Form.Item>
        <Form.Item name="cookTime" label="Cook (min)"><InputNumber min={0} /></Form.Item>
      </Space>

      <Form.Item label="Image">
        <Space direction="vertical">
          {imageUrl && <img src={imageUrl} alt="Recipe" style={{ maxWidth: 300, borderRadius: 8 }} />}
          <Upload beforeUpload={handleImageUpload} showUploadList={false} accept="image/jpeg,image/png,image/webp">
            <Button icon={<UploadOutlined />}>{imageUrl ? 'Change Image' : 'Upload Image'}</Button>
          </Upload>
        </Space>
      </Form.Item>

      <Form.Item name="categoryIds" label="Categories">
        <Select mode="multiple" placeholder="Select categories" options={categories?.map(c => ({ value: c.id, label: c.name }))} />
      </Form.Item>

      <Form.Item name="tagIds" label="Tags">
        <Select mode="multiple" placeholder="Select tags" options={tags?.map(t => ({ value: t.id, label: t.name }))} />
      </Form.Item>

      <Typography.Text strong>Ingredients ({recipe.ingredients.length})</Typography.Text>
      <List
        size="small"
        dataSource={recipe.ingredients}
        renderItem={ing => (
          <List.Item>{ing.quantity && `${ing.quantity} `}{ing.unit && `${ing.unit} `}{ing.name}</List.Item>
        )}
        style={{ marginBottom: 16 }}
      />

      <Typography.Text strong>Steps ({recipe.steps.length})</Typography.Text>
      <List
        size="small"
        dataSource={recipe.steps}
        renderItem={(step, idx) => <List.Item>Step {idx + 1}: {step.instruction}</List.Item>}
        style={{ marginBottom: 24 }}
      />

      <Space>
        <Button type="primary" htmlType="submit" loading={loading}>Save Recipe</Button>
        <Button onClick={onCancel}>Cancel</Button>
      </Space>
    </Form>
  );
}
```

- [ ] **Step 2: Implement ImportRecipe page**

`client/src/pages/ImportRecipe.tsx`:
```typescript
import { useState } from 'react';
import { Typography, Tabs, Input, Button, Upload, Space, message, Spin } from 'antd';
import { LinkOutlined, FileTextOutlined, UploadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ImportedRecipe } from '@recipe-management/shared';
import { importApi } from '../api/import';
import { uploadApi } from '../api/upload';
import { useCreateRecipe } from '../hooks/useRecipes';
import ImportPreview from '../components/ImportPreview';

export default function ImportRecipe() {
  const navigate = useNavigate();
  const createRecipe = useCreateRecipe();
  const [preview, setPreview] = useState<ImportedRecipe | null>(null);
  const [loading, setLoading] = useState(false);
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');

  const handleUrlImport = async () => {
    if (!url.trim()) return;
    setLoading(true);
    try {
      const recipe = await importApi.fromUrl(url.trim());
      setPreview(recipe);
    } catch (err: any) {
      message.error(err.response?.data?.error || 'Failed to import from URL');
    } finally {
      setLoading(false);
    }
  };

  const handleTextImport = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const recipe = await importApi.fromText(text.trim());
      setPreview(recipe);
    } catch {
      message.error('Failed to parse text');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    try {
      const result = await uploadApi.upload(file);
      if (preview) {
        setPreview({ ...preview, imageUrl: result.url });
      }
    } catch {
      message.error('Failed to upload image');
    }
    return false;
  };

  if (preview) {
    return (
      <div>
        <Typography.Title>Import Recipe</Typography.Title>
        <ImportPreview
          recipe={preview}
          loading={createRecipe.isPending}
          onSave={async (input) => {
            const recipe = await createRecipe.mutateAsync(input);
            message.success('Recipe imported!');
            navigate(`/recipes/${recipe.id}`);
          }}
          onCancel={() => setPreview(null)}
        />
      </div>
    );
  }

  return (
    <div>
      <Typography.Title>Import Recipe</Typography.Title>

      {loading && <Spin size="large" style={{ display: 'block', margin: '50px auto' }} />}

      {!loading && (
        <Tabs items={[
          {
            key: 'url',
            label: <span><LinkOutlined /> From URL</span>,
            children: (
              <Space direction="vertical" style={{ width: '100%', maxWidth: 600 }}>
                <Input
                  placeholder="Paste recipe URL here..."
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  onPressEnter={handleUrlImport}
                  size="large"
                />
                <Button type="primary" onClick={handleUrlImport} disabled={!url.trim()}>
                  Import from URL
                </Button>
              </Space>
            ),
          },
          {
            key: 'text',
            label: <span><FileTextOutlined /> From Text</span>,
            children: (
              <Space direction="vertical" style={{ width: '100%', maxWidth: 600 }}>
                <Input.TextArea
                  placeholder="Paste your recipe text here..."
                  value={text}
                  onChange={e => setText(e.target.value)}
                  rows={12}
                />
                <Space>
                  <Upload beforeUpload={handleImageUpload} showUploadList={false} accept="image/jpeg,image/png,image/webp">
                    <Button icon={<UploadOutlined />}>Attach Image</Button>
                  </Upload>
                  <Button type="primary" onClick={handleTextImport} disabled={!text.trim()}>
                    Parse & Preview
                  </Button>
                </Space>
              </Space>
            ),
          },
        ]} />
      )}
    </div>
  );
}
```

- [ ] **Step 3: Verify the client builds**

Run: `npm run build -w client`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: add recipe import page with URL scraping, text parsing, and image upload"
```

---

### Task 13: Meal Planner & Shopping List Pages

**Files:**
- Create: `client/src/hooks/useMealPlans.ts`
- Create: `client/src/components/MealCalendar.tsx`
- Create: `client/src/components/ShoppingList.tsx`
- Modify: `client/src/pages/MealPlanner.tsx`
- Modify: `client/src/pages/ShoppingListPage.tsx`

**Interfaces:**
- Consumes: `mealPlansApi` from `client/src/api/mealPlans.ts`; `useRecipes()` from `client/src/hooks/useRecipes.ts`; shared types
- Produces: `useMealPlans(startDate, endDate)`, `useCreateMealPlan()`, `useDeleteMealPlan()`, `useShoppingList(startDate, endDate)` hooks; `<MealCalendar>` component showing weekly grid; `<ShoppingList>` component with grouped ingredients and checkboxes; fully functional `MealPlanner` and `ShoppingListPage` pages

- [ ] **Step 1: Create meal plan hooks**

`client/src/hooks/useMealPlans.ts`:
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mealPlansApi } from '../api/mealPlans';
import { CreateMealPlanInput, UpdateMealPlanInput } from '@recipe-management/shared';

export function useMealPlans(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['mealPlans', startDate, endDate],
    queryFn: () => mealPlansApi.list(startDate, endDate),
  });
}

export function useCreateMealPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMealPlanInput) => mealPlansApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mealPlans'] }),
  });
}

export function useUpdateMealPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMealPlanInput }) => mealPlansApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mealPlans'] }),
  });
}

export function useDeleteMealPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => mealPlansApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mealPlans'] }),
  });
}

export function useShoppingList(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['shoppingList', startDate, endDate],
    queryFn: () => mealPlansApi.shoppingList(startDate, endDate),
    enabled: !!startDate && !!endDate,
  });
}
```

- [ ] **Step 2: Create MealCalendar component**

`client/src/components/MealCalendar.tsx`:
```typescript
import { Card, Button, Select, Popconfirm, Empty, Tag } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useState } from 'react';
import dayjs from 'dayjs';
import { MealPlan, MealType, Recipe } from '@recipe-management/shared';

interface MealCalendarProps {
  weekStart: dayjs.Dayjs;
  mealPlans: MealPlan[];
  recipes: Recipe[];
  onAdd: (date: string, mealType: MealType, recipeId: string) => void;
  onDelete: (id: string) => void;
}

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];
const MEAL_COLORS: Record<MealType, string> = { breakfast: '#ffa940', lunch: '#52c41a', dinner: '#1890ff', snack: '#eb2f96' };

export default function MealCalendar({ weekStart, mealPlans, recipes, onAdd, onDelete }: MealCalendarProps) {
  const [addingCell, setAddingCell] = useState<{ date: string; mealType: MealType } | null>(null);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>('');

  const days = Array.from({ length: 7 }, (_, i) => weekStart.add(i, 'day'));

  const getPlansForCell = (date: string, mealType: MealType) =>
    mealPlans.filter(p => p.date === date && p.mealType === mealType);

  const handleAdd = () => {
    if (addingCell && selectedRecipeId) {
      onAdd(addingCell.date, addingCell.mealType, selectedRecipeId);
      setAddingCell(null);
      setSelectedRecipeId('');
    }
  };

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '100px repeat(7, 1fr)', gap: 4, minWidth: 900 }}>
        <div />
        {days.map(day => (
          <div key={day.format('YYYY-MM-DD')} style={{ textAlign: 'center', fontWeight: 600, padding: 8 }}>
            <div>{day.format('ddd')}</div>
            <div>{day.format('MMM D')}</div>
          </div>
        ))}

        {MEAL_TYPES.map(mealType => (
          <>
            <div key={mealType} style={{ display: 'flex', alignItems: 'center', fontWeight: 600, textTransform: 'capitalize' }}>
              <Tag color={MEAL_COLORS[mealType]}>{mealType}</Tag>
            </div>
            {days.map(day => {
              const dateStr = day.format('YYYY-MM-DD');
              const plans = getPlansForCell(dateStr, mealType);
              const isAdding = addingCell?.date === dateStr && addingCell?.mealType === mealType;

              return (
                <Card key={`${dateStr}-${mealType}`} size="small" style={{ minHeight: 80 }}>
                  {plans.map(plan => (
                    <div key={plan.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontSize: 12 }}>{plan.recipe?.title || 'Unknown'}</span>
                      <Popconfirm title="Remove?" onConfirm={() => onDelete(plan.id)}>
                        <DeleteOutlined style={{ fontSize: 12, color: '#ff4d4f', cursor: 'pointer' }} />
                      </Popconfirm>
                    </div>
                  ))}
                  {isAdding ? (
                    <div>
                      <Select
                        size="small"
                        style={{ width: '100%', marginBottom: 4 }}
                        placeholder="Pick recipe"
                        value={selectedRecipeId || undefined}
                        onChange={setSelectedRecipeId}
                        options={recipes.map(r => ({ value: r.id, label: r.title }))}
                        showSearch
                        filterOption={(input, opt) => (opt?.label as string || '').toLowerCase().includes(input.toLowerCase())}
                      />
                      <Button size="small" type="primary" onClick={handleAdd} disabled={!selectedRecipeId} block>
                        Add
                      </Button>
                    </div>
                  ) : (
                    <Button size="small" type="dashed" icon={<PlusOutlined />} onClick={() => setAddingCell({ date: dateStr, mealType })} block />
                  )}
                </Card>
              );
            })}
          </>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create ShoppingList component**

`client/src/components/ShoppingList.tsx`:
```typescript
import { useState } from 'react';
import { List, Checkbox, Tag, Typography, Empty } from 'antd';
import { ShoppingListItem } from '@recipe-management/shared';

interface ShoppingListProps {
  items: ShoppingListItem[];
}

export default function ShoppingList({ items }: ShoppingListProps) {
  const [checked, setChecked] = useState<Set<string>>(new Set());

  if (!items.length) return <Empty description="No items in shopping list" />;

  const toggle = (name: string) => {
    const next = new Set(checked);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    setChecked(next);
  };

  return (
    <List
      dataSource={items}
      renderItem={item => (
        <List.Item>
          <Checkbox
            checked={checked.has(item.name)}
            onChange={() => toggle(item.name)}
          >
            <span style={{ textDecoration: checked.has(item.name) ? 'line-through' : 'none', color: checked.has(item.name) ? '#999' : undefined }}>
              {item.totalQuantity !== null && <strong>{item.totalQuantity} {item.unit} </strong>}
              {item.name}
            </span>
          </Checkbox>
          <span style={{ marginLeft: 8 }}>
            {item.recipes.map(r => <Tag key={r} style={{ fontSize: 11 }}>{r}</Tag>)}
          </span>
        </List.Item>
      )}
    />
  );
}
```

- [ ] **Step 4: Implement MealPlanner page**

`client/src/pages/MealPlanner.tsx`:
```typescript
import { useState } from 'react';
import { Typography, Button, Space, Spin } from 'antd';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useMealPlans, useCreateMealPlan, useDeleteMealPlan } from '../hooks/useMealPlans';
import { useRecipes } from '../hooks/useRecipes';
import MealCalendar from '../components/MealCalendar';
import { MealType } from '@recipe-management/shared';

export default function MealPlanner() {
  const [weekStart, setWeekStart] = useState(dayjs().startOf('week'));
  const weekEnd = weekStart.add(6, 'day');

  const { data: mealPlans, isLoading } = useMealPlans(weekStart.format('YYYY-MM-DD'), weekEnd.format('YYYY-MM-DD'));
  const { data: recipesData } = useRecipes({ limit: 100 });
  const createMealPlan = useCreateMealPlan();
  const deleteMealPlan = useDeleteMealPlan();

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Typography.Title style={{ margin: 0 }}>Meal Planner</Typography.Title>
        <Space>
          <Button icon={<LeftOutlined />} onClick={() => setWeekStart(w => w.subtract(7, 'day'))} />
          <Button onClick={() => setWeekStart(dayjs().startOf('week'))}>This Week</Button>
          <Button icon={<RightOutlined />} onClick={() => setWeekStart(w => w.add(7, 'day'))} />
        </Space>
      </div>

      {isLoading ? (
        <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />
      ) : (
        <MealCalendar
          weekStart={weekStart}
          mealPlans={mealPlans || []}
          recipes={recipesData?.data || []}
          onAdd={(date, mealType, recipeId) => createMealPlan.mutate({ date, mealType: mealType as MealType, recipeId })}
          onDelete={(id) => deleteMealPlan.mutate(id)}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 5: Implement ShoppingListPage**

`client/src/pages/ShoppingListPage.tsx`:
```typescript
import { useState } from 'react';
import { Typography, DatePicker, Space, Spin, Empty } from 'antd';
import dayjs from 'dayjs';
import { useShoppingList } from '../hooks/useMealPlans';
import ShoppingListComponent from '../components/ShoppingList';

const { RangePicker } = DatePicker;

export default function ShoppingListPage() {
  const [range, setRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().startOf('week'),
    dayjs().endOf('week'),
  ]);

  const { data: items, isLoading } = useShoppingList(
    range[0].format('YYYY-MM-DD'),
    range[1].format('YYYY-MM-DD')
  );

  return (
    <div style={{ maxWidth: 700 }}>
      <Typography.Title>Shopping List</Typography.Title>

      <Space style={{ marginBottom: 24 }}>
        <RangePicker
          value={range}
          onChange={(dates) => {
            if (dates && dates[0] && dates[1]) {
              setRange([dates[0], dates[1]]);
            }
          }}
        />
      </Space>

      {isLoading ? (
        <Spin size="large" style={{ display: 'block', margin: '50px auto' }} />
      ) : (
        <ShoppingListComponent items={items || []} />
      )}
    </div>
  );
}
```

- [ ] **Step 6: Verify the client builds**

Run: `npm run build -w client`
Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: add meal planner with weekly calendar and shopping list pages"
```

---

### Task 14: Dashboard Page

**Files:**
- Modify: `client/src/pages/Dashboard.tsx`

**Interfaces:**
- Consumes: `useRecipes()` from `client/src/hooks/useRecipes.ts`; `useMealPlans()` from `client/src/hooks/useMealPlans.ts`; shared types
- Produces: fully functional Dashboard page showing recent recipes, quick stats, and upcoming meals

- [ ] **Step 1: Implement Dashboard page**

`client/src/pages/Dashboard.tsx`:
```typescript
import { Row, Col, Card, Statistic, List, Typography, Spin, Empty } from 'antd';
import { BookOutlined, CalendarOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { useRecipes } from '../hooks/useRecipes';
import { useMealPlans } from '../hooks/useMealPlans';
import RecipeCard from '../components/RecipeCard';

export default function Dashboard() {
  const navigate = useNavigate();
  const { data: recipesData, isLoading: recipesLoading } = useRecipes({ page: 1, limit: 4 });
  const { data: upcomingMeals, isLoading: mealsLoading } = useMealPlans(
    dayjs().format('YYYY-MM-DD'),
    dayjs().add(7, 'day').format('YYYY-MM-DD')
  );

  const isLoading = recipesLoading || mealsLoading;

  if (isLoading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;

  const todayMeals = (upcomingMeals || []).filter(m => m.date === dayjs().format('YYYY-MM-DD'));

  return (
    <div>
      <Typography.Title>Dashboard</Typography.Title>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Total Recipes" value={recipesData?.total || 0} prefix={<BookOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Today's Meals" value={todayMeals.length} prefix={<ClockCircleOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="This Week's Plans" value={upcomingMeals?.length || 0} prefix={<CalendarOutlined />} />
          </Card>
        </Col>
      </Row>

      <Typography.Title level={4}>Recent Recipes</Typography.Title>
      {recipesData?.data.length ? (
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          {recipesData.data.map(recipe => (
            <Col key={recipe.id} xs={24} sm={12} md={6}>
              <RecipeCard recipe={recipe} />
            </Col>
          ))}
        </Row>
      ) : (
        <Empty description="No recipes yet" style={{ marginBottom: 24 }} />
      )}

      <Typography.Title level={4}>Upcoming Meals</Typography.Title>
      {upcomingMeals?.length ? (
        <List
          dataSource={upcomingMeals.slice(0, 10)}
          renderItem={meal => (
            <List.Item
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/recipes/${meal.recipeId}`)}
            >
              <List.Item.Meta
                title={meal.recipe?.title || 'Unknown recipe'}
                description={`${dayjs(meal.date).format('ddd, MMM D')} — ${meal.mealType}`}
              />
            </List.Item>
          )}
        />
      ) : (
        <Empty description="No upcoming meals planned" />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify the client builds**

Run: `npm run build -w client`
Expected: no errors.

- [ ] **Step 3: Manually test the full app**

Start both servers and verify the full flow:

```bash
# Terminal 1: start backend
npm run dev -w server

# Terminal 2: start frontend
npm run dev -w client
```

Open `http://localhost:3000` and verify:
1. Dashboard loads with stats
2. Create a category on the Categories page
3. Create a recipe with ingredients, steps, and image
4. Recipe appears in the list with search/filter
5. Recipe detail page shows all data
6. Edit the recipe
7. Add recipe to meal planner
8. Shopping list shows aggregated ingredients
9. Import page accepts URL and text input

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: add dashboard page with recent recipes, stats, and upcoming meals"
```
