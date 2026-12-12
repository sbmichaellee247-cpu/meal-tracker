import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getFoodItems, getMealFoodItems } from "@/data/food-items";
import { getMeal } from "@/data/meals";
import { AddFoodItemForm } from "./add-food-item-form";
import { EditMealForm } from "./edit-meal-form";
import { MealFoodItemList } from "./meal-food-item-list";

export default function EditMealPage({
  params,
}: {
  params: Promise<{ mealId: string }>;
}) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <Suspense
        fallback={
          <Card>
            <CardHeader>
              <CardTitle>Meal</CardTitle>
              <CardDescription>Loading meal…</CardDescription>
            </CardHeader>
          </Card>
        }
      >
        <MealDetails params={params} />
      </Suspense>
    </main>
  );
}

async function MealDetails({
  params,
}: {
  params: Promise<{ mealId: string }>;
}) {
  await io();
  const { mealId } = await params;
  const meal = await getMeal(mealId);
  if (!meal) notFound();

  const [mealFoodItems, foodItems] = await Promise.all([
    getMealFoodItems(meal.id),
    getFoodItems(),
  ]);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Edit meal</CardTitle>
          <CardDescription>Update the details of this meal.</CardDescription>
        </CardHeader>
        <CardContent>
          <EditMealForm
            meal={{
              id: meal.id,
              name: meal.name,
              mealType: meal.mealType,
              eatenAt: meal.eatenAt.toISOString(),
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Food items</CardTitle>
          <CardDescription>What you ate in this meal.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <MealFoodItemList mealId={meal.id} items={mealFoodItems} />
          <AddFoodItemForm mealId={meal.id} foodItems={foodItems} />
        </CardContent>
      </Card>
    </>
  );
}
