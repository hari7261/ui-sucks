# Visual system

The default components share a restrained, neutral visual system, not a theme applied only to the documentation site. Defaults work with no CSS import. No gradients, glass effects, decorative motion, or oversized rounded controls.

The normal control height is 36px; small and large buttons provide 30px and 44px options. Borders, radii and typography are shared; overlays use a modest shadow. Circular avatars and switch tracks retain their functional shapes.

## Theme tokens

Set custom properties on an ancestor:
```css
:root {
  --ui-text: #202124;
  --ui-muted: #5c6169;
  --ui-surface: #ffffff;
  --ui-subtle-surface: #f1f2f4;
  --ui-border: #c9ccd1;
  --ui-accent: #294fbd;
  --ui-on-accent: #ffffff;
  --ui-selection: #e8eefc;
  --ui-selected-text: #2348a9;
  --ui-radius: 6px;
}
```

Use style overrides where native props are supported. Accordion, Combobox, Tooltip, Popover, DropdownMenu and Drawer support unstyled to replace their baseline using existing class props; Drawer retains essential placement geometry. Existing glass variant/tone identifiers remain for compatibility, but no longer imply transparency.

Browser focus indicators remain enabled. Test custom colors for contrast and focus visibility. Menus, comboboxes, popovers and tooltips use viewport-aware positioning and update on scrolling, resize and content changes. They flip above when appropriate. Fixed-position layers inside transformed or clipped ancestors may still require custom placement; nested floating layers are not yet supported. Interaction motion respects reduced-motion preferences. Full assistive-technology and cross-browser visual verification remain limitations.
