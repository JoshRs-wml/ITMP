# ITEM Phase 1 Workflow Design

## 1. Goal

Phase 1 focuses on restoring and solidifying the core collaboration loop:

1. PM creates requirement
2. PM submits requirement for review
3. PM approves or rejects review
4. PM creates tasks under the requirement and sets owners directly
5. Developer starts and completes own task
6. System restores lifecycle visibility and operation logs
7. Existing version release capability remains available

This phase does not attempt to complete every advanced workflow at once. It prioritizes a stable and understandable process.

## 2. Roles

### PM

- Create and edit requirements
- Submit requirement for review
- Approve or reject requirement review
- Create tasks and set owners directly
- Reopen completed tasks when rework is needed
- View lifecycle, logs, comments, work hours, and attachments
- Prepare requirement for release through existing version flow

### Developer

- View assigned tasks
- Start own task
- Complete own task
- Register work hours
- Comment and upload attachments
- Cannot approve requirements
- Cannot assign tasks
- Cannot release versions

### Admin

- Has full access as a fallback role

## 3. Requirement Lifecycle

### Status definitions

- `DRAFT`: requirement draft created by PM
- `PENDING_REVIEW`: waiting for PM review
- `APPROVED`: review passed, waiting to start delivery
- `IN_DEV`: at least one child task is in progress
- `DONE`: all child tasks are completed, waiting for version release
- `RELEASED`: released by version release linkage
- `REJECTED`: review rejected

### Actions

- `SUBMIT_REVIEW`: `DRAFT` or `REJECTED` -> `PENDING_REVIEW`
- `APPROVE`: `PENDING_REVIEW` -> `APPROVED`
- `REJECT`: `PENDING_REVIEW` -> `REJECTED`

### Auto rules

- When all child tasks are completed, requirement becomes `DONE`
- When any child task returns to unfinished state, requirement returns to `IN_DEV`
- Requirement cannot be edited after `RELEASED`
- Requirement cannot be manually set to `RELEASED`; only version release may do that

## 4. Task Lifecycle

### Status definitions

- `TODO`: task created and ready to start
- `DOING`: developer has started working
- `DONE`: developer finished implementation
- `CLOSED`: closed by PM or admin

### Actions

- `START`: assignee starts task, `TODO` -> `DOING`
- `COMPLETE`: assignee completes task, `DOING` -> `DONE`
- `REOPEN`: PM/Admin reopens finished task, `DONE` or `CLOSED` -> `TODO`
- `CLOSE`: PM/Admin closes task, unfinished task -> `CLOSED`

### Permission rules

- Developer may only `START` or `COMPLETE` tasks assigned to self
- PM/Admin sets owner during create/edit and may reopen or close tasks
- Completed tasks are read-only except for workflow actions and comments

## 5. Logging Strategy

Two levels of logs are shown in the UI:

### Lifecycle logs

- Requirement submitted for review
- Requirement approved or rejected
- Task owner set or adjusted
- Task started
- Task completed
- Task reopened or closed

### Field change logs

- Owner changed
- Priority changed
- Status changed
- Due date changed
- Work hours updated

Both kinds of records are stored in the existing action log table for phase 1.

## 6. Frontend Scope

### Requirement page

- Add workflow action buttons for PM/Admin
- Show clearer lifecycle labels
- Restore detail tabs for:
  - basic info
  - related tasks
  - operation logs

### Task page

- Restore workflow action buttons based on role
- Restore detail tabs for:
  - basic info
  - operation logs
  - comments
  - attachments
- Keep work hour registration

## 7. Backend Scope

### Requirement

- Add filtered list support by keyword and status
- Add workflow action API
- Enforce role-based workflow validation

### Task

- Add filtered list support by keyword, status, requirement, and assignee
- Add workflow action API
- Enforce role-based workflow validation
- Sync parent requirement status according to child task states

## 8. Non-goals in Phase 1

- Full release checklist
- Fine-grained per-project permission matrix
- Multi-step approval with multiple approvers
- Workflow rejection reason forms and dedicated history table
- Kanban board

## 9. Acceptance Criteria

- PM can review a requirement and see its lifecycle
- PM can create a task with a responsible owner directly
- Developer can only start and complete own task
- Task detail page shows logs, comments, and attachments
- Requirement and task status changes generate visible logs
- Requirement status is automatically updated based on child task completion
