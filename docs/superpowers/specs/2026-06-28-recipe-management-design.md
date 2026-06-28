# Recipe Management Website — Design Spec

## Overview

A personal recipe management website for storing, organizing, searching, and planning meals. Single-user, no authentication required.

**Tech Stack:**
- Frontend: React + TypeScript + Ant Design + Vite
- Backend: Node.js + Express + TypeScript
- Database: PostgreSQL + Sequelize ORM
- Monorepo: npm workspaces with shared types

## Architecture

Monorepo with three packages:

```
recipe-management/
├── client/          (React + Ant Design, Vite)
├── server/          (Express + PostgreSQL, Sequelize ORM)
├── shared/          (TypeScript types shared between client & server)
└── package.json     (Root workspace)
```

Frontend communicates with backend via REST API. Backend serves the API and static image uploads.

## Data Model

### Recipe
| Column | Type | Notes |
|---|---|---|
| id | UUID | Primary key |
| title | VARCHAR(255) | Required |
| description | TEXT | Optional |
| servings | INTEGER | Optional |
| prepTime | INTEGER | Minutes |
| cookTime | INTEGER | Minutes |
| imageUrl | VARCHAR(500) | Path to uploaded image |
| sourceUrl | VARCHAR(500) | Original URL if imported |
| createdAt | TIMESTAMP | Auto |
| updatedAt | TIMESTAMP | Auto |

### Ingredient
| Column | Type | Notes |
|---|---|---|
| id | UUID | Primary key |
| recipeId | UUID | FK to Recipe |
| name | VARCHAR(255) | Required |
| quantity | DECIMAL | Optional |
| unit | VARCHAR(50) | Optional (g, ml, cup, tbsp, etc.) |
| orderIndex | INTEGER | Display order |

### Step
| Column | Type | Notes |
|---|---|---|
| id | UUID | Primary key |
| recipeId | UUID | FK to Recipe |
| instruction | TEXT | Required |
| orderIndex | INTEGER | Display order |

### Category
| Column | Type | Notes |
|---|---|---|
| id | UUID | Primary key |
| name | VARCHAR(100) | Unique, required |

### recipe_categories (join table)
| Column | Type |
|---|---|
| recipeId | UUID FK |
| categoryId | UUID FK |

### Tag
| Column | Type | Notes |
|---|---|---|
| id | UUID | Primary key |
| name | VARCHAR(100) | Unique, required |

### recipe_tags (join table)
| Column | Type |
|---|---|
| recipeId | UUID FK |
| tagId | UUID FK |

### MealPlan
| Column | Type | Notes |
|---|---|---|
| id | UUID | Primary key |
| date | DATE | Required |
| mealType | ENUM | breakfast, lunch, dinner, snack |
| recipeId | UUID | FK to Recipe |

## API Endpoints

### Recipes
- `GET /api/recipes` — list all (query params: `search`, `categoryId`, `tagId`, `page`, `limit`)
- `GET /api/recipes/:id` — get one with ingredients, steps, categories, tags
- `POST /api/recipes` — create (body includes nested ingredients, steps, categoryIds, tagIds)
- `PUT /api/recipes/:id` — update
- `DELETE /api/recipes/:id` — delete (cascades to ingredients, steps, join tables)

### Categories & Tags
- `GET /api/categories` — list all
- `POST /api/categories` — create
- `PUT /api/categories/:id` — update
- `DELETE /api/categories/:id` — delete
- `GET /api/tags` — list all
- `POST /api/tags` — create
- `PUT /api/tags/:id` — update
- `DELETE /api/tags/:id` — delete

### Meal Plans
- `GET /api/meal-plans?startDate=&endDate=` — get for date range
- `POST /api/meal-plans` — create
- `PUT /api/meal-plans/:id` — update
- `DELETE /api/meal-plans/:id` — delete
- `GET /api/meal-plans/shopping-list?startDate=&endDate=` — aggregated ingredients

### Import
- `POST /api/import/url` — scrape recipe from URL, return parsed preview
- `POST /api/import/text` — parse raw text, return best-effort preview

### Image Upload
- `POST /api/upload` — upload image file, return URL path
- Static serving: `GET /uploads/:filename`

## Frontend Pages & Routing

