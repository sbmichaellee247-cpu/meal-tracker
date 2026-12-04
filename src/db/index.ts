import { drizzle } from 'drizzle-orm/neon-http';
import { defineRelations } from 'drizzle-orm';
import * as schema from './schema';

const relations = defineRelations(schema, (r) => ({
  meals: {
    mealFoodItems: r.many.mealFoodItems({
      from: r.meals.id,
      to: r.mealFoodItems.mealId,
    }),
  },
  foodItems: {
    mealFoodItems: r.many.mealFoodItems({
      from: r.foodItems.id,
      to: r.mealFoodItems.foodItemId,
    }),
  },
  mealFoodItems: {
    meal: r.one.meals({
      from: r.mealFoodItems.mealId,
      to: r.meals.id,
    }),
    foodItem: r.one.foodItems({
      from: r.mealFoodItems.foodItemId,
      to: r.foodItems.id,
    }),
  },
}));

const db = drizzle({ connection: process.env.DATABASE_URL!, relations });

export { db };
