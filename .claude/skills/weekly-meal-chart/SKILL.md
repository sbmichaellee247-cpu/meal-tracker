---
name: weekly-meal-chart
description: Query the meal database for every meal logged in the past 7 days and export a bar chart image of calories per meal. Use whenever the user asks for a weekly meal/calorie chart, plot, graph, or report, wants to visualize recent meals or calorie intake, or asks to export meal data as an image, even if they don't say "bar chart".
---

# Weekly meal chart

Generates a PNG bar chart of calories per meal for the past 7 days, using the Postgres `DATABASE_URL` from the project's `.env.local` (falls back to `.env`).

## How to run

1. Make sure dependencies exist: `python3 -m pip install matplotlib "psycopg2-binary"` (skip if already importable).
2. Run from the project root:

   ```bash
   python3 .claude/skills/weekly-meal-chart/scripts/weekly_meal_chart.py [--env .env.local] [--out weekly-meals.png] [--user-id user_xxx]
   ```

3. Tell the user where the image was saved and summarize the numbers the script prints (meals per day, total calories). Show the image path; don't paste the connection string or other secrets.

## What the chart shows

- x-axis: each of the past 7 days (oldest to newest, today last); meals are grouped within their day.
- y-axis: calories per meal = sum of `food_items.calories * meal_food_items.quantity` for that meal.
- Bars are colored by meal type (breakfast/lunch/dinner/snack) with a legend.
- Foods with null calories count as 0; the script warns when this happens so the user knows totals may be understated.

## Notes

- By default all users' meals are included, matching a literal "all meal entries" request. Pass `--user-id` to restrict to one Clerk user; offer this if the data looks mixed.
- Read-only: the script only runs a SELECT.
- Schema reference: `src/db/schema.ts` (`meals`, `meal_food_items`, `food_items`). If the schema changes, update the SQL in the script.
- Never print or log `DATABASE_URL`.
