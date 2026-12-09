Prompt 1 for component diagram:
Inspect src/app/, src/components/, src/trpc/routers/, src/lib/, and prisma/schema.prisma. Create a PlantUML component diagram at design/final/architecture.puml showing the browser, Next.js pages/components, tRPC API layer, shared logic in src/lib/, Prisma, and PostgreSQL, with arrows showing which layer calls which.

Prompt 2 for class diagram:
Read prisma/schema.prisma and create a PlantUML class diagram at design/final/data-model.puml containing all 8 models with their main fields and types, the 3 enums (SplitMode, RecurrenceRule, ActivityType), and all relationships with multiplicities.

Prompt 3 for feature plan: 
Inspect this repository (including design/final/architecture.puml, design/final/data-model.puml, prisma/schema.prisma, src/app/, src/components/, src/trpc/routers/, and src/lib/) to create two files for my final project feature plan: `docs/final/feature-plan.md` and `design/final/sequence.puml`.

Do NOT modify any existing application code, `.devcontainer/`, or `prisma/migrations/` yet—only create the plan and sequence diagram.

The feature I am implementing is **F1: Close a group**:
- Add a "Close group" / "Reopen group" button in the group UI.
- While a group is closed, the server rejects creating, editing, or deleting expenses for that group.
- While a group is closed, the group page displays a "Closed" banner.

Write `docs/final/feature-plan.md` (roughly 2–3 pages of clear, concise technical writing) using this exact outline:

# Feature plan: Close a group

## 1. Existing system (Part A)
- **Architecture:** Explain `design/final/architecture.puml` in one concise paragraph.
- **Data model:** Explain `design/final/data-model.puml` in one concise paragraph.
- **Request trace ("add an expense"):** Trace the full lifecycle of adding an expense from the React form component, through the tRPC procedure and Zod validation, to Prisma and PostgreSQL. Name the actual file paths and symbols from this repository.

## 2. Existing code I will change
- List every existing file in this repository that will need to be modified to implement "Close a group" (schema, tRPC routers, shared helpers/schemas, and UI pages/components), with one clear sentence explaining what each file currently does and how it will change.

## 3. Requirements
- **FR-01 to FR-04 (4 functional requirements):** Cover closing a group, reopening a group, server-side rejection of creating/editing/deleting expenses while closed, and displaying the "Closed" banner in the UI. Write a concrete **Given / When / Then** acceptance criterion for each requirement.
- **NFR-01:** One nonfunctional requirement (e.g., all existing Spliit features and unit tests continue to pass, and closing/reopening a group does not delete existing expense data).
- **Out of scope:** Explicitly list what will not be built (e.g., user authentication/roles, automatic closing by date, read-only locking of group name/participants if not required).

## 4. Design
- **Database:** Specify the new field to add to the `Group` model in `prisma/schema.prisma` (e.g., `isClosed Boolean @default(false)` or `closedAt DateTime?`), and name the new Prisma migration (do not edit existing migrations).
- **API:** Specify the new or updated tRPC procedure(s) for closing/reopening a group, the server-side guards added to expense create/update/delete procedures (including the tRPC error code returned), and the Zod input validation.
- **UI:** Specify which pages/components change, where the "Close group" / "Reopen group" button and "Closed" banner appear, and include a clean text layout sketch of the updated group view.
- **Sequence diagram:** Reference `design/final/sequence.puml`.

Also create `design/final/sequence.puml` as a valid PlantUML sequence diagram showing the flow (`UI -> tRPC -> Prisma`) for:
1. Closing a group.
2. Attempting to add an expense to a closed group and having the server reject it.
