import { AppState, Food, localDate, dateAfter, stateSchema } from './domain';

const food = (id: string, name: string, category: Food['category'], calories: number, protein: number, carbs: number, fat: number, ronPer100: number, unit: Food['unit'] = 'g'): Food =>
  ({ id, name, category, unit, per100: { calories, protein, carbs, fat }, ronPer100 });

export function createInitialState(today = localDate()): AppState {
  return stateSchema.parse({
    version: 1,
    foods: [
      food('chicken', 'Chicken breast · raw', 'Protein', 120, 22.5, 0, 2.6, 3.5),
      food('turkey', 'Turkey mince · raw', 'Protein', 150, 21, 0, 7, 4),
      food('tuna', 'Tuna · drained', 'Protein', 116, 26, 0, 1, 6),
      food('rice', 'Rice · dry', 'Grains', 360, 7, 79, 1, 1),
      food('pasta', 'Wholewheat pasta · dry', 'Grains', 350, 13, 65, 2.5, 1.3),
      food('lentils', 'Red lentils · dry', 'Grains', 350, 25, 60, 1.5, 1.5),
      food('beans', 'Kidney beans · drained', 'Cupboard', 100, 7, 15, 0.5, 1.8),
      food('tomatoes', 'Chopped tomatoes · canned', 'Cupboard', 24, 1, 4, 0.2, 0.8),
      food('broccoli', 'Broccoli', 'Produce', 34, 2.8, 7, 0.4, 1.4),
      food('pepper', 'Bell pepper', 'Produce', 31, 1, 6, 0.3, 1.2),
      food('onion', 'Onion', 'Produce', 40, 1.1, 9, 0.1, 0.5),
      food('spinach', 'Spinach', 'Produce', 23, 2.9, 3.6, 0.4, 2),
      food('yogurt', 'Greek yogurt · 2%', 'Dairy', 73, 9.5, 4, 2, 2),
      food('feta', 'Feta', 'Dairy', 265, 14, 4, 21, 5),
      food('oil', 'Olive oil', 'Cupboard', 824, 0, 0, 91.6, 5, 'ml'),
    ],
    recipes: [
      { id: 'chicken-bowl', name: 'Golden chicken bowl', emoji: '🍋', description: 'Lemony chicken, fluffy rice and greens. A simple weeknight reset.', minutes: 30, servings: 2,
        ingredients: [{ foodId: 'chicken', quantity: 450 }, { foodId: 'rice', quantity: 150 }, { foodId: 'broccoli', quantity: 300 }, { foodId: 'oil', quantity: 15 }],
        steps: ['Weigh the rice dry and chicken raw. Rinse the rice, then cook according to its packet instructions.', 'Cut the chicken on a separate board. Sauté in the oil with your preferred seasonings until cooked through. Use a food thermometer and follow official poultry safety guidance.', 'Steam or sauté the broccoli until tender. Divide everything into two portions. Add lemon and seasonings to taste; extras are not included in the nutrition estimate.'] },
      { id: 'turkey-chili', name: 'Smoky turkey chili', emoji: '🌶️', description: 'A comforting one-pot dinner with beans, peppers and a little heat.', minutes: 35, servings: 3,
        ingredients: [{ foodId: 'turkey', quantity: 600 }, { foodId: 'beans', quantity: 400 }, { foodId: 'tomatoes', quantity: 400 }, { foodId: 'pepper', quantity: 200 }, { foodId: 'onion', quantity: 150 }, { foodId: 'oil', quantity: 15 }],
        steps: ['Dice the onion and pepper. Soften in oil in a large saucepan.', 'Add the turkey and your preferred spices. Break up the mince and cook thoroughly, checking doneness with a food thermometer and official guidance.', 'Add drained beans and tomatoes. Simmer until the vegetables are tender, stirring and adding water as needed. Divide into three portions.'] },
      { id: 'tuna-pasta', name: 'Mediterranean tuna pasta', emoji: '🐟', description: 'Pantry staples, bright tomato sauce and a generous hit of protein.', minutes: 20, servings: 2,
        ingredients: [{ foodId: 'tuna', quantity: 300 }, { foodId: 'pasta', quantity: 160 }, { foodId: 'tomatoes', quantity: 300 }, { foodId: 'spinach', quantity: 100 }, { foodId: 'oil', quantity: 10 }],
        steps: ['Cook the pasta according to its packet instructions. Reserve a little cooking water.', 'Warm the tomatoes and oil in a pan. Add drained tuna and spinach, and heat through.', 'Toss with the pasta and loosen with reserved water as needed. Season and divide into two portions.'] },
      { id: 'lentil-pot', name: 'Cozy lentil & feta pot', emoji: '🥘', description: 'Plant-forward comfort with red lentils, tomatoes and crumbled feta.', minutes: 30, servings: 2,
        ingredients: [{ foodId: 'lentils', quantity: 180 }, { foodId: 'tomatoes', quantity: 400 }, { foodId: 'spinach', quantity: 150 }, { foodId: 'onion', quantity: 100 }, { foodId: 'feta', quantity: 100 }, { foodId: 'oil', quantity: 10 }],
        steps: ['Soften diced onion in oil. Rinse the lentils and add them with the tomatoes.', 'Add water according to the lentil packet instructions and simmer until soft. Stir often and add more water as needed.', 'Stir in spinach until wilted. Divide into two portions and top with crumbled feta.'] },
      { id: 'chicken-skillet', name: 'Creamy chicken skillet', emoji: '🥦', description: 'Golden chicken and broccoli with a tangy yogurt finish.', minutes: 25, servings: 2,
        ingredients: [{ foodId: 'chicken', quantity: 500 }, { foodId: 'broccoli', quantity: 400 }, { foodId: 'yogurt', quantity: 200 }, { foodId: 'rice', quantity: 120 }, { foodId: 'oil', quantity: 10 }],
        steps: ['Cook the rice according to its packet instructions.', 'Sauté sliced chicken in the oil, using a separate board for raw meat. Cook thoroughly and verify doneness using official poultry guidance and a food thermometer.', 'Steam the broccoli until tender. Remove the chicken pan from the heat and stir in yogurt. Divide with the broccoli and rice into two portions.'] },
      { id: 'bean-bowl', name: 'Crunchy bean & feta bowl', emoji: '🥗', description: 'A no-fuss bowl for days when cooking feels like too much.', minutes: 15, servings: 2,
        ingredients: [{ foodId: 'beans', quantity: 400 }, { foodId: 'pepper', quantity: 200 }, { foodId: 'feta', quantity: 150 }, { foodId: 'yogurt', quantity: 200 }, { foodId: 'spinach', quantity: 100 }],
        steps: ['Rinse and drain ready-to-eat canned beans. Wash and chop the pepper and spinach.', 'Divide the vegetables and beans between two bowls. Crumble over the feta.', 'Spoon yogurt over the bowls and season to taste. Use only ready-to-eat canned beans for this recipe, not raw dried kidney beans.'] },
    ],
    plan: [
      { id: 'sample-lunch', date: today, slot: 'Lunch', recipeId: 'chicken-bowl', servings: 1 },
      { id: 'sample-dinner', date: today, slot: 'Dinner', recipeId: 'turkey-chili', servings: 1 },
      { id: 'sample-next-lunch', date: dateAfter(today, 1), slot: 'Lunch', recipeId: 'tuna-pasta', servings: 1 },
      { id: 'sample-next-dinner', date: dateAfter(today, 1), slot: 'Dinner', recipeId: 'lentil-pot', servings: 1 },
    ],
    pantry: { rice: 500, oil: 100, onion: 200 }, checked: [], logs: [],
    targets: { calories: 2200, protein: 150 },
  });
}
