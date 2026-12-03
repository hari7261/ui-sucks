# Visual system

The default components share a restrained, neutral visual system, not a theme applied only to the documentation site. Existing primitive defaults work with no CSS import. The 50-component collection uses the opt-in `ui-sucks/styles.css` theme. See [the collection guide](./COLLECTION.md). No gradients, glass effects, decorative motion, or oversized rounded controls.

The normal control height is 36px; small and large buttons provide 30px and 44px options. Borders, radii and typography are shared; overlays use a modest shadow. Circular avatars and switch tracks retain their functional shapes.

## Theme tokens

Set custom properties on an ancestor:
```css
:root {
  --ui-text: #171717;
  --ui-muted: #666666;
  --ui-surface: #ffffff;
  --ui-subtle-surface: #f5f5f5;
  --ui-border: #dddddd;
  --ui-accent: #171717;
  --ui-on-accent: #ffffff;
  --ui-selection: #f0f0f0;
  --ui-selected-text: #171717;
  --ui-radius: 8px;
}
```

Use style overrides where native props are supported. Accordion, Combobox, Tooltip, Popover, DropdownMenu and Drawer support unstyled to replace their baseline using existing class props; Drawer retains essential placement geometry. Existing glass variant/tone identifiers remain for compatibility, but no longer imply transparency.

Browser focus indicators remain enabled. Test custom colors for contrast and focus visibility. Menus, comboboxes, popovers and tooltips use viewport-aware positioning and update on scrolling, resize and content changes. They flip above when appropriate. Fixed-position layers inside transformed or clipped ancestors may still require custom placement; nested floating layers are not yet supported. Interaction motion respects reduced-motion preferences. Full assistive-technology and cross-browser visual verification remain limitations.

Collection surfaces also accept `--ui-raised` (default `#f5f5f5`). New components have 8px controls and 12px panels, with 40–44px action/field heights. Styles remain scoped to `.us`.
