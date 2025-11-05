<!-- dde4b80a-97b7-4ac2-98e5-9193bfdd41ff 4e795e1f-2067-4228-8df3-95b2b2792c01 -->
# Daily Objective Card – UI and behavior update

### Scope

Update `src/components/daily-objective-card.tsx` to:

- Remove quick-add (+0.5h/+1h/+2h) buttons and the toggle-based custom input.
- Replace with a single inline "Añadir tiempo" row containing a numeric input and an add button that posts the same request as current custom add.
- Hide global progress and end date sections from this card.

### Files to update

- `src/components/daily-objective-card.tsx`

### Implementation steps

1. Remove quick-add logic and UI

   - Delete `handleQuickAdd` function and its buttons block.
   - Remove `isAdding` state and the toggle button for custom time.

2. Add inline custom time control

   - Keep `hoursInput` state.
   - Create a compact row: left label `Añadir tiempo`; right side an `Input` (type number, step 0.5, min 0) and a primary `Button` to submit.
   - Reuse existing `handleAddHours` for submission.
   - Disable button when input is empty or <= 0.

3. Hide non-daily info

   - Remove the "Progreso global" block (global progress bar and stats).
   - Remove the end date line.

4. Tidy layout

   - Ensure spacing remains consistent (`space-y-4`) and inputs fit within the right side of the row.

### Key edited snippet (illustrative)

```12:28:src/components/daily-objective-card.tsx
// Replace quick-add + custom toggle sections with this block
<div className="space-y-2">
  <div className="flex items-center justify-between text-sm">
    <span className="text-muted-foreground">Añadir tiempo</span>
    <div className="flex gap-2 items-center w-2/3 max-w-[260px]">
      <Input
        type="number"
        step="0.5"
        min="0"
        value={hoursInput}
        onChange={(e) => setHoursInput(e.target.value)}
        placeholder="Horas"
        className="flex-1 h-8"
      />
      <Button size="sm" onClick={handleAddHours} disabled={!hoursInput || parseFloat(hoursInput) <= 0}>
        Añadir
      </Button>
    </div>
  </div>
</div>
```

### Verification

- Build compiles with no type errors.
- Manually verify: entering a value and clicking "Añadir" posts to `/api/daily-records` and resets input.
- Confirm that global progress and end date no longer render in this card.

### Post-change checks

- Run lint and typecheck scripts per workspace rules.

### To-dos

- [ ] Remove quick-add buttons and toggle state in daily-objective-card
- [ ] Add inline input+button using handleAddHours
- [ ] Remove global progress and end-date from daily-objective-card
- [ ] Run LINT and TYPESCHECK scripts and fix issues if any