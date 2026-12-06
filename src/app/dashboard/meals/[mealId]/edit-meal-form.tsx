"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";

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
import { updateMealAction } from "./actions";

type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export function EditMealForm({
  meal,
}: {
  meal: { id: string; name: string | null; mealType: MealType; eatenAt: string };
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(meal.name ?? "");
  const [mealType, setMealType] = useState<MealType>(meal.mealType);
  const [eatenAt, setEatenAt] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Format in the browser's timezone, client-side only, to avoid hydration drift.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEatenAt(format(new Date(meal.eatenAt), "yyyy-MM-dd'T'HH:mm"));
  }, [meal.eatenAt]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await updateMealAction({
          id: meal.id,
          name,
          mealType,
          eatenAt: new Date(eatenAt),
        });
        router.push(`/dashboard?date=${eatenAt.slice(0, 10)}`);
      } catch {
        setError("Could not update meal. Please try again.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Name (optional)</Label>
        <Input
          id="name"
          value={name}
          maxLength={100}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Chicken salad"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="mealType">Meal type</Label>
        <Select value={mealType} onValueChange={(v) => setMealType(v as MealType)}>
          <SelectTrigger id="mealType" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="breakfast">Breakfast</SelectItem>
            <SelectItem value="lunch">Lunch</SelectItem>
            <SelectItem value="dinner">Dinner</SelectItem>
            <SelectItem value="snack">Snack</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="eatenAt">Date &amp; time</Label>
        <Input
          id="eatenAt"
          type="datetime-local"
          required
          value={eatenAt}
          onChange={(e) => setEatenAt(e.target.value)}
        />
      </div>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <Button type="submit" disabled={isPending || !eatenAt}>
        {isPending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
