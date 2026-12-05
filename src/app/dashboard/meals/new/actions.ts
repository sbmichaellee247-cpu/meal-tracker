"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { createMeal } from "@/data/meals";

const createMealSchema = z.object({
  name: z.string().max(100).optional(),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  eatenAt: z.coerce.date(),
});

export async function createMealAction(
  input: z.infer<typeof createMealSchema>,
) {
  const parsed = createMealSchema.parse(input);
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  await createMeal({ ...parsed, name: parsed.name?.trim() || undefined });
  revalidatePath("/dashboard");
}
