---
description: "Guard performance, lifecycle, shared API size, and consumer compatibility when changing MaterialDesignWeb mixins."
applyTo: "mixins/**/*.js"
---

# Mixin Quality Gate

Before editing, read `.agents/skills/mdw-mixin/SKILL.md`, compare a similar committed mixin, and identify representative consuming components.

- Keep inherited public API and assumptions minimal because every consumer pays their cost.
- Scope DOM reads, observers, and listeners to owned nodes; avoid subtree observation and interaction-time descendant scans.
- Cache topology where repeated consumers need it and invalidate only on ownership changes.
- Batch layout reads and writes; schedule high-frequency scroll, resize, pointer, and positioning work.
- Make start/stop, connect/disconnect, and open/close listener registration idempotent and symmetric.
- Test the mixin through representative consumers, including repeated lifecycle transitions and cleanup.
- Run `npm run verify:static`, lint the mixin and consumers, and run relevant focused tests.
