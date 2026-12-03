# v0.3.0 primitives (proposed)

The components use native controls and semantic markup. New primitives use a restrained semantic token baseline without gradients or translucent surfaces. Pass unstyled to replace the baseline with your own classes. See DESIGN-SYSTEM.md. Existing exports retain their APIs; Progress and Skeleton now use solid color tokens.

## Combobox

```tsx
<Combobox label="Country" name="country" options={[
  { value: 'in', label: 'India' }, { value: 'jp', label: 'Japan' }
]} onValueChange={setCountry} />
```

Use unique option values, a visible label, `value` / `defaultValue`, and `onValueChange`. Arrow keys navigate filtered results, Enter selects, Escape dismisses, Tab exits. The selected value is submitted through the optional name. Free-form values are not supported. Use inputClassName, listClassName and optionClassName for layout and appearance.

## Tooltip

```tsx
<Tooltip trigger="Help" content="Your changes are saved locally." delay={300} />
```

The trigger renders a native button. Pass text or non-interactive markup only. Hover and focus expose the description; Escape dismisses it. Tooltip content must not contain interactive controls. Style via triggerClassName and contentClassName.

## Popover

```tsx
<Popover trigger="Filters" label="Filter options">
  <label><input type="checkbox" /> In stock</label>
</Popover>
```

Non-modal dialog with focus entry, Escape and outside dismissal. Use open/defaultOpen/onOpenChange to manage state and triggerClassName/contentClassName for layout. Default placement is below the trigger; collision-aware placement and nested portalled layers are not provided.

## DropdownMenu

```tsx
<DropdownMenu trigger="Actions" items={[
  { value: 'edit', label: 'Edit' }, { value: 'archive', label: 'Archive' }
]} onSelect={handleAction} />
```

Arrow keys, Home/End, single-character search, Escape and native button activation. Disabled options are skipped. Use unique item values. Controlled open state and class names are supported. Single-level action menus only.

## Drawer

```tsx
<Drawer trigger="Settings" title="Settings" side="right">
  <label>Name <input name="name" /></label>
</Drawer>
```

Native modal dialog uses browser top-layer focus containment and inert background behavior. Modern browsers supporting showModal are required. Supports left/right/top/bottom, controlled or uncontrolled open state, closeLabel and CSS class names. No custom animation or backdrop styling is imposed. Escape and the close button dismiss. Use the native ::backdrop selector if needed.

Each new primitive has its own package entry point (e.g. ui-sucks/combobox) and is also exported from ui-sucks. Nested overlays, assistive-technology interoperability and actual browser interaction require additional manual testing before claiming full accessibility compliance.
