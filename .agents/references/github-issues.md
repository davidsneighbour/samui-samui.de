# GitHub issues and project tracking

Read this when you create, triage, label, or close a GitHub issue, or when you reconcile `PROJECT.md` or `TODO.md`.

## Labels

Issues MUST use the existing label taxonomy rather than inventing new labels ad hoc:

| Group | Labels | Purpose |
| --- | --- | --- |
| `type:*` | `bug`, `enhancement`, `dependencies`, `documentation`, `refactor`, `data`, `tests`, `chore`, `security`, `performance`, `accessibility`, `design`, `content` | What kind of work this is. |
| `status:*` | `unconfirmed`, `confirmed`, `in-progress`, `blocked`, `review`, `done` | Where the issue is in its lifecycle. |
| `prio:*` | `critical`, `high`, `medium`, `low` | Priority. |
| `resolution:*` | `duplicate`, `invalid`, `wont-fix`, `cancelled`, `superseded`, `completed` | Why an issue was closed. |
| `meta:*` | `question`, `help-wanted`, `keep-open` | Cross-cutting notes on the issue itself. |

The `labels` skill owns the canonical taxonomy and applies it when creating, triaging, or closing issues.

* Every open issue MUST carry exactly one `type:*`, one `status:*`, and one `prio:*` label (default `prio:low` when no higher priority is justified), plus zero or more `meta:*` labels, and no `resolution:*` label.
* Every closed issue MUST carry exactly one `type:*` and one `resolution:*` label, with no `status:*`, `prio:*`, or `meta:*` labels.

## Local tracking files

* `PROJECT.md` MUST reflect the current set of open GitHub issues (a generated local index, not hand-maintained prose).
* `TODO.md` MUST stay a scratchpad for notes that are not yet actionable GitHub issues.
* Both files are local working state and MUST NOT be committed.
* The `project-task-triage` skill governs reconciling these two files against GitHub Issues. Use it rather than hand-editing `PROJECT.md`.
