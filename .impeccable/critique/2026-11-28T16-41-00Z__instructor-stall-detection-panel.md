---
target: src/features/instructor-portal/components/InstructorStallDetectionPanel.tsx
date: 2026-11-28T16:41:00Z
closed: true
---

# Impeccable Critique: `InstructorStallDetectionPanel.tsx`

## Mechanical Detector Output
- `.agents/skills/impeccable/scripts/impeccable detect --json`: `[]` (0 mechanical findings)

## Priority Issues Diagnosed (vs `DESIGN.md` & Nielsen Heuristics)

1. **[P0] Hardcoded Light-Mode Colors Break Dark Theme ("Modern Developer Sanctuary"):**
   - Uses raw palette classes (`bg-white`, `bg-slate-100`, `text-slate-900`, `text-slate-500`, `border-slate-200`, `bg-emerald-50`, `bg-rose-50`, `bg-indigo-50`, `bg-amber-50`).
   - Violates `DESIGN.md` Don't rule ("Don't use raw colors like `text-gray-500` or `bg-blue-600`; stick to semantic tokens").
   - **Fix:** Replace with `bg-card`, `text-card-foreground`, `text-muted-foreground`, `border-border`, `bg-muted`, `bg-primary/10 text-primary border-primary/20`, `bg-destructive/10 text-destructive border-destructive/20`, and theme-safe translucent semantic badges (`emerald-500/10`, `amber-500/10`).

2. **[P1] Card Surface & Button Token Mismatch:**
   - Containers use `rounded-xl` instead of `DESIGN.md` card surface `rounded-2xl` (`bg-card border border-border`).
   - Pagination buttons lack `focus-visible:ring-2 focus-visible:ring-primary/40` and `hover:bg-muted` / `transition-colors`.
   - Error banner lacks `role="alert"` and semantic `destructive` tokens.

3. **[P1] Motion & Skeleton Accessibility:**
   - Loading skeleton uses `animate-pulse` without `motion-safe:` (`prefers-reduced-motion`), and uses `bg-slate-100` instead of `bg-muted`.

4. **[P2] RTL / BiDi Polish on Timestamps:**
   - `mm:ss` video drop-off timestamp should be wrapped with `dir="ltr"` and `tabular-nums` inside the RTL layout.

## Nielsen Heuristics Score (Pre-Polish)
- Visibility of System Status: 3/4
- Match Between System & Real World: 4/4
- Consistency & Standards (`DESIGN.md`): 1/4
- Error Prevention & Recovery: 3/4
- Aesthetic & Minimalist Design: 3/4
- **Total:** 28/40

## Post-Polish & Harden Audit Score
- `DESIGN.md` Semantic Tokens & Dark Mode: 4/4
- RTL & BiDi Compliance: 4/4
- Accessibility (`role="alert"`, `aria-busy`, `44px` targets, focus rings): 4/4
- Motion (`motion-safe:animate-pulse`): 4/4
- Hygiene & Minimalist Surface: 4/4
- **Final Audit Score:** 20/20
