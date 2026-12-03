# Component collection (source preview)

This change adds **50 components** to the existing 26 families. They are intended for the next minor release; they are not asserted to be available in the published npm package yet.

## Use the collection

```tsx
import { SearchField, SettingsPanel, DataTable } from 'ui-sucks/collection';
import 'ui-sucks/styles.css';

<SearchField label="Search projects" onValueChange={setQuery} />
```

The same components and their prop types are exported from `ui-sucks`. Import the stylesheet once in your application entry or Next.js root layout. It contains scoped `.us` styles, not document resets. Existing primitives retain their inline styles. No runtime dependency was added.

## Inventory

| Category | Families | New components |
| --- | --- | --- |
| Actions | Buttons, selection | CopyButton, LoadingButton, ConfirmButton, ToggleGroup, DownloadButton |
| Forms | Text, numbers, selection, files, date/time | SearchField, PasswordField, NumberField, Slider, Rating, TagInput, OTPInput, FileUpload, DateField, TimeField |
| Navigation | View controls, wayfinding, commands | SegmentedControl, Stepper, PageNavigator, TableOfContents, CommandPalette |
| Data display | Tables, metrics, activity, collections, states | DataTable, StatCard, DescriptionList, Timeline, ActivityFeed, TreeView, Calendar, EmptyState, KeyValueEditor, MetricBar |
| Feedback | Messages, progress | InlineNotice, Banner, Spinner, CircularProgress, Countdown |
| Layout | Structure | AspectRatio, Container, Stack, SplitPane, ScrollArea |
| Patterns | Cards, preferences, tasks, collections, content | PricingCard, ProfileCard, SettingsPanel, NotificationInbox, Checklist, FileList, CodeBlock, ReadMore, Disclosure, SearchableList |

The documentation site provides a live example, copyable usage, key props, interaction notes, and related family links for each component. The overview and sidebar search across names, descriptions, categories, and families. Preview width controls constrain the demo surface; resize the actual browser to check viewport-dependent behavior.

## API conventions

- Every component exports its `ComponentNameProps` type. All 50 forward a ref to their root `HTMLDivElement`, except LoadingButton, whose ref targets the button. To focus a field through its wrapper ref, use `ref.current?.querySelector('input')?.focus()`.
- Components with editable selections support `value`, `defaultValue`, and `onValueChange` when applicable. A controlled value changes only when the caller updates it. Callers own persistence and remote operations.
- Components accept `className` and `style` on their root; native field props on PasswordField, DateField, and TimeField target the input, while className targets the wrapper. Layout components and LoadingButton accept their native HTML attributes.
- Use stable unique IDs/values for collections. NumberField and Slider require a finite `min <= max` and a positive step. Page sizes and calendar date strings should be valid; calendar dates use local `YYYY-MM-DD` values.
- Prefer semantic native controls: radios for exclusive selection, checkboxes for toggles, details for disclosures, native date/time/file pickers, progress for tasks and meter for measurements.
- FileUpload selects and validates local files; it does not upload them. PricingCard and ProfileCard accept caller-owned action slots. DownloadButton creates a local file from text. The demos use local state, not a backend.
- CommandPalette uses native dialog focus containment and Escape handling, a searchable listbox, arrow navigation and trigger focus restoration. TreeView deliberately uses nested disclosures rather than claiming the full ARIA tree interaction model.
- DataTable supports string/number records, client-side filtering, sorting and pagination. It is not a virtualized enterprise grid. Calendar is a single-date month picker, not a range picker.
- Countdown starts explicitly, supports pause/reset, and uses elapsed wall time while running. Updating `seconds` changes the reset duration; remount to start a new timer instance.

## Visual behavior

Black, white and neutral grays; no colored status fills. Most new actions are at least 40px high, text fields 44px. Focus rings remain visible, disabled controls remain distinct, and motion respects `prefers-reduced-motion`. Panels reflow on small screens; long code and tables scroll inside their own regions. The optional theme also supports system forced colors.

The original semantic tone names (`mint`, `accent`, `success`, etc.) remain supported, but now use neutral default values. Applications can override tokens intentionally; see [Design system](./DESIGN-SYSTEM.md).

## Validation

Run `pnpm smoke`, `pnpm --filter vite-example exec tsc --noEmit`, `pnpm --filter vite-example build`, and `node scripts/check-exports.mjs`. With Playwright installed and the docs preview on port 4173, run `node scripts/browser-collection.mjs`. Set `PREVIEW_URL` and `CHROMIUM_PATH` for another local preview or browser binary.

The browser suite covers all 76 routes at 320, 390, 768 and 1440px, overflow, catalog filtering, command dialog behavior, focus restoration, radio keyboard selection, password visibility, file selection and countdown controls. Unit tests cover controlled ownership, bounds, clipboard failure, tag limits, file rejection, calendar bounds, sorting/filtering, notifications and timer cleanup. Automated Chromium and accessibility checks do not replace a manual screen-reader or Safari/Firefox review.
