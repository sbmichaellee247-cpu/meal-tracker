import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { format, isValid, parse } from "date-fns";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getMealsForDate } from "@/data/meals";
import { DatePicker } from "./date-picker";

export default function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <Button
          nativeButton={false}
          render={<Link href="/dashboard/meals/new" />}
        >
          Log new meal
        </Button>
      </div>

      <Suspense
        fallback={
          <Card>
            <CardHeader>
              <CardTitle>Meals</CardTitle>
              <CardDescription>Loading meals…</CardDescription>
            </CardHeader>
          </Card>
        }
      >
        <DashboardMeals searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function DashboardMeals({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  await io();
  const { date: dateParam } = await searchParams;
  const parsed = dateParam
    ? parse(dateParam, "yyyy-MM-dd", new Date())
    : new Date();
  const date = isValid(parsed) ? parsed : new Date();

  const meals = await getMealsForDate(date);

  return (
    <>
      <DatePicker date={date} />

      <Card>
        <CardHeader>
          <CardTitle>Meals</CardTitle>
          <CardDescription>{format(date, "EEEE, MMMM d, yyyy")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {meals.length === 0 && (
            <p className="text-muted-foreground text-sm">
              No meals logged for this day.
            </p>
          )}
          {meals.map((meal) => (
            <Link
              key={meal.id}
              href={`/dashboard/meals/${meal.id}`}
              className="hover:bg-accent -mx-2 flex items-center justify-between gap-4 rounded-md p-2 transition-colors"
            >
              <div className="flex flex-col gap-1">
                <span className="font-medium">{meal.name || "Untitled meal"}</span>
                <Badge variant="secondary" className="w-fit capitalize">
                  {meal.mealType}
                </Badge>
              </div>
              <span className="text-muted-foreground text-sm">
                {meal.calories} kcal
              </span>
            </Link>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
