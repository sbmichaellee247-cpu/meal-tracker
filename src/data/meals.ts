import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { meals } from "@/db/schema";

export async function getMealsForDate(date: Date) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const rows = await db.query.meals.findMany({
    where: { userId, eatenAt: { gte: start, lt: end } },
    with: { mealFoodItems: { with: { foodItem: true } } },
    orderBy: { eatenAt: "asc" },
  });

  return rows.map((meal) => ({
    id: meal.id,
    name:
      meal.name ??
      meal.mealFoodItems
        .map((m) => m.foodItem?.name)
        .filter(Boolean)
        .join(", "),
    mealType: meal.mealType,
    calories: Math.round(
      meal.mealFoodItems.reduce(
        (sum, m) => sum + (m.foodItem?.calories ?? 0) * m.quantity,
        0,
      ),
    ),
  }));
}

export async function createMeal(input: {
  name?: string;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  eatenAt: Date;
}) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const [meal] = await db
    .insert(meals)
    .values({ ...input, userId })
    .returning();
  return meal;
}
