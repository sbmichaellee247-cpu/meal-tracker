# Authentication Standards

## Core Rule

**This app uses [Clerk](https://clerk.com) for ALL authentication (`@clerk/nextjs`).**

Do NOT implement custom auth, and do NOT introduce any other auth library (NextAuth/Auth.js, Lucia, Better Auth, Neon Auth, hand-rolled sessions/JWTs, etc.). Do not store passwords or manage sessions yourself.

## Setup in This App

- `src/proxy.ts` runs `clerkMiddleware()` (Next.js 16 uses `proxy.ts`, not `middleware.ts`). Do not remove it or add a second middleware file.
- `<ClerkProvider>` wraps the app in `src/app/layout.tsx`.
- Sign-in / sign-up pages are Clerk's prebuilt components at `src/app/sign-in/[[...sign-in]]/page.tsx` and `src/app/sign-up/[[...sign-up]]/page.tsx`.
- Clerk keys live in environment variables (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`). Never hardcode or commit them.

## Requirements

- Use Clerk's prebuilt components (`SignIn`, `SignUp`, `SignInButton`, `SignUpButton`, `UserButton`) for auth UI. Do NOT build custom auth forms unless explicitly requested.
- Use `<Show when="signed-in">` / `<Show when="signed-out">` from `@clerk/nextjs` to conditionally render UI by auth state.
- On the server, get the current user with `auth()` from `@clerk/nextjs/server` (it is async: `const { userId } = await auth()`). Use `currentUser()` only when full user details are needed.
- In Client Components, use Clerk hooks (`useUser`, `useAuth`) only for UI purposes. Never rely on client-side checks for security.
- Always verify authentication on the server. UI hiding is not protection.

## Protecting Routes

- Protected pages (e.g. `/dashboard`) must require a signed-in user. Either protect them in `src/proxy.ts` with `createRouteMatcher` + `auth.protect()`, or check `userId` in the page and `redirect()` to sign-in when missing.
- Public routes are limited to the home page and the sign-in/sign-up pages.

## User Identity and Data

- The Clerk `userId` is the only source of truth for user identity. Store it as the owner id (`userId`) on user-owned rows.
- NEVER accept a user id from the client, URL params, or search params.
- Every `src/data` helper touching user-owned data must call `auth()` itself and scope queries to that `userId`; if there is no user, throw or redirect. See `docs/data-fetching.md`.

## Examples

### Correct

```ts
// src/data/meals.ts
import { auth } from "@clerk/nextjs/server";

export async function getMeals() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  // ...query scoped to userId
}
```

```ts
// src/proxy.ts — protecting routes
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) await auth.protect();
});
```

### Incorrect

```tsx
// ❌ Custom login form / other auth provider
<form action={myCustomLogin}>...</form>
```

```ts
// ❌ Trusting a client-supplied user id
export async function getMeals(userId: string) {
  return db.select().from(meals).where(eq(meals.userId, userId));
}
```

```tsx
// ❌ Client-only auth check as the sole protection
"use client";
const { isSignedIn } = useAuth();
if (!isSignedIn) return null;
```
