"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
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
