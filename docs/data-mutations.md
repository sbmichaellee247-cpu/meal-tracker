# Data Mutations Standards

## Core Rules

**ALL data mutations (insert, update, delete) MUST follow this flow:**

1. A **Server Action** in a co-located file named `actions.ts` (e.g. `src/app/dashboard/actions.ts`) is the only entry point for a mutation.
2. The action calls a **helper function in `src/data`** (`@/data/...`).
3. The helper performs the database call using **Drizzle ORM**.

Do NOT mutate data any other way: no route handlers (`route.ts`), no mutations from Client Components via `fetch`, no mutations inside Server Components during render.

## Server Actions

- Live in a file named `actions.ts`, **co-located with the route/feature that uses them** (e.g. `src/app/dashboard/actions.ts` for dashboard mutations). Do not scatter actions in component files or a global actions folder.
- Each `actions.ts` file starts with the `"use server"` directive.
- Actions are thin: validate input, check auth, call a `src/data` helper, revalidate, return a result. No database code in actions.
- Client Components call actions (via `action={...}`, `useActionState`, or `startTransition`); they never touch the database or `src/data` directly.
- After a successful mutation, refresh affected UI with `revalidatePath` / `revalidateTag` (from `next/cache`) or `redirect` as appropriate.

### Typed parameters (NO FormData)

- **ALL parameters passed to server actions MUST have explicit TypeScript types.** No implicit `any`, no untyped parameters.
- **Server actions MUST NOT use the `FormData` type** for their parameters. Extract form values in the client and pass a typed object instead.

### Zod validation (REQUIRED)

- **ALL server actions MUST validate their arguments using Zod**, with no exceptions. Call `schema.parse(...)` (or `safeParse`) on the arguments before doing anything else, including auth-dependent work or calling a `src/data` helper.
- TypeScript types alone are not enough: actions are public HTTP endpoints and arguments can be anything at runtime.
- Define the schema in the `actions.ts` file and derive the parameter type from it with `z.infer<typeof schema>`, so the type and validation never drift apart.
- Zod must be added to the project (`npm install zod`) if not yet installed.

### Authentication

- Every action must verify the user is signed in (`auth()` from `@clerk/nextjs/server`); see `docs/auth.md`. Treat actions as public endpoints.
- Never accept a `userId` as an action argument. It always comes from Clerk on the server.

## Data Helpers (`src/data`)

- All mutation helpers live in `src/data` alongside the query helpers (e.g. `src/data/meals.ts`), and wrap Drizzle calls (`db.insert`, `db.update`, `db.delete`).
- **DO NOT USE RAW SQL.** No `sql` template queries, no `db.execute(sql...)`.
- Helpers MUST scope every write to the current user (see `docs/data-fetching.md`, "User Data Isolation"): get `userId` from `auth()` inside the helper, set it on inserts, and include `eq(table.userId, userId)` in the `where` of every update and delete. A user must never be able to modify another user's data by guessing an id.
- Throw if there is no authenticated user.
- Use `db.transaction` when a mutation touches multiple tables (e.g. a meal plus its food items) so it succeeds or fails as a unit.
- Helpers contain database logic only: no `revalidatePath`, no `redirect`, no request/response handling. Those belong in the action.

## Examples

### Correct

```ts
// src/data/meals.ts
import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { meals } from "@/db/schema";

export async function createMeal(input: {
  name: string;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  eatenAt: Date;
}) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const [meal] = await db
    .insert(meals)
    .values({ ...input, userId })
    .returning();
  return meal;
}

export async function deleteMeal(id: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  await db.delete(meals).where(and(eq(meals.id, id), eq(meals.userId, userId)));
}
```

```ts
// src/app/dashboard/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createMeal } from "@/data/meals";

const createMealSchema = z.object({
  name: z.string().min(1).max(100),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  eatenAt: z.coerce.date(),
});

export async function createMealAction(
  input: z.infer<typeof createMealSchema>,
) {
  const parsed = createMealSchema.parse(input);
  await createMeal(parsed);
  revalidatePath("/dashboard");
}
```

### Incorrect

```ts
// ❌ Route handler used for a mutation
// src/app/api/meals/route.ts
export async function POST(req: Request) {
  await db.insert(meals).values(await req.json());
  return Response.json({ ok: true });
}
```

```ts
// ❌ Database call directly inside a server action
"use server";
export async function createMealAction(input: { name: string }) {
  await db.insert(meals).values(input);
}
```

```ts
// ❌ Untyped parameter and no Zod validation
"use server";
export async function createMealAction(input) {
  await createMeal(input);
}
```

```ts
// ❌ FormData parameter, no validation
"use server";
export async function createMealAction(formData: FormData) {
  await createMeal({ name: formData.get("name") as string });
}
```

```ts
// ❌ Client-supplied userId; update not scoped to the current user
export async function updateMeal(userId: string, id: string, name: string) {
  await db.update(meals).set({ name }).where(eq(meals.id, id));
}
```

```ts
// ❌ Raw SQL
await db.execute(sql`delete from meals where id = ${id}`);
```

```ts
// ❌ Server action not in a co-located actions.ts file
// src/components/meal-form.tsx
"use server";
```
