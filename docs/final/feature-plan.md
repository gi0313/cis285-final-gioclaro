# Feature plan: Close a group

## 1. Existing system (Part A)

- **Architecture:** `design/final/architecture.puml` shows the browser using the Next.js App Router UI, with client components sending tRPC requests through the React tRPC client to the `/api/trpc` route and registered procedures. The procedures and some server-rendered pages/route handlers call shared functions in `src/lib/`; those functions use Prisma, which persists application data in PostgreSQL. The group layout fetches the group through tRPC and shares it with its UI components.
- **Data model:** `design/final/data-model.puml` represents the eight Prisma models and their declared relationships, including Group-to-Participant/Expense/Activity, Expense-to-Participant through `ExpensePaidFor`, optional categories and documents, and the optional recurring-expense link. Before F1, `Group` had no closed-state field; the implemented schema and diagram now include `isClosed Boolean @default(false)`, without changing existing expense, activity, or participant data.
- **Request trace ("add an expense"):** `src/app/groups/[groupId]/expenses/create/page.tsx` renders `CreateExpenseForm` from `src/app/groups/[groupId]/expenses/create-expense-form.tsx`. The form calls `trpc.groups.expenses.create.useMutation()`. `src/trpc/client.tsx` configures the tRPC client to send requests to `/api/trpc`; `src/app/api/trpc/[trpc]/route.ts` passes them to `appRouter` from `src/trpc/routers/_app.ts`. `groupsRouter` in `src/trpc/routers/groups/index.ts` includes `groupExpensesRouter` from `src/trpc/routers/groups/expenses/index.ts`, which registers `createGroupExpenseProcedure`. That procedure validates `groupId`, optional fields, and `expenseFormValues` with Zod; the latter uses `expenseFormSchema` from `src/lib/schemas.ts`. Its resolver calls `createExpense` in `src/lib/api.ts`, which loads the group, validates participant IDs, records activity, and calls `prisma.expense.create`. The Prisma client from `src/lib/prisma.ts` uses the PostgreSQL driver adapter; Prisma translates the write and related paid-for/document inserts to SQL for PostgreSQL.

## 2. Existing code I will change

- `prisma/schema.prisma` defines `Group` and the rest of the persisted models; add the default-open `isClosed` field to `Group`.
- `src/lib/api.ts` contains `getGroup` and expense/group operations; add the shared state-update operation used by the close/reopen mutation.
- `src/lib/schemas.ts` holds shared Zod schemas; add the validated input schema for the state mutation.
- `src/lib/api.test.ts` tests shared API functions with a mocked Prisma client; add focused coverage for persisting open/closed state.
- `src/trpc/routers/groups/index.ts` assembles group procedures; register the new `setClosed` procedure.
- `src/trpc/routers/groups/expenses/create.procedure.ts` validates and handles expense creation; check group state before calling `createExpense`.
- `src/trpc/routers/groups/expenses/update.procedure.ts` validates and handles expense edits; check group state before calling `updateExpense`.
- `src/trpc/routers/groups/expenses/delete.procedure.ts` validates and handles expense deletion; check group state before calling `deleteExpense`.
- `src/app/groups/[groupId]/group-header.tsx` renders the group title, tabs, and share action; add the close/reopen control beside the existing group actions.
- `src/app/groups/[groupId]/layout.client.tsx` fetches group state and wraps all group subpages; render the closed banner from the fetched group state.
- `messages/en-US.json` contains the default UI strings; add the button, banner, and error text. `src/i18n/request.ts` deep-merges this default catalog into other locales, so untranslated locales retain usable English fallback text.
- `design/final/data-model.puml` documents the current Prisma models; add the new Group state field.
- `package.json` defines npm scripts; add the idempotent `seed:demo` command.

Add these new files; none are existing files to modify:

- `prisma/migrations/20261209035019_add_group_is_closed/migration.sql`
- `src/trpc/routers/groups/set-closed.procedure.ts`
- `src/trpc/routers/groups/ensure-group-open.ts`
- `src/trpc/routers/groups/expenses/closed-group.test.ts` for direct procedure coverage of create, update, and delete rejection.
- `src/scripts/seedDemo.ts` for the closed `final-demo` group and its fixed participants and expenses.

## 3. Requirements

