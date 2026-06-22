/**
 * Seed data module for FlavorVault.
 * Initializes localStorage with default data on first app load.
 * Idempotent — only seeds when flavorvault_version is absent.
 */

import {
  STORAGE_KEYS,
  getCollection,
  setCollection,
  getItem,
  setItem,
} from '../utils/localStorage.js';

/* ------------------------------------------------------------------ */
/*  ADMIN USER                                                        */
/* ------------------------------------------------------------------ */

export const SEED_ADMIN = {
  id: 'user_admin',
  display_name: 'Admin User',
  email: 'admin@flavorvault.fake',
  username: 'admin',
  password: 'admin123',
  role: 'admin',
  created_at: '2024-06-01T00:00:00.000Z',
};

/* ------------------------------------------------------------------ */
/*  SAMPLE USERS                                                      */
/* ------------------------------------------------------------------ */

const SEED_USERS = [
  SEED_ADMIN,
  {
    id: 'user_1',
    display_name: 'Jane Cook',
    email: 'jane@fakeemail.test',
    username: 'janecook',
    password: 'password123',
    role: 'user',
    created_at: '2024-06-02T10:00:00.000Z',
  },
  {
    id: 'user_2',
    display_name: 'Bob Chef',
    email: 'bob@fakeemail.test',
    username: 'bobchef',
    password: 'password123',
    role: 'user',
    created_at: '2024-06-03T14:00:00.000Z',
  },
];

/* ------------------------------------------------------------------ */
/*  DEFAULT TAGS                                                      */
/* ------------------------------------------------------------------ */

const TAG_NAMES = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Dessert',
  'Snack',
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Quick',
  'Spicy',
];

const SEED_TAGS = TAG_NAMES.map((name, index) => ({
  id: `tag_${index + 1}`,
  name,
  created_at: '2024-06-01T00:00:00.000Z',
}));

/* ------------------------------------------------------------------ */
/*  SAMPLE RECIPES                                                    */
/* ------------------------------------------------------------------ */

const SEED_RECIPES = [
  {
    id: 'recipe_1',
    title: 'Classic Pancakes',
    description:
      'Fluffy golden pancakes perfect for a lazy weekend breakfast. Serve with maple syrup and fresh berries.',
    ingredients: [
      '1 1/2 cups all-purpose flour',
      '3 1/2 tsp baking powder',
      '1 tbsp sugar',
      '1/4 tsp salt',
      '1 1/4 cups milk',
      '1 egg',
      '3 tbsp melted butter',
    ],
    steps: [
      'Sift flour, baking powder, sugar, and salt together in a large bowl.',
      'Make a well in the center and pour in milk, egg, and melted butter. Mix until smooth.',
      'Heat a lightly oiled griddle or frying pan over medium-high heat.',
      'Pour batter onto the griddle using approximately 1/4 cup for each pancake.',
      'Cook until bubbles form on the surface, then flip and brown on the other side.',
    ],
    prep_time: 10,
    cook_time: 15,
    servings: 4,
    tags: ['tag_1', 'tag_6'],
    author_id: 'user_1',
    created_at: '2024-06-04T08:00:00.000Z',
    updated_at: '2024-06-04T08:00:00.000Z',
  },
  {
    id: 'recipe_2',
    title: 'Spicy Black Bean Tacos',
    description:
      'Quick and flavorful vegan tacos loaded with seasoned black beans, fresh salsa, and creamy avocado.',
    ingredients: [
      '2 cans black beans, drained',
      '1 tsp cumin',
      '1 tsp chili powder',
      '1/2 tsp smoked paprika',
      '8 small corn tortillas',
      '1 avocado, sliced',
      '1 cup fresh salsa',
      '1/4 cup chopped cilantro',
      'Lime wedges',
    ],
    steps: [
      'Heat black beans in a saucepan with cumin, chili powder, and smoked paprika over medium heat.',
      'Warm tortillas in a dry skillet for about 30 seconds per side.',
      'Spoon seasoned beans onto each tortilla.',
      'Top with avocado slices, fresh salsa, and cilantro.',
      'Serve with lime wedges on the side.',
    ],
    prep_time: 10,
    cook_time: 10,
    servings: 4,
    tags: ['tag_2', 'tag_7', 'tag_9', 'tag_10'],
    author_id: 'user_2',
    created_at: '2024-06-05T12:00:00.000Z',
    updated_at: '2024-06-05T12:00:00.000Z',
  },
  {
    id: 'recipe_3',
    title: 'Garlic Butter Salmon',
    description:
      'Tender baked salmon fillets glazed with garlic butter and fresh herbs. A quick, elegant dinner.',
    ingredients: [
      '4 salmon fillets',
      '3 tbsp butter, melted',
      '4 cloves garlic, minced',
      '1 tbsp lemon juice',
      '1 tbsp fresh parsley, chopped',
      '1 tsp dried dill',
      'Salt and pepper to taste',
    ],
    steps: [
      'Preheat oven to 375°F (190°C). Line a baking sheet with parchment paper.',
      'Place salmon fillets on the prepared baking sheet.',
      'Mix melted butter, garlic, lemon juice, parsley, and dill in a small bowl.',
      'Brush the garlic butter mixture generously over each fillet. Season with salt and pepper.',
      'Bake for 15-18 minutes until salmon flakes easily with a fork.',
    ],
    prep_time: 10,
    cook_time: 18,
    servings: 4,
    tags: ['tag_3', 'tag_8', 'tag_9'],
    author_id: 'user_1',
    created_at: '2024-06-06T18:00:00.000Z',
    updated_at: '2024-06-06T18:00:00.000Z',
  },
  {
    id: 'recipe_4',
    title: 'Chocolate Lava Cake',
    description:
      'Rich, decadent individual chocolate cakes with a molten center. The ultimate dessert indulgence.',
    ingredients: [
      '6 oz semi-sweet chocolate',
      '1/2 cup unsalted butter',
      '1 cup powdered sugar',
      '2 eggs',
      '2 egg yolks',
      '6 tbsp all-purpose flour',
      'Butter and cocoa powder for ramekins',
    ],
    steps: [
      'Preheat oven to 425°F (220°C). Grease four ramekins with butter and dust with cocoa powder.',
      'Melt chocolate and butter together in a microwave-safe bowl in 30-second intervals, stirring between each.',
      'Stir in powdered sugar until smooth. Whisk in eggs and egg yolks, then fold in flour.',
      'Divide batter evenly among the prepared ramekins.',
      'Bake for 12-14 minutes until edges are firm but the center is soft.',
      'Let cool for 1 minute, then invert onto plates and serve immediately.',
    ],
    prep_time: 15,
    cook_time: 14,
    servings: 4,
    tags: ['tag_4'],
    author_id: 'user_2',
    created_at: '2024-06-07T20:00:00.000Z',
    updated_at: '2024-06-07T20:00:00.000Z',
  },
  {
    id: 'recipe_5',
    title: 'Mediterranean Veggie Wrap',
    description:
      'A fresh and healthy vegetarian lunch wrap packed with hummus, roasted vegetables, and feta cheese.',
    ingredients: [
      '4 large flour tortillas',
      '1 cup hummus',
      '1 red bell pepper, roasted and sliced',
      '1 zucchini, grilled and sliced',
      '1/2 cup crumbled feta cheese',
      '1 cup baby spinach',
      '1/4 cup kalamata olives, sliced',
      '2 tbsp olive oil',
    ],
    steps: [
      'Lay each tortilla flat and spread a generous layer of hummus across the center.',
      'Layer roasted red pepper, grilled zucchini, feta, spinach, and olives on top.',
      'Drizzle with olive oil and season with salt and pepper.',
      'Fold in the sides and roll each tortilla tightly into a wrap.',
      'Slice in half diagonally and serve immediately.',
    ],
    prep_time: 15,
    cook_time: 5,
    servings: 4,
    tags: ['tag_2', 'tag_5', 'tag_6', 'tag_9'],
    author_id: 'user_1',
    created_at: '2024-06-08T11:00:00.000Z',
    updated_at: '2024-06-08T11:00:00.000Z',
  },
];

