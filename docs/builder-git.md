# Builder git steps

Builders commit and push their own work as soon as their checks pass (user, 2026-11-27). Several builders run at once, so each one touches only its own folder and pushes without switching the active GitHub account.

```mermaid
flowchart LR
  C[Checks pass] --> A[git add own folder]
  A --> M[git commit -- own folder]
  M --> P[push as klaygomes via credential helper]
  P --> R[Report the commit hash]
  M -->|index.lock exists| W[wait a few seconds, retry]
  W --> M
```

1. Stage only your own folder, for example `git add 07b-description-length/3-page`.
2. Commit only that path: `git commit -m "lesson 7b: page and lab" -- 07b-description-length/3-page`. Messages follow the repo style `lesson N: what`. Signing is automatic.
3. If git reports `index.lock`, another builder is committing: wait a few seconds and retry. Never delete the lock.
4. Push as the series account without `gh auth switch`, which would break another builder's push:

```bash
git -c credential.helper= -c credential.helper='!f(){ echo username=klaygomes; echo "password=$(gh auth token -u klaygomes)"; }; f' push origin main
```

5. If the push is rejected as behind, run `git pull --rebase origin main` with the same `-c` options, then push again.
6. Never edit, stage or commit `TASKS.md`, `series.md`, `index.html`, prose, sheets, `_kit/` or another lesson's folder. Propose those changes in your report; the lead applies, ticks and commits them.
7. A follow-up fix after review is a new commit, never an amend or force push.
