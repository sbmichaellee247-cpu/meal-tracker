"use client";

import { useState, useTransition } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { removeMealFoodItemAction } from "./actions";

export function MealFoodItemList({
  mealId,
  items,
}: {
  mealId: string;
  items: {
    id: string;
    name: string;
    quantity: number;
    calories: number | null;
  }[];
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const total = Math.round(
    items.reduce((sum, i) => sum + (i.calories ?? 0) * i.quantity, 0),
  );

  function handleRemove(id: string) {
    setError(null);
    startTransition(async () => {
      try {
        await removeMealFoodItemAction({ mealId, id });
      } catch {
        setError("Could not remove item. Please try again.");
      }
    });
  }

  if (items.length === 0) {
    return <p className="text-muted-foreground text-sm">No food logged yet.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-4">
            <span>
              {item.name} × {item.quantity}
            </span>
            <span className="flex items-center gap-2">
              <Badge variant="secondary">
                {Math.round((item.calories ?? 0) * item.quantity)} kcal
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                disabled={isPending}
                onClick={() => handleRemove(item.id)}
              >
                Remove
              </Button>
            </span>
          </li>
        ))}
      </ul>
      <p className="text-sm font-medium">Total: {total} kcal</p>
      {error && <p className="text-destructive text-sm">{error}</p>}
    </div>
  );
}
