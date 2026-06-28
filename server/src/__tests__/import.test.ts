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
