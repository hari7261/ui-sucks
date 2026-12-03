import * as React from 'react';
import { catalog } from './catalog';
import pkg from '../../../package.json';
import './docs.css';
import 'ui-sucks/styles.css';
import * as UI from 'ui-sucks';

const repo = 'https://github.com/hari7261/ui-sucks';
const npm = 'https://www.npmjs.com/package/ui-sucks';
type Release = {
  tag_name: string;
  name: string | null;
  published_at: string | null;
  html_url: string;
  body: string | null;
  prerelease: boolean;
};
type Registry = {
  'dist-tags': Record<string, string>;
  time: Record<string, string>;
  versions: Record<string, unknown>;
};
const groups = [
  'Actions',
  'Forms',
  'Navigation',
  'Data display',
  'Feedback',
  'Layout',
  'Patterns',
  'Disclosure',
  'Overlays',
  'Presentation',
];
const route = () => window.location.hash.slice(1).replace(/^\//, '') || 'overview';
const compare = (a: string, b: string) => {
  const left = a.split('.').map(Number),
    right = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0);
    if (diff) return diff;
  }
  return 0;
};
function Copy({ value }: { value: string }) {
  const [status, setStatus] = React.useState('Copy');
  return (
    <button
      className="copy"
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setStatus('Copied');
        } catch {
          setStatus('Select code to copy');
        }
      }}
      aria-live="polite"
    >
      {status}
    </button>
  );
}
function Code({ value }: { value: string }) {
  return (
    <div className="code">
      <div className="code-bar">
        <span>Code</span>
        <Copy value={value} />
      </div>
      <pre>
        <code>{value}</code>
      </pre>
    </div>
  );
}
function useReleaseData() {
  const [registry, setRegistry] = React.useState<Registry | null>(null);
  const [releases, setReleases] = React.useState<Release[] | null>(null);
  const [errors, setErrors] = React.useState<string[]>([]);
  React.useEffect(() => {
    const controller = new AbortController();
    async function load<T>(url: string, name: string, save: (v: T) => void) {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(String(response.status));
        const data = (await response.json()) as T;
        save(data);
      } catch {
        if (!controller.signal.aborted) setErrors((previous) => [...previous, name]);
      }
    }
    void load<Registry>('https://registry.npmjs.org/ui-sucks', 'npm registry', setRegistry);
    void load<Release[]>(
      'https://api.github.com/repos/hari7261/ui-sucks/releases?per_page=100',
      'GitHub releases',
      setReleases,
    );
    return () => controller.abort();
  }, []);
  return { registry, releases, errors };
}
function ReleaseHistory({ registry, releases, errors }: ReturnType<typeof useReleaseData>) {
  const versions = registry
    ? Object.keys(registry.versions)
        .filter((v) => /^\d+\.\d+\.\d+$/.test(v))
        .sort((a, b) => compare(b, a))
    : [];
  return (
    <>
      <p className="eyebrow">Package history</p>
      <h1>Releases</h1>
      <p className="lead">
        Published npm versions and GitHub release notes are fetched independently, so a source
        change is never mistaken for a published package.
      </p>
      <div className="facts">
        <div>
          <span>npm latest</span>
          <strong>{registry?.['dist-tags']?.latest ?? 'Not verified'}</strong>
        </div>
        <div>
          <span>Docs source</span>
          <strong>{pkg.version}</strong>
        </div>
        <div>
          <span>Stable npm releases</span>
          <strong>{registry ? versions.length : '—'}</strong>
        </div>
      </div>
      {errors.length > 0 && (
        <p role="status" className="notice">
          Could not load {errors.join(' and ')}. Use the official links below.
        </p>
      )}
      {!registry && !errors.includes('npm registry') && <p role="status">Loading npm versions…</p>}
      <h2>npm publication history</h2>
      {versions.map((version) => (
        <article className="release-row" key={version}>
          <div>
            <h3>v{version}</h3>
            <p>
              {registry?.time?.[version]
                ? new Date(registry.time[version]).toLocaleDateString(undefined, {
                    dateStyle: 'long',
                  })
                : 'Date unavailable'}
            </p>
          </div>
          <a href={npm + '/v/' + version}>Package details →</a>
        </article>
      ))}
      <h2>GitHub release notes</h2>
      {!releases && !errors.includes('GitHub releases') && (
        <p role="status">Loading release notes…</p>
      )}
      {releases?.map((release) => (
        <article className="release-note" key={release.tag_name}>
          <div className="release-row">
            <div>
              <h3>
                {release.name || release.tag_name}
                {release.prerelease ? ' (prerelease)' : ''}
              </h3>
              <p>
                {release.published_at
                  ? new Date(release.published_at).toLocaleDateString(undefined, {
                      dateStyle: 'long',
                    })
                  : 'Date unavailable'}
              </p>
            </div>
            <a href={release.html_url}>Full release →</a>
          </div>
          {release.body && <p className="release-body">{release.body}</p>}
        </article>
      ))}
      <p className="external-links">
        <a href={npm + '?activeTab=versions'}>All npm versions →</a>
        <a href={repo + '/releases'}>All GitHub releases →</a>
        <a href={repo + '/blob/main/CHANGELOG.md'}>Repository changelog →</a>
      </p>
    </>
  );
}
function App() {
  const [page, setPage] = React.useState(route);
  const [query, setQuery] = React.useState('');
  const [mobile, setMobile] = React.useState(false);
  const [category, setCategory] = React.useState('All');
  const [viewport, setViewport] = React.useState('Full');
  const content = React.useRef<HTMLElement>(null);
  const release = useReleaseData();
  React.useEffect(() => {
    function change() {
      setPage(route());
      setMobile(false);
      setViewport('Full');
      window.scrollTo(0, 0);
      content.current?.focus();
    }
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  const item = catalog.find((entry) => entry.id === page);
  const matches = catalog.filter((entry) =>
    (
      entry.name +
      ' ' +
      entry.group +
      ' ' +
      entry.description +
      ' ' +
      entry.imports +
      ' ' +
      (entry.family || '')
    )
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  React.useEffect(() => {
    document.title =
      (item?.name ??
        (page === 'releases'
          ? 'Releases'
          : page === 'installation'
            ? 'Installation'
            : 'Documentation')) + ' | ui-sucks';
  }, [item, page]);
  const availability = (since: string) =>
    release.registry
      ? release.registry.versions?.[since]
        ? 'Published from v' + since
        : 'Source preview · v' + since + ' not verified on npm'
      : 'Introduced in v' + since + ' · npm availability unverified';
  return (
    <div className="site">
      <a
        href="#main-content"
        className="skip"
        onClick={(e) => {
          e.preventDefault();
          content.current?.focus();
        }}
      >
        Skip to content
      </a>
      <header className="top">
        <a className="brand" href="#/overview">
          <span className="brand-mark">u/</span>ui-sucks
          <span className="brand-sub">The component collection</span>
        </a>
        <nav aria-label="External resources">
          <a className="top-active" href="#/overview">
            Components
          </a>
          <a href={repo}>GitHub →</a>
          <a href={npm}>npm →</a>
          <button
            className="mobile-toggle"
            aria-expanded={mobile}
            aria-controls="sidebar"
            onClick={() => setMobile((v) => !v)}
          >
            {mobile ? 'Close menu' : 'Menu'}
          </button>
        </nav>
      </header>
      {mobile && (
        <button
          className="menu-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <div className="layout">
        <aside id="sidebar" className={mobile ? 'sidebar show' : 'sidebar'}>
          <label className="search-label" htmlFor="search">
            Find a component
          </label>
          <input
            id="search"
            className="search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search components…"
          />
          <nav aria-label="Documentation">
            <div className="nav-section">
              <p>Start here</p>
              {[
                ['overview', 'Overview'],
                ['installation', 'Installation'],
                ['releases', 'Releases'],
              ].map(([id, label]) => (
                <a key={id} href={'#/' + id} aria-current={page === id ? 'page' : undefined}>
                  {label}
                </a>
              ))}
            </div>
            {groups.map((group) => {
              const entries = matches.filter((entry) => entry.group === group);
              return (
                entries.length > 0 && (
                  <details
                    className="nav-section category-nav"
                    key={group + page + Boolean(query)}
                    open={Boolean(query) || item?.group === group}
                  >
                    <summary>
                      {group}
                      <span>{entries.length}</span>
                    </summary>
                    {entries.map((entry) => (
                      <a
                        href={'#/' + entry.id}
                        key={entry.id}
                        aria-current={page === entry.id ? 'page' : undefined}
                      >
                        {entry.name}
                        {entry.since === '0.4.0' && <span className="nav-dot" aria-label="New" />}
                      </a>
                    ))}
                  </details>
                )
              );
            })}
            {matches.length === 0 && <p role="status">No matching components.</p>}
          </nav>
          <div className="sidebar-note">
            <span className="tiny-mark">✳︎</span>
            <strong>Less noise. More craft.</strong>
            <p>Thoughtful building blocks for your next good idea.</p>
          </div>
          <p className="side-foot">
            MIT license · React 18+
            <br />
            Source version {pkg.version}
          </p>
        </aside>
        <main ref={content} tabIndex={-1} id="main-content" className="main">
          {item ? (
            <>
              <p className="eyebrow">{item.group} / Component reference</p>
              <h1>{item.name}</h1>
              <p className="lead">{item.description}</p>
              <p className="version-note">{availability(item.since)}</p>
              <div className="toc">
                <a
                  href="#preview"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('preview')?.scrollIntoView();
                  }}
                >
                  Preview
                </a>
                <a
                  href="#usage"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('usage')?.scrollIntoView();
                  }}
                >
                  Usage
                </a>
                <a
                  href="#api"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('api')?.scrollIntoView();
                  }}
                >
                  API
                </a>
              </div>
              <section id="preview">
                <h2>Interactive preview</h2>
                <div className="preview-toolbar">
                  <span>Live playground</span>
                  <div role="group" aria-label="Preview width">
                    {['Full', 'Tablet', 'Mobile'].map((size) => (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={viewport === size}
                        onClick={() => setViewport(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="preview-stage">
                  <div className="preview" data-viewport={viewport} key={item.id}>
                    <item.preview />
                  </div>
                </div>
                <p className="small">
                  This preview renders the real library component from the current source build, not
                  a mockup.
                </p>
              </section>
              <section id="usage">
                <h2>Usage</h2>
                <Code
                  key={item.id}
                  value={
                    'import { ' +
                    item.imports +
                    " } from 'ui-sucks';\n" +
                    (item.since === '0.4.0' ? "import 'ui-sucks/styles.css';\n" : '') +
                    '\n' +
                    item.code
                  }
                />
              </section>
              <section id="api">
                <h2>API reference</h2>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Prop / API</th>
                        <th>Type</th>
                        <th>Purpose</th>
                      </tr>
                    </thead>
                    <tbody>
                      {item.api.map(([name, type, description]) => (
                        <tr key={name}>
                          <td>
                            <code>{name}</code>
                          </td>
                          <td>
                            <code>{type}</code>
                          </td>
                          <td>{description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="small">
                  Key public props are shown; see exported TypeScript declarations for complete
                  signatures and native attributes.
                </p>
              </section>
              <section>
                <h2>Interaction &amp; accessibility</h2>
                <p>{item.behavior}</p>
                <p className="small">
                  Manual assistive-technology verification is not a claim of conformance.
                </p>
              </section>
              <section className="related">
                <h2>Keep exploring</h2>
                <div className="related-grid">
                  {catalog
                    .filter(
                      (other) =>
                        other.id !== item.id &&
                        (item.family ? other.family === item.family : other.group === item.group),
                    )
                    .slice(0, 4)
                    .map((other) => (
                      <a key={other.id} href={'#/' + other.id}>
                        <span>{other.name}</span>
                        <span aria-hidden="true">→</span>
                      </a>
                    ))}
                </div>
              </section>
              <div className="next-links">
                <a href="#/overview">← All components</a>
                <a href={repo + '/tree/main/src/components'}>Browse source →</a>
              </div>
            </>
          ) : page === 'releases' ? (
            <ReleaseHistory {...release} />
          ) : page === 'installation' ? (
            <>
              <p className="eyebrow">Getting started</p>
              <h1>Installation</h1>
              <p className="lead">
                Install the npm package in a React project. React and React DOM are peer
                dependencies.
              </p>
              <h2>npm</h2>
              <Code value="npm install ui-sucks react react-dom" />
              <h2>pnpm</h2>
              <Code value="pnpm add ui-sucks react react-dom" />
              <h2>Collection styles</h2>
              <Code value="import 'ui-sucks/styles.css';" />
              <p>
                Import this stylesheet once for the new collection. Styles are scoped to the
                components and use neutral design tokens. Existing primitives keep their inline
                styles.
              </p>
              <h2>First component</h2>
              <Code
                value={
                  "import { Button } from 'ui-sucks/button';\n\nexport function App() {\n  return <Button>Save</Button>;\n}"
                }
              />
              <p>
                For Next.js, put interactive components inside a client component. The library also
                includes ESM, CJS and TypeScript declarations.
              </p>
              <p className="notice">
                New components shown in the source preview may not yet be published. Check{' '}
                <a href="#/releases">release history</a> before using them.
              </p>
            </>
          ) : page === 'overview' ? (
            <>
              <div className="hero">
                <div className="hero-copy">
                  <p className="eyebrow">
                    <span className="status-dot" /> THE QUIET SIDE OF UI
                  </p>
                  <h1>
                    Less noise.
                    <br />
                    <span>More possibility.</span>
                  </h1>
                  <p className="lead">
                    Thoughtfully made components. Familiar behavior, considered details, and room
                    for your ideas.
                  </p>
                  <div className="hero-actions">
                    <a
                      className="primary"
                      href="#library"
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById('library')?.scrollIntoView();
                      }}
                    >
                      Explore the collection <span>↓</span>
                    </a>
                    <a className="secondary" href="#/installation">
                      Get started →
                    </a>
                  </div>
                  <div className="hero-meta">
                    <span>React + TypeScript</span>
                    <span>Open source</span>
                    <span>Monochrome by design</span>
                  </div>
                </div>
                <div className="hero-art" aria-hidden="true">
                  <div className="art-grid" />
                  <div className="art-window">
                    <div className="art-window-bar">
                      <i />
                      <i />
                      <i />
                      <span>Made with intention</span>
                    </div>
                    <div className="art-content">
                      <span className="art-icon">✳︎</span>
                      <div className="art-line long" />
                      <div className="art-line short" />
                      <div className="art-switch-row">
                        <span>A little more clarity</span>
                        <span className="art-switch" />
                      </div>
                      <div className="art-button">
                        Make something good <span>→</span>
                      </div>
                    </div>
                  </div>
                  <span className="art-caption">FORM, MEET FUNCTION.</span>
                </div>
              </div>
              <div className="collection-stats">
                <span>
                  <strong>{catalog.length}</strong> component families
                </span>
                <span>
                  <strong>50</strong> new additions
                </span>
                <span>
                  <strong>{groups.length}</strong> curated categories
                </span>
                <span className="stats-note">Small details. A big difference.</span>
              </div>
              <section className="featured">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">A FEW GOOD STARTING POINTS</p>
                    <h2>Made to be used.</h2>
                  </div>
                  <span className="muted">Go ahead. Try them.</span>
                </div>
                <div className="featured-grid">
                  <article className="feature-card">
                    <div className="feature-demo">
                      <UI.StatCard
                        label="Monthly revenue"
                        value="$24,680"
                        change="→ 12.8%"
                        description="Compared with last month"
                        trend={[8, 12, 10, 18, 15, 22, 20, 28, 25, 34]}
                      />
                    </div>
                    <a href="#/stat-card">
                      <strong>Numbers, with context</strong>
                      <span>Stat card →</span>
                    </a>
                  </article>
                  <article className="feature-card">
                    <div className="feature-demo">
                      <UI.SettingsPanel
                        title="Your space. Your pace."
                        defaultValue={['focus']}
                        settings={[
                          {
                            id: 'focus',
                            label: 'Focus mode',
                            description: 'A little less distraction.',
                          },
                          {
                            id: 'digest',
                            label: 'Weekly digest',
                            description: 'Only what matters.',
                          },
                        ]}
                      />
                    </div>
                    <a href="#/settings-panel">
                      <strong>Preferences, made personal</strong>
                      <span>Settings panel →</span>
                    </a>
                  </article>
                  <article className="feature-card">
                    <div className="feature-demo">
                      <UI.Checklist
                        title="Ready when you are"
                        defaultValue={['one']}
                        items={[
                          { id: 'one', label: 'Start with an idea' },
                          { id: 'two', label: 'Make it your own' },
                          { id: 'three', label: 'Put it into the world' },
                        ]}
                      />
                    </div>
                    <a href="#/checklist">
                      <strong>A clear next step</strong>
                      <span>Checklist →</span>
                    </a>
                  </article>
                </div>
              </section>
              <section id="library" className="library-section">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">THE COLLECTION</p>
                    <h2>Your next interface starts here.</h2>
                  </div>
                  <span className="result-count" role="status">
                    {
                      matches.filter((entry) => category === 'All' || entry.group === category)
                        .length
                    }{' '}
                    components
                  </span>
                </div>
                <div className="library-controls">
                  <label className="library-search">
                    <span aria-hidden="true">⌕</span>
                    <input
                      aria-label="Search the collection"
                      type="search"
                      placeholder="Find your next building block…"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    {query && (
                      <button
                        type="button"
                        aria-label="Clear collection search"
                        onClick={() => setQuery('')}
                      >
                        ×
                      </button>
                    )}
                  </label>
                  <div className="category-filters" role="group" aria-label="Filter by category">
                    {['All', ...groups].map((group) => (
                      <button
                        key={group}
                        aria-pressed={category === group}
                        onClick={() => setCategory(group)}
                      >
                        {group}
                      </button>
                    ))}
                  </div>
                </div>
                {groups
                  .filter((group) => category === 'All' || category === group)
                  .map((group) => {
                    const entries = matches.filter((entry) => entry.group === group);
                    return (
                      entries.length > 0 && (
                        <section className="index-group" key={group}>
                          <div className="group-heading">
                            <h3>{group}</h3>
                            <span>{String(entries.length).padStart(2, '0')}</span>
                          </div>
                          <div className="component-grid">
                            {entries.map((entry) => (
                              <a className="component-tile" href={'#/' + entry.id} key={entry.id}>
                                <div className="tile-top">
                                  <span className="tile-family">
                                    {entry.family || 'Primitives'}
                                  </span>
                                  {entry.since === '0.4.0' && (
                                    <span className="new-badge">New</span>
                                  )}
                                </div>
                                <h4>
                                  {entry.name}
                                  <span aria-hidden="true">→</span>
                                </h4>
                                <p>{entry.description}</p>
                              </a>
                            ))}
                          </div>
                        </section>
                      )
                    );
                  })}
                {matches.filter((entry) => category === 'All' || entry.group === category)
                  .length === 0 && (
                  <div className="catalog-empty">
                    <UI.EmptyState
                      title="Nothing here just yet"
                      description="Try a different search or explore another category."
                      action={
                        <button
                          className="control"
                          onClick={() => {
                            setQuery('');
                            setCategory('All');
                          }}
                        >
                          Reset filters
                        </button>
                      }
                    />
                  </div>
                )}
              </section>
              <div className="closing-note">
                <span>✳︎</span>
                <h2>Build something that feels right.</h2>
                <p>Good foundations. Your imagination. That’s all you need.</p>
                <a href="#/installation">Start building →</a>
              </div>
            </>
          ) : (
            <>
              <h1>Page not found</h1>
              <p>Choose a page in the component index.</p>
              <a href="#/overview">Return to overview</a>
            </>
          )}
          <footer>
            ui-sucks · Open source under MIT. <a href={repo + '/issues'}>Report an issue →</a>
          </footer>
        </main>
      </div>
    </div>
  );
}
export default App;
