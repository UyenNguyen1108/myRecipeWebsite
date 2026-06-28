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
  const rawLines = text.split('\n').map(l => l.trim());

  // First non-empty line is the title
  const titleIdx = rawLines.findIndex(l => l.length > 0);
  const title = titleIdx >= 0 ? rawLines[titleIdx] : 'Untitled Recipe';

  // Split remaining lines into paragraph blocks (separated by blank lines)
  const remainingLines = rawLines.slice(titleIdx + 1);

  let ingredientLines: string[] = [];
  let stepLines: string[] = [];
  let section: 'unknown' | 'ingredients' | 'steps' = 'unknown';

  // Collect non-empty lines and track block boundaries
  const blocks: string[][] = [];
  let currentBlock: string[] = [];

  for (const line of remainingLines) {
    if (line.length === 0) {
      if (currentBlock.length > 0) {
        blocks.push(currentBlock);
        currentBlock = [];
      }
    } else {
      currentBlock.push(line);
    }
  }
  if (currentBlock.length > 0) blocks.push(currentBlock);

  for (const block of blocks) {
    if (block.length === 0) continue;
    const firstLine = block[0].toLowerCase();

    // Check if block starts with a section header
    if (firstLine.startsWith('ingredient')) {
      section = 'ingredients';
      ingredientLines.push(...block.slice(1));
      continue;
    }
    if (firstLine.startsWith('instruction') || firstLine.startsWith('direction') || firstLine.startsWith('step') || firstLine.startsWith('method')) {
      section = 'steps';
      stepLines.push(...block.slice(1));
      continue;
    }

    if (section === 'ingredients') {
      ingredientLines.push(...block);
    } else if (section === 'steps') {
      stepLines.push(...block);
    } else {
      // Heuristic: classify each block by its first line
      // Numbered lines (1. ...) -> steps
      // Lines with measurement quantities -> ingredients
      // Otherwise: first block -> ingredients, subsequent blocks -> steps
      const firstLineHasNumberedStep = /^\d+[\.\)]/.test(block[0]);
      const blockHasQuantities = block.some(l =>
        /\d+\s*(g|ml|cup|tbsp|tsp|oz|lb|kg|pcs|cloves?|loaf|loaves)\b/i.test(l)
      );

      if (firstLineHasNumberedStep) {
        stepLines.push(...block);
      } else if (blockHasQuantities) {
        ingredientLines.push(...block);
      } else if (ingredientLines.length === 0 && stepLines.length === 0) {
        // First unclassified block -> ingredients
        ingredientLines.push(...block);
      } else if (ingredientLines.length > 0 && stepLines.length === 0) {
        // Second unclassified block -> steps
        stepLines.push(...block);
      } else {
        // Default: treat as steps
        stepLines.push(...block);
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
