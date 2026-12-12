import { defineRelations } from 'drizzle-orm';
import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm/_relations';
import {
  check,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const mealTypeEnum = pgEnum('meal_type', [
  'breakfast',
  'lunch',
  'dinner',
  'snack',
]);

export const meals = pgTable(
  'meals',
  {
    id: uuid().primaryKey().defaultRandom(),
    // Clerk user id (e.g. "user_xxx"); users live in Clerk, so no FK.
    userId: text('user_id').notNull(),
    // One row = one eating event, owned by one Clerk user.
    name: text(),
    mealType: mealTypeEnum('meal_type').notNull(),
    eatenAt: timestamp('eaten_at', { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
);

export const foodItems = pgTable(
  'food_items',
  {
    id: uuid().primaryKey().defaultRandom(),
    // Clerk user id; food items are private to each user.
    userId: text('user_id').notNull(),
    name: text().notNull(),
    // Calories per one serving.
    calories: integer(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull().defaultNow(),
  },
  (t) => [index('food_items_user_id_idx').on(t.userId)],
);

export const mealFoodItems = pgTable(
  'meal_food_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    mealId: uuid('meal_id')
      .notNull()
      .references(() => meals.id, { onDelete: 'cascade' }),
    foodItemId: uuid('food_item_id')
      .notNull()
      .references(() => foodItems.id, { onDelete: 'restrict' }),
    quantity: real('quantity').notNull().default(1),
  },
);

export const mealsRelation = relations(meals, ({ many }) => ({
  mealFoodItems: many(mealFoodItems),
}));

export const foodItemsRelations = relations(foodItems, ({ many }) => ({
  mealFoodItems: many(mealFoodItems),
}));

export const mealFoodItemsRelations = relations(mealFoodItems, ({ one }) => ({
  meal: one(meals, {fields:[mealFoodItems.mealId], references:[meals.id]}),
  foodItem: one(foodItems, {fields:[mealFoodItems.foodItemId], references:[foodItems.id]}),
}));
export { relations };

