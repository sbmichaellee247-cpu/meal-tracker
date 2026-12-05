import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";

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
