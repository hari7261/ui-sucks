# Accordion (proposed v0.3.0)

Import from `ui-sucks` or `ui-sucks/accordion`.

```tsx
import { Accordion } from 'ui-sucks/accordion';

<Accordion
  defaultValue={['shipping']}
  items={[
    { value: 'shipping', title: 'Shipping', content: 'Ships in two days.' },
    { value: 'returns', title: 'Returns', content: 'Return within 30 days.' },
  ]}
/>;
```

Each item has a unique stable string `value`, non-interactive `title` content, `content`, and optional `disabled`.
Pass `value` with `onValueChange` for controlled state, or `defaultValue` for uncontrolled state.
Use `multiple` to expand several panels; `collapsible={false}` prevents closing the last expanded panel (it does not automatically open one initially).
Use `headingLevel` to fit the document outline, and `triggerClassName` / `panelClassName` to style elements.
Enter/Space activate the native trigger. Up/Down wrap around enabled triggers; Home/End move to the first/last enabled trigger. Panels remain mounted and are hidden when collapsed.

Pass `unstyled` to disable default styling while preserving behavior.