- **FR-01 — Close a group:** Given an open group, when a visitor selects **Close group**, then the server persists the closed state, the group UI shows the closed banner, and the control changes to **Reopen group**.
- **FR-02 — Reopen a group:** Given a closed group, when a visitor selects **Reopen group**, then the server persists the open state, removes the closed banner, and changes the control back to **Close group**.
- **FR-03 — Reject expense mutations:** Given a closed group and otherwise valid mutation inputs, when a caller invokes the create, update, or delete expense tRPC procedure (including directly, without using the UI), then the server returns `FORBIDDEN` before writing an expense or activity record; existing expense data remains intact.
- **FR-04 — Show closed state:** Given a closed group, when any group subpage is displayed, then the shared group layout displays a visible **Closed** banner explaining that expenses cannot be created, edited, or deleted.
- **NFR-01:** Existing Spliit features and unit tests continue to pass. Closing or reopening a group changes only its state; it does not delete or alter existing expenses, participants, balances, or activity history.
- **Out of scope:** User accounts, authentication, and role-based permissions; automatic/date-based closing; deleting or archiving expense data; blocking reads, exports, balances, or statistics; and making group name, information, currency, or participants read-only while closed.

## 4. Design

- **Database:** Add `isClosed Boolean @default(false)` to `Group` in `prisma/schema.prisma`. The default keeps all existing groups open. Add a new migration named `20261209035019_add_group_is_closed` under `prisma/migrations/`; do not change any existing migration.
- **API:** Add `groups.setClosed`, registered in `src/trpc/routers/groups/index.ts`, with input `{ groupId: string, isClosed: boolean }`. Validate it with a `groupClosedSchema` in `src/lib/schemas.ts` (`groupId` must be nonempty and `isClosed` must be a Boolean). Its procedure calls a new `setGroupClosed` helper in `src/lib/api.ts`; return `NOT_FOUND` if the group does not exist. Add `ensureGroupOpen` in `src/trpc/routers/groups/ensure-group-open.ts` and call it in the create, update, and delete expense procedures before their existing shared operations. When the loaded group has `isClosed === true`, the helper throws `TRPCError` with code `FORBIDDEN` and a clear “Group is closed” message. This server-side check is authoritative; hiding or disabling a UI control is not a substitute. The existing `groups.get` query calls `getGroup`, which returns all scalar Group fields, so the new state is available to the layout without changing the query procedure.
- **UI:** Put the toggle in `GroupHeader`, beside the share action; use the current group state to choose **Close group** or **Reopen group**, call `groups.setClosed`, and invalidate the group query after success. In `GroupLayoutClient`, show a prominent **Closed** banner below the header and above the page content whenever `group.isClosed` is true. Keep the existing group pages accessible; the mutation guards protect writes.

```text
┌─────────────────────────────────────────────────────────────┐
│ Weekend trip                         [Close group] [Share]  │
│ [Expenses] [Balances] [Information] [Stats] [Activity] ... │
├─────────────────────────────────────────────────────────────┤
│ Closed — expenses cannot be created, edited, or deleted.    │
├─────────────────────────────────────────────────────────────┤
│ Current group page content                                  │
└─────────────────────────────────────────────────────────────┘
```

- **Sequence diagram:** `design/final/sequence.puml` shows closing a group and an attempted expense creation rejected by the server before persistence.

## Test results

| Requirement                             | Test                                                                                                   | Pass/fail |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------- |
| Closed groups reject all expense writes | `closed-group.test.ts`: create, update, and delete return `FORBIDDEN` without calling write operations | PASS      |
| Close/reopen state persists             | `src/lib/api.test.ts`: `setGroupClosed` is tested with both `true` and `false`                         | PASS      |
| Closed banner and close/reopen button   | UI behavior was not browser-tested; components passed the type-check                                   | NOT RUN   |
| All existing and new unit tests         | `npm test` — 44 suites, 520 tests                                                                      | PASS      |
| Type safety                             | `npm run check-types`                                                                                  | PASS      |
| Demo seed is idempotent                 | `npm run seed:demo` run twice; confirmed closed state, three participants, and three expenses          | PASS      |
| Schema migration                        | `npx prisma migrate dev --name add_group_is_closed` applied `20261209035019_add_group_is_closed`       | PASS      |
| Lint and formatting                     | `npm run lint` exited 0 with warnings; touched files passed Prettier checks                            | PASS      |
