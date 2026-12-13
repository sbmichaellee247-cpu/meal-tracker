#!/usr/bin/env python3
"""Plot calories per meal for the past 7 days from the meal-tracker database."""
import argparse
import sys
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path


def read_database_url(env_path: Path) -> str:
    if not env_path.exists():
        sys.exit(f"env file not found: {env_path}")
    for line in env_path.read_text().splitlines():
        line = line.strip()
        if line.startswith("DATABASE_URL="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    sys.exit("DATABASE_URL not found in env file")


QUERY = """
SELECT m.id, m.name, m.meal_type, m.eaten_at,
       COALESCE(SUM(f.calories * mf.quantity), 0) AS calories,
       COUNT(*) FILTER (WHERE mf.id IS NOT NULL AND f.calories IS NULL) AS missing
FROM meals m
LEFT JOIN meal_food_items mf ON mf.meal_id = m.id
LEFT JOIN food_items f ON f.id = mf.food_item_id
WHERE m.eaten_at >= %s AND (%s::text IS NULL OR m.user_id = %s)
GROUP BY m.id
ORDER BY m.eaten_at
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--env", default=None, help="default: .env.local, then .env")
    ap.add_argument("--out", default="weekly-meals.png")
    ap.add_argument("--user-id", default=None)
    args = ap.parse_args()

    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    import psycopg2

    env = Path(args.env) if args.env else next((Path(f) for f in (".env.local", ".env") if Path(f).exists()), Path(".env.local"))
    url = read_database_url(env)
    now = datetime.now(timezone.utc).astimezone()
    today = now.date()
    days = [today - timedelta(days=i) for i in range(6, -1, -1)]
    since = datetime.combine(days[0], datetime.min.time(), tzinfo=now.tzinfo)

    with psycopg2.connect(url) as conn, conn.cursor() as cur:
        cur.execute(QUERY, (since, args.user_id, args.user_id))
        rows = cur.fetchall()

    by_day = defaultdict(list)
    missing = 0
    for _id, name, mtype, eaten, cal, miss in rows:
        by_day[eaten.astimezone(now.tzinfo).date()].append((name or mtype, mtype, float(cal)))
        missing += miss

    colors = {"breakfast": "#f4a261", "lunch": "#2a9d8f", "dinner": "#264653", "snack": "#e76f51"}
    fig, ax = plt.subplots(figsize=(11, 6))
    width = 0.8
    for i, d in enumerate(days):
        meals = by_day.get(d, [])
        if not meals:
            continue
        w = width / len(meals)
        for j, (name, mtype, cal) in enumerate(meals):
            x = i - width / 2 + w * (j + 0.5)
            ax.bar(x, cal, w * 0.92, color=colors.get(mtype, "#888"))
            ax.text(x, cal, f"{cal:.0f}", ha="center", va="bottom", fontsize=8)

    ax.set_xticks(range(7))
    ax.set_xticklabels([d.strftime("%a\n%b %d") for d in days])
    ax.set_xlabel("Past week")
    ax.set_ylabel("Calories per meal")
    ax.set_title("Calories per meal - past 7 days")
    handles = [plt.Rectangle((0, 0), 1, 1, color=c) for c in colors.values()]
    ax.legend(handles, colors.keys(), title="Meal type")
    fig.tight_layout()
    fig.savefig(args.out, dpi=150)

    print(f"Saved chart to {args.out}")
    for d in days:
        meals = by_day.get(d, [])
        print(f"{d}: {len(meals)} meals, {sum(m[2] for m in meals):.0f} kcal")
    if not rows:
        print("No meals found in the past 7 days.")
    if missing:
        print(f"Warning: {missing} food item(s) had no calorie value and counted as 0.")


if __name__ == "__main__":
    main()
