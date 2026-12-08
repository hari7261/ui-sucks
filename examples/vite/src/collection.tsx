import * as React from 'react';
import * as UI from 'ui-sucks';
import type { Entry } from './catalog';
const options = [
  { value: 'design', label: 'Design' },
  { value: 'develop', label: 'Develop' },
  { value: 'ship', label: 'Ship' },
];
const people = [
  { name: 'Alex Morgan', role: 'Designer', projects: 12 },
  { name: 'Sam Lee', role: 'Engineer', projects: 8 },
  { name: 'Riley Chen', role: 'Founder', projects: 16 },
  { name: 'Jordan Park', role: 'Designer', projects: 6 },
  { name: 'Kai Taylor', role: 'Engineer', projects: 11 },
  { name: 'Charlie Kim', role: 'Researcher', projects: 4 },
];
function AsyncDemo() {
  const [loading, setLoading] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout>>();
  React.useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <UI.LoadingButton
      loading={loading}
      onClick={() => {
        setLoading(true);
        timer.current = setTimeout(() => {
          setLoading(false);
          setSaved(true);
        }, 1200);
      }}
    >
      {saved ? '✓ Changes saved' : 'Save changes'}
    </UI.LoadingButton>
  );
}
function ConfirmDemo() {
  const [done, setDone] = React.useState(false);
  return (
    <>
      <UI.ConfirmButton onConfirm={() => setDone(true)}>Archive project</UI.ConfirmButton>
      <span role="status">{done ? 'Project archived.' : ''}</span>
    </>
  );
}
function CommandDemo() {
  const [action, setAction] = React.useState('');
  return (
    <>
      <UI.CommandPalette
        commands={[
          {
            id: 'new',
            label: 'Create a new project',
            onSelect: () => setAction('New project selected'),
          },
          {
            id: 'search',
            label: 'Search your workspace',
            onSelect: () => setAction('Workspace search selected'),
          },
          {
            id: 'invite',
            label: 'Invite a teammate',
            onSelect: () => setAction('Invite selected'),
          },
        ]}
      />
      <span role="status">{action}</span>
    </>
  );
}
function StepDemo() {
  const [step, setStep] = React.useState(1);
  return (
    <>
      <UI.Stepper
        steps={['Workspace', 'Preferences', 'Ready']}
        current={step}
        onStepChange={setStep}
      />
      <UI.Button onClick={() => setStep((s) => (s + 1) % 3)}>
        {step === 2 ? 'Start again' : 'Continue'}
      </UI.Button>
    </>
  );
}
function FilesDemo() {
  const [files, setFiles] = React.useState([
    { id: '1', name: 'Brand guidelines.pdf', size: '2.4 MB' },
    { id: '2', name: 'Component inventory.fig', size: '840 KB' },
  ]);
  return (
    <UI.FileList files={files} onRemove={(id) => setFiles(files.filter((f) => f.id !== id))} />
  );
}
function PricingDemo() {
  const [selected, setSelected] = React.useState(false);
  return (
    <UI.PricingCard
      name="Studio"
      price="$24"
      description="A little more room for your next big idea."
      features={['Unlimited projects', 'Shared component library', 'Priority support']}
      featured
      action={
        <UI.Button onClick={() => setSelected(true)}>
          {selected ? 'Studio plan selected' : 'Choose Studio →'}
        </UI.Button>
      }
    />
  );
}
function ProfileDemo() {
  const [following, setFollowing] = React.useState(false);
  return (
    <UI.ProfileCard
      name="Alex Morgan"
      subtitle="Product designer"
      bio="Making digital spaces feel a little more human."
      details={[
        { label: 'Projects', value: '24' },
        { label: 'Following', value: '128' },
      ]}
      action={
        <UI.Button toggle pressed={following} onPressedChange={setFollowing}>
          {following ? 'Following' : 'Follow Alex'}
        </UI.Button>
      }
    />
  );
}
function EmptyDemo() {
  const [created, setCreated] = React.useState(false);
  return created ? (
    <UI.InlineNotice title="Your first project is ready" tone="success">
      You can now add your content.
    </UI.InlineNotice>
  ) : (
    <UI.EmptyState
      title="A fresh start"
      description="Your next great idea belongs here. Create a project to get started."
      action={<UI.Button onClick={() => setCreated(true)}>+ Create project</UI.Button>}
    />
  );
}
const panel = (title: string, body: string) => (
  <div className="sample-panel">
    <span className="sample-icon">◧</span>
    <strong>{title}</strong>
    <p>{body}</p>
  </div>
);
// Each entry describes one exported component, not a cosmetic variation.
function entry(
  name: string,
  group: string,
  description: string,
  code: string,
  preview: () => React.ReactElement,
  api: Entry['api'],
  behavior: string,
  family: string,
): Entry {
  return {
    id: name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase(),
    name: name.replace(/([a-z])([A-Z])/g, '$1 $2'),
    group,
    since: '0.4.0',
    description,
    imports: name,
    code,
    preview,
    api,
    behavior,
    family,
  };
}
const controlled = [
  ['value / defaultValue', 'see TypeScript', 'Controlled value or initial local state'],
  ['onValueChange', '(value) => void', 'Receive updates'],
] as const;
function StudioButtonDemo() {
  const [selected, setSelected] = React.useState('');
  const groups = ['Tactile', 'Editorial', 'Frames', 'Shapes', 'Fill', 'Motion'];
  return <div style={{width:'100%',display:'grid',gap:24}}>
    {groups.map((group,index) => <section key={group} style={{minWidth:0}}>
      <h3 style={{fontSize:13,borderBottom:'1px solid var(--ui-border, #ddd)',paddingBottom:8}}>{group}</h3>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,145px),1fr))',gap:12,paddingTop:12}}>
        {UI.studioButtonVariants.slice(index*6,index*6+6).map(variant => <UI.StudioButton key={variant} variant={variant} aria-label={variant} onClick={()=>setSelected(variant)}>{variant === 'circle-action' ? '+' : variant.replace(/-/g,' ')}</UI.StudioButton>)}
      </div>
    </section>)}
    <p role="status">{selected ? 'Activated: '+selected : 'Select a button to test its action.'}</p>
  </div>;
}
export const collection: Entry[] = [
  entry('StudioButton','Actions','35 tactile, editorial and motion button treatments.','<StudioButton variant="keyboard">Confirm booking</StudioButton>',()=> <StudioButtonDemo />, [['variant','StudioButtonVariant','35 visual treatments'],['onClick','MouseEventHandler','Native button action']], 'Native button semantics, disabled states and reduced motion.', 'Buttons'),
  entry(
    'ExpandableProductCard',
    'Data display',
    'An industrial product card with expandable technical specifications.',
    '<ExpandableProductCard title="Series 9" heading="Forged durability" description="Precision milled steel." specifications={[{label:"Hardness",value:58,unit:"HRC"}]} />',
    () => (
      <UI.ExpandableProductCard
        title="steel | series-9"
        badge="titanium"
        heading="forged durability"
        description="Precision-milled and hand-finished to achieve a uniform, low-reflection surface."
        image={{
          src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%233a3a3a'/%3E%3Cpath d='M120 80 L280 80 L320 160 L280 240 L120 240 L80 160 Z' fill='%235a5a5a'/%3E%3Ccircle cx='200' cy='150' r='45' fill='%232a2a2a' stroke='%238a8a8a' stroke-width='3'/%3E%3Ccircle cx='200' cy='150' r='22' fill='%234d4d4d' stroke='%23aaaaaa' stroke-width='2'/%3E%3Cpath d='M200 105V195 M155 150H245' stroke='%23999999' stroke-width='4'/%3E%3C/svg%3E",
          alt: 'Machined steel core diagram',
          caption: 'fig 1. — machined steel core',
        }}
        metadata={[{label:'Finish',value:'brushed'},{label:'Grade',value:'316L'},{label:'Origin',value:'Sweden'},{label:'Weight',value:2.4,unit:'kg'}]}
        specifications={[{label:'Tensile strength',value:1450,unit:'MPa'},{label:'Hardness',value:58,unit:'HRC'},{label:'Operating temp',value:'−40 to 180',unit:'°C'},{label:'Coating',value:'DLC',unit:'(black)'},{label:'Tolerance',value:'±0.02',unit:'mm'},{label:'Warranty',value:10,unit:'years'}]}
      />
    ),
    [['title / heading', 'string', 'Product and details headings'], ['image', '{src, alt, caption?}', 'Optional product illustration'], ['metadata / specifications', 'ProductSpecification[]', 'Product attributes'], ['open / defaultOpen', 'boolean', 'Controlled or initial expansion'], ['onOpenChange', '(open: boolean) => void', 'Expansion updates']],
    'Native button keyboard activation, named details region, responsive layout and reduced-motion support.',
    'Product cards',
  ),

  entry(
    'NewsletterSignup',
    'Forms',
    'A terminal-inspired newsletter signup with asynchronous feedback.',
    '<NewsletterSignup onSubscribe={subscribe} />',
    () => <UI.NewsletterSignup onSubscribe={() => Promise.resolve()} description="Preview only. No email is sent or stored." />,
    [['onSubscribe', '(email: string) => void | Promise<void>', 'Connect your subscription service'], ['title', 'ReactNode', 'Headline'], ['description', 'string', 'Supporting copy']],
    'Native email validation, pending state and accessible success or error feedback. Preview uses a local callback only.',
    'Newsletter',
  ),
  entry(
    'CopyButton',
    'Actions',
    'One click to copy, with honest success and failure feedback.',
    '<CopyButton value="npm install ui-sucks" />',
    () => <UI.CopyButton value="npm install ui-sucks" label="Copy install command" />,
    [
      ['value', 'string', 'Text written to clipboard'],
      ['label', 'string', 'Visible button label'],
    ],
    'Uses the Clipboard API. Reports denied access without claiming success. Feedback resets after 2.5 seconds.',
    'Buttons',
  ),
  entry(
    'LoadingButton',
    'Actions',
    'An action that stays steady while work is in progress.',
    '<LoadingButton loading={saving} onClick={save}>Save changes</LoadingButton>',
    AsyncDemo,
    [
      ['loading', 'boolean', 'Disable repeated activation and expose aria-busy'],
      ['loadingLabel', 'string', 'Text during loading'],
    ],
    'Native button behavior. The parent owns the asynchronous operation; the preview simulates a save.',
    'Buttons',
  ),
  entry(
    'ConfirmButton',
    'Actions',
    'A deliberate second step for consequential actions.',
    '<ConfirmButton onConfirm={archive}>Archive project</ConfirmButton>',
    ConfirmDemo,
    [
      ['onConfirm', '() => void', 'Runs only after the second activation'],
      ['confirmLabel', 'string', 'Confirmation text'],
    ],
    'First activation arms the button. A second confirms; Cancel or Escape disarms it.',
    'Buttons',
  ),
  entry(
    'ToggleGroup',
    'Actions',
    'Select several tools without losing context.',
    '<ToggleGroup label="Tools" options={[{value:"grid",label:"Grid"}]} />',
    () => (
      <UI.ToggleGroup
        label="Tools"
        options={[
          { value: 'grid', label: '▦ Grid' },
          { value: 'rulers', label: '⌑ Rulers' },
          { value: 'snap', label: '⊞ Snap' },
        ]}
        defaultValue={['grid']}
      />
    ),
    [...controlled, ['options', 'Choice[]', 'Values, labels and optional disabled states']],
    'Independent toggle buttons expose aria-pressed. Tab moves between tools, Space toggles.',
    'Selection',
  ),
  entry(
    'DownloadButton',
    'Actions',
    'Create a downloadable file from text, right in the browser.',
    '<DownloadButton content="Hello world" filename="hello.txt" />',
    () => (
      <UI.DownloadButton
        content="# Workspace notes\n\nMake something thoughtful."
        filename="notes.md"
        label="Download notes"
      />
    ),
    [
      ['content / filename', 'string', 'File contents and download name'],
      ['mimeType', 'string', 'Defaults to text/plain'],
    ],
    'Creates a Blob URL on activation and revokes it afterward. Download handling follows browser settings.',
    'Buttons',
  ),
  entry(
    'SearchField',
    'Forms',
    'A focused search field with an accessible clear action.',
    '<SearchField label="Search library" onValueChange={setQuery} />',
    () => (
      <UI.SearchField label="Search your workspace" placeholder="Projects, people, or files…" />
    ),
    [...controlled, ['label', 'string', 'Visible field name']],
    'Native search input. Clear restores input focus. Supports disabled and form name.',
    'Text inputs',
  ),
  entry(
    'PasswordField',
    'Forms',
    'Keep secrets private, with an explicit reveal control.',
    '<PasswordField label="Password" autoComplete="new-password" />',
    () => (
      <UI.PasswordField
        label="Password"
        defaultValue="thoughtful-design"
        hint="Use at least 12 characters."
        autoComplete="new-password"
      />
    ),
    [
      ['label / hint', 'string', 'Visible label and guidance'],
      ['native input props', 'InputHTMLAttributes', 'Validation, name, value, disabled'],
    ],
    'Show/Hide switches input type without changing the value. The button never submits the form.',
    'Text inputs',
  ),
  entry(
    'NumberField',
    'Forms',
    'Precise numeric input with bounded increment controls.',
    '<NumberField label="Seats" min={1} max={20} defaultValue={3} />',
    () => <UI.NumberField label="Team seats" min={1} max={20} defaultValue={3} />,
    [...controlled, ['min / max / step', 'number', 'Bounds and increment']],
    'Native number input plus named decrease/increase buttons. Values clamp to bounds.',
    'Numeric inputs',
  ),
  entry(
    'Slider',
    'Forms',
    'Adjust a value with a clear scale and live readout.',
    '<Slider label="Volume" unit="%" defaultValue={60} />',
    () => <UI.Slider label="Preview scale" defaultValue={75} unit="%" />,
    [...controlled, ['min / max / step / unit', 'number / string', 'Range and display unit']],
    'Native range keyboard support: arrows and Home/End. The output reflects the current value.',
    'Numeric inputs',
  ),
  entry(
    'Rating',
    'Forms',
    'A simple, keyboard-friendly way to capture a rating.',
    '<Rating label="How was your experience?" defaultValue={4} />',
    () => <UI.Rating label="How was your experience?" defaultValue={4} />,
    [...controlled, ['max', 'number', 'One to ten choices']],
    'A native radio group supports arrow navigation and form submission. Every star has a numeric label.',
    'Selection',
  ),
  entry(
    'TagInput',
    'Forms',
    'Turn freeform labels into a manageable collection.',
    '<TagInput label="Topics" defaultValue={["Design"]} />',
    () => <UI.TagInput label="Project tags" defaultValue={['Design', 'Components']} maxTags={6} />,
    [
      ...controlled,
      ['maxTags', 'number', 'Maximum tag count'],
      ['name', 'string', 'Submit each tag as a repeated form value'],
    ],
    'Enter adds a trimmed, unique tag. Each tag has a named remove button. Composition input is respected.',
    'Text inputs',
  ),
  entry(
    'OTPInput',
    'Forms',
    'A verification field that supports paste and autofill.',
    '<OTPInput label="Verification code" length={6} onComplete={verify} />',
    () => <UI.OTPInput label="Verification code" length={6} />,
    [
      ...controlled,
      ['length', 'number', 'One to twelve digits'],
      ['onComplete', '(code: string) => void', 'Called when all digits are entered'],
    ],
    'A single native input preserves paste, selection, and one-time-code autofill. Non-digits are stripped.',
    'Text inputs',
  ),
  entry(
    'FileUpload',
    'Forms',
    'A restrained drop zone with file validation built in.',
    '<FileUpload label="Attach files" accept=".pdf,.txt" multiple onFilesChange={setFiles} />',
    () => <UI.FileUpload label="Add your documents" accept=".pdf,.txt,.md" multiple />,
    [
      ['accept', 'string', 'Extensions and MIME types'],
      ['maxSize', 'number', 'Bytes per file; defaults to 10 MB'],
      ['onFilesChange', '(files: File[]) => void', 'Accepted files'],
    ],
    'Keyboard-accessible native picker and drag/drop use the same validation. File selection is local; no network upload is performed.',
    'File inputs',
  ),
  entry(
    'DateField',
    'Forms',
    'A familiar date picker that works with your device.',
    '<DateField label="Start date" min="2026-01-01" />',
    () => <UI.DateField label="Project start" defaultValue="2026-12-03" />,
    [
      ['label', 'string', 'Visible field name'],
      ['native input props', 'InputHTMLAttributes', 'min, max, required, name, value'],
    ],
    'Native date input retains browser validation and platform picker behavior.',
    'Date & time',
  ),
  entry(
    'TimeField',
    'Forms',
    'Choose a time without a custom picker getting in the way.',
    '<TimeField label="Reminder time" step={900} />',
    () => <UI.TimeField label="Daily reminder" defaultValue="09:30" step={900} />,
    [
      ['label', 'string', 'Visible field name'],
      ['native input props', 'InputHTMLAttributes', 'min, max, step, required, name'],
    ],
    'Native time input supports device pickers and keyboard editing.',
    'Date & time',
  ),
  entry(
    'SegmentedControl',
    'Navigation',
    'Switch between a small set of mutually exclusive views.',
    '<SegmentedControl label="View" options={[{value:"list",label:"List"},{value:"grid",label:"Grid"}]} defaultValue="list" />',
    () => <UI.SegmentedControl label="Workspace view" options={options} defaultValue="design" />,
    [...controlled, ['options', 'Choice[]', 'Selection options']],
    'Native radio group with arrow navigation, disabled choices and form support.',
    'View controls',
  ),
  entry(
    'Stepper',
    'Navigation',
    'Show where you are and revisit completed steps.',
    '<Stepper steps={["Details","Review","Done"]} current={1} onStepChange={setStep} />',
    StepDemo,
    [
      ['steps', 'string[]', 'Ordered step labels'],
      ['current', 'number', 'Zero-based active step'],
      ['onStepChange', '(step: number) => void', 'Revisit current or previous steps'],
    ],
    'Current step uses aria-current. Future steps are unavailable until the parent advances.',
    'Wayfinding',
  ),
  entry(
    'PageNavigator',
    'Navigation',
    'Compact pagination that respects the first and last page.',
    '<PageNavigator totalPages={12} onValueChange={setPage} />',
    () => <UI.PageNavigator totalPages={12} />,
    [...controlled, ['totalPages', 'number', 'Page count, minimum one']],
    'Previous and Next disable at boundaries. Page updates are announced politely.',
    'Wayfinding',
  ),
  entry(
    'TableOfContents',
    'Navigation',
    'A quiet guide to the sections on a long page.',
    '<TableOfContents items={[{id:"usage",label:"Usage"},{id:"api",label:"API"}]} />',
    () => (
      <UI.TableOfContents
        items={[
          { id: 'preview', label: 'Interactive preview' },
          { id: 'usage', label: 'Usage' },
          { id: 'api', label: 'API reference' },
        ]}
      />
    ),
    [
      ['items', '{id, label}[]', 'Existing section IDs'],
      ['activeId', 'string', 'Optional active section override'],
    ],
    'Tracks visible sections with IntersectionObserver. Links scroll and focus the destination, respecting reduced motion.',
    'Wayfinding',
  ),
  entry(
    'CommandPalette',
    'Navigation',
    'Quickly find and run the actions that matter.',
    '<CommandPalette commands={[{id:"new",label:"New project",onSelect:createProject}]} />',
    CommandDemo,
    [
      ['commands', 'Command[]', 'Named actions with callbacks and optional disabled state'],
      ['triggerLabel / label', 'string', 'Trigger and dialog names'],
    ],
    'Native modal dialog traps focus; Escape closes and restores the trigger. Arrow keys navigate filtered actions and Enter executes.',
    'Command menus',
  ),
  entry(
    'DataTable',
    'Data display',
    'Search, sort, and page through real data.',
    '<DataTable caption="Team" columns={[{key:"name",label:"Name"}]} rows={[{name:"Alex"}]} />',
    () => (
      <UI.DataTable
        caption="Workspace members"
        columns={[
          { key: 'name', label: 'Member' },
          { key: 'role', label: 'Role' },
          { key: 'projects', label: 'Projects', numeric: true },
        ]}
        rows={people}
        pageSize={4}
      />
    ),
    [
      ['columns', 'DataColumn[]', 'Keys and labels'],
      ['rows', 'Record<string, string | number>[]', 'Display data'],
      ['pageSize', 'number', 'Rows per page'],
    ],
    'Column buttons toggle sorting and expose aria-sort. Search resets pagination; narrow screens scroll inside the table.',
    'Tables & records',
  ),
  entry(
    'StatCard',
    'Data display',
    'One key metric, a little context, and a quiet trend.',
    '<StatCard label="Revenue" value="$24,680" change="+12.8%" trend={[4,8,6,12]} />',
    () => (
      <UI.StatCard
        label="Monthly revenue"
        value="$24,680"
        change="→ 12.8%"
        description="Compared with last month"
        trend={[8, 12, 10, 18, 15, 22, 20, 28, 25, 34]}
      />
    ),
    [
      ['label / value / change', 'string', 'Metric and contextual text'],
      ['trend', 'number[]', 'Optional decorative sparkline'],
    ],
    'The value and change are text. The sparkline is decorative; use description for a textual trend summary.',
    'Metrics',
  ),
  entry(
    'DescriptionList',
    'Data display',
    'Well-aligned labels and values for the important details.',
    '<DescriptionList items={[{label:"Status",value:"Active"}]} />',
    () => (
      <UI.DescriptionList
        items={[
          { label: 'Workspace', value: 'Studio North' },
          { label: 'Plan', value: 'Professional' },
          { label: 'Next invoice', value: 'January 3, 2027' },
          { label: 'Billing email', value: 'hello@studio.example' },
        ]}
      />
    ),
    [['items', '{label, value}[]', 'Labels and React content']],
    'Semantic description list. Columns stack on small screens.',
    'Tables & records',
  ),
  entry(
    'Timeline',
    'Data display',
    'Make a sequence of milestones easy to follow.',
    '<Timeline items={[{id:"1",title:"Project created",complete:true}]} />',
    () => (
      <UI.Timeline
        items={[
          {
            id: '1',
            title: 'Project created',
            description: 'Your workspace is ready.',
            date: 'December 1',
            complete: true,
          },
          {
            id: '2',
            title: 'Design reviewed',
            description: 'All feedback has been addressed.',
            date: 'December 2',
            complete: true,
          },
          {
            id: '3',
            title: 'Ready to launch',
            description: 'One final check before going live.',
            date: 'Next step',
          },
        ]}
      />
    ),
    [['items', 'TimelineItem[]', 'Milestones with optional date, description and completion']],
    'An ordered list communicates sequence; completion has a textual accessible label.',
    'Activity',
  ),
  entry(
    'ActivityFeed',
    'Data display',
    'Recent team activity with a progressive reveal.',
    '<ActivityFeed items={[{id:"1",actor:"Alex",action:"created a project",time:"Just now"}]} />',
    () => (
      <UI.ActivityFeed
        limit={2}
        items={[
          {
            id: '1',
            actor: 'Alex Morgan',
            action: 'updated the design system',
            time: '12 minutes ago',
          },
          {
            id: '2',
            actor: 'Sam Lee',
            action: 'published a new component',
            time: '38 minutes ago',
          },
          { id: '3', actor: 'Riley Chen', action: 'joined the workspace', time: 'Yesterday' },
        ]}
      />
    ),
    [
      ['items', '{id, actor, action, time}[]', 'Activity records'],
      ['limit', 'number', 'Initial visible count'],
    ],
    'Show all / Show less exposes expanded state without navigating away.',
    'Activity',
  ),
  entry(
    'TreeView',
    'Data display',
    'Explore nested folders through simple disclosures.',
    '<TreeView label="Files" nodes={[{id:"src",label:"src",children:[{id:"app",label:"App.tsx"}]}]} />',
    () => (
      <UI.TreeView
        label="Project files"
        nodes={[
          {
            id: 'src',
            label: 'src',
            children: [
              {
                id: 'components',
                label: 'components',
                children: [
                  { id: 'button', label: 'Button.tsx' },
                  { id: 'card', label: 'Card.tsx' },
                ],
              },
              { id: 'app', label: 'App.tsx' },
            ],
          },
          { id: 'package', label: 'package.json' },
        ]}
      />
    ),
    [
      ['nodes', 'TreeNode[]', 'Nested nodes with stable IDs'],
      ['onSelect', '(id: string) => void', 'Leaf selection callback'],
    ],
    'Uses nested lists and native disclosures, not ARIA tree semantics. Tab reaches visible controls; Enter/Space expands folders.',
    'Collections',
  ),
  entry(
    'Calendar',
    'Data display',
    'A compact month view with clear date selection.',
    '<Calendar label="Choose a date" onValueChange={setDate} />',
    () => <UI.Calendar initialMonth="2026-12-01" defaultValue="2026-12-03" />,
    [
      ...controlled,
      ['min / max', 'YYYY-MM-DD', 'Inclusive date bounds'],
      ['initialMonth', 'YYYY-MM-DD', 'Initially displayed month'],
    ],
    'Named day buttons expose pressed selection. Arrows move within the month; previous/next controls change months.',
    'Date & time',
  ),
  entry(
    'EmptyState',
    'Data display',
    'An empty space that explains what comes next.',
    '<EmptyState title="No projects yet" description="Create your first project." action={<button>Create</button>} />',
    EmptyDemo,
    [
      ['title / description', 'string', 'Context and next-step guidance'],
      ['action / icon', 'ReactNode', 'Optional content'],
    ],
    'A semantic message with an optional action slot. The preview creates a local example project.',
    'States',
  ),
  entry(
    'KeyValueEditor',
    'Data display',
    'Build a small set of properties without a bulky form.',
    '<KeyValueEditor label="Metadata" defaultValue={[{key:"team",value:"design"}]} />',
    () => (
      <UI.KeyValueEditor
        label="Project metadata"
        defaultValue={[
          { key: 'team', value: 'Design' },
          { key: 'version', value: '1.0' },
        ]}
      />
    ),
    [...controlled, ['label', 'string', 'Editor label']],
    'Add, edit and remove rows. Each field and remove action has an indexed accessible name.',
    'Tables & records',
  ),
  entry(
    'MetricBar',
    'Data display',
    'Show measured usage against a clear capacity.',
    '<MetricBar label="Storage" value={6.4} max={10} unit=" GB" />',
    () => <UI.MetricBar label="Workspace storage" value={6.4} max={10} unit=" GB" />,
    [
      ['value / max', 'number', 'Current quantity and capacity'],
      ['label / unit', 'string', 'Accessible name and unit'],
    ],
    'Uses the native meter element for a measurement, distinct from task progress. Values clamp to valid bounds.',
    'Metrics',
  ),
  entry(
    'InlineNotice',
    'Feedback',
    'A useful message with a calm visual presence.',
    '<InlineNotice title="Changes saved" tone="success" dismissible>Your settings are up to date.</InlineNotice>',
    () => (
      <UI.InlineNotice title="Everything is up to date" tone="success" dismissible>
        Your changes have been saved to this workspace.
      </UI.InlineNotice>
    ),
    [
      ['title / children', 'string / ReactNode', 'Message content'],
      ['tone', 'info | success | warning', 'Monochrome symbol'],
      ['dismissible', 'boolean', 'Show dismiss control'],
    ],
    'Message content uses a polite status region. Optional dismissal removes the notice and calls onDismiss.',
    'Messages',
  ),
  entry(
    'Banner',
    'Feedback',
    'A compact announcement with room for a next step.',
    '<Banner action={<a href="/updates">Read more</a>}>A new version is available.</Banner>',
    () => (
      <UI.Banner
        action={
          <a href="#/releases" className="us-button">
            What’s new →
          </a>
        }
      >
        A little better, with every release.
      </UI.Banner>
    ),
    [
      ['children / action', 'ReactNode', 'Announcement and optional action'],
      ['onDismiss', '() => void', 'Dismiss callback'],
    ],
    'Named close action removes the banner. Content wraps on narrow screens.',
    'Messages',
  ),
  entry(
    'Spinner',
    'Feedback',
    'A small signal that work is underway.',
    '<Spinner label="Preparing your workspace" />',
    () => <UI.Spinner label="Preparing your workspace" />,
    [
      ['label', 'string', 'Status text'],
      ['size', 'number', 'Indicator size in pixels'],
    ],
    'Status is expressed in text. Rotation stops for reduced-motion preferences.',
    'Progress',
  ),
  entry(
    'CircularProgress',
    'Feedback',
    'A precise progress ring with a readable value.',
    '<CircularProgress label="Setup progress" value={72} />',
    () => <UI.CircularProgress label="Setup progress" value={72} />,
    [
      ['value / max', 'number', 'Progress and upper bound'],
      ['label', 'string', 'Accessible progress name'],
    ],
    'Exposes progressbar bounds and value. Invalid bounds and out-of-range values are normalized.',
    'Progress',
  ),
  entry(
    'Countdown',
    'Feedback',
    'A focused timer with pause, resume, and reset.',
    '<Countdown seconds={90} label="Focus session" onComplete={notify} />',
    () => <UI.Countdown seconds={90} label="Take a moment to focus" />,
    [
      ['seconds', 'number', 'Initial duration'],
      ['onComplete', '() => void', 'Completion callback'],
    ],
    'Timer starts on demand and cleans up its interval. Completion is announced without announcing every tick.',
    'Progress',
  ),
  entry(
    'AspectRatio',
    'Layout',
    'Keep media and preview surfaces in proportion.',
    '<AspectRatio ratio={16/9}>Your media</AspectRatio>',
    () => (
      <UI.AspectRatio ratio={16 / 9}>
        {panel('Room for your ideas', 'A 16:9 canvas that adapts to its container.')}
      </UI.AspectRatio>
    ),
    [
      ['ratio', 'number', 'Width divided by height'],
      ['children', 'ReactNode', 'Media or content'],
    ],
    'CSS aspect-ratio sets proportions. Supply alt text on meaningful child images.',
    'Structure',
  ),
  entry(
    'Container',
    'Layout',
    'Readable content width with fluid side spacing.',
    '<Container maxWidth={960}>Page content</Container>',
    () => (
      <UI.Container maxWidth={460}>
        {panel('A comfortable reading width', 'Consistent margins, from phone to desktop.')}
      </UI.Container>
    ),
    [
      ['maxWidth', 'number', 'Maximum width in pixels'],
      ['native div props', 'HTMLAttributes', 'Content and styling'],
    ],
    'A presentational wrapper; it does not add landmarks or change focus order.',
    'Structure',
  ),
  entry(
    'Stack',
    'Layout',
    'A dependable rhythm for rows and columns.',
    '<Stack direction="horizontal" gap={12}><button>One</button><button>Two</button></Stack>',
    () => (
      <UI.Stack direction="horizontal" gap={12}>
        {['Design', 'Build', 'Refine'].map((s) => (
          <span className="sample-tile" key={s}>
            {s}
          </span>
        ))}
      </UI.Stack>
    ),
    [
      ['direction', 'horizontal | vertical', 'Flow direction'],
      ['gap / align', 'number / string', 'Spacing and alignment'],
    ],
    'Flex items wrap rather than overflow. DOM order is preserved.',
    'Structure',
  ),
  entry(
    'SplitPane',
    'Layout',
    'Two related spaces with an adjustable balance.',
    '<SplitPane primary={<p>Editor</p>} secondary={<p>Preview</p>} />',
    () => (
      <UI.SplitPane
        primary={panel('Editor', 'Your work, in progress.')}
        secondary={panel('Preview', 'See the result unfold.')}
      />
    ),
    [
      ['primary / secondary', 'ReactNode', 'Panel contents'],
      ['defaultRatio', 'number', 'Initial primary width, 25–75%'],
    ],
    'A labeled native range resizes desktop panels. Mobile stacks panels and hides the unnecessary resize control.',
    'Structure',
  ),
  entry(
    'ScrollArea',
    'Layout',
    'Contain long content while keeping the page calm.',
    '<ScrollArea label="Activity" height={200}>Long content</ScrollArea>',
    () => (
      <UI.ScrollArea label="Workspace notes" height={190}>
        {Array.from({ length: 8 }, (_, i) => (
          <p key={i}>{String(i + 1).padStart(2, '0')} — Make every detail feel intentional.</p>
        ))}
      </UI.ScrollArea>
    ),
    [
      ['height', 'number', 'Maximum scroll height'],
      ['label', 'string', 'Region name'],
    ],
    'Focusable region supports keyboard scrolling. Native scroll behavior is preserved.',
    'Structure',
  ),
  entry(
    'PricingCard',
    'Patterns',
    'A clear plan comparison without visual noise.',
    '<PricingCard name="Studio" price="$24" description="For small teams" features={["Unlimited projects"]} action={<button>Choose Studio</button>} />',
    PricingDemo,
    [
      ['name / price / period / description', 'string', 'Plan content'],
      ['features', 'string[]', 'Included benefits'],
      ['action', 'ReactNode', 'Application-owned purchase action'],
    ],
    'Content is presentational. The action slot lets the application own billing; the preview only selects a plan locally.',
    'Cards',
  ),
  entry(
    'ProfileCard',
    'Patterns',
    'A considered introduction to a person or team.',
    '<ProfileCard name="Alex Morgan" subtitle="Designer" bio="Making thoughtful interfaces." />',
    ProfileDemo,
    [
      ['name / subtitle / bio', 'string', 'Identity and biography'],
      ['details', '{label, value}[]', 'Optional profile metrics'],
      ['action', 'ReactNode', 'Follow, message or other action'],
    ],
    'Initials are decorative; the full name is visible. Action behavior belongs to the caller.',
    'Cards',
  ),
  entry(
    'SettingsPanel',
    'Patterns',
    'Preferences with enough context to make a choice.',
    '<SettingsPanel title="Preferences" settings={[{id:"email",label:"Email updates",description:"Weekly workspace summary"}]} />',
    () => (
      <UI.SettingsPanel
        title="Make it yours"
        defaultValue={['updates']}
        settings={[
          { id: 'updates', label: 'Product updates', description: 'A monthly note on what’s new.' },
          {
            id: 'digest',
            label: 'Activity digest',
            description: 'A weekly summary of your workspace.',
          },
          { id: 'focus', label: 'Focus mode', description: 'Keep distractions to a minimum.' },
        ]}
      />
    ),
    [...controlled, ['settings', 'Setting[]', 'Named switches with descriptions']],
    'Native checkbox switches expose checked state and visible labels. The caller owns persistence.',
    'Preferences',
  ),
  entry(
    'NotificationInbox',
    'Patterns',
    'Read, filter, and clear the unread count in one place.',
    '<NotificationInbox items={[{id:"1",title:"Review ready",description:"Your design is ready.",time:"Just now"}]} />',
    () => (
      <UI.NotificationInbox
        items={[
          {
            id: '1',
            title: 'Your review is ready',
            description: 'Alex left feedback on the library.',
            time: '5 minutes ago',
          },
          {
            id: '2',
            title: 'Welcome to Studio',
            description: 'Your workspace is all set up.',
            time: 'Yesterday',
          },
        ]}
      />
    ),
    [...controlled, ['items', 'Notification[]', 'Notifications; value contains read IDs']],
    'Activate an item to mark it read. Filter unread items or mark all read; empty state is explicit.',
    'Activity',
  ),
  entry(
    'Checklist',
    'Patterns',
    'Small, achievable steps toward a larger goal.',
    '<Checklist title="Getting started" items={[{id:"profile",label:"Complete your profile"}]} />',
    () => (
      <UI.Checklist
        title="Your launch checklist"
        defaultValue={['workspace']}
        items={[
          {
            id: 'workspace',
            label: 'Create your workspace',
            description: 'Give your team a place to work.',
          },
          {
            id: 'invite',
            label: 'Invite a teammate',
            description: 'Great work is better together.',
          },
          { id: 'publish', label: 'Publish your first project' },
        ]}
      />
    ),
    [
      ...controlled,
      ['items', '{id, label, description?}[]', 'Tasks; value contains completed IDs'],
    ],
    'Native checkboxes, a progress element, and a completion count stay synchronized.',
    'Tasks',
  ),
  entry(
    'FileList',
    'Patterns',
    'A tidy list of attachments with explicit file actions.',
    '<FileList files={[{id:"1",name:"notes.txt",size:"2 KB"}]} onRemove={removeFile} />',
    FilesDemo,
    [
      ['files', '{id, name, size, href?}[]', 'File metadata and optional download links'],
      ['onRemove', '(id: string) => void', 'Caller updates the files array'],
    ],
    'Downloads are links, removals are named buttons. Removing the last file reveals an empty state.',
    'Collections',
  ),
  entry(
    'CodeBlock',
    'Patterns',
    'Readable snippets with line numbers and a useful copy action.',
    '<CodeBlock filename="App.tsx" code={"<Button>Save</Button>"} />',
    () => (
      <UI.CodeBlock
        filename="welcome.tsx"
        code={
          'import { Button } from "ui-sucks";\n\nexport function Welcome() {\n  return <Button>Make something good →</Button>;\n}'
        }
      />
    ),
    [
      ['code', 'string', 'Exact text to display and copy'],
      ['filename / language', 'string', 'Header label'],
      ['lineNumbers', 'boolean', 'Decorative line numbers'],
    ],
    'Scrollable, selectable plain code. Line numbers are hidden from assistive technology and excluded from copied text.',
    'Content',
  ),
  entry(
    'ReadMore',
    'Patterns',
    'Let readers choose how much detail they need.',
    '<ReadMore text={description} limit={140} />',
    () => (
      <UI.ReadMore
        limit={120}
        text="Good interfaces make complex things feel simple. They give every element room to breathe, every action a clear purpose, and every person a comfortable path forward. That is the thinking behind this collection: thoughtful details, familiar behavior, and the freedom to make it your own."
      />
    ),
    [
      ['text', 'string', 'Full content'],
      ['limit', 'number', 'Collapsed character count'],
    ],
    'Expansion is explicit and exposes aria-expanded and aria-controls. Short text has no redundant toggle.',
    'Content',
  ),
  entry(
    'Disclosure',
    'Patterns',
    'Optional details that open only when you need them.',
    '<Disclosure title="A few more details">Helpful context.</Disclosure>',
    () => (
      <UI.Disclosure title="Made to fit your workflow">
        Every component is built for composition. Bring your own content, connect your data, and
        make the details yours.
      </UI.Disclosure>
    ),
    [
      ['title', 'string', 'Summary text'],
      ['defaultOpen', 'boolean', 'Initially expanded'],
      ['children', 'ReactNode', 'Disclosure body'],
    ],
    'Native details/summary provides keyboard activation and expanded state without custom event handling.',
    'Content',
  ),
  entry(
    'SearchableList',
    'Patterns',
    'Find the right item in a focused, filterable list.',
    '<SearchableList label="Choose a project" items={[{id:"studio",label:"Studio"}]} onSelect={selectProject} />',
    () => (
      <UI.SearchableList
        label="Switch workspace"
        items={[
          { id: 'north', label: 'Studio North', description: 'Design systems · 8 members' },
          { id: 'personal', label: 'Personal projects', description: 'Your space to explore' },
          { id: 'archive', label: 'Archive', description: 'Past work, kept safe' },
        ]}
      />
    ),
    [
      ['items', '{id, label, description?, disabled?}[]', 'Searchable options'],
      ['onSelect', '(id: string) => void', 'Selection callback'],
    ],
    'Search filters labels and descriptions. Native buttons expose selection; no-results feedback is explicit.',
    'Collections',
  ),
];
