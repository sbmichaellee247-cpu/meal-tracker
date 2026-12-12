import { auth } from "@clerk/nextjs/server";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { foodItems, mealFoodItems, meals } from "@/db/schema";

async function requireUserId() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  return userId;
}

export async function getFoodItems() {
  const userId = await requireUserId();

  return db
    .select({
      id: foodItems.id,
      name: foodItems.name,
      calories: foodItems.calories,
    })
    .from(foodItems)
    .where(eq(foodItems.userId, userId))
    .orderBy(asc(foodItems.name));
}

export async function getMealFoodItems(mealId: string) {
  const userId = await requireUserId();

  const rows = await db.query.mealFoodItems.findMany({
    where: { mealId, meal: { userId } },
    with: { foodItem: true },
  });

  return rows.flatMap((row) =>
    row.foodItem
      ? [
          {
            id: row.id,
            quantity: row.quantity,
            name: row.foodItem.name,
            calories: row.foodItem.calories,
          },
        ]
      : [],
  );
}

async function ownsMeal(userId: string, mealId: string) {
  const [meal] = await db
    .select({ id: meals.id })
    .from(meals)
    .where(and(eq(meals.id, mealId), eq(meals.userId, userId)));
  return !!meal;
}

/** Returns false if the meal or food item is not owned by the current user. */
export async function addFoodItemToMeal(input: {
  mealId: string;
  foodItemId: string;
  quantity: number;
}) {
  const userId = await requireUserId();

  const [food] = await db
    .select({ id: foodItems.id })
    .from(foodItems)
    .where(
      and(eq(foodItems.id, input.foodItemId), eq(foodItems.userId, userId)),
    );
  if (!food || !(await ownsMeal(userId, input.mealId))) return false;

  await db.insert(mealFoodItems).values(input);
  return true;
}

/** Creates a food item and links it to the meal atomically. */
export async function createFoodItemAndAddToMeal(input: {
  mealId: string;
  name: string;
  calories: number | null;
  quantity: number;
}) {
  const userId = await requireUserId();
  if (!(await ownsMeal(userId, input.mealId))) return false;

  // neon-http has no interactive transactions; batch runs as one transaction.
  const foodItemId = crypto.randomUUID();
  await db.batch([
    db.insert(foodItems).values({
      id: foodItemId,
      userId,
      name: input.name,
      calories: input.calories,
    }),
    db.insert(mealFoodItems).values({
      mealId: input.mealId,
      foodItemId,
      quantity: input.quantity,
    }),
  ]);
  return true;
}

function ownedMealIds(userId: string) {
  return db.select({ id: meals.id }).from(meals).where(eq(meals.userId, userId));
}

export async function updateMealFoodItemQuantity(
  id: string,
  quantity: number,
) {
  const userId = await requireUserId();

  const rows = await db
    .update(mealFoodItems)
    .set({ quantity })
    .where(
      and(
        eq(mealFoodItems.id, id),
        inArray(mealFoodItems.mealId, ownedMealIds(userId)),
      ),
    )
    .returning({ id: mealFoodItems.id });
  return rows.length > 0;
}

export async function removeMealFoodItem(id: string) {
  const userId = await requireUserId();

  const rows = await db
    .delete(mealFoodItems)
    .where(
      and(
        eq(mealFoodItems.id, id),
        inArray(mealFoodItems.mealId, ownedMealIds(userId)),
      ),
    )
    .returning({ id: mealFoodItems.id });
  return rows.length > 0;
}
