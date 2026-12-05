"use client";

import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// Placeholder UI-only data; real data fetching comes later.
const meals = [
  { id: 1, name: "Oatmeal with berries", type: "Breakfast", calories: 320 },
  { id: 2, name: "Grilled chicken salad", type: "Lunch", calories: 480 },
  { id: 3, name: "Greek yogurt", type: "Snack", calories: 150 },
  { id: 4, name: "Salmon with rice and veggies", type: "Dinner", calories: 650 },
];

export default function DashboardPage() {
  const [date, setDate] = useState<Date>(new Date());
  const [open, setOpen] = useState(false);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button variant="outline" className="w-fit justify-start gap-2" />
          }
        >
          <CalendarIcon />
          {format(date, "PPP")}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={(d) => {
              if (d) {
                setDate(d);
                setOpen(false);
              }
            }}
            defaultMonth={date}
          />
        </PopoverContent>
      </Popover>

      <Card>
        <CardHeader>
          <CardTitle>Meals</CardTitle>
          <CardDescription>{format(date, "EEEE, MMMM d, yyyy")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {meals.map((meal) => (
            <div key={meal.id} className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-medium">{meal.name}</span>
                <Badge variant="secondary" className="w-fit">
                  {meal.type}
                </Badge>
              </div>
              <span className="text-muted-foreground text-sm">
                {meal.calories} kcal
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </main>
  );
}