| Route | Page | Description |
|---|---|---|
| `/` | Home/Dashboard | Recent recipes, quick stats, upcoming meals |
| `/recipes` | Recipe List | Searchable, filterable grid/list of all recipes |
| `/recipes/new` | Create Recipe | Form with image upload |
| `/recipes/:id` | Recipe Detail | Full recipe view |
| `/recipes/:id/edit` | Edit Recipe | Pre-filled form |
| `/import` | Import Recipe | URL input or text paste with image upload, preview parsed result |
| `/meal-plans` | Meal Planner | Weekly calendar view, drag-and-drop |
| `/meal-plans/shopping-list` | Shopping List | Aggregated ingredients with checkboxes |
| `/categories` | Manage Categories | CRUD for categories |

## Key UI Components

- **RecipeCard** — thumbnail card for grid view (image, title, cook time, category badges)
- **RecipeForm** — shared create/edit form with dynamic ingredient/step rows (add, remove, reorder) and image upload
- **SearchBar** — text search with category/tag dropdown filters
- **MealCalendar** — weekly grid, each cell (day + meal type) shows assigned recipes
- **ShoppingList** — ingredients grouped and summed, with checkboxes
- **ImportPreview** — parsed recipe data from URL/text with image upload, editable before saving

## State Management

- **TanStack Query** — server state (caching, refetching, optimistic updates)
- **React useState/useContext** — local UI state (form state, modal visibility)
- No Redux — unnecessary complexity for a single-user app

## Recipe Import Flow

### URL Import
1. User pastes a recipe URL on the `/import` page
2. `POST /api/import/url` sends the URL to the backend
3. Backend fetches page HTML with Axios
4. Looks for JSON-LD `schema.org/Recipe` structured data first
5. Falls back to Cheerio-based HTML scraping if no JSON-LD found
6. Returns parsed recipe as preview
7. User reviews and corrects in ImportPreview component
8. User saves — calls `POST /api/recipes`

### Text Import with Image
1. User pastes raw recipe text into a textarea
2. User optionally uploads images via file input (drag-and-drop supported)
3. Images uploaded to server (`POST /api/upload`), stored in `server/uploads/`
4. Backend parses text with heuristics (quantities → ingredients, numbered lines → steps, first line → title)
5. Returns preview with uploaded image URLs
6. User reviews, picks primary image, corrects fields
7. User saves

### Import Design Decisions
- Import always produces a preview — never auto-saves
- Original `sourceUrl` stored on recipe for reference
- Scraping happens server-side to avoid CORS issues

## Image Handling

- Storage: `server/uploads/` directory, filenames hashed to avoid collisions
- Served statically by Express at `/uploads/`
- Max file size: 5MB per image
- Accepted formats: JPEG, PNG, WebP
- Image upload available on RecipeForm (create/edit) and ImportPreview

## Project Structure

```
recipe-management/
├── client/
│   ├── src/
│   │   ├── api/               # API client functions (axios)
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # Page-level components (one per route)
│   │   ├── hooks/             # Custom hooks (useRecipes, useMealPlans, etc.)
│   │   ├── types/             # Frontend-specific types
│   │   ├── utils/             # Helpers (formatting, date utils)
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
├── server/
│   ├── src/
│   │   ├── controllers/       # Route handlers
│   │   ├── models/            # Sequelize models
│   │   ├── routes/            # Express route definitions
│   │   ├── services/          # Business logic (import, shopping list)
│   │   ├── migrations/        # Database migrations
│   │   ├── utils/             # Helpers
│   │   └── index.ts
│   ├── uploads/               # Uploaded images
│   ├── tsconfig.json
│   └── package.json
├── shared/
│   ├── types/
│   │   ├── recipe.ts
│   │   ├── mealPlan.ts
│   │   └── index.ts
│   ├── tsconfig.json
│   └── package.json
└── package.json               # Root workspace (npm workspaces)
```

## Tooling

- **Vite** — frontend dev server and build
- **TypeScript** — all packages
- **Sequelize** — PostgreSQL ORM with migration support
- **Axios** — HTTP client (frontend for API calls, backend for URL scraping)
- **TanStack Query** — frontend server state
- **Cheerio** — HTML parsing for recipe scraping
- **Multer** — Express middleware for file uploads
- **npm workspaces** — monorepo management