/* ------------------------------------------------------------------ */
/*  SAMPLE REVIEWS                                                    */
/* ------------------------------------------------------------------ */

const SEED_REVIEWS = [
  {
    id: 'review_1',
    recipe_id: 'recipe_1',
    user_id: 'user_2',
    rating: 5,
    text: 'Best pancakes I have ever made! Super fluffy and the whole family loved them.',
    created_at: '2024-06-05T09:30:00.000Z',
    updated_at: '2024-06-05T09:30:00.000Z',
  },
  {
    id: 'review_2',
    recipe_id: 'recipe_2',
    user_id: 'user_1',
    rating: 4,
    text: 'Great weeknight dinner. I added extra chili powder for more heat.',
    created_at: '2024-06-06T19:00:00.000Z',
    updated_at: '2024-06-06T19:00:00.000Z',
  },
  {
    id: 'review_3',
    recipe_id: 'recipe_3',
    user_id: 'user_2',
    rating: 5,
    text: 'The garlic butter glaze is incredible. Restaurant quality at home!',
    created_at: '2024-06-07T21:00:00.000Z',
    updated_at: '2024-06-07T21:00:00.000Z',
  },
  {
    id: 'review_4',
    recipe_id: 'recipe_4',
    user_id: 'user_1',
    rating: 3,
    text: '',
    created_at: '2024-06-08T22:00:00.000Z',
    updated_at: '2024-06-08T22:00:00.000Z',
  },
];

/* ------------------------------------------------------------------ */
/*  EMPTY FAVORITES                                                   */
/* ------------------------------------------------------------------ */

const SEED_FAVORITES = [];

/* ------------------------------------------------------------------ */
/*  INIT FUNCTION                                                     */
/* ------------------------------------------------------------------ */

/**
 * Seed localStorage with default FlavorVault data on first load.
 * Checks for the presence of `flavorvault_version`. If the key does not
 * exist, all seed collections are written and the version is set to 'v1'.
 * If the version already exists the function returns immediately (idempotent).
 * @returns {void}
 */
export function initSeedData() {
  const existingVersion = getItem(STORAGE_KEYS.version);

  if (existingVersion !== null) {
    return;
  }

  setCollection(STORAGE_KEYS.users, SEED_USERS);
  setCollection(STORAGE_KEYS.tags, SEED_TAGS);
  setCollection(STORAGE_KEYS.recipes, SEED_RECIPES);
  setCollection(STORAGE_KEYS.reviews, SEED_REVIEWS);
  setCollection(STORAGE_KEYS.favorites, SEED_FAVORITES);
  setItem(STORAGE_KEYS.version, 'v1');
}
