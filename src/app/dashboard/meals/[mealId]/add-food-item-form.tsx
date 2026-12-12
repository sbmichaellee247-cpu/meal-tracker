"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { addMealFoodItemAction } from "./actions";

const NEW_FOOD = "__new__";

export function AddFoodItemForm({
  mealId,
  foodItems,
}: {
  mealId: string;
  foodItems: { id: string; name: string; calories: number | null }[];
}) {
  const [isPending, startTransition] = useTransition();
  const [selected, setSelected] = useState(
    foodItems.length > 0 ? foodItems[0].id : NEW_FOOD,
  );
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState<string | null>(null);

  const isNew = selected === NEW_FOOD;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await addMealFoodItemAction({
          mealId,
          quantity: Number(quantity),
          food: isNew
            ? {
                mode: "new",
                name,
                calories: calories === "" ? null : Number(calories),
              }
            : { mode: "existing", foodItemId: selected },
        });
        setName("");
        setCalories("");
        setQuantity("1");
      } catch {
        setError("Could not add food item. Please check the values.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="food">Food</Label>
        <Select value={selected} onValueChange={(v) => setSelected(v as string)}>
          <SelectTrigger id="food" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {foodItems.map((f) => (
              <SelectItem key={f.id} value={f.id}>
                {f.name}
                {f.calories != null ? ` (${f.calories} kcal)` : ""}
              </SelectItem>
            ))}
            <SelectItem value={NEW_FOOD}>+ New food…</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isNew && (
        <div className="flex gap-4">
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor="foodName">Name</Label>
            <Input
              id="foodName"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Banana"
            />
          </div>
          <div className="flex w-32 flex-col gap-2">
            <Label htmlFor="calories">Calories / serving</Label>
            <Input
              id="calories"
              type="number"
              min={0}
              step={1}
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
            />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="quantity">Servings</Label>
        <Input
          id="quantity"
          type="number"
          required
          min={0.1}
          max={1000}
          step="any"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
      </div>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Adding…" : "Add food"}
      </Button>
    </form>
  );
}
