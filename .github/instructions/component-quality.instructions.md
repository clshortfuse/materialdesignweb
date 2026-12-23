---
description: "Guard performance, size, lifecycle, public API, and evidence when changing MaterialDesignWeb components."
applyTo: "components/**/*.js"
---

# Component Quality Gate

Before editing, read `.agents/skills/mdw-component/SKILL.md` and compare a similar committed component.

- Define direct DOM ownership and invalidation boundaries before adding discovery code.
- Keep interaction hot paths free of descendant scans, array rebuilding, linear membership checks, and interleaved layout reads/writes.
- Prefer cached direct-child or slot-owned collections; invalidate on topology changes.
- Avoid broad subtree observers. Clean up observers, timers, and global listeners symmetrically.
- Keep new author API, source, template, CSS, and dependencies minimal.
- Add focused behavior and lifecycle tests; add demo/visual evidence for rendered changes.
- Run `npm run verify:static` and relevant focused tests. Run `npm run verify:public-api` for public API changes.
