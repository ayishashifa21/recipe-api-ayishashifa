const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const router = express.Router();
const DATA_FILE = path.join(__dirname, '..', 'data', 'recipes.json');

// Helper to read recipes file
async function readRecipes() {
  try {
    const content = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(content || '[]');
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
      await fs.writeFile(DATA_FILE, '[]', 'utf8');
      return [];
    }
    throw err;
  }
}

// GET /api/recipes
router.get('/', async (req, res) => {
  try {
    const recipes = await readRecipes();
    res.json(recipes);
  } catch (err) {
    res.status(500).json({ error: 'Could not read recipes file' });
  }
});

// POST /api/recipes
router.post('/', async (req, res) => {
  try {
    const { title, ingredients, instructions, cookTime, difficulty } = req.body;

    if (!title || !ingredients || !instructions) {
      return res.status(400).json({ error: 'title, ingredients, and instructions are required' });
    }

    const recipes = await readRecipes();

    const newRecipe = {
      id: Date.now().toString(),
      title,
      ingredients: Array.isArray(ingredients) ? ingredients : [ingredients],
      instructions,
      cookTime: cookTime || '',
      difficulty: difficulty || 'medium',
      createdAt: new Date().toISOString()
    };

    recipes.push(newRecipe);
    await fs.writeFile(DATA_FILE, JSON.stringify(recipes, null, 2), 'utf8');

    res.status(201).json(newRecipe);
  } catch (err) {
    res.status(500).json({ error: 'Could not save recipe' });
  }
});

module.exports = router;
