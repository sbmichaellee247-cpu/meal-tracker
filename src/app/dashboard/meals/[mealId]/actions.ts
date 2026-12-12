"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import {
  addFoodItemToMeal,
  createFoodItemAndAddToMeal,
  removeMealFoodItem,
  updateMealFoodItemQuantity,
} from "@/data/food-items";
import { updateMeal } from "@/data/meals";

const updateMealSchema = z.object({
  id: z.string().uuid(),
  name: z.string().max(100).optional(),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  eatenAt: z.coerce.date(),
});

export async function updateMealAction(
  input: z.infer<typeof updateMealSchema>,
) {
  const { id, ...parsed } = updateMealSchema.parse(input);
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const meal = await updateMeal(id, {
    ...parsed,
    name: parsed.name?.trim() || null,
  });
  if (!meal) throw new Error("Meal not found");
  revalidatePath("/dashboard");
}

const addFoodItemSchema = z.object({
  mealId: z.string().uuid(),
  quantity: z.number().positive().max(1000),
  food: z.discriminatedUnion("mode", [
    z.object({ mode: z.literal("existing"), foodItemId: z.string().uuid() }),
    z.object({
      mode: z.literal("new"),
      name: z.string().trim().min(1).max(100),
      calories: z.number().int().min(0).max(100000).nullable(),
    }),
  ]),
});

export async function addMealFoodItemAction(
  input: z.infer<typeof addFoodItemSchema>,
) {
  const { mealId, quantity, food } = addFoodItemSchema.parse(input);
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const ok =
    food.mode === "existing"
      ? await addFoodItemToMeal({
          mealId,
          quantity,
          foodItemId: food.foodItemId,
        })
      : await createFoodItemAndAddToMeal({
          mealId,
          quantity,
          name: food.name,
          calories: food.calories,
        });
  if (!ok) throw new Error("Meal or food item not found");
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/meals/${mealId}`);
}

const mealFoodItemSchema = z.object({
  mealId: z.string().uuid(),
  id: z.string().uuid(),
});

export async function removeMealFoodItemAction(
  input: z.infer<typeof mealFoodItemSchema>,
) {
  const { mealId, id } = mealFoodItemSchema.parse(input);
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  if (!(await removeMealFoodItem(id))) throw new Error("Not found");
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/meals/${mealId}`);
}

const updateQuantitySchema = mealFoodItemSchema.extend({
  quantity: z.number().positive().max(1000),
});

export async function updateMealFoodItemQuantityAction(
  input: z.infer<typeof updateQuantitySchema>,
) {
  const { mealId, id, quantity } = updateQuantitySchema.parse(input);
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  if (!(await updateMealFoodItemQuantity(id, quantity)))
    throw new Error("Not found");
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/meals/${mealId}`);
}
