# Data Fetching Standards

## Core Rule

**ALL data fetching in this app MUST be done via Server Components.**

**Under absolutely no circumstances should route handlers (`route.ts` / `route.js` files) be created to fetch data.** No exceptions.

## Requirements

- Fetch data directly inside async Server Components (e.g. `async function Page() { const data = await ... }`).
- Do NOT create `app/api/**/route.ts` handlers for reading or fetching data.
- Do NOT fetch data from Client Components (no `useEffect` + `fetch`, no SWR/React Query against API endpoints).
- If a Client Component needs data, fetch it in a parent Server Component and pass it down as props.

## Database Queries

- **All database queries MUST be performed via helper functions inside the `src/data` directory** (the `/data` directory, under the `@/*` alias: `@/data/...`).
- Server Components must call these helpers; they must NOT query `db` directly.
- Helper functions MUST use **Drizzle ORM** to query the database.
- **DO NOT USE RAW SQL.** No `sql` template queries, no `db.execute(sql...)`, no raw query strings.

## User Data Isolation (CRITICAL)

**A logged-in user must only be able to access their own data. They must never be able to access any other user's data.**

- Every helper in `src/data` that reads or writes user-owned data MUST scope the query to the current user's id (e.g. `where(eq(meals.userId, userId))`).
- Get the user id from Clerk on the server (`auth()` from `@clerk/nextjs/server`) inside the helper. Do NOT accept a `userId` from the client, URL params, or search params as the source of truth.
- If there is no authenticated user, throw or redirect; never return unscoped data.
- When fetching a single record by id, ALWAYS also filter by the current user's id so one user cannot read another's record by guessing an id.

## Examples

### Correct

```ts
// src/data/meals.ts
import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { meals } from "@/db/schema";

export async function getMeals() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  return db.select().from(meals).where(eq(meals.userId, userId));
}

export async function getMeal(id: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const [meal] = await db
    .select()
    .from(meals)
    .where(and(eq(meals.id, id), eq(meals.userId, userId)));
  return meal ?? null;
}
```

```tsx
// src/app/dashboard/page.tsx
import { getMeals } from "@/data/meals";

export default async function DashboardPage() {
  const meals = await getMeals();

  return <MealList meals={meals} />;
}
```

### Incorrect

```ts
// ❌ Route handler used to fetch data
// src/app/api/meals/route.ts
export async function GET() {
  const allMeals = await db.select().from(meals);
  return Response.json(allMeals);
}
```

```tsx
// ❌ Fetching from a Client Component
"use client";
useEffect(() => {
  fetch("/api/meals").then(/* ... */);
}, []);
```

```tsx
// ❌ Querying db directly in a component instead of a src/data helper
const allMeals = await db.select().from(meals);
```

```ts
// ❌ Raw SQL
await db.execute(sql`select * from meals`);
```

```ts
// ❌ Not scoped to the current user (leaks other users' data)
export async function getMeal(id: string) {
  return db.select().from(meals).where(eq(meals.id, id));
}
```
