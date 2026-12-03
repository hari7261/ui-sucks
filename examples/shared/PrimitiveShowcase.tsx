'use client';

import * as React from 'react';
import { Accordion, Combobox, Tooltip, Popover, DropdownMenu, Drawer } from 'ui-sucks';

export function PrimitiveShowcase() {
  const [country, setCountry] = React.useState('');
  const [action, setAction] = React.useState('No action selected');
  const [inStock, setInStock] = React.useState(false);
  return (
    <section className="primitive-showcase" aria-labelledby="primitive-showcase-title">
      <header className="primitive-heading">
        <p>Component workshop / v0.3</p>
        <h2 id="primitive-showcase-title">Six primitives. One consistent interaction model.</h2>
        <p>Use a keyboard or pointer. The examples exercise real state, not simulated controls.</p>
      </header>
      <div className="primitive-row">
        <div><h3>01 / Accordion</h3><p>Disclosure and keyboard navigation</p></div>
        <Accordion items={[
          {value:'shipping',title:'Shipping',content:'Orders are dispatched in two business days.'},
          {value:'returns',title:'Returns',content:'Return unused items within 30 days.'},
        ]} defaultValue={['shipping']} className="primitive-accordion" triggerClassName="primitive-control" panelClassName="primitive-panel" />
      </div>
      <div className="primitive-row">
        <div><h3>02 / Combobox</h3><p>Search and select a defined value</p></div>
        <div>
          <Combobox label="Country" value={country} onValueChange={setCountry} options={[
            {value:'in',label:'India'},{value:'jp',label:'Japan'},{value:'sg',label:'Singapore'},
          ]} placeholder="Find a country" className="primitive-field" inputClassName="primitive-input"
            listClassName="primitive-options" optionClassName="primitive-option" />
          <output className="primitive-output">Selected code: {country || 'None'}</output>
        </div>
      </div>
      <div className="primitive-row">
        <div><h3>03 / Tooltip</h3><p>Context on hover or focus</p></div>
        <Tooltip trigger="Retention policy" content="Records are retained for 90 days." className="primitive-anchor"
          triggerClassName="primitive-control" contentClassName="primitive-tooltip" />
      </div>
      <div className="primitive-row">
        <div><h3>04 / Popover</h3><p>Non-modal editing panel</p></div>
        <Popover trigger="Filters" label="Inventory filters" className="primitive-anchor" triggerClassName="primitive-control" contentClassName="primitive-flyout">
          <label><input type="checkbox" checked={inStock} onChange={event => setInStock(event.target.checked)} /> In stock only</label>
        </Popover>
      </div>
      <div className="primitive-row">
        <div><h3>05 / Dropdown menu</h3><p>Keyboard-driven actions</p></div>
        <div>
          <DropdownMenu trigger="Choose action" items={[
            {value:'Edit',label:'Edit'},{value:'Archive',label:'Archive'},{value:'Delete',label:'Delete',disabled:true},
          ]} onSelect={setAction} className="primitive-anchor" triggerClassName="primitive-control"
            menuClassName="primitive-options" itemClassName="primitive-option" />
          <output aria-live="polite" className="primitive-output">{action}</output>
        </div>
      </div>
      <div className="primitive-row">
        <div><h3>06 / Drawer</h3><p>Native modal side panel</p></div>
        <Drawer trigger="Open preferences" title="Preferences" triggerClassName="primitive-control"
          className="primitive-drawer" closeClassName="primitive-control">
          <p>Manage display and inventory settings.</p>
          <label className="primitive-field">Display name<input className="primitive-input" name="display-name" /></label>
        </Drawer>
      </div>
    </section>
  );
}
